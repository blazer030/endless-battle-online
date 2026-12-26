## Context

遊戲前端每一頁各自寫 CSS（`frontend/src/ui/<頁>/*.css`），顏色來自 `frontend/src/ui/theme.css` 的舊變數（紙、墨、木頭）。使用者在設計 session 定案全遊戲換成同一套 UI：八組色票、Tailwind 的寫法、Storybook 當展示頁；九個 NPC 頁與角色頁的新稿都以這套元件畫成。前端目前沒有 Tailwind、沒有共用元件目錄、沒有 Storybook。

現況查過的事實：
- `frontend/src/ui/theme.css` 的全域規則只有 `box-sizing`、`body`、`input, textarea` 的選字與 `#root`；沒有針對 `button`、標題、圖片的全域樣式。
- 字型（Noto Sans TC、Noto Serif TC、Cinzel、Great Vibes）在 `frontend/index.html` 用 Google Fonts 載入；`theme.css` 已有 `--font-ui`、`--font-serif`、`--font-number`。
- `frontend/src/ui/theme.test.ts` 讀 `theme.css` 原文，用正則 `--名稱: #六碼;` 比對舊變數。
- 版本（2026-12-26 查 npm 的宣告，沒有安裝試跑）：`tailwindcss` 與 `@tailwindcss/vite` 4.3.5（peer 含 Vite 8）；`storybook` 與 `@storybook/react-vite` 11.1.0（peer 含 Vite 8、React 19、TypeScript 6）。專案是 Vite 8.3、React 19.3、TypeScript 6.0。

硬規則：
- 遊戲前端第 3 條「顏色只定義在 `theme.css`」：色票寫進 `theme.css`，元件不寫死色碼。`Palette`（Pixi）只對應頁面底色四個變數，不受影響。
- 第 2 條舞台 390×624～780：元件尺寸都是舞台上的 px。
- 第 5 條：元件不持有遊戲狀態，值與事件都由呼叫端給。
- 第 8 條：設計素材放 `frontend/src/assets/<分類>/`；`grain` 用 `tools/assets` 的 `design` 指令放進 `ui` 分類。
- 內容檔、資料表、scaffold 產生檔、`schema.ts`、admin 路由：不涉及。

## Design Source

- 來源：EBO-design 的交接筆記「共用 UI 色票與 Tailwind」（2026-12-26）與元件文件；板子是「EBO 畫面 Redesign」共用元件頁 UiParts，會動的樣子看「EBO 設計」試做頁 InnTalk、SmithTalk。
- 快取：`.spectra/design-cache/ui-kit-foundation/`
  - `design-ui-tokens-tailwind-2026-12-26.md`（色票全表與元件規格，**以這份為準**）
  - `components.md`、`tokens.css`（色票的 `@theme` 原文）、`grain.webp`
  - `UiParts.dc.html`、`InnTalk.dc.html`、`SmithTalk.dc.html`（對照外觀與動態）
- 色票：八組的每一階照 `tokens.css` 原樣寫入，另補 `--color-black: #000`。

主要數值（px；顏色是色票名）：

