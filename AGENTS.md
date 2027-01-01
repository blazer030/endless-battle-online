# Endless Battle Online（EBO）

現代奇幻風的單人放置 RPG，WOG 4.5 的單機翻新版。後端是 .NET 10 Web API，前端是 React。

- 這份 `AGENTS.md` 是所有 AI 工具共用的專案規則；`CLAUDE.md` 只引用它。
- 規格與變更：`docs/spectra/`（主規格在 `specs/`，進行中的變更在 `changes/`）；新功能、規則調整、重構都走 Spectra，見「開發流程」
- 導入 Spectra 前的文件（只當參考，不再新增）：
  - 設計文件：`docs/superpowers/specs/2026-10-21-wog-remake-design.md`（v2）；v1 設計文件見 v2 §0 所指的檔案（技術架構 §6 仍有效，其餘作廢）
  - 裁定彙整：`docs/superpowers/specs/2026-10-22-wog-remake-rulings.md`（各計畫的〔裁定〕與 Claude 的判斷／設計／簡化、明確不做）；要推翻或調整舊規則先查這裡，新的決策寫進變更的 `design.md`
  - 實作計畫：`docs/superpowers/plans/`（計畫 1～11）
- 延後項目：`docs/superpowers/specs/2026-10-23-deferred-backlog.md`（計畫 10 結束時仍未處理的項目，做完就刪掉那一條）
- 研究與內容總表：`docs/research/README.md`；美術規格：`docs/art/README.md`

## 結構

- `backend/EndlessBattle.Domain` — 遊戲規則：戰鬥、冒險、內容定義。純 C#，零依賴。
- `backend/EndlessBattle.Application` — 用例與介面（Repository、時鐘、亂數、遊戲內容）。
- `backend/EndlessBattle.Infrastructure` — EF Core（Database-First）、內容載入、介面實作。
- `backend/EndlessBattle.Api` — Minimal API、JWT、OpenAPI。
  - `Endpoints/Admin/` — admin API（`/admin/...`），見「admin」。
- `backend/EndlessBattle.Tests` — xUnit v3；需要資料庫的測試用 Testcontainers。
- `backend/db/ddl`、`backend/db/dml` — Flyway migration。
- `backend/content` — 遊戲內容 JSON；怪物在哪個地點、分區與幾級遇到寫在 `encounters.json`。
- `backend/content-draft` — admin 的內容草稿（git 忽略；發布後刪除）。
- `backend/openapi` — `dotnet build` 產生的 OpenAPI 文件（進 git；`check.sh` 會擋下過期的文件與 `schema.ts`）。
- `backend/Dockerfile`、`frontend/Dockerfile`、`frontend/nginx.conf` — `docker compose --profile app` 用的映像。
- `frontend` — Vite + React 19 + TypeScript，pnpm 管理。
  - `src/api` — API client；`schema.ts` 由 `pnpm generate:api` 產生。
  - `src/game` — 遊戲狀態與播放模型，純 TypeScript。
  - `src/motion/timings.ts` — 動畫時長、輪詢間隔等常數。
  - `src/render` — 內容圖查找（`contentAssets.ts`）、立繪擺放、行進背景與技能特效的繪製資料。
  - `src/ui` — React 畫面與 `theme.css`。
  - `src/ui/kit` — 共用元件（按鈕、頂列、面板、分頁、標籤、滑桿、對話框等），新頁面與改版頁面用這裡的；`pnpm storybook` 可以逐個看。
  - `src/test/setup.ts` — Vitest＋Testing Library 設定。
- `admin` — 內容後台，Vite + React + TypeScript + Refine + Ant Design，pnpm 管理；獨立專案，不與 `frontend` 共用套件。
- `tools/assets` — 圖片匯入工具（TypeScript、sharp），pnpm 管理；獨立專案。內容圖轉檔、上傳 R2、維護清單，見 `docs/art/README.md`。
- `tools/content-sheet` — 遊戲內容與試算表（.xlsx）互轉（TypeScript、exceljs），pnpm 管理；獨立專案。試算表只是查閱與批次修改用的副本，正式內容仍是 `backend/content/*.json`。
- `balance` — 數值平衡的 Lean 4 專案（公式、數值規則與證明）；獨立專案，遊戲執行時不會用到。跟 `backend/balance-baseline`（平衡報告的基準數據）是兩回事。

