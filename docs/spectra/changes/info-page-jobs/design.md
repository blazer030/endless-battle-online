## Context

前端目前沒有路由：`App.tsx` 用 phase 決定畫面，全部排在 `StageFrame` 的 390 舞台裡。`frontend/nginx.conf` 與 Vite 都已把找不到的路徑退回 `index.html`，所以 `/info/...` 可以直接由前端處理。

公開職業 API（`GET /api/public/jobs`）是建立角色的職業介紹冊在用，有成長、補正、轉職條件與每級一句的技能摘要，沒有傷害設定、戰鬥數值權重、熟練度獎勵、技能每級的數值列與費用。

共用 UI（Tailwind、八組色票、`src/ui/kit`）已在 `ui-kit-foundation` 做好。資訊頁的稿 2026-12-27 換成新 UI：底圖＋黑色半透明面板，明細從「另一頁」改成「蓋在清單上的視窗」。

## Goals / Non-Goals

**Goals:** 不登入就能查職業的完整資料；電腦與手機都好讀；之後怪物、道具、機制三個分頁能直接掛進同一個外框與同一個明細視窗。

**Non-Goals:** 見 proposal。

## Decisions

### 用網址路徑分頁，不引入路由套件

主 session 的決定：`App.tsx` 在最外層看 `location.pathname`，`/info` 開頭就畫資訊頁、不建立遊戲的 phase 與 Pixi；其他照舊。資訊頁內用 History API（`pushState`／`popstate`）換頁，網址就是狀態：

| 網址 | 畫面 |
| --- | --- |
| `/info`、`/info/` | 改成 `/info/jobs` |
| `/info/jobs` | 職業清單（簡介） |
| `/info/jobs?view=growth` | 職業清單（每級成長） |
| `/info/jobs/<職業 id>` | 職業清單上開著那個職業的明細 |
| `/info/jobs/<職業 id>?view=growth` | 每級成長的清單上開著明細（從成長表點進來時） |
| `/info` 底下其他路徑、不存在的職業 id | 改成 `/info/jobs`（`replaceState`，不留在上一頁紀錄） |

重新整理或直接貼網址要回到同一個畫面。打開明細、在明細裡換到另一個職業都是 `pushState`，所以瀏覽器的上一頁跟視窗裡的 ‹ 是同一件事；✕ 回到清單（`/info/jobs`，保留 `?view=growth`）。網址的解析與產生寫成 `src/game` 的純函式。稿上沒有「找不到」的畫面，所以不做，改成導回清單。

男女切換是頁面狀態、不進網址：清單與明細共用同一個，預設男，重新整理回到男。

「進入遊戲」是一般連結，整頁載入 `/`。

### 資訊頁不進舞台

資訊頁是一般網頁：寬度隨視窗，768 以上用電腦版（內容寬 1160 置中）、以下用手機版。不放 `StageFrame`、不鋪 `--stage-backdrop`。CLAUDE.md 的舞台規則加例外（主 session 改），其餘規則（strict、內容圖走 contentAssets、狀態在 `src/game`、時長常數在 `timings.ts`）照舊。

### 顏色用共用色票，樣式用 Tailwind

稿的顏色都對得到 `theme.css` 的色票，照下表用 Tailwind 類別；不寫死色碼、不用舊的畫面色彩變數。