| 元件 | 數值 |
| --- | --- |
| 紙紋按鈕 | 高 44、左右 14、圖示與字間距 6、serif 700 16、字距 .06em；四角斜切 8；兩層 `clip-path`：外層填邊框色、內層內縮 1 填底色＋`grain`（寬 125 重複），內層切角 7.4 |
| 按鈕顏色（平常／滑過／按下／字／邊框） | 主要 primary-600／500／700／secondary-50／primary-900；次要 secondary-100／50／200／secondary-900／secondary-700；金色 tertiary-300／200／400／tertiary-900／tertiary-800；危險 error-600／500／700／secondary-50／error-900；停用 grey-200／字 grey-400／邊框 grey-400 |
| 按鈕陰影與按下 | `drop-shadow(0 2px 2px secondary-900/.35)`；按下位移 1、陰影 `0 1px 1px`；停用沒有回饋 |
| 圓鈕 | 直徑 36、可按 44、`grain`＋1 內框線 secondary-700、線條圖示 16 粗 2.2、顏色同次要 |
| 按鈕裡的金額 | 錢袋 20＋sans 700 15、間距 5 |
| 返回 | 沒有底；箭頭 16＋serif 700 16、間距 6、高 44；按下透明度 .6；左右邊距 12、上 8 |
| 金錢膠囊 | 高 28、圓角 14、底 black/.55、左 8 右 12、sans 700 15、錢袋 20 |
| 場景上緣漸層 | 高 110，black .5 → .42（45%）→ .18（75%）→ 0 |
| 面板 | 左右 8、上 60、最高到離底 8；圓角 10、底 black/.7、字 secondary-50；標題列高 52、左右 14、serif 700 18；出現：透明度＋位移 12、.2s |
| 面板按鈕 | 高 32（可按 44）、左右 12、圓角 6、sans 14；一般底 secondary-50/.16、滑過 .24、按下 .32；主要 primary-600／500／700、字 700；停用底 secondary-50/.07、字 grey-500 |
| 底列 | 高 54、左右 10、上緣 1 secondary-50/.18；左邊一行字 14，原因用 error-300；按鈕高 44、最窄 168、serif 700 16 |
| 分頁 | 高 44、平均分配、每個最寬 72、sans 15；沒選 500 secondary-200；選中 700 secondary-50＋底線 3 tertiary-300（左右各內縮 8）；整列下緣 1 secondary-50/.18；按下透明度 .7；停用透明度 .35 |
| 等級列 | 每格高 44；選中 secondary-50 底＋secondary-900 字 |
| 等級標籤 | primary-600 底、secondary-50 字、number 700 11、內距 1×8、圓角 3 |
| 狀態標籤 | primary-600 底、sans 700 11、內距 4×6、圓角 2 |
| 能力標籤 | 字 12／500、圓角 3、底 secondary-50/.12、內距 0×7、行高 17；字 secondary-50；數值 700、與名稱距 5，正 success-200、負 error-300 |
| 條件標籤 | 內框線 1 secondary-50/.32、沒有底、內距 0×6、行高 16、字 secondary-200；沒達到：字與框線 error-300 |
| 滑桿 | 可按高 44、軌道 8 圓角 4 底 secondary-50/.22、握把 22（secondary-100＋1 secondary-700 內框線）、拖住放大 1.18；握把中心在左右各內縮 11 的範圍；填色由呼叫端選：HP error-500、SP info-600、數量 primary-400 |
| 進度條 | 高 4、圓角 2、底 secondary-50/.28、填 tertiary-300 |
| 對話框 | 左右下各 8、高 134、內距 24、圓角 18；底 tertiary-50＋`grain`（寬 230 重複）；外框 1 secondary-700；內框線離邊 5、1 tertiary-300、圓角 13；陰影 `0 2px 4px secondary-900/.45`；內文 sans 15 行高 1.65、最多兩行 |
| 名牌 | 左 18、上 −17、高 30、左右 20、serif 700 14；兩層切角 6、底 tertiary-300、邊框 tertiary-900 |
| 結果行 | 圖示 20＋serif 700 17；成功 success-600 打勾、失敗 error-500 驚嘆號、警告 tertiary-700 驚嘆號；失敗時對話框左右晃 .36s（7、6、3） |
| 選項 | 靠右 16、離底 164、寬 150、間距 12（紙紋按鈕） |
| 前層 | 遮罩 secondary-900/.6（.2s）；整層一起淡入淡出 .14s，子元素只位移 .24s（立繪左 28、對話框下 18、選項右 16）；選項切換用 `visibility` |

表上沒有的數值看快取的筆記；筆記也沒寫的，停下來問，不要自己補。

## Goals / Non-Goals

**Goals:**

- Tailwind 進前端，現有頁面的外觀一點都不變。
- 八組色票成為新元件唯一的顏色來源。
- 做出每個 NPC 頁都會用到的第一批元件，行為有測試、外觀照設計稿。
- 有一個本機的展示頁，看得到每個元件的每種狀態。

**Non-Goals:**

- 不換任何現有頁面；不刪舊變數與舊樣式。
- 各頁專屬的元件、一般彈窗、資訊訊息：之後各自的變更做。
- 不決定哪個動作用哪種按鈕。
- 展示頁不部署、不進 Docker 映像、不放進 `check.sh` 的建置（`check.sh` 只透過 `pnpm check` 檢查故事檔的型別與 lint）。

## Decisions

### 只載 Tailwind 的 theme 與 utilities，不載 Preflight

樣式入口照 Tailwind 4 的分開匯入寫法：宣告層的順序，再匯入 `tailwindcss/theme.css` 與 `tailwindcss/utilities.css`，不匯入 `preflight.css`；Vite 外掛用 `@tailwindcss/vite`。理由：Preflight 會重設全站的按鈕、標題、圖片，舊頁面會一起變。確切語法以 Tailwind 4.3 的官方文件為準，實作時先查文件再寫，不要憑記憶。