## 硬規則

1. 遊戲規則只寫在 Domain；Api 不做遊戲計算。
2. Domain 沒有任何 PackageReference 或 ProjectReference；Application 只引用 Domain 與 `Microsoft.Extensions.DependencyInjection.Abstractions`。
3. 資料表結構只由 Flyway migration 決定，不使用 EF Core Migrations。
   - 檔名 `V<9 位數>__<小寫英文與底線>.sql`，ddl 與 dml 共用一條版本號序列。
   - 已 commit 的 migration 不得修改，要改就新增版本。
   - migration 要用 `DROP TABLE`、`DROP VIEW`、`DROP DATABASE`、`TRUNCATE` 時，每次都要先問使用者這次可不可以用，同意才能用；同意只算當次。
4. `EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs` 與 `Persistence/Models/*.cs` 由 `scripts/scaffold-db.sh` 產生，**不得手改**；擴充寫在 `*.Partial.cs`。
5. scaffold 產生的 model 只在 Infrastructure 使用，Application 與 Domain 只看見 Domain 型別。
6. 遊戲內容只放 `backend/content/*.json`，資料庫只存玩家狀態；測試用 `EndlessBattle.Tests/TestContent/`。內容圖（道具、怪物、技能、職業立繪、戰鬥背景）放 Cloudflare R2，清單在 `frontend/src/assets/content-manifest.json`，只用 `tools/assets` 的指令（`import`、`remeasure`）更新。
7. 時間一律 UTC；資料庫時間欄位用 `DATETIME(6)`。

### 遊戲前端（`frontend`）

以下只適用於遊戲前端 `frontend`，不適用於 `admin`。

新頁面與改版頁面的介面（色票、字級、元件、對話頁面的做法）照根目錄的 `DESIGN.md`；下面第 3、4 條的顏色變數與字型是舊頁面在用的，還沒改版的頁面照舊。

1. TypeScript `strict`，禁用 `any`。
2. 手機直式優先。每個畫面都排在寬 390、高 624～780 的舞台上，由 `StageFrame` 依視窗縮放：高寬比 1.6～2.0 時舞台高度伸縮、剛好填滿；比 2.0 細長時高停在 780、照寬度縮放；比 1.6 扁（例如電腦）時舞台盡量拉高——舞台高＝視窗高限 624～780、倍率＝視窗高／舞台高（比 624 矮才縮小），不設倍率上限；舞台置中、舞台外鋪共用背景 `--stage-backdrop`，畫面不得畫到舞台外。基準尺寸下內文 ≥ 13px、小標籤 ≥ 11px。360～430 寬不得出現整頁捲動，超出區域的清單在區域內捲動。
   - 例外：公開的遊戲資訊頁（`/info` 開頭的路徑）是一般響應式網頁，不放在舞台上、不由 `StageFrame` 縮放，寬 768 以上是電腦版、以下是手機版；字級下限（內文 ≥ 13px、小標籤 ≥ 11px）照舊。
3. 顏色只定義在 `src/ui/theme.css` 的 CSS 變數，其他地方不得寫死色碼。
   - 頁面底色變數：`--bg-top`、`--bg-bottom`、`--text`（`body` 的底色與文字）、`--white`。
   - 畫面色彩變數：`--paper`、`--paper-light`、`--ink`、`--umber-deep`、`--umber`、`--umber-mid`、`--umber-faded`、`--wood`、`--wood-deep`、`--seal-red`、`--error-red`、`--brass`、`--amber`；陰影與壓暗用 RGB 三元組 `--shade-rgb`、`--umber-rgb`、`--glow-rgb`、`--ink-rgb`、`--night-rgb`（`rgb(var(--shade-rgb) / .55)`）；舞台外背景 `--stage-backdrop`。
   - 字型變數：`--font-ui`、`--font-serif`、`--font-number`、`--font-script`。
   - 新頁面與共用元件的顏色用 `theme.css` 的八組色票（`--color-<組>-<階>`）與對應的 Tailwind 類別，不寫死色碼、不用上面舊的畫面色彩變數；舊頁面照舊。