| 稿的變數或色碼 | 色票 | 用在 |
| --- | --- | --- |
| `--paper` #FDF9EF | secondary-50 | 主要文字、選中的篩選鈕底 |
| `--mid` #F6ECD8 | secondary-100 | 次要文字、立繪底、圓鈕底、滑桿鈕 |
| `--soft` #EAD9B6 | secondary-200 | 說明小字、未選中的分頁與篩選鈕文字 |
| #D3BC92 | secondary-300 | （搜尋框外框，之後的分頁用） |
| `--s500` #8A6A40 | secondary-500 | （之後的分頁用） |
| #5A3A1C | secondary-700 | 圓鈕與滑桿鈕的 1px 內框 |
| `--s900` #2A1A0C | secondary-900 | 選中的篩選鈕文字、圓鈕圖示、頁面最底色 |
| `--deep` #FBE8BF | tertiary-100 | 區塊標題、成長表的職業名 |
| `--brass`／`--amber` #E0B870 | tertiary-300 | 分頁底線、主要能力的強調、站名英文、滑桿填色、目前等級 |
| #231F1B | grey-900 | 上方列（不透明）、手機成長表固定欄的底 |
| `--p500`／`--p600`／`--p700` | primary-500／600／700 | 「進入遊戲」的滑過／平常／按下 |
| #628CC6 | primary-400 | 鍵盤焦點外框（2px） |
| `--ok` #B0D2A3 | success-200 | 技能效果的文字 |
| `--card` | black 70% | 面板、明細視窗 |
| `--cell` | secondary-50 10% | 面板裡的區塊、卡片、未選中的篩選鈕（滑過 20%、按下 30%） |
| `--ln` | secondary-50 16% | 分隔線 |

`src/ui/kit` 的元件外觀跟稿一致的直接用；不一致的（分頁、篩選鈕、標籤、面板都是深色底的版本）寫在 `src/ui/info/`，不改 kit。技能等級的滑桿也是資訊頁自己的：kit 的 `Slider` 左右固定有 −／＋ 圓鈕、填色沒有金色，稿只有軌道（高 8、圓角 4、填色 tertiary-300、未填 secondary-50 22%）與握把（22px 圓、底 secondary-100、1px secondary-700 框），用原生 range 照稿做。

### 專屬的公開 API，不擴充 `/api/public/jobs`

主 session 的決定（取代舊提案「補欄位」的做法）：新增 `GET /api/public/info/jobs`，一次給職業分頁要的全部資料。`/api/public/jobs` 是建立角色在用的，把每招每級的數值列塞進去會拖慢標題畫面；資訊頁也照「各頁用專屬 API」的慣例。之後三個分頁各自是 `/api/public/info/...`。

每個職業：`id`、`name`、`tier`、`statRequirements`、`proficiencyRequirements`（含職業名）、`mainStat`、`growth`（六項的最小最大）、`startingHealthPoints`／`startingManaPoints`、`bonuses`、`damage`（`physicalWeights`、`magicWeights`、`stability`、`normalAttack`）、`combatWeights`（十項）、`criticalDamage`、`proficiencyLevelCosts`、`proficiencyLevelBonuses`、`skills`。

每個技能（職業教的照技能頁的順序，奧義排最後、`mastery` 為 true）：`id`、`name`、`type`、`description`、`icon`、`maxLevel`、`mastery`、`levels`；每級有 `level`、`money`（學到這一級的費用）、`rows`（`SkillSummary.RowsOf` 的數值列，跟登入後技能頁同一份，`kind`＋`text`）。

算式文字（「力量 × 1.5＋敏捷 × 0.3」）、條件文字、累計熟練度都由前端用數字組出來；主要能力（一到兩個）用遊戲裡職業清單能力標籤的同一個函式（`src/game/jobPages.ts`）算，後端只給數字與現成的數值列。英文名與介紹取前端的 `src/game/jobTexts.ts`。

實作時量一次正式內容的回應大小寫在回報裡；超過 500 KB 先回報再決定要不要拆。

### 明細是蓋在清單上的視窗

照稿：清單留在原處不重排，打開明細時清單 0.2 秒淡出（露出底圖）並停止捲動；關掉後清單回到原本捲到的位置。電腦版視窗在上方列下面、水平置中，右上角外側有 ✕，有上一個時左上角外側有 ‹；點視窗外也關閉。手機版是整頁：最上面一條標題列（「職業」＋✕，有上一個時左邊 ‹）。

視窗上半部（背景與立繪、男女切換）固定，只有下面的資訊捲動，捲動區上緣 14px 淡出。換到另一個職業或退回時，捲動區回到最上面。

