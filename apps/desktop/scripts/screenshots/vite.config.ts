// README 스크린샷용 Vite 설정 — `@tauri-apps/*` 모듈을 tauri-mock.ts 로 바꿔 화면만 브라우저에 그린다.
//   bunx vite --config scripts/screenshots/vite.config.ts   (apps/desktop 에서)
//   열리는 주소: http://localhost:5181/scripts/screenshots/shots.html?theme=light|dark
// 쓰는 법 · 합성 데이터 주의는 capture.mjs · tauri-mock.ts 머리에 있다. 평소 개발 서버(bun run dev)는 이 설정을 쓰지 않는다.
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const mock = fileURLToPath(new URL("./tauri-mock.ts", import.meta.url));
const fake = [
  "@tauri-apps/api/core",
  "@tauri-apps/api/event",
  "@tauri-apps/api/window",
  "@tauri-apps/api/webview",
  "@tauri-apps/api/app",
  "@tauri-apps/plugin-updater",
  "@tauri-apps/plugin-process",
].map((m) => ({ find: new RegExp(`^${m.replaceAll(".", "\\.")}$`), replacement: mock }));

export default defineConfig({
  plugins: [react()],
  resolve: { alias: fake },
  clearScreen: false,
  // vite.config.ts 의 5180 과 겹치지 않게 5181.
  server: { port: 5181, strictPort: true },
  build: { target: "es2022" },
});
