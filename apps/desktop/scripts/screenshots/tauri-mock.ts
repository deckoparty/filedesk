// README 스크린샷용 가짜 Tauri 층 — Vite 개발 서버만으로 화면(apps/desktop)을 그리게 한다 (Windows 빌드 · 실행 없음).
//
// 이 파일은 아래 모듈을 대신한다 (vite.config.ts 의 alias). 화면 코드는 손대지 않는다.
//   @tauri-apps/api/core (invoke) · api/event (emit · listen) · api/window (getCurrentWindow) · api/webview (getCurrentWebview)
//   api/app (getVersion) · plugin-updater (check) · plugin-process (relaunch)
//
// ⚠ 화면에 보이는 폴더 · 파일 · 메모 · 색 표시는 모두 이 파일의 합성 데이터다 — 실제 디스크를 읽지 않는다.
//   셸 아이콘(`http://fdicon.localhost`)은 브라우저에서 가져올 수 없어, 설정의 아이콘 모양을 filedesk 그림으로 두었다 (실제 설정 값).
//   모르는 명령은 콘솔에 경고를 남기고 null 을 돌려준다 — 캡처 때 콘솔을 보고 빠진 명령을 채운다.
import type { Entry, Memo, Places, QuerySpec } from "../../src/api";

// ───────── 합성 데이터 ─────────

const HOME = "C:\\Users\\한별\\문서";
const DESKTOP = "C:\\Users\\한별\\Desktop";
const DOWNLOADS = "C:\\Users\\한별\\Downloads";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const NOW = Date.now();
/** 상대적인 때 — 캡처를 언제 돌려도 「수정:3일」 같은 조건이 자연스럽게 맞는다. */
const ago = (ms: number) => NOW - ms;

type Synth = { name: string; dir?: true; size?: number; modified: number; memo?: string; color?: Memo["color"] };

const TREE: Record<string, Synth[]> = {
  [HOME]: [
    { name: "보고서 모음", dir: true, modified: ago(2 * HOUR) },
    { name: "견적서", dir: true, modified: ago(3 * DAY) },
    { name: "사진", dir: true, modified: ago(5 * DAY) },
    { name: "이전판", dir: true, modified: ago(6 * DAY) },
    { name: "사업계획서_v3_20261120.hwpx", size: 2_418_320, modified: ago(2 * HOUR), memo: "12월 이사회 자료 · 그림 2장만 다시 그리면 끝", color: "red" },
    { name: "예산표_2027_최종.xlsx", size: 486_400, modified: ago(1 * DAY), memo: "재무팀 검토 완료", color: "green" },
    { name: "회의록 2026-12-02.md", size: 3_120, modified: ago(1 * DAY + 3 * HOUR), memo: "다음 주: 위젯 편집 · 색 구성 이름 정하기" },
    { name: "발표자료_제안.pptx", size: 8_912_640, modified: ago(4 * DAY) },
    { name: "계약서_2026_초안.pdf", size: 1_204_800, modified: ago(5 * DAY), color: "yellow" },
    { name: "견적서_2_20261128.xlsx", size: 182_000, modified: ago(4 * DAY + 5 * HOUR) },
    { name: "디자인 가이드.pdf", size: 6_870_016, modified: ago(11 * DAY) },
    { name: "홍보 포스터.jpg", size: 2_804_992, modified: ago(13 * DAY), color: "blue" },
    { name: "로고.svg", size: 4_096, modified: ago(20 * DAY) },
    { name: "제품 소개 영상.mp4", size: 184_549_376, modified: ago(9 * DAY) },
    { name: "데이터 백업 2026-11.zip", size: 152_040_960, modified: ago(16 * DAY) },
    { name: "메모.txt", size: 1_024, modified: ago(30 * DAY), memo: "자주 쓰는 경로 옮겨 두기" },
    { name: "고객 목록.csv", size: 84_480, modified: ago(2 * DAY), color: "gray" },
    { name: "발주서_2026-11.xlsx", size: 198_656, modified: ago(6 * DAY) },
    { name: "매뉴얼.docx", size: 1_404_928, modified: ago(8 * DAY), memo: "그림 캡션 번호 다시 매기기" },
    { name: "캠페인 기획안.pptx", size: 15_728_640, modified: ago(12 * DAY) },
    { name: "면접 질문.txt", size: 2_048, modified: ago(15 * DAY) },
    { name: "제품 사진_01.png", size: 5_242_880, modified: ago(19 * DAY) },
  ],
  [`${HOME}\\보고서 모음`]: [
    { name: "사업계획서_v2_20261105.hwpx", size: 2_301_440, modified: ago(28 * DAY) },
    { name: "사업계획서_v1_20261014.hwpx", size: 2_104_320, modified: ago(50 * DAY) },
    { name: "2026 3분기 보고서.pptx", size: 12_040_192, modified: ago(40 * DAY) },
    { name: "이전판", dir: true, modified: ago(41 * DAY) },
  ],
  [`${HOME}\\견적서`]: [
    { name: "견적서_1_20261110.xlsx", size: 176_128, modified: ago(23 * DAY) },
    { name: "부품 단가표.xlsx", size: 96_256, modified: ago(18 * DAY) },
  ],
  [`${HOME}\\사진`]: [
    { name: "2026-11-16 제품 촬영", dir: true, modified: ago(17 * DAY) },
    { name: "2026-10-02 전시회", dir: true, modified: ago(60 * DAY) },
    { name: "프로필.png", size: 612_352, modified: ago(45 * DAY) },
  ],
  [`${HOME}\\이전판`]: [{ name: "계약서_2026_초안_v1.pdf", size: 1_180_160, modified: ago(22 * DAY) }],
  [DESKTOP]: [
    { name: "바로가기 모음", dir: true, modified: ago(2 * DAY) },
    { name: "캡처 2026-12-02.png", size: 943_718, modified: ago(5 * HOUR) },
    { name: "할 일.md", size: 2_048, modified: ago(7 * HOUR), memo: "금요일까지 견적서 회신" },
  ],
  [DOWNLOADS]: [
    { name: "ray_0.2.0_x64-setup.exe", size: 14_680_064, modified: ago(50 * 60_000) },
    { name: "도면_수정본.pdf", size: 3_670_016, modified: ago(3 * HOUR) },
    { name: "포토샷.zip", size: 98_304_000, modified: ago(2 * DAY) },
  ],
};