4. 字型（Google Fonts）：介面用 Noto Sans TC 400／500／700／900；標題用 Noto Serif TC 700／900（中文）與 Cinzel 500／700（拉丁與數字），新畫面的英文副標用 Great Vibes；妖怪名牌用 Noto Serif TC 700。
5. 遊戲狀態只存在 `src/game/` 的純 TS 物件；React state 不持有權威狀態。`src/game/` 不得 import React 或 `src/api/` 以外的瀏覽器 API。
6. 動畫時長、輪詢間隔等常數集中在 `src/motion/timings.ts`。
7. 內容圖只透過 `src/render/contentAssets.ts` 的查找函式取得，缺圖或載入失敗時顯示該類佔位圖（`src/assets/placeholders/`），戰鬥圖兩類（`job-battle-sprites`、`monster-battle-sprites`）則顯示通用戰鬥圖（`src/assets/adventure/generic-*-battle-sprite`）；設計素材（UI、場景、NPC）放 `src/assets/<分類>/`。規格、匯入流程與提示詞見 `docs/art/README.md`。
8. `src/api/schema.ts` 是產生檔，不得手改。

### admin

1. 遊戲 API 走 `/api/...`，admin API 一律走 `/admin/...`；admin endpoint 只放 `backend/EndlessBattle.Api/Endpoints/Admin/`，全部掛在同一個 `/admin` 群組下，遊戲 endpoint 不得放進這個群組。
2. admin 路由只在設定 `Admin:Enabled` 為 `true` 時註冊；`appsettings.json` 預設 `false`，只有 `appsettings.Development.json` 打開。
3. OpenAPI 分兩份：遊戲用 `v1`（不含 `/admin/` 路徑），admin 用 `admin`。
4. admin 的計算（例如平衡報告）寫在 Application 與 Domain，admin endpoint 只負責呼叫。
5. admin 改內容只寫草稿（`Admin:DraftDirectory`）；只有「發布」會寫入正式內容 `backend/content/`。
6. `admin/src/api/schema.ts` 是產生檔，不得手改。

## 指令

- `./scripts/check.sh` — SQL 檢查、compose 設定驗證（需要 `jq`）、API 文件與型別是否最新、後端 build（警告視為錯誤）與測試、前端、admin、`tools/assets` 與 `tools/content-sheet` 的 `pnpm check`。提交前必須通過，以 exit code 判斷。
- `./scripts/check-api-types-test.sh` — 測試 API 文件與型別的檢查本身；會重複建置，`check.sh` 只在那兩支腳本有改動時才跑。
- `docker compose up -d` — 啟動 MySQL 8.4 並用 Flyway 套用 migration（開發用，只有這兩個服務）。第一次先 `cp .env.example .env`：compose 沒有 `EBO_JWT_SIGNING_KEY` 會拒絕啟動，不會退回公開的預設值。
- `./scripts/scaffold-db.sh` — 從資料庫重新產生 EF Core model。
- `./scripts/check-test-rules.sh` — 檢查測試檔有沒有不該出現的寫法（例如讀正式內容 `backend/content`）。規則列在 `scripts/test-rules.tsv`，一列一條；發現別種不適合寫進測試的東西就加一列，寫檔時 hook 也會照這份擋。
- `./scripts/clean-test-containers.sh` — 刪除測試殘留的 MySQL 容器（只刪 label `ebo.tests=true` 的）。
- `cd backend && dotnet run --project EndlessBattle.Api` — 啟動 API。
- `cd backend && dotnet test --filter-class "*SeededRandomTests"` — 只跑特定測試類別（xUnit v3 on Microsoft.Testing.Platform）。
- `cd frontend && pnpm dev` — 啟動前端（`/api`、`/openapi` proxy 到 `http://localhost:5062`；`host: true`，同一個 Wi-Fi 的手機可連）。
- `cd frontend && pnpm check` — eslint、prettier 檢查、`tsc -b`、vitest。
- `cd frontend && pnpm storybook` — 啟動 Storybook（`http://localhost:6006`），看 `src/ui/kit` 的共用元件。
- `cd frontend && pnpm generate:api` — 從 `backend/openapi/EndlessBattle.Api.json`（`dotnet build` 時產生）重新產生 `src/api/schema.ts`，不用啟動 API。
- `cd admin && pnpm dev` — 啟動內容後台（`http://localhost:5174`；`/admin`、`/openapi` proxy 到 `http://localhost:5062`，API 要以 Development 執行才有 admin 路由）。
- `cd admin && pnpm check` — admin 的 eslint、prettier 檢查、`tsc -b`、vitest。
- `cd admin && pnpm generate:api` — 從 `backend/openapi/EndlessBattle.Api_admin.json` 重新產生 `admin/src/api/schema.ts`，不用啟動 API。
- `cd balance && lake build` — 建置並檢查數值平衡的 Lean 專案（需要 elan；`check.sh` 不會跑這個）。
- `cd balance && lake exe matchups` — 讀 `backend/content`，印出各職業在各地點只用普通攻擊時打倒怪物要幾下、能撐幾下（不含技能；裸裝與商店裝備各一份）。