這個視窗之後怪物、道具也用（寬度不同），元件寫成可以裝不同內容；這次只做職業的內容與 1080 的寬度。

### 立繪與背景用內容圖，立繪照身體中心對齊

背景用 `job-backgrounds`（跟角色頁轉職明細同一組），立繪用 `portraits` 的 `<職業 id>-male`／`-female`，技能圖示用 `skills`；缺圖顯示該類佔位圖。稿上的立繪是拼成大圖的縮圖，只為預覽。

立繪不是整張圖置中，而是身體中心對齊正中間：每張往左移下表的百分比（立繪自己寬度的 %，負值是往右），清單的卡片與明細都套用。表以外的職業不位移。

稿上的立繪是裁掉留白、以外框置中的縮圖（人高佔格子 98%），`.design-work/work/infopage/center.json` 的位移是照那些縮圖量的，不能套在正式圖上。下表是 EBO-dev 2026-12-27 用同一種量法（`center.py`：腳與軀幹橫向中心的平均）量 R2 上 28 張正式立繪的結果（記在共用筆記 `info-page-portrait-centers.md`）。正式圖人高約佔 92%，所以立繪的框比 Design Source 表的尺寸放大 98／92（約 1.065 倍：200→213、120→128、300→320、240→256），讓人物跟稿一樣大；放大後人物腳底的位置要跟稿對齊（靠下的距離照實際圖的留白調整）。

| 職業 | 男 | 女 |
| --- | --- | --- |
| job-6 戰士 | -3.1 | -1.4 |
| job-7 術士 | 0.8 | 1.0 |
| job-8 盜賊 | -1.4 | -0.3 |
| job-9 樂手 | -1.3 | -1.1 |
| job-10 劍士 | -1.3 | 3.1 |
| job-11 騎士 | 2.9 | 1.1 |
| job-12 魔導師 | 2.1 | 0.7 |
| job-13 祈禱師 | 1.2 | 1.2 |
| job-14 刺客 | 1.9 | 2.8 |
| job-15 格鬥家 | 0.9 | -1.0 |
| job-16 吟遊詩人 | -2.4 | 1.0 |
| job-17 馴獸師 | 0.8 | 0.5 |
| job-18 元素劍士 | 3.5 | 0.9 |
| job-19 咒術師 | 0.3 | 0.9 |

明細的背景，樂手（job-9）左右各放大 12%、刺客（job-14）6%、術士（job-7）4%，蓋掉圖邊的留白（照稿）。

### 其他分頁先不出現

上方列只列已完成的分頁。這個變更完成時只有「職業」；`/info/monsters`、`/info/items`、`/info/guide/...` 在各自的變更做好之前照「其他路徑」導回 `/info/jobs`。

### 讀取中與讀取失敗

稿上沒有。主 session 的決定：清單的位置放一塊面板（跟稿的「沒有符合」同一個樣子），寫「讀取中」；失敗時寫「讀取失敗」加一顆「重試」（「進入遊戲」同樣的藍色鈕）。不用遊戲裡的讀取失敗彈窗（那是舞台上的）。

## Design Source

- Source：設計成品「EBO 設計」Y1nSuzweihhZm9NQEbZSts，板子 InfoFit，版本 1798309703-a3d8（2026-12-27 使用者回「可以」）；電腦 1280 與手機 390 並排。規格另見共用筆記 `design-ui-tokens-tailwind-2026-12-26.md` 的「資訊頁」一節。
- Cache：`.spectra/design-cache/info-page-jobs/InfoFit.dc.html`（2026-12-27 從 `.design-work/fit/src/InfoFit.dc.html` 複製；git 忽略）。檔案裡 `<style>` 是全部樣式——同一個選擇器出現多次時後面的蓋掉前面的，「新 UI」註解之後的是最後結果；`.d` 開頭是電腦版、`.m` 是手機版。資料（`__DATA__`）是寫稿當時的內容，只看結構。
- 來源檔在 `.design-work/work/infopage/`：`style.css`、`build.py`（結構）、`logic.js`（狀態與網址）、`data.py`（每個欄位怎麼從內容算出來）、`center.json`（稿上縮圖的立繪位移，正式圖不用這份）。
- 看稿（在 `.design-work` 下，`S=../.claude/skills/ebo-canvas/scripts`）：`python3 $S/canvas.py play InfoFit -c fit/src -o info -s "this.startView = 'jobs'=>this.startView = 'job'" && python3 $S/canvas.py shot info --size 2210x1000 --wait 3500`。`startView` 可用 `jobs`（清單）、`grow`（每級成長）、`job`（劍士明細）、`job1`（一階）、`jobf`（女・元素劍士）。