const extOf = (name: string) => {
  const i = name.lastIndexOf(".");
  return i > 0 ? name.slice(i + 1).toLowerCase() : "";
};
const entryOf = (dir: string, f: Synth): Entry => ({
  name: f.name,
  path: `${dir}\\${f.name}`,
  isDir: !!f.dir,
  size: f.dir ? 0 : (f.size ?? 0),
  modified: f.modified,
  created: f.modified - 10 * DAY,
  attrs: 0,
  ext: f.dir ? "" : extOf(f.name),
  kind: "",
});
const listing = (dir: string): Entry[] => (TREE[dir.replace(/\\+$/, "")] ?? []).map((f) => entryOf(dir, f));

/** 메모 · 색 표시 — 합성 나무 전체에서 경로로 찾는다. */
const memosOfDir = (dir: string): Memo[] =>
  listing(dir)
    .filter((e) => {
      const f = (TREE[dir.replace(/\\+$/, "")] ?? []).find((x) => x.name === e.name);
      return !!f && (f.memo != null || f.color);
    })
    .map((e) => {
      const f = (TREE[dir.replace(/\\+$/, "")] ?? []).find((x) => x.name === e.name)!;
      return { path: e.path, text: f.memo ?? "", id: `m-${e.name}`, updated: e.modified, color: f.color };
    });

const PLACES: Places = {
  known: [
    { name: "바탕화면", path: DESKTOP },
    { name: "다운로드", path: DOWNLOADS },
    { name: "문서", path: HOME },
  ],
  drives: [
    { path: "C:\\", label: "시스템", kind: "fixed", total: 512_110_190_592, free: 201_879_343_104 },
    { path: "D:\\", label: "자료", kind: "fixed", total: 1_000_204_886_016, free: 268_435_456_000 },
  ],
};

const nowTheme = (): "light" | "dark" => (localStorage.getItem("theme") === "dark" ? "dark" : "light");

const SETTINGS = () => ({
  theme: nowTheme(),
  session: { tabs: [HOME], active: 0 },
  pinned: [
    { name: "보고서 모음", path: `${HOME}\\보고서 모음` },
    { name: "사진", path: `${HOME}\\사진` },
    { name: "다운로드", path: DOWNLOADS },
  ],
  apps: [],
  smart: [
    { id: "recent", name: "최근 파일", q: "수정:3일 종류:파일", scope: { kind: "inbox" } },
    { id: "s-meeting", name: "회의록", q: "회의록 수정:60일", scope: { kind: "roots", roots: [{ path: HOME, recursive: true }] } },
    { id: "s-red", name: "이사회 자료", q: "색:빨강", scope: { kind: "roots", roots: [{ path: HOME, recursive: false }] } },
  ],
  view: {
    icons: "filedesk",
    mode: "list",
    editions: false,
    recent: true,
    links: false,
    sideFavs: true,
    hiddenCols: ["kind"],
    sizeUnit: "auto",
  },
});

