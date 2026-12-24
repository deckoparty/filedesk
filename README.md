# ray (레이)

<img src="apps/desktop/public/ray.svg" width="124" alt="덱코랜드의 파란 가오리 레이">

폴더를 고르지 않고 대화로 파일을 찾는 Windows 앱. 필요하면 기존 파일 탐색기로 전환한다. 탐색기가 하는 일(셸 메뉴 · 끌기 · 파일 작업 · 단축키)은 셸에 맡겨 그대로 하고,
화면은 Windows 모양을 따르지 않고 일의 단위(폴더 → 문서 → 판)로 새로 지었다. 문서 정리(판 묶기 · 사본 · 정본 비교 · 정리 계획)를 더한다.

![ray AI 찾기 · 예시 데이터](docs/ray-home.png)

`Ctrl+J`로 AI 찾기와 탐색기 사이를 전환한다.

탐색기 · 밝게

![ray 밝게](docs/screenshot-light.png)

어둡게

![ray 어둡게](docs/screenshot-dark.png)

## 설치

[Windows 설치 파일](https://github.com/deckoparty/ray/releases/latest/download/ray-x64-setup.exe) `ray-x64-setup.exe`를 받아 실행한다 (Windows 10 · 11, 현재 사용자에게만 깔린다 · 관리자 권한 없음).
설치 파일은 코드 서명이 없어 처음 설치할 때 SmartScreen 이 「Windows의 PC 보호」를 띄운다 — 「추가 정보」 → 「실행」.
설치한 뒤의 새 버전은 앱이 켤 때 · 한 시간마다 받아 서명(minisign)을 확인하고 깐다 (업데이트 절차는 [DEVELOPMENT.md](DEVELOPMENT.md)).

## 주요 기능

- **탐색기가 하는 일은 셸에 맡긴다** — 셸 메뉴(오른쪽 단추 · 「더 보기」) · 앱 밖 끌기 · 복사 · 이동 · 이름 바꾸기 · 휴지통 · 단축키를 그대로 쓴다. 이 앱에서 한 파일 작업은 Ctrl+Z 로 되돌린다
- **일의 단위로 지은 화면** — 폴더 → 문서 → 판. 판 관리를 켜면 한 문서가 한 줄로 묶고, 새 판 내기 · 지난 판을 「이전판」 폴더로 · 문제 문서 처리함 · 정리 계획(정본 비교 · 옮기기만 하는 정리함)을 쓴다
- **찾기** — 이름 · 메모에 조건을 섞는다 (`수정:3일` · `크기:>10MB` · `확장자:pdf` · `색:빨강` · `-제외할말`). 범위는 이 폴더 · 하위 폴더까지 · 모든 드라이브, 문서 본문까지도 찾고, 조건 · 범위는 스마트 폴더로 저장해 왼쪽에서 다시 연다
- **메모 · 색 표시** — 파일 · 폴더에 메모를 붙이고 일곱 색(빨강 ~ 회색)으로 표시한다. 찾기 조건 · 스마트 폴더 · 명령줄 · 에이전트가 같은 메모 · 색을 쓴다
- **앱 안 보기** — md · txt · log · 그림은 열면 그 칸에서 바로 보고 고친다. csv · tsv 는 표로 고치고, 엑셀 · 파워포인트 · 한글(hwp · hwpx)은 읽기만 미리 본다. 모든 보기에서 Ctrl+F · Ctrl+H
- **색인** — 고정 드라이브의 이름 · 크기 · 때를 미리 모으고 문서는 본문까지 뒤에서 천천히. **빠른 색인 서비스**(`fd-indexd` · 관리자 권한)를 깔면 몇 초 만에 색인하고 앱이 꺼져 있던 동안의 변경도 따라간다
- **탭 · 나눠 보기 · 여러 창** — 탭을 끌어 상하좌우로 네 칸까지 나눠 보고, 창 밖으로 끌면 새 창. 열어 둔 탭은 주 창이 기억한다
- **사이드바 위젯** — 이 PC(타일) · 드라이브 · 즐겨찾기 · 앱 · 연결(NAS · 공유 폴더) · 색 표시 · 스마트 폴더를 넣고 빼고 차례를 바꾼다. 「이 PC」 타일에는 마지막으로 본 뒤 새로 들어온 항목 수가 뜬다
- **기본 파일 탐색기** — 설정에서 고르면 바탕화면 · 다른 앱에서 여는 폴더 · 드라이브와 Win+E 를 ray가 연다 (이 사용자 레지스트리만 · 관리자 권한 없음 · 지우면 원래대로)
- **화면 색 · 색 구성** — 시스템 · 밝게 · 어둡게, 강조색 묶음(쪽빛 · 솔잎 · 포도 · 진달래 · 먹)과 바탕까지 바꾸는 묶음(안개 · 한지 · 바다 · 밤하늘 · 노을 · 선명)
- **에이전트 스킬 · 명령줄 `fd`** — 코딩 에이전트(Claude Code · Codex · Copilot · Gemini CLI · Cursor · OpenCode)에 스킬을 깔면 같은 판 규칙으로 파일을 다루고 위치를 모르는 파일 · 문서 본문은 색인으로 찾는다. 파일을 바꾸는 명령은 `--apply` 없이 계획만 보이고 지우기는 휴지통으로만 한다

설정 · 찾기 · 사이드바 · 앱 안 보기 · 에이전트 스킬 · 명령줄의 자세한 설명은 [FEATURES.md](FEATURES.md), 설계는 [DESIGN.md](DESIGN.md).

## 단축키 (탐색기와 같다)

| 키 | 동작 |
| - | - |
| Enter · 더블클릭 | 열기 (폴더 · 폴더 바로가기 · md · txt · csv · 엑셀 · 파워포인트 · 한글 · 그림은 앱 안에서) |
| Backspace · Alt+← / Alt+→ · Alt+↑ | 뒤로 / 앞으로 · 위로 |
| F2 · Delete | 이름 바꾸기 · 휴지통 |
| Ctrl+C · X · V · Ctrl+A | 복사 · 잘라내기 · 붙여넣기 · 모두 고르기 |
| Ctrl+Z | 이 앱에서 한 마지막 파일 작업 되돌리기 — 이름 바꾸기 · 옮기기 · 복사 · 휴지통 · 새 폴더 · 새 판 (빈 자리 오른쪽 메뉴에 무엇을 되돌릴지 보인다 · 앱을 끄면 기록이 사라진다) |
| Ctrl+Shift+N · Ctrl+Shift+C | 새 폴더 · 경로 복사 |
| Ctrl+L · Alt+D · F4 · F5 | 주소창 · 새로 고침 |
| Alt+Enter | 속성 |
| 메뉴 키 · Shift+F10 | 오른쪽 메뉴 (ray) · 셸 메뉴 — 마우스는 오른쪽 단추 · Shift+오른쪽 단추, ray 메뉴 맨 아래 「더 보기」도 셸 메뉴 |
| Ctrl+T · Ctrl+W · Ctrl+Tab · Ctrl+1~9 | 탭 — 나눠 보면 칸마다 제 탭 줄. 탭을 끌어 순서 바꾸기 · 칸 가장자리(상하좌우)에 놓아 그쪽으로 나눠 보기(네 칸까지) · 다른 칸의 탭 줄이나 가운데에 놓아 그 칸으로 옮기기 · 창 밖에 놓아 새 창 (열어 둔 탭은 주 창만 기억한다) |
| Ctrl+\ | 오른쪽으로 나누기 · 나눠 있으면 한 칸으로 모으기 (칸 사이 줄을 끌어 너비 · 높이, 두 번 누르면 반반) |
| Ctrl+H | 숨김 항목 보기 |
| Ctrl+F · Ctrl+E | 이 폴더에서 거르기 — 이름 · 메모 글 (Esc 지우기) · Shift+Enter 하위 폴더까지 찾기 |
| Tab · Shift+Tab | 찾는 중에 범위 돌리기 — 이 폴더 → 하위 폴더까지 → 모든 드라이브 (찾기 칸 · 찾은 목록 어디서나) |
| Ctrl+D | 고른 항목(없으면 지금 폴더 · 보고 있는 스마트 폴더)을 즐겨찾기에 |
| Alt+1~7 · Alt+0 | 색 표시 (빨강 · 주황 · 노랑 · 초록 · 파랑 · 보라 · 회색) · 지우기 |
| Ctrl+휠 · Ctrl+= / − | 목록 ↔ 격자 · 격자 크기 — 나눠 보면 칸마다 따로 (설정의 크기는 모든 칸에 한꺼번에) |
| Ctrl+K | 팔레트 — 자리 · 앱 · 명령 · 색 표시를 이름 몇 자(초성도)로. 앱은 Enter 로 열고 Shift+Enter 로 사이드바 「앱」에 고정 |
| Ctrl+, | 설정 |
| Ctrl+Shift+D | 판 접기 ↔ 펼치기 (문서 하나 = 한 줄 · 판 관리를 켰을 때) |
| Ctrl+M | 메모 붙이기 · 고치기 (비우면 뗀다 · Shift+Enter 줄바꿈) — 긴 메모는 올려 두면 카드로 |
| → · ← | (판이 쌓인 줄에서) 판 펼치기 · 접기 |
| 마우스 뒤로 · 앞으로 단추 · 가운데 단추 | 뒤로 · 앞으로 · (탭 · 위치에서) 새 탭 / 닫기 |

끌어다 놓기는 탐색기 규칙을 따른다 — 같은 드라이브는 이동 · 다른 드라이브는 복사 · Ctrl 복사 · Shift 이동.

## 개발

Tauri 2 + React 19(bun · Vite) 화면과 Rust 작업 공간(크레이트 여섯 · 앱). 셸 연동이 Windows API 라 빌드 · 실행 · 앱 시험은 Windows 에서 한다.

```
cd apps/desktop
bun install
bun tauri dev                  # 개발 (화면 고치면 바로 반영)
bun tauri build --no-bundle    # 실행 파일: target/release/filedesk.exe
```

- **시험** — GitHub Actions(`.github/workflows/release.yml`)가 PR · main 에서 `bun run build` 와 `cargo test --workspace` 를 Windows 에서 돌린다. 배포판을 띄워 조작하는 앱 시험(`apps/desktop/e2e/`) · 큰 폴더 성능 측정 · 릴리스 전 사람이 보는 목록이 따로 있다
- **릴리스** — `tauri.conf.json` 의 `version` 을 올리고 `CHANGELOG.md` 에 `## <판>` 구획을 쓴 뒤 `v<판>` 태그를 밀면 Actions 가 서명한 설치 파일(NSIS) · `latest.json` 을 릴리스에 올린다. 설치 파일로 깐 앱은 켤 때 · 한 시간마다 그것을 보고 새 버전을 받는다
- **README 스크린샷** — `node apps/desktop/scripts/screenshots/capture.mjs` (Vite 개발 서버에 화면을 띄우고 Playwright 로 찍는다 · Windows 없이도 된다)

시험 목록 · 수동 점검 · 업데이트 절차 · 함정 표는 [DEVELOPMENT.md](DEVELOPMENT.md).

## 구조

| 경로 | 무엇 |
| - | - |
| `crates/fd-core` | 셸에 기대지 않는 것 — 목록 · 문서 이름 읽기(`docname`) · 문서 묶기(`docs`) · 새 판 계획(`edition`) · 메모 · 색(`memo`) · 찾기(`search`) · 스킬(`skill`) |
| `crates/fd-shell` | Windows 셸 연동 — 오른쪽 메뉴 · 끌기 · IFileOperation · 아이콘 · 위치 |
| `crates/fd-cli` | `fd` 명령줄. 화면과 같은 조회 · 작업을 JSON 으로 (에이전트 창구) |
| `crates/fd-index` | 이름 색인 — 볼륨별 표 · 스냅숏 · 조건 찾기 · 훑기 · 감시 · 앱 안 엔진 · 서비스와 주고받는 파이프 규약 |
| `crates/fd-indexd` | 빠른 색인 서비스 (관리자) — NTFS MFT 읽기 · USN 저널 · 이름 파이프 · 설치 · 지우기. 앱은 이것을 끌어 쓰지 않고 UAC 로 띄우기만 한다 |
| `crates/fd-content` | 본문 색인 — tantivy · 두 글자 조각 · 뒤에서 채우는 일감 줄 (사용자 권한) |
| `skills/filedesk` | 에이전트 스킬 본문 — `fd skill install` 이 fd.exe 경로를 넣어 에이전트마다 설치한다 |
| `apps/desktop` | Tauri 2 + React 화면 (`src/`) · 배포판 앱 시험 (`e2e/`) · README 스크린샷 도구 (`scripts/screenshots/`) |

## 문서

- [FEATURES.md](FEATURES.md) — 기능 상세 (설정 · 찾기 · 사이드바 · 앱 안 보기 · 기본 파일 탐색기 · 에이전트 스킬 · 명령줄 `fd`)
- [DEVELOPMENT.md](DEVELOPMENT.md) — 개발 노트 (시험 · 수동 점검 · 릴리스 · 업데이트 · 아이콘 · 함정)
- [DESIGN.md](DESIGN.md) — 설계
- [TERMS.md](TERMS.md) — 화면 용어표. 화면 글자의 용어는 여기 한 곳에서 정한다 — 새 글자를 넣을 때 먼저 본다
- [CHANGELOG.md](CHANGELOG.md) — 바뀐 내용 (판마다 한 구획 · 릴리스 노트)