實作以快取檔的數值為準，不要目測。主要的值：

| 項目 | 值 |
| --- | --- |
| 換版寬度 | 768px；內文電腦 15px、手機 14px，行高 1.6 |
| 內容寬 | 電腦 1160 置中；手機左右各 8（上方列 16） |
| 底圖 | `src/assets/town/panorama-day.webp`，cover、模糊 3px、四邊外擴 8px、固定不捲，上面蓋黑 18% |
| 上方列 | 電腦高 64：站名（Noto Serif TC 900 22px、字距 .1em）＋英文（Great Vibes 18px）、分頁（16px，選中 700＋底線高 3 圓角 2）、「進入遊戲」高 38 圓角 6；手機高 104：第一列 56（站名 20px、不放英文，鈕高 36）、第二列分頁 48（平分寬度、15px） |
| 頁面 | 上留白電腦 20／手機 10，下 72／56 |
| 面板 | 黑 70%、圓角 10；標題列面板內距 14 20（手機 10 12）；每階一塊面板，間距 14（手機 10），內距 16 20 20（手機 12） |
| 標題 | 頁標題 Noto Serif TC 700 24px（手機 21）；階級標題 19px（手機 17）；區塊標題 17px |
| 切換鈕（簡介｜每級成長、男｜女） | 高 36（手機 40）、最小寬 44、圓角 6、間距 4、14px；簡介｜每級成長左右內距 18，手機自己一列、平分寬度 |
| 職業卡 | 電腦一列 5 張、間距 16；圖區高 212（背景四邊外擴 12、不透明度 .55，底色 secondary-100）、立繪 200×200 靠下 2；文字區內距 12 11 14：名稱 Noto Serif TC 700 19px＋英文 Great Vibes 18px、介紹 14px、條件 13px。手機一列一張、橫排：圖區寬 124、最小高 128，立繪 120×120 垂直置中，文字區內距 10，介紹 13px |
| 成長表 | 欄寬固定、第一欄 22%，數字置中、等寬數字；列分隔線 1px；職業名是高 44 的按鈕。手機表寬 472、外層左右捲，第一欄寬 88、固定在左（底 grey-900、右邊 1px 線），HP、SP 兩欄各 70 |
| 明細視窗（電腦） | 寬 1080、圓角 10、黑 70%；上緣在上方列下 22；最高 792；✕ 與 ‹ 是 40×40 的圓鈕，在視窗上緣、左右外側 54；視窗外的遮罩黑 15% |
| 明細（手機） | 整頁；標題列高 52（黑 50%，Noto Serif TC 900 17px 置中），✕ 與 ‹ 是 44×44、離邊 4 |
| 明細上半部 | 高 320（手機 260）；背景四邊外擴 12、位置 50% 62%、下緣 12～100px 淡出，上面蓋 secondary-100 40%；立繪 300×300 靠下 14（手機 240×240 靠下 12）；男女切換在右上 16、16，未選中底黑 55% |
| 明細下半部 | 內距 14 20 24（手機 12 16 28）；電腦兩欄 372＋其餘、間距 14 20，手機一欄、間距 12；每個區塊底 secondary-50 10%、圓角 8、內距 14 18 12（手機 12 14 10） |
| 名稱列 | 名稱 26px、英文 Great Vibes 26px、階級標籤（12px、行高 20、底 secondary-50 16%、圓角 3） |
| 基本 | 兩欄的列（標題欄 100px）、列分隔線 1px |
| 每級成長 | 六格（手機三格兩列），標題 13px、數字 17px，主要能力的數字用 tertiary-300 |
| 能力計算 | 電腦左右兩欄（間距 24，標題欄 106px），手機一欄（標題欄 104px）；傷害那兩列下面有一行 13px 的小字 |
| 熟練度獎勵 | 五格：Lv、加成（15px；手機 12px 可換行）、累計（12px；手機 11px） |
| 技能 | 一列一個、間距 12，底 secondary-50 10%、圓角 8、內距 16；電腦左右各半（中間 1px 線、左右內距 20），手機上下；圖示 52×52 圓角 5，名稱 Noto Serif TC 700 18px，等級數字 Cinzel 700 20px tertiary-300；數值 14px（標題 13px），效果列 14px 500、前面是 5px 的菱形（tertiary-300） |
| 動態 | 清單淡出、淡入 0.2 秒；按鈕底色變化 0.1 秒（時長寫進 `src/motion/timings.ts`） |