// ───────── 찾기 조건 (가벼운 판) — `수정:N일` · `크기:>NMB` · `확장자:x` · `종류:x` · `색:x` · `메모:있음` · `-제외` ─────────

const COLOR_WORDS: Record<string, Memo["color"]> = { 빨강: "red", 주황: "orange", 노랑: "yellow", 초록: "green", 파랑: "blue", 보라: "purple", 회색: "gray" };
const UNITS: Record<string, number> = { b: 1, kb: 1024, mb: 1024 ** 2, gb: 1024 ** 3 };

function parse(text: string): QuerySpec {
  const spec: QuerySpec = { terms: [], notTerms: [], exts: [], kinds: [], kindExts: [], colors: [], anyColor: false, chips: [], errors: [] };
  for (const raw of text.split(/\s+/).filter(Boolean)) {
    const m = /^(수정|modified|크기|size|확장자|ext|종류|kind|색|color|메모|memo):(.*)$/i.exec(raw);
    if (/^-.+/.test(raw)) {
      spec.notTerms.push(raw.slice(1));
      continue;
    }
    if (!m) {
      spec.terms.push(raw);
      continue;
    }
    const key = m[1].toLowerCase();
    const v = m[2];
    spec.chips.push({ raw, label: raw });
    if (key === "수정" || key === "modified") {
      const d = parseFloat(v);
      if (!Number.isNaN(d)) spec.after = Date.now() - d * DAY;
    } else if (key === "크기" || key === "size") {
      const s = /^(>?)(\d+(?:\.\d+)?)\s*(b|kb|mb|gb)?$/i.exec(v);
      if (s) (spec as Record<string, unknown>)[s[1] === ">" ? "minSize" : "maxSize"] = parseFloat(s[2]) * UNITS[(s[3] ?? "mb").toLowerCase()];
    } else if (key === "확장자" || key === "ext") spec.exts.push(...v.split(",").map((x) => x.replace(/^\./, "").toLowerCase()));
    else if (key === "종류" || key === "kind") spec.kinds.push(v);
    else if (key === "색" || key === "color") {
      if (v === "있음") spec.anyColor = true;
      else if (COLOR_WORDS[v]) spec.colors.push(COLOR_WORDS[v]);
    } else if (key === "메모" || key === "memo") spec.memo = v === "있음";
  }
  return spec;
}

/** 조건으로 거른다 — `roots` 밑(재귀 포함) 또는 합성 나무 전체. */
function query(args: { scope: { all: boolean; roots: { path: string; recursive: boolean }[] }; text: string; limit?: number }) {
  const spec = parse(args.text);
  const all: Entry[] = [];
  const seen = new Set<string>();
  const walk = (dir: string, recursive: boolean) => {
    for (const e of listing(dir)) {
      if (seen.has(e.path)) continue;
      seen.add(e.path);
      all.push(e);
      if (recursive && e.isDir) walk(e.path, true);
    }
  };
  if (args.scope.all) Object.keys(TREE).forEach((d) => walk(d, false));
  else args.scope.roots.forEach((r) => walk(r.path, r.recursive));
  const has = (p: string) => memosOfDir(p.slice(0, p.lastIndexOf("\\"))).find((m) => m.path === p);
  const items = all.filter((e) => {
    if (spec.after && e.modified < spec.after) return false;
    if (spec.minSize != null && e.size < spec.minSize) return false;
    if (spec.maxSize != null && e.size > spec.maxSize) return false;
    if (spec.exts.length && !spec.exts.includes(e.ext)) return false;
    if (spec.kinds.length && !spec.kinds.some((k) => (k === "파일" ? !e.isDir : k === "폴더" ? e.isDir : e.ext === k))) return false;
    if (spec.memo && !has(e.path)?.text) return false;
    if (spec.colors.length && !spec.colors.includes(has(e.path)?.color ?? "")) return false;
    if (spec.anyColor && !has(e.path)?.color) return false;
    const hay = `${e.name} ${has(e.path)?.text ?? ""}`.toLowerCase();
    if (!spec.terms.every((t) => hay.includes(t.toLowerCase()))) return false;
    if (spec.notTerms.some((t) => hay.includes(t.toLowerCase()))) return false;
    return true;
  });
  return { items, spec, truncated: false, cancelled: false, scanned: all.length, sources: ["live"], indexedAt: Date.now(), partial: false, contentStatus: null };
}

// ───────── invoke ─────────