需要資料庫的測試依賴 Docker 執行中；卡在 MySQL 啟動時先跑 `scripts/clean-test-containers.sh`。

## 用到才載入的做法

下面這些不常用，細節放在 `.claude/skills/<名稱>/SKILL.md`，做到時先讀：Claude Code 當 skill 載入，其他工具直接讀那個檔。

- 匯入、重量、列出圖片（`tools/assets` 的 `import`、`remeasure`、`missing`、`design`）→ `ebo-assets`
- 遊戲內容與試算表互轉（`tools/content-sheet`）→ `ebo-content-sheet`
- 用 Docker 跑整個遊戲、`smoke-compose.sh`、部署到 NAS → `ebo-deploy`
- 新增 migration、重新產生 EF Core model → `ebo-db-change`
- 發版（git flow）→ `ebo-release`

Claude Code 另有 hook 替硬規則把關（`.claude/hooks/`；其他工具沒有 hook，要自己遵守，最後由 `check.sh` 與審查把關）：手改產生檔、改已 commit 的 migration、手改內容圖清單、測試檔寫進 `scripts/test-rules.tsv` 禁止的寫法、印出金鑰檔內容、背景跑 `check.sh` 又接會蓋掉 exit code 的指令，都會被擋下；改完 `.spectra/todos.json` 會檢查格式（每筆六個欄位、`created_at` 是整數），不對就要求馬上修，而且要改它之前（加、刪、標完成）會先問使用者；migration 出現 `DROP`／`TRUNCATE` 會先問使用者。

## 開發流程

有行為或規則變動（新功能、規則調整、重構）都走 Spectra，先寫變更、再寫程式；部署、compose、工具設定、換圖改字這類沒有規格變動的直接改並驗證。

- 一個變更是 `docs/spectra/changes/<名稱>/` 下的四種文件：`proposal.md`（為什麼、改什麼、影響）、`design.md`（決定與實作約定）、`specs/<規格名稱>/spec.md`（規格差異，`## ADDED Requirements`／`## MODIFIED Requirements`／`## REMOVED Requirements`，MODIFIED 要放整條條文）、`tasks.md`（可勾選的任務）。
- 順序：discuss（需求不清楚才做）→ propose → apply ⇄ ingest（需求中途改變）→ verify／review → archive。封存時規格差異才套進主規格 `docs/spectra/specs/`，不要直接改主規格。
- CLI：`spectra new change <名稱>`、`spectra new artifact <proposal|design|tasks|spec <規格名稱>> --change <名稱> --stdin`、`spectra analyze <名稱>`、`spectra validate <名稱>`、`spectra archive <名稱>`。
- Claude Code 用 `/spectra-*` skill（`CLAUDE.md` 的 Spectra 區塊）；其他工具照 `.claude/skills/spectra-<步驟>/SKILL.md` 的步驟做，或至少在 PR 裡附上變更的四種文件。
- 與其他流程 skill（superpowers 的 brainstorming、writing-plans、executing-plans、subagent-driven-development、requesting-code-review、systematic-debugging、finishing-a-development-branch）重疊時用 Spectra 的。
- 設計畫布的工作（`ebo-canvas` skill）不走 Spectra。
- 延後要做的事記在 `.spectra/todos.json`（進 git；`.spectra/` 其餘是本機資料，不進 git）。
- `CLAUDE.md` 裡 `SPECTRA:START`～`SPECTRA:END` 之間由 Spectra 產生、會被覆寫，專案規則寫在這份 `AGENTS.md`。

## 慣例

- 程式碼註解用中文，非必要不寫。
- 命名用完整字詞，不縮寫。
