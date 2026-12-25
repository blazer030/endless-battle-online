## Context

前端目前沒有路由：`App.tsx` 用 phase 決定畫面，全部排在 `StageFrame` 的 390 舞台裡。`frontend/nginx.conf` 與 Vite 都已把找不到的路徑退回 `index.html`，所以 `/info/...` 可以直接由前端處理。公開職業 API（`GET /api/public/jobs`）已有成長、補正、轉職條件與技能摘要，但沒有傷害設定、戰鬥數值權重、熟練度獎勵。

## Goals / Non-Goals

**Goals:** 不登入就能查職業的完整資料；電腦與手機都好讀；之後三個分頁能直接掛進同一個外框。

**Non-Goals:** 見 proposal。

## Decisions

### 用網址路徑分頁，不引入路由套件

主 session 的決定：`App.tsx` 在最外層看 `location.pathname`，`/info` 開頭就畫資訊頁、不建立遊戲的 phase 與 Pixi；其他照舊。資訊頁內用 History API（`pushState`／`popstate`）換頁，網址就是狀態（分頁、職業 id、`?view=growth`），重新整理或直接貼網址要回到同一個畫面，瀏覽器上一頁要能用。不存在的職業 id 顯示「找不到這個職業」與回列表的連結。

### 資訊頁不進舞台

資訊頁是一般網頁：`body` 可捲動、寬度隨視窗，768 以上用電腦版（內容寬 1160 置中）、以下用手機版（左右留 16）。CLAUDE.md 的舞台規則加例外，其餘規則（strict、顏色只在 theme.css、字型、內容圖走 contentAssets、狀態在 src/game）照舊。

### 顏色沿用 theme.css

稿的底色、字色都取自 theme.css 的紙、墨、棕（`--paper`、`--paper-light`、`--ink`、`--umber-deep`、`--umber`、`--umber-mid`、`--umber-faded`、`--seal-red`、`--brass`、`--amber`），直接用現有變數；稿裡沒有對應變數的（分隔線、卡片底的半透明）用現有 RGB 三元組組出來，真的缺才在 theme.css 加變數。不得在資訊頁的 CSS 寫死色碼。

### 公開職業 API 補欄位，不另開端點

資訊頁只多一個請求。`GET /api/public/jobs` 每個職業補：`damage`（`physicalWeights`、`magicWeights`、`stability`、`normalAttack`）、`combatWeights`（十項）、`criticalDamage`、`proficiencyLevelCosts`、`proficiencyLevelBonuses`、`masterySkill`；每個技能補 `slotType`、`icon`，每級補與職業詳情相同的資訊列（發動時機、機率、消耗、冷卻、各效果一列）。算式的文字（「力量 × 1.5＋敏捷 × 0.3」）由前端用權重組出來，後端只給數字。

### 文字與能力標籤沿用遊戲現有的

英文名與介紹取 `frontend/src/game/jobTexts.ts`；兩個能力標籤用 mixed-job-stats 做的同一個函式；技能區塊用 `ui/skills/SkillInformation` 與 `SkillLevelSlider`（等級條起始在 Lv 1，資訊頁沒有角色）。

### 立繪與背景用內容圖

稿上的立繪是拼成大圖的縮圖，只為預覽。正式頁用 `contentAssets` 的職業立繪（男女各一）與 `job-scenes`，缺圖顯示該類佔位圖。稿對術士、樂手、刺客的背景有放大蓋掉留白，照稿處理。

### 其他分頁先不出現

頁首只列已完成的分頁。這個變更完成時只有「職業」；`/info` 與 `/info/` 導到 `/info/jobs`。

## Design Source

設計成品 Y1nSuzweihhZm9NQEbZSts，版本 1798240832-cc6a，板子 InfoFit（電腦 1280 與手機 390 並排）與 TitleFit（吊牌）。沒有 `.dc.html` 快取；來源在 `.design-work/work/infopage/`：`style.css`（所有尺寸、間距、字級）、`build.py`（結構）、`logic.js`（狀態與網址）、`data.py`（每個欄位怎麼從內容算出來）、`patch-title.py`（吊牌的樣式）。實作時以這些檔案的數值為準，不要目測。

看稿（在 `.design-work` 下，`S=../.claude/skills/ebo-canvas/scripts`）：

`python3 $S/canvas.py play InfoFit -c fit/src -o info -s "this.startView = 'jobs'=>this.startView = 'job'" && python3 $S/canvas.py shot info --size 2210x1000 --wait 3500`

`startView` 可用：`jobs`（列表）、`grow`（每級成長）、`job`（劍士詳細）、`job1`（一階）、`jobf`（女・雙修）。

| 項目 | 值 |
| --- | --- |
| 電腦版內容寬 | 1160px 置中；頁首高 64px，底色 `--ink`、字 `--paper` |
| 手機版 | 左右各 16px；內文 14px（電腦 15px），行高 1.6 |
| 換版寬度 | 768px |
| 吊牌 | 124×38，在招牌下緣下方 14（top 233px、水平置中），觸控範圍 144×54；Noto Serif TC 900 16px；跟招牌一起晃；讀角色、進城、建角時淡出不可點 |

## Risks / Trade-offs

- 稿用的數字是寫稿當時的內容；正式頁以 API 為準，數字會跟稿不同（傷害權重一定不同）。
- 公開 API 的回應變大（十四個職業、每招每級的資訊列）；先不分頁，實作時量一次大小寫在回報裡，超過 500 KB 再回報討論。
- 手機的橫向捲動表格與等級條在真手機的手感，無頭瀏覽器驗不到，要使用者實機看。
- 前端第一次有路由：直接開 `/info` 不能觸發遊戲的登入檢查、Pixi 或輪詢。