const HANDLERS: Record<string, (a: Record<string, unknown>) => unknown> = {
  list_dir: (a) => listing(String(a.path)),
  places: () => PLACES,
  load_settings: () => SETTINGS(),
  save_settings: () => undefined,
  save_prefs: () => undefined,
  memos_in: (a) => memosOfDir(String(a.dir)),
  memos_of: (a) => {
    const paths = (a.paths as string[]) ?? [];
    const out = new Map<string, Memo>();
    for (const p of paths) {
      const dir = p.slice(0, p.lastIndexOf("\\"));
      for (const m of memosOfDir(dir)) if (m.path === p) out.set(p, m);
    }
    return [...out.values()];
  },
  tagged: (a) =>
    Object.keys(TREE).flatMap((d) =>
      memosOfDir(d)
        .filter((m) => !a.color || m.color === a.color)
        .map((m) => ({ ...entryOf(d, TREE[d].find((f) => `${d}\\${f.name}` === m.path)!), memo: m.text })),
    ),
  dirs_of: (a) => ((a.paths as string[]) ?? []).map((p) => !!TREE[p.replace(/\\+$/, "")]),
  overlays: (a) => ((a.names as string[]) ?? []).map(() => -1),
  watch_dirs: () => undefined,
  dir_size: () => ({ bytes: 0, files: 0, dirs: 0, partial: false, stopped: true }),
  dir_size_stop: () => undefined,
  doc_groups: () => [],
  plan_retire: () => [],
  retire_editions: () => 0,
  parse_query: (a) => parse(String(a.text)),
  query_files: (a) => query(a.args as Parameters<typeof query>[0]),
  search_dir: (a) => {
    const r = query({ scope: { all: false, roots: [{ path: String(a.root), recursive: false }] }, text: String(a.query) });
    return { root: a.root, query: a.query, items: r.items, scanned: r.scanned, truncated: false, cancelled: false };
  },
  recent_files: () => [],
  nearest_dir: (a) => (a.path ? String(a.path) : null),
  resolve_input: (a) => String(a.input),
  launch_path: () => null,
  undo_peek: () => null,
  update_installable: () => false,
  apps_list: () => [],
  icon_pack: () => ({}),
  net_known: () => [],
  skill_status: () => ({ agents: [], current: "", hasCli: true }),
  explorer_status: () => ({ on: false, otherExe: null, devBuild: true }),
  index_status: () => ({
    index: { service: false, serviceVersion: 0, volumes: [], exclude: [] },
    content: { indexed: 0, queued: 0, pdfLeft: 0, failed: 0, paused: true },
    bundled: false,
    appVersion: 0,
    serviceBuild: null,
    appBuild: null,
    contentError: null,
    exclude: [],
  }),
  index_rebuild: () => HANDLERS.index_status({}),
  link_targets: () => null,
  open_with_list: () => [],
};

export async function invoke<T>(cmd: string, args?: Record<string, unknown>): Promise<T> {
  const h = HANDLERS[cmd];
  if (!h) {
    console.warn(`[tauri-mock] 구현 없는 명령: ${cmd}`, args);
    return null as T;
  }
  return h(args ?? {}) as T;
}

// ───────── 창 · 웹 뷰 · 이벤트 · 그 밖 ─────────

type Off = () => void;
const off = async (): Promise<Off> => () => {};
const noop = async () => undefined;

/** 그 밖의 창 명령은 조용히 성공한다 — 캡처 화면에서 창 상태를 바꾸는 일은 없다. */
const win = new Proxy(
  { label: "main", listen: off, onResized: off, isMaximized: async () => false, setTheme: noop, minimize: noop, toggleMaximize: noop, close: noop },
  {
    get: (t, k: string) =>
      k in t ? t[k as keyof typeof t] : (...rest: unknown[]) => {
        console.warn(`[tauri-mock] 창 명령: ${k}`, rest);
        return /^on/.test(k) ? off() : noop();
      },
  },
);

export const getCurrentWindow = () => win;
export const getCurrentWebview = () => new Proxy({ onDragDropEvent: off }, { get: (t, k: string) => (k in t ? t[k as keyof typeof t] : off) });
export const emit = async (...rest: unknown[]) => void console.debug("[tauri-mock] emit", ...rest);
export const listen = async (name: string): Promise<Off> => void console.debug("[tauri-mock] listen", name) || (() => {});
export const isTauri = () => false;
export const getVersion = async () => "0.2.0";
/** 새 판 확인 — 캡처에서는 늘 최신판. 외부 요청을 보내지 않는다. */
export const check = async () => null;
export const relaunch = async () => undefined;
