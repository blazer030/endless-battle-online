## Context

現行鐵舖（`forge-screen` 規格 19 條）是櫃檯上三本帳簿：點帳簿用 PixiJS 翻開整頁、書籤換分類、點格子開紙卡、蓋印章送出、結果用彈窗。使用者定案的新稿把它換成跟 NPC 對話的頁面：老闆＋對話框＋選項在前層，選東西時換成黑色半透明的清單。這也是全遊戲新介面的第一個內頁，之後旅館、商店、背包等頁會沿用同一套做法與元件。

後端這次不動。鐵舖用到的 API 都已存在：`GET /api/forge/recipes`、`GET /api/forge/stone-recipes`、`GET /api/forge/refine-stones`、`POST /api/forge/refine`、`/socket`、`/unsocket`、`/drill`、`/synthesize`。`stone-recipes` 目前只有 client 與型別，畫面還沒用。

共用元件 `frontend/src/ui/kit` 已有：`TalkLayer`、`DialogueBox`、`TopBar`、`BackButton`、`MoneyPill`、`Panel`（含底部固定的動作列）、`PanelButton`、`Tabs`、`LevelRow`、`LevelTag`、`StatTag`、`RequirementTag`、`StatusTag`、`Slider`、`RoundButton`、`Button`。清單列、置頂列、前層的資料卡、開關、來源按鈕還沒有（ui-kit-foundation 的 Non-Goals 寫明跟著各頁的變更做）。

## Design Source

- 來源：畫布「EBO 設計」`Y1nSuzweihhZm9NQEbZSts`「試做」頁的板子 `SmithTalk`「鐵舖：可以點的流程（新 UI）」，版本 `1798365098-5ca8`，2026-12-27 取得。交接筆記：設計 session 的 `design-smith-talk-handoff-2026-12-27.md`（內容已整理進本文件與規格）。元件板 `UiPartsForge` 上的孔還是舊畫法，以 `SmithTalk` 為準；更早的 `ForgeTalk` 是試作，不要照做。
- 快取：`.spectra/design-cache/forge-talk-screen/SmithTalk.dc.html`（sha256 開頭 `8f68dd84`，git 忽略）。檔裡同時留著舊帳簿版的程式，新流程在 `talk(v)`、`page(v)`、`stoneSrc`、`stoneRows` 這幾段；稿上的魔石名稱、數值與多數道具圖是示意，名稱與數值以 API 為準。
- 截圖（390 寬；圖上方的切換鈕是稿子用的，不屬於畫面）：交接筆記同資料夾的 `smith-talk-shots/1-refine.png`、`2-socket.png`、`3-synthesis.png`、`4-four-holes.png`、`5-failure-heights.png`。
- 元件怎麼畫以 `frontend/src/ui/kit` 現有元件與根目錄 `DESIGN.md` 為準；下表只列這一頁的版面與還沒有元件的部分。

單位 px，舞台寬 390。顏色是 `theme.css` 的色票名。

