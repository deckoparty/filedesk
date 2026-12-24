// README 스크린샷 — Vite 개발 서버에 화면(apps/desktop)을 띄우고 Playwright 로 찍는다. Windows 빌드 · 실행이 없어도 된다 (macOS · Linux).
//
//   node apps/desktop/scripts/screenshots/capture.mjs [출력 폴더=docs]
//   SHOTS_BROWSER=<chromium 실행 파일>  (선택 · playwright-core 가 찾지 못할 브라우저를 직접 가리킨다)
//
// ⚠ 화면의 폴더 · 파일 · 메모 · 색 표시는 tauri-mock.ts 의 합성 데이터다 — 실제 디스크 · Windows 셸을 건드리지 않는다.
//   Tauri 명령(invoke) · 창 · 이벤트는 가짜로 바뀌고(vite.config.ts alias), 셸 아이콘은 가져올 수 없어 아이콘 모양을 filedesk 그림으로 둔다.
//   창 틀(최소화 · 최대화 · 닫기)까지 화면 코드가 그리므로 페이지 전체가 곧 앱 창이다 (tauri.conf.json 기본 1280×800, 2배율).
//
// 요구: apps/desktop 에 bun install 이 끝나 있어야 한다. 처음 켤 때 Vite 가 의존성을 미리 묶으니 두 번째 판이 더 빠르다.
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { chromium } from "playwright-core";

const ROOT = resolve(import.meta.dirname, "../../../..");
const APP = join(ROOT, "apps", "desktop");
const OUT = resolve(process.argv[2] ?? join(ROOT, "docs"));
const PORT = 5181;
const URL_ = `http://localhost:${PORT}/scripts/screenshots/shots.html`;
const SIZE = { width: 1280, height: 800 };
mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function startVite() {
  const bin = join(APP, "node_modules", "vite", "bin", "vite.js");
  const proc = spawn(process.execPath, [bin, "--config", "scripts/screenshots/vite.config.ts"], { cwd: APP, stdio: ["ignore", "pipe", "pipe"] });
  let log = "";
  proc.stdout.on("data", (d) => (log += d));
  proc.stderr.on("data", (d) => (log += d));
  for (let i = 0; i < 150; i++) {
    if (proc.exitCode != null) throw new Error(`Vite 가 꺼졌다:\n${log}`);
    try {
      const r = await fetch(URL_);
      if (r.ok) return { proc, log: () => log };
    } catch {}
    await sleep(200);
  }
  proc.kill();
  throw new Error(`Vite 가 준비되지 않았다:\n${log}`);
}

async function launch() {
  const exe = process.env.SHOTS_BROWSER;
  const tries = exe ? [{ executablePath: exe }] : [{}, { channel: "chrome" }];
  let last;
  for (const opt of tries) {
    try {
      return await chromium.launch({ headless: true, ...opt });
    } catch (e) {
      last = e;
    }
  }
  throw new Error(`브라우저를 못 찾았다 — SHOTS_BROWSER 로 chromium 실행 파일을 가리킨다.\n${last}`);
}

async function shot(browser, theme) {
  const ctx = await browser.newContext({ viewport: SIZE, deviceScaleFactor: 2, locale: "ko-KR", timezoneId: "Asia/Seoul", colorScheme: theme });
  // main.tsx 가 설정을 읽기 전에 localStorage 의 화면 색을 입힌다 — 가짜 load_settings 도 같은 값을 돌려준다.
  await ctx.addInitScript((t) => localStorage.setItem("theme", t), theme);
  const page = await ctx.newPage();
  page.on("console", (m) => {
    const t = m.text();
    if (m.type() === "error" || m.type() === "warning" || t.includes("[tauri-mock]")) console.log(`  [${theme}] ${m.type()}: ${t}`);
  });
  page.on("pageerror", (e) => console.log(`  [${theme}] pageerror: ${e.message}`));
  await page.goto(URL_, { waitUntil: "load" });
  await page.getByTitle("파일 탐색기 (Ctrl+J)").click();
  await page.waitForFunction(() => document.querySelectorAll("section.pane:not([hidden]) .row").length >= 10, null, { timeout: 30000 });
  await page.evaluate(() => document.fonts.ready);
  await sleep(400);
  // 한 줄을 골라 두어 고른 줄 · 색 점 · 메모 단추가 보이게 — 마우스는 칸 밖으로.
  const pane = page.locator("section.pane:not([hidden])").first();
  await pane.locator(".row").nth(5).click();
  await page.mouse.move(SIZE.width - 8, SIZE.height - 8);
  await sleep(300);
  const file = join(OUT, `screenshot-${theme}.png`);
  await page.screenshot({ path: file });
  await ctx.close();
  return file;
}

let vite;
let browser;
try {
  vite = await startVite();
  browser = await launch();
  for (const theme of ["light", "dark"]) console.log(`찍음: ${await shot(browser, theme)}`);
} finally {
  await browser?.close().catch(() => {});
  vite?.proc.kill();
}
