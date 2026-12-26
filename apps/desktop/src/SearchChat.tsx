import { useEffect, useRef, useState } from "react";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { api, iconUrl, type Found, type QueryResult } from "./api";
import { errText, formatDate, formatSize, parentOf, type KindDef } from "./util";
import { kindTable, tzOffset } from "./query";
import { localPlan, type Plan } from "./searchPlan";
import { FileGlyph, FolderGlyph } from "./glyphs";
import "./searchChat.css";

const engines = { codex: "Codex", claude: "Claude", pi: "Pi", local: "기기 내 검색" };
type Engine = keyof typeof engines;
type Turn = { id: number; question: string; plan: Plan; result: QueryResult; engine: Engine };
type Props = { open: boolean; showHidden: boolean; kinds: KindDef[]; browse: (path: string) => void };
const suggestions = ["최근 7일 수정한 문서", "견적서 찾아줘", "본문에 계약이 들어간 PDF"];

function Files({ turn, browse, report, retry }: {
  turn: Turn;
  browse: Props["browse"];
  report: (s: string) => void;
  retry?: () => void;
}) {
  const { result, plan, engine } = turn;
  const [limit, setLimit] = useState(30);
  const [location, setLocation] = useState("");
  const open = async (item: Found) => {
    try {
      const dir = item.isDir ? item.path : await api.openItem(item.path);
      if (dir) browse(dir);
    } catch (e) {
      report(errText(e));
    }
  };
  return (
    <section className="found-files" aria-label="검색 결과">
      <div className="found-summary">
        <strong>
          {result.items.length.toLocaleString()}
          {result.truncated ? "+" : ""}개
        </strong>
        <span>
          {engines[engine]} · {plan.content ? "본문 포함" : "이름과 조건"}
        </span>
        <details>
          <summary>검색 조건</summary>
          <p>{plan.query}</p>
        </details>
      </div>
      {result.partial && (
        <div role="status">
          <p>
            {plan.content && !result.sources.includes("content")
              ? "본문 색인을 검색하지 못했습니다. 색인 설정에서 상태를 확인하세요."
              : result.contentStatus?.queued
                ? `본문 색인${result.contentStatus.paused ? " 일시 정지" : " 중"} · ${result.contentStatus.queued.toLocaleString()}개 남음`
                : "일부 결과가 빠졌을 수 있습니다. 검색 범위를 좁히거나 다시 검색하세요."}
          </p>
          <button className="found-more" onClick={retry} disabled={!retry}>같은 조건으로 다시 찾기</button>
        </div>
      )}
      {!result.partial && !result.items.length && <p role="status">일치하는 파일이 없습니다. 기간을 늘리거나 단어를 줄여 보세요.</p>}
      {result.items.slice(0, limit).map((item) => {
        const parent = parentOf(item.path);
        return (
          <div className="found-entry" key={item.path}>
            <div className="found-row">
              <button className="found-open" onClick={() => void open(item)} title={item.path}>
                {isTauri() ? (
                  <img src={iconUrl(item)} width="32" height="32" alt="" loading="lazy" />
                ) : item.isDir ? <FolderGlyph size={32} /> : <FileGlyph ext={item.ext} size={32} />}
                <span>
                  <b>{item.name}</b>
                  {(item.snippet || item.memo) && <small>{item.snippet || item.memo}</small>}
                </span>
                <span className="file-size">{item.isDir ? "폴더" : formatSize(item, "auto")}</span>
                <time>{formatDate(item.modified).slice(0, 10)}</time>
              </button>
              <button
                className="file-where"
                aria-expanded={location === item.path}
                title="위치 확인"
                aria-label={`${item.name} 위치 확인`}
                onClick={() => setLocation(location === item.path ? "" : item.path)}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                >
                  <path d="M2 5q0-1 1-1h5l2 2h7q1 0 1 1v8q0 1-1 1H3q-1 0-1-1Z" />
                  <path d="M2 8h16" />
                </svg>
              </button>
            </div>
            {location === item.path && (
              <div className="found-path">
                <span>{item.path}</span>
                {parent && <button onClick={() => browse(parent)}>폴더 열기 ↗</button>}
              </div>
            )}
          </div>
        );
      })}
      {limit < result.items.length && (
        <button className="found-more" onClick={() => setLimit((n) => n + 50)}>
          더 보기 · {result.items.length - limit}개 남음
        </button>
      )}
      {result.truncated && limit >= result.items.length && <p>결과가 많습니다. 종류나 날짜로 범위를 좁혀 보세요.</p>}
    </section>
  );
}