| 部位 | 數值 |
| --- | --- |
| 背景 | `workshop.webp`，`background: 78% 0 / cover` |
| 頂列 | 上 8、左右 12、高 44；返回是文字按鈕（宋體 700 16）；金錢膠囊高 28、黑 55% |
| 清單面板 | 上 56、左右 8、下 8；黑 70%、圓角 10 |
| 分頁 | 高 44、字 15；選中 secondary-50、底線 3px tertiary-300；未選 secondary-200 |
| 列 | 最低 68、內距 8/6；圖示框 48、底 secondary-100、圓角 5；失效或條件不足時底 error-300；名稱宋體 700 16；右邊的字 500 14 secondary-200（足夠 success-200、不足 error-300，有顏色時 700）；不能選的列圖和字透明度 .55 |
| 置頂列 | 邊距 8/8/4、底 secondary-50 12%、圓角 5、下緣 1px tertiary-300 |
| 段標題 | 高 36、左右 6、宋體 700 15、tertiary-100；旁邊補充字 13 secondary-200；下緣 1px secondary-50 18%；空的時候寫一行 13 secondary-200 |
| Lv 列 | 高 48，按鈕高 44；選中底 secondary-50、字 secondary-900 |
| 底部固定列 | 高 54；按鈕高 44、最窄 168、宋體 700 16、primary 色；左邊寫成功率、可以做幾次或原因 |
| 來源 | 種類 12 secondary-200＋小鈕：高 28（可按範圍 36）、左右 10、圓角 6、黑體 500 13、底 secondary-50 16%（滑過 24%、按下 32%）；後面的等級或價錢 12 secondary-200 |
| 開關 | 44×26、圓角 13，圓點 20 secondary-100；開 primary-500、關 secondary-50 22%、停用透明度 .4；左邊名稱 13、下面持有數 12；整列可按 |
| 對話框 | 左右 8、下 8、高 134、圓角 18（`DialogueBox` 已做） |
| 選項 | 右 16、下 164、寬 150、間距 12；有資料卡時寬 208、下 158、間距 10 |
| 資料卡 | 黑 86%、圓角 10、內距 10/12；寬同選項（208）、靠右 16、在選項上方；最高＝舞台高 − 334，超過在卡內捲動；圖示框同列；名稱宋體 700 16、分類 13 secondary-200 |
| 大箭頭 | 置中大字「+1 → +2」，變好的那一邊 success-200，沒變維持白字 |
| 卡上的區塊 | 小標 12 secondary-200＋標籤：剛才加上、精鍊加成合計、碎了、下一次、拆下後失去 |
| 數量 | −／數字 700 20／＋，下面一條滑桿 |
| 老闆立繪 | `smith.webp`，左 −22、高 560、頂端在舞台底往上 420（`TalkLayer` 的 `portrait.left = -22`） |
| 暗幕 | secondary-900 60%（`TalkLayer` 已做） |
| 圖示上的孔 | `SocketHole` 11px、間距 1、貼圖示框底部往上 2、置中；4 孔共 47px |
| 單件頁的孔列 | 圖示框 48，孔 30px 置中 |
| 結果文字 | 成功 success-600、失敗 error-500、警告 tertiary-700（`DialogueBox` 已做） |
| 紅色按鈕（拆下） | error-600（滑過 500、按下 700） |
| 停用 | 底 grey-200、字 grey-400（照 kit 的按鈕） |

動態：前層整層一起淡入淡出（`TalkFadeMilliseconds`）、子元素只位移（`TalkMoveMilliseconds`），`TalkLayer` 已做。再做一次的新結果回來時，結果圖示與卡上的道具圖彈一下；時長放 `frontend/src/motion/timings.ts`。等待較久（共用的墨點出現）時金錢膠囊顯示「—」。`prefers-reduced-motion` 時不位移、不晃、不彈。

## Goals / Non-Goals

**Goals:**

- 鐵舖照 `SmithTalk` 的流程與版面重做，現有功能（精鍊、安全精鍊石、鑲嵌、拆下、鑽孔、合成、材料來源與離開再回來）都保留。
- 精鍊石配方（往上合、基本石合成）第一次出現在畫面上。
- 這一頁用到、之後各頁也會用的元件進 `ui/kit`，有 Storybook 可以看。
- 舞台高 624～780 都放得下，不出現整頁捲動。

**Non-Goals:**

- 後端 API 的移除（`merge-stones`、`merge-cross`、`recipeId`、精鍊石目錄的 `drops`）在 `forge-merge-removal`。
- 其他頁的新畫面、一般彈窗的新樣式。
- 規則與數值。

## Decisions

### 先換畫面，再另開變更移除舊的合成 API

舊畫面還在呼叫 `merge-stones` 與 `merge-cross`。先移除 API 就得改一個馬上要刪的畫面，所以這個變更只讓新畫面不再呼叫它們，API、後端規格、client 的方法與型別留到 `forge-merge-removal` 一次拿掉。這個變更封存後，後端會有兩支沒人呼叫的 API，直到下一個變更完成。

### 精鍊石分類全部走精鍊石配方

同類合成的結果與 `stone-merge-…` 配方相同（2 顆換 1 顆、必定成功、不收錢），所以精鍊石分類只用 `GET /api/forge/stone-recipes` 列配方、用 `POST /api/forge/synthesize` 做，跟一般配方共用配方列、配方頁、確認卡與結果卡。稿裡 `same`／`merge` 的分支（「融得很漂亮。」）是舊資料，不做。每一級的列照 API 的順序（等級、種類，同一顆先往上合再基本石合成），不在前端重排。