## Implementation Contract

**硬規則**

- 遊戲規則與資料整理不寫在 Api：`GET /api/public/info/jobs` 的內容由 Application 組好（技能數值列重用 `SkillSummary.RowsOf`，不另寫一份），endpoint 只轉成回應型別。
- `backend/openapi` 與 `frontend/src/api/schema.ts` 由 build 與 `pnpm generate:api` 產生，不手改。API 欄位用完整名稱、小駝峰；DTO 只在 `src/api` 的 Converter 轉成 VO。
- 測試用 `EndlessBattle.Tests/TestContent/`，不讀正式內容。
- 前端：TypeScript strict、不用 `any`；狀態與資料整理在 `src/game`（純 TS，不 import React）；顏色只用色票的 Tailwind 類別；內容圖只透過 `contentAssets`；資訊頁不建立 Pixi `Application`。
- 不涉及資料表、migration、scaffold、admin。

**行為**

- `/info` 開頭的路徑不登入就能看，不請求角色、不輪詢、不建 Pixi；網址照「用網址路徑分頁」的表；其他路徑的遊戲畫面不受影響。
- 職業清單、每級成長、明細的內容與文字照 `specs/info-page/spec.md`；版面照 Design Source。
- `GET /api/public/info/jobs` 不用 token，欄位照 `specs/public-game-data/spec.md`；`GET /api/public/jobs` 的回應不變。

**驗收**

- 規格每個情境有一條測試（後端 xUnit、前端 Vitest＋Testing Library）；樣式不寫測試。
- 實機 1280 與 390（另抽 360、768）對照稿截圖：清單、每級成長、劍士／戰士／元素劍士（女）明細；沒有整頁橫向捲動；直接開 `/info/jobs/job-10`、重新整理、上一頁、‹、✕、點視窗外都正確；未登入開 `/info` 沒有 401；`/` 的遊戲畫面照常。
- `./scripts/check.sh` exit 0。

**範圍內**：`/info` 外框、職業清單、職業明細、公開 API。**範圍外**：其他三個分頁、標題畫面入口、kit 元件外觀、`/api/public/jobs`。

## Risks / Trade-offs

- 稿用的數字是寫稿當時的內容；正式頁以 API 為準，數字會跟稿不同。
- 手機的橫向捲動表格、等級滑桿與整頁明細在真手機的手感，無頭瀏覽器驗不到，要使用者實機看。
- 前端第一次有路由：直接開 `/info` 不能觸發遊戲的登入檢查、Pixi 或輪詢。
- 明細開著時清單不能捲、關掉要回到原位：清單不卸載，只是隱藏；職業數量少，沒有效能問題，之後道具清單（上千件）沿用時要再看。
- 後端新增一份職業資料的型別，跟 `/api/public/jobs` 有重疊欄位；先接受重疊，不為了共用去動建立角色的 API。