沒有 Preflight，`<button>` 會帶瀏覽器預設的邊框與底色：共用元件自己用 utilities 把它清掉（邊框、底色、字型、內距）。

不採用「載 Preflight 再把舊頁面修回來」：舊頁面有二十幾個，風險與工作量都不值得。

### 色票寫在 theme.css 的 @theme static

`theme.css` 加一段 `@theme static { --color-*: initial; … }`，內容照快取的 `tokens.css`，另加 `--color-black: #000`。`static` 讓每一階都輸出成 CSS 變數，就算還沒有元件用到；`--color-*: initial` 關掉內建顏色，寫 `bg-red-500` 不會產生樣式。舊變數原樣留在 `:root`。

字型不放進 Tailwind 的 `--font-*`：`theme.css` 已經有 `--font-ui`、`--font-serif`、`--font-number`，名稱會跟 Tailwind 的主題變數撞在一起（未分層的 `:root` 會蓋過主題層）。元件用任意值類別引用現有變數（例如 `font-[family-name:var(--font-serif)]`），或在 `@theme` 用不同名稱對應；由實作決定哪一種，原則是不改現有變數的值。

`theme.test.ts` 的正則會讀到新的 `--color-…` 宣告：舊變數的比對不能壞，另外加一條比對色票代表值的測試（規格「Colour tokens」）。

### 共用元件只用 utilities，不跟舊 class 混用

專案現有的 CSS 都沒有放進 `@layer`，未分層的規則會贏過 Tailwind 的 utilities。所以：
- `frontend/src/ui/kit/` 的元件只用 utilities 與 kit 自己的樣式，不套任何舊 class。
- utilities 寫不出來的部分（兩層 `clip-path` 的切角邊框、紙紋、晃動的 keyframes）寫在 kit 自己的樣式檔，放進 `@layer components`，顏色一律用色票變數（`var(--color-primary-900)`），不寫色碼。
- kit 的樣式不得選到 kit 以外的元素（規格「Existing screens keep their look」）。

### 元件放 frontend/src/ui/kit，值與事件由呼叫端給

一個元件一個檔，連同它的測試與故事檔：`Button`、`RoundButton`、`BackButton`、`MoneyPill`、`Panel`（含標題列與底列）、`PanelButton`、`Tabs`、`LevelRow`、`LevelTag`、`StatusTag`、`StatTag`、`RequirementTag`、`Slider`、`ProgressBar`、`DialogueBox`、`TalkLayer`。命名用完整字詞。元件不讀遊戲狀態、不呼叫 API；選中的值、能不能按、原因文字都是 props。

「選中的分頁變空就跳到第一個有東西的」做在 `Tabs`：它回報新的選擇，實際的值仍由呼叫端持有。

金額的千分位用現有的格式化函式（實作時先找 `frontend/src` 現有的，沒有才加在 kit）。

### 動態時間集中在 timings.ts

遊戲前端第 7 條：面板出現 .2s、前層淡入 .14s、位移 .24s、失敗晃動 .36s 等時間加進 `frontend/src/motion/timings.ts`，CSS 需要的值由元件用行內變數帶入，或在 kit 樣式檔寫明對應的常數名稱並用一條測試比對兩邊一致（照現有頁面的做法，實作時先看 `timings.ts` 怎麼跟 CSS 對齊）。

`prefers-reduced-motion` 時不位移、不晃。

### 紙紋圖用 tools/assets 的 design 指令放進 assets/ui

來源是快取的 `grain.webp`（EBO-design 產生，可重複鋪）。用 `tools/assets` 的 `pnpm cli design ui grain <來源>` 放到 `frontend/src/assets/ui/grain.webp`。先載入 `ebo-assets` skill 再做。這是設計素材、不是內容圖，不動 R2 與內容圖清單。

### Storybook 11 當展示頁，只在本機用

`storybook` 與 `@storybook/react-vite` 11.1（devDependencies），設定在 `frontend/.storybook/`，預覽載入 `src/ui/theme.css` 與遊戲同一組 Google Fonts。指令：`pnpm storybook`（6006）、`pnpm build-storybook`（輸出 `frontend/storybook-static/`，加進 `.gitignore` 與 `.prettierignore`）。故事檔放在元件旁邊（`*.stories.tsx`），受 `tsc -b` 與 eslint 檢查；Vitest 不跑故事檔。故事的背景要能切換「深色場景」與「黑色半透明面板」，因為元件都是疊在場景上的。