### 共用的列、資料卡、開關放 ui/kit，鐵舖專用的組合放 ui/forge

`DESIGN.md`：全遊戲用同一套介面元件。清單列（含置頂列、段標題）、前層的資料卡（確認與結果都用）、開關之後商店、背包、旅館都會用，放 `frontend/src/ui/kit` 並加 stories 與 `ui-kit` 規格。來源按鈕、孔列、大箭頭、「下一次」區塊是鐵舖才有的組合，放 `frontend/src/ui/forge`，用 kit 的色票與字級。`TalkLayer` 要能在對話框上方放一張資料卡，選項跟卡同寬。

### 失敗與讀取失敗用老闆的對話，等待沿用共用的動作等待

`DESIGN.md`：結果寫在對話框第一行，失敗時輕晃。鐵舖的動作失敗與讀取失敗都用 `DialogueBox` 的失敗結果呈現，不開共用失敗彈窗與讀取失敗彈窗（其他頁照舊，`action-feedback` 規格只拿掉鐵舖）。等待維持共用的做法：送出後整個舞台擋點擊、0.45 秒後出現墨點；按鈕不換成停用的樣子。讀取失敗的朗讀改由對話框的失敗結果（`role="alert"`）負責。

### 頁面層次是 src/game 裡的純資料

入口 → 清單 → 單件頁 → 孔的魔石頁／配方頁（可以一張接一張）是一個堆疊，確認與結果疊在最上面；返回一次退一層。這個堆疊、每一頁要顯示的資料（列、標籤、可不可以做、原因、下一次）都放 `frontend/src/game/`，純 TypeScript、有測試；React 只照著畫。離開鐵舖去地圖、商店、勳章所時，鐵舖維持現行做法留在畫面後面不卸載，回來自然停在原處。

### 沿用現有的規則函式，整理成新頁面要的形狀

`forgeCards.ts`、`forgeRecipes.ts`、`forgeResults.ts` 裡算成功率、可以做幾次、下一次用哪顆石頭、擲出的能力的函式大多能留；給帳簿、紙卡、彈窗用的形狀與異類合成、同類組數的部分刪掉。先做結構性的整理（搬移、改名，行為不變）再做行為變更，分開 commit。

### 用字：金錢不足，不寫金幣不夠

稿上合成頁底部寫「金幣不夠」。遊戲裡的錢叫「金錢」，而且「金幣」是一種材料（item-183），所以畫面寫「金錢不足」，跟材料不足並列。這是主 session 的決定，使用者可以改。

### 合成結果的標題

稿上至少成功一次寫「合成成功」，全部失敗寫「合成失敗」（現行是「合成結果」／「合成失敗」）。照稿子。

### 捲動提示跟著舊版面一起拿掉

現行規格的「Forge scroll hints」是紙頁上下緣的提示。新稿的面板沒有畫，`DESIGN.md` 也沒有這個元件；清單在面板內捲動，照 `Panel` 現有的樣子。

### 舊圖與翻書程式的清理

三張 `ledger-*.webp`、`frontend/src/render/forgeLedgerBook.ts` 與它的測試、`screenImages.ts` 裡預載帳簿圖的部分、`timings.ts` 裡只有鐵舖帳簿在用的常數一起刪。`frontend/src/render/bookFlip.ts` 商店還在用（`shopMenuBook.ts`），不能刪。

### 金錢不足被拒後，合成確認的「合成」維持可按

被 `NOT_ENOUGH_MONEY` 拒絕後回到確認、數量保留；這時數量可能超過做得出的次數，「合成」仍可按，再按會再被拒一次。Codex 審查提出這點，使用者 2026-12-27 決定維持、不停用。

## Implementation Contract

**行為**（細節以 `specs/forge-screen/spec.md` 為準）

- 進鐵舖看到老闆、對話框與三個選項；選一個進清單；清單、單件頁、孔的魔石頁、配方頁都在黑色面板裡；確認與結果在前層，資料卡在對話框上方。
- 每個會改變狀態的動作（精鍊、鑲嵌、拆下、鑽孔、合成）都先確認才送出。
- 結果寫在對話框第一行；精鍊、鑽孔、合成可以從結果直接再做一次。
- 失敗與讀取失敗都是老闆的對話，點掉之後回到原本那一步，選過的石頭、數量都還在。
- 鐵舖不呼叫 `POST /api/forge/merge-stones`、`POST /api/forge/merge-cross`，也不讀取得方式的 `recipeId` 與精鍊石目錄的 `drops`（改用 `recipeIds` 與 `sources.drops`）。
- 鐵舖畫面存在期間不建立 PixiJS `Application`。

