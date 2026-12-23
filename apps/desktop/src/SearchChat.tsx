import { useEffect, useRef, useState } from "react";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { api, type QueryResult } from "./api";
import { baseName, errText, formatSize, parentOf, type KindDef } from "./util";
import { kindTable, tzOffset } from "./query";
import type { FindScope } from "./Palette";
import "./searchChat.css";

const engines = { codex: "Codex", claude: "Claude", pi: "Pi", local: "직접 검색" };
type Engine = keyof typeof engines;
type Plan = { query: string; content: boolean };
type Turn = { question: string; plan: Plan; result: QueryResult; engine: Engine };
type Props = {
  path: string;
  open: boolean;
  close: () => void;
  showHidden: boolean;
  kinds: KindDef[];
  openTab: (path: string) => void;
  search: (query: string, scope: FindScope) => void;
};

export default function SearchChat({ path, open, close, showHidden, kinds, openTab, search }: Props) {
  const [engine, setEngine] = useState<Engine>(() => {
    const id = localStorage.getItem("fd.chat.engine");
    return id && Object.hasOwn(engines, id) ? (id as Engine) : "codex";
  });
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");
  const input = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const generation = useRef(0);
  useEffect(
    () => () => {
      generation.current++;
    },
    [],
  );
  useEffect(() => {
    if (open && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [turns, pending, error, open]);

  const local = engine === "local";
  const last = turns.at(-1);
  const examples = local
    ? ["확장자:pdf", "수정:7일", "크기:>100MB"]
    : ["이번 주에 수정한 문서", "100MB 넘는 동영상", "본문에 견적이 들어간 PDF"];
  const fill = (s: string) => {
    setDraft(s);
    input.current?.focus();
  };
  async function submit() {
    const question = draft.trim();
    if (!question || pending) return;
    const id = ++generation.current;
    setError("");
    setPending(local ? "파일 찾는 중" : `${engines[engine]}가 조건을 정리하는 중`);
    try {
      if (!local && !isTauri())
        throw new Error("AI 찾기는 데스크톱 앱에서 사용할 수 있습니다. 웹 미리보기에서는 직접 검색을 선택하세요.");
      const today = new Date(Date.now() + tzOffset() * 60000).toISOString().slice(0, 10);
      const plan: Plan = local
        ? { query: question, content: false }
        : await invoke("plan_search", {
            engine,
            question,
            today,
            previous: last?.engine === engine ? last.plan : null,
          });
      if (id !== generation.current) return;
      if (!plan?.query) throw new Error("AI 찾기는 데스크톱 앱에서 사용할 수 있습니다.");
      setPending("파일 찾는 중");
      const result = await api.queryFiles({
        scope: { all: false, roots: [{ path, recursive: true }] },
        text: plan.query,
        content: plan.content,
        kinds: kindTable(kinds),
        showHidden,
        tzOffsetMin: tzOffset(),
        limit: 100,
        background: true,
      });
      if (id !== generation.current) return;
      if (result.cancelled) throw new Error("검색이 중단됐습니다.");
      if (result.spec.errors.length) throw new Error(result.spec.errors.join(" · "));
      setTurns((old) => [...old.slice(-9), { question, plan, result, engine }]);
      setDraft("");
    } catch (e) {
      if (id === generation.current) setError(errText(e));
    } finally {
      if (id === generation.current) setPending("");
    }
  }
  if (!open) return null;
  return (
    <aside
      className="search-chat"
      aria-label="AI 파일 찾기"
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Escape" && !e.nativeEvent.isComposing) close();
      }}
    >
      <header>
        <strong>AI 찾기</strong>
        <button
          disabled={!!pending}
          onClick={() => {
            setTurns([]);
            setError("");
            fill("");
          }}
        >
          새 대화
        </button>
        <button aria-label="AI 찾기 닫기" onClick={close}>
          ×
        </button>
      </header>
      <div className="chat-log" ref={log} role="log">
        {!last && (
          <div className="chat-start">
            <svg width="80" height="62" viewBox="0 0 80 62" aria-hidden="true">
              <path fill="currentColor" opacity=".33" d="M7 15q0-6 6-6h18l8 8h26q6 0 6 6v24H7Z" />
              <path
                fill="var(--raise)"
                stroke="currentColor"
                strokeWidth="1.6"
                d="M7 25h62q5 0 4 5l-4 18q-1 5-6 5H16q-5 0-6-5L6 30q-1-5 1-5Z"
              />
              <g stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round">
                <circle cx="38" cy="37" r="7" />
                <path d="m43 42 5 5" />
              </g>
            </svg>
            <h2>어떤 파일을 찾으세요?</h2>
            <p>
              {local
                ? "이름이나 검색 조건을 입력하세요."
                : "이름이 기억나지 않아도 괜찮아요.\n날짜나 문서에 나온 말로 찾아보세요."}
            </p>
            {examples.map((s) => (
              <button key={s} onClick={() => fill(s)} disabled={!!pending}>
                {s}
                <span>↗</span>
              </button>
            ))}
          </div>
        )}
        {turns.map(({ question, plan, result, engine: used }, i) => (
          <article key={`${i}:${question}`}>
            <div className="chat-question">{question}</div>
            <small>
              {engines[used]} · {plan.content ? "본문 포함" : "이름·조건"}
            </small>
            <div className="chat-query">{plan.query}</div>
            {result.items.slice(0, 5).map((item) => (
              <button
                className="chat-file"
                key={item.path}
                title={item.path}
                onClick={() =>
                  item.isDir
                    ? openTab(item.path)
                    : api
                        .openItem(item.path)
                        .then((path) => {
                          if (path) openTab(path);
                        })
                        .catch((e) => setError(errText(e)))
                }
              >
                <b>{item.isDir ? "폴더" : item.ext.slice(0, 5).toUpperCase() || "파일"}</b>
                <span>
                  {item.name}
                  <small>
                    {!item.isDir && `${formatSize(item, "auto")} · `}
                    {parentOf(item.path)}
                  </small>
                  {item.snippet && <small>{item.snippet}</small>}
                </span>
              </button>
            ))}
            {result.items.length ? (
              <button
                className="chat-more"
                onClick={() => {
                  search(plan.query, plan.content ? "content" : "below");
                  if (innerWidth < 1120) close();
                }}
              >
                목록에서 보기 · {result.items.length}
                {result.truncated ? "+" : ""}개 →
              </button>
            ) : (
              <p>일치하는 파일이 없습니다. 조건을 줄여 보세요.</p>
            )}
            {result.partial && <small>일부 범위만 검색했습니다.</small>}
          </article>
        ))}
        {pending && (
          <div className="chat-busy" role="status">
            {pending}…
          </div>
        )}
        {error && <p role="alert">{error}</p>}
      </div>
      <footer>
        <div className="chat-scope" title={path}>
          {baseName(path) || path} · 하위 폴더 포함
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <textarea
            rows={2}
            maxLength={1000}
            ref={input}
            value={draft}
            readOnly={!!pending}
            aria-label="검색 질문"
            placeholder={
              local
                ? "파일 이름 또는 조건"
                : last?.engine === engine
                  ? "조건을 더하거나 새로 찾기"
                  : "찾고 싶은 파일을 설명하세요"
            }
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                void submit();
              }
            }}
          />
          <div>
            <select
              value={engine}
              disabled={!!pending}
              aria-label="검색 엔진"
              onChange={(e) => {
                const id = e.target.value as Engine;
                localStorage.setItem("fd.chat.engine", id);
                setEngine(id);
                setError("");
              }}
            >
              {Object.entries(engines).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
            <button type="submit" disabled={!!pending || !draft.trim()} aria-label="찾기">
              ↑
            </button>
          </div>
        </form>
        <small>
          {local ? "AI 없이 이 PC에서만 검색합니다." : "질문과 이전 검색 조건은 CLI의 AI 서비스로 전송될 수 있습니다."}
        </small>
      </footer>
    </aside>
  );
}