宣告的 peer 範圍涵蓋 Vite 8、React 19、TypeScript 6，但沒有實際裝過：裝不起來或跟現有外掛衝突時停下回報，不要降版或換工具。

不放進 `check.sh` 的建置：建置展示頁會多花時間，而故事檔的型別與 lint 已經被 `pnpm check` 涵蓋。主 session 驗收時手動跑一次 `pnpm build-storybook`。

### CLAUDE.md 由主 session 在封存時改

使用者 2026-12-26 同意。遊戲前端第 3 條補一段：新頁面與共用元件的顏色用 `theme.css` 的八組色票（`--color-<組>-<階>`）與對應的 Tailwind 類別，不寫死色碼、不用舊的畫面色彩變數；舊頁面照舊。另在「結構」補 `src/ui/kit` 與指令 `pnpm storybook`。這一項不是開發任務，EBO-dev 不改 CLAUDE.md。

## Implementation Contract

**行為**

- 現有每一頁的外觀與行為不變（主 session 驗收時在 390×700 截圖比對標題、城鎮、背包、鐵舖四頁，改之前與改之後）。
- `frontend/src/ui/kit/` 匯出上面列的元件，行為照規格 `ui-kit` 各條。
- `pnpm storybook` 開得起來，每個元件一頁、列出規格「Component showcase」說的狀態；`pnpm build-storybook` 成功；`pnpm build` 的輸出沒有展示頁。

**介面**

- 元件的 props 由實作定，但要滿足：值與事件由呼叫端給；停用用 `disabled`；分頁用 `role="tablist"`／`tab`、`aria-selected`、`aria-disabled`；滑桿用 `role="slider"`（或原生 range）帶 `aria-valuemin`／`max`／`now`；沒達到的條件、失敗／成功／警告的結果行要有能被測試讀到的標記（文字或 `data-` 屬性），不靠顏色判斷。
- 色票的 CSS 變數名：`--color-<組>-<階>`，例如 `--color-primary-600`。

**失敗**

- 套件裝不起來、Preflight 以外的東西改到舊頁面、設計稿沒寫到的數值：停下回報。

**驗收**

- 規格的行為情境各有 Testing Library 測試；外觀不寫測試（樣式用畫面確認）。
- `cd frontend && pnpm check` 通過；`./scripts/check.sh` exit 0。
- 主 session 實機：展示頁逐頁看過、跟 UiParts 板子對照；四個舊頁面前後截圖一致。

**範圍**

- 在內：`frontend`（套件、Vite 設定、`theme.css`、`src/ui/kit`、`src/assets/ui`、`.storybook`、`timings.ts`）、根目錄 `.gitignore`。
- 不在內：任何現有頁面的檔案、後端、admin、`tools`（只使用 `tools/assets` 的指令，不改它）、部署設定、CLAUDE.md；展示頁不放進 Docker 映像。
- 例外（2026-12-27 實作時發現、主 session 同意）：Storybook 帶進的 esbuild 有安裝腳本，pnpm 11 沒表態會讓 `pnpm install --frozen-lockfile` 失敗、web 映像建不起來。新增 `frontend/pnpm-workspace.yaml`（`allowBuilds: esbuild: false`），`frontend/Dockerfile` 的 `COPY` 多帶這個檔，只改這一行。`.claude/launch.json` 多一筆 `storybook`（6006）。

## Risks / Trade-offs

- [Tailwind 的 theme 層或 utilities 意外影響舊頁面] → 不載 Preflight；舊頁面沒有用到跟 utilities 同名的 class 要先查（實作時 grep 舊 CSS 的 class 名稱與 Tailwind 的 utilities 有沒有撞名，例如 `.hidden`、`.flex`、`.fixed`）；驗收時四頁前後截圖比對。
- [未分層的舊 CSS 蓋過元件的 utilities] → 元件不混用舊 class；kit 以外不寫全域元素規則。
- [Storybook 11 與 Vite 8／現有外掛實際不相容] → 只查過宣告；不相容就停下回報，由使用者決定降版或換做法。
- [元件做出來後，各頁實際使用時才發現 props 不合用] → 第一批只做九頁都有的；鐵舖是第一個使用者，緊接著做，不合用就在那個變更調整。
- [都沒在實機手機看過] → 設計稿也沒有；鐵舖新畫面做完後在手機上一起看。

## Open Questions

- 「哪個動作用哪種按鈕」、金色按鈕用在哪裡：設計還沒定，不影響這次。