**介面**

- 開啟時讀：角色、背包、`GET /api/forge/recipes`、`GET /api/forge/stone-recipes`、`GET /api/forge/refine-stones`。
- 動作：`POST /api/forge/refine`、`/socket`、`/unsocket`、`/drill`、`/synthesize`，請求與回應的形狀都不變。
- `ForgeScreen` 對外的 props（`away`、去來源的回呼、回市集、回報角色）維持現有的意義，`GameScreen.tsx` 只需要跟著調整引用。
- kit 新元件的名稱由實作決定，放 `frontend/src/ui/kit`，各有 story；沒有統一匯出的檔，用的地方直接從元件的檔案匯入。

**失敗時**

- 動作被拒或連線失敗：對話框失敗結果＋老闆的台詞，畫面維持送出前的狀態；`NOT_ENOUGH_MONEY` 之後照 `action-feedback` 重讀角色。
- 讀取失敗：前層出現「讀取失敗」與 再試一次／回市集；後面維持讀取中的樣子。
- 圖片缺漏照 `contentAssets.ts` 現有的佔位圖規則。

**驗收**

- `specs/` 三份差異規格的每個 Scenario 有對應測試（樣式類的條文只做畫面確認，不寫測試）。
- `./scripts/check.sh` exit code 0。
- 實機確認：舞台高 624、700、780 各走一遍 入口 → 精鍊（成功、失敗、再精鍊到上限、沒有精鍊石）、鑲嵌（鑲、拆、鑽孔、4 孔全滿的列）、合成（一般配方、精鍊石分類兩種配方、材料來源去商店再回來）、金錢不足、讀取失敗，逐頁截圖。
- `grep -rn "merge-stones\|merge-cross\|mergeStones\|mergeCross" frontend/src/ui frontend/src/game` 沒有結果（`frontend/src/api` 的 client 與型別留到下一個變更）。

**範圍**

- 做：`frontend/src/ui/forge`、`frontend/src/ui/kit` 的新元件、`frontend/src/game/forge*.ts`、相關測試、不再用的圖與翻書程式的清理。
- 不做：後端、`schema.ts`、`frontend/src/api/client.ts` 裡 merge 兩個方法的移除、其他頁面、共用彈窗本身。

**硬規則**：不涉及內容檔、資料表、scaffold 產生檔、`schema.ts`、admin 路由。遊戲前端的規則照 CLAUDE.md：新頁面用八組色票與 Tailwind 類別、不寫死色碼；動畫時長放 `timings.ts`；內容圖只透過 `contentAssets.ts`；`src/game` 不 import React 與 Pixi。

## Risks / Trade-offs

- 這是第一個照新介面做的內頁，kit 新元件的介面可能在下一頁（旅館、商店）用的時候還要調整。先照鐵舖需要的做，不預留用不到的參數。
- 整頁重寫，舊測試（`ForgeLedger`、`ForgeMerge`、`ForgeRefine`、`ForgeSocket`、`ForgeSources`、`ForgeSynthesis`、`ForgeScreen`）大多要重寫；保留行為的那幾條（來源、離開再回來、可以做幾次、下一次的石頭）要在新測試裡留著，不能跟著舊檔一起消失。
- 稿子只在無頭瀏覽器看過（高 624、683、780），沒有在實體手機看過；資料卡在 624 高時最高只有 290，精鍊結果卡（道具、箭頭、兩個區塊、下一次）可能要捲動，實機確認時要看。
- 封存後到 `forge-merge-removal` 完成前，後端留著兩支沒有畫面在用的 API。
- 現有測試帳號如果手上有特殊精鍊石以外的舊資料不受影響；規則沒變。

## Open Questions

沒有。原本兩題（合成數量拿掉「最多」鈕改用滑桿；合成結果只寫成功幾次、失敗幾次、花費，不逐次顯示也不列用掉的材料）使用者 2026-12-27 回覆「照稿子做」，規格「Synthesis confirmation」與「Results」照現在的寫法。