export default function SearchChat({ open, showHidden, kinds, browse }: Props) {
  const [engine, setEngine] = useState<Engine>(() => {
    const id = localStorage.getItem("fd.chat.engine");
    if (!isTauri()) return "local";
    return id && Object.hasOwn(engines, id) ? (id as Engine) : "codex";
  });
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");
  const input = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const generation = useRef(0);
  const last = turns.at(-1);
  const local = engine === "local";
  useEffect(
    () => () => {
      generation.current++;
    },
    [],
  );
  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);
  useEffect(() => {
    if (log.current) log.current.scrollTop = 0;
  }, [last]);

  function reset() {
    generation.current++;
    setTurns([]);
    setPending("");
    setError("");
    setDraft("");
    input.current?.focus();
  }
  async function submit(text = draft, retry?: Turn) {
    const question = text.trim();
    if (!question || pending) return;
    const id = ++generation.current;
    setError("");
    if (!retry) setDraft(question);
    setPending(retry || local ? "이 PC에서 찾는 중" : `${engines[engine]}가 조건을 정리하는 중`);
    try {
      const today = new Date(Date.now() + tzOffset() * 60000).toISOString().slice(0, 10);
      const previous = last?.engine === engine ? last.plan : undefined;
      const plan: Plan = retry?.plan ?? (local
        ? localPlan(question, previous)
        : await invoke("plan_search", { engine, question, today, previous: previous ?? null }));
      if (id !== generation.current) return;
      setPending("이 PC에서 찾는 중");
      const result = await api.queryFiles({
        scope: { all: true, roots: [] },
        text: plan.query,
        content: plan.content,
        kinds: kindTable(kinds),
        showHidden,
        tzOffsetMin: tzOffset(),
        limit: 2000,
        background: true,
      });
      if (id !== generation.current) return;
      if (result.cancelled) throw new Error("검색이 중단됐습니다.");
      if (result.spec.errors.length) throw new Error(result.spec.errors.join(" · "));
      result.items.sort((a, b) => b.modified - a.modified || a.name.localeCompare(b.name));
      setTurns((old) => [...(retry ? old.slice(0, -1) : old.slice(-9)), { id, question, plan, result, engine: retry?.engine ?? engine }]);
      if (!retry) setDraft("");
      if (input.current?.closest("main:not([hidden])")) input.current.focus();
    } catch (e) {
      if (id === generation.current) setError(errText(e));
    } finally {
      if (id === generation.current) setPending("");
    }
  }

  return (
    <main className={`file-chat${last ? " has-results" : ""}`} data-state={pending ? "seeking" : draft.trim() ? "writing" : "idle"} hidden={!open} aria-label="파일 찾기">
      <div className="home-actions">
        {(last || error || pending) && <button onClick={reset}>＋ 새 대화</button>}
      </div>
      {last ? (
        <div className="home-scroll" ref={log}>
          <div className="home-width">
            {turns.length > 1 && (
              <details className="past-questions" key={last.id}>
                <summary>이전 질문 {turns.length - 1}개</summary>
                {turns.slice(0, -1).map((turn, i) => (
                  <button
                    key={i}
                    disabled={!!pending}
                    onClick={() => {
                      setTurns(turns.slice(0, i + 1));
                      setEngine(turn.engine);
                      setError("");
                      setDraft("");
                      input.current?.focus();
                    }}
                  >
                    {turn.question}
                    <span>{turn.result.items.length}개</span>
                  </button>
                ))}
              </details>
            )}
            <h1>{last.question}</h1>
            <Files key={last.id} turn={last} browse={browse} report={setError}
              retry={pending ? undefined : () => void submit(last.question, last)} />
          </div>
        </div>
      ) : (
        <div className="home-intro">
          <img className="home-ray" src="/ray.svg" alt="ray" width="120" height="82" draggable={false} />
          <h1>어떤 파일을 찾으세요?</h1>
        </div>
      )}
      <div className="home-compose home-width">
        {error && <div role="alert">{error}</div>}
        {pending && (
          <div className="home-status" role="status">
            <span aria-hidden="true"><i/><i/><i/></span>{pending}
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
          aria-busy={!!pending}
        >
          <textarea
            ref={input}
            rows={2}
            maxLength={1000}
            value={draft}
            readOnly={!!pending}
            aria-label="검색 질문"
            placeholder={last?.engine === engine ? "그중 PDF만 보여줘" : "예: 지난 7일 동안 수정한 문서 찾아줘"}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                void submit();
              }
            }}
          />
          <div className="compose-bar">
            <span title="이 PC의 고정 드라이브에서 검색합니다">
              <svg
                width="16"
                height="16"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <rect x="2" y="3" width="16" height="11" rx="2" />
                <path d="M10 14v3M6 17h8" />
              </svg>
              이 PC
            </span>
            <select
              aria-label="검색 엔진"
              value={engine}
              disabled={!!pending}
              onChange={(e) => {
                const id = e.target.value as Engine;
                localStorage.setItem("fd.chat.engine", id);
                setEngine(id);
                setError("");
                input.current?.focus();
              }}
            >
              {Object.entries(engines).map(([id, label]) => (
                <option key={id} value={id} disabled={!isTauri() && id !== "local"}>
                  {label}
                </option>
              ))}
            </select>
            <button type="submit" disabled={!!pending || !draft.trim()} aria-label="찾기">
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M10 16V4m-6 6 6-6 6 6" />
              </svg>
            </button>
          </div>
        </form>
        {!last && (
          <div className="home-examples">
            {suggestions.map((s, i) => (
              <button key={s} disabled={!!pending} onClick={() => void submit(s)}>
                <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {i === 0 ? <><circle cx="10" cy="10" r="7.5"/><path d="M10 5.5V10l3 2"/></>
                    : i === 1 ? <path d="M4 2.5h9l3 3v12H4zM7 8h6m-6 3h6m-6 3h3"/>
                    : <><circle cx="8.5" cy="8.5" r="5.8"/><path d="m13 13 4.5 4.5M6.5 8.5h4"/></>}
                </svg>
                {s}
              </button>
            ))}
          </div>
        )}
        <small className="home-privacy">
          {local
            ? "기기 내 검색은 이름과 간단한 조건을 인식합니다."
            : "질문과 이전 검색 조건은 CLI의 AI 서비스로 전송될 수 있습니다."}
        </small>
      </div>
    </main>
  );
}
