## Context

城鎮（`town-screen`）是三段全景，名牌通往各設施；「任務板」名牌在公會前那一段。城鎮目前只讀加成列（`getBuffs`、`getInn`），不送冒險請求。任務板資料 `GET /api/missions` 已有每張進行中委託的 `ready`（可交付）、`available` 清單裡每張的 `daily`、`active` 與 `activeLimit`。

## Design Source

- Source：新比例成品 Y1nSuzweihhZm9NQEbZSts v95，TownFit，startView `guildDot`（有紅點）與 `guild`（沒有），2026-12-06 EBO-design 回報。截圖 `.design-work/shots/town-mission-dot.png`、`town-mission-dot-zoom.png`。
- Cache：沒有另存 `.dc.html`；樣式只有下面一條，數值以此為準。

| 項目 | 值 |
| --- | --- |
| 位置 | 名牌右上角，`position:absolute; right:-5px; top:-5px`，一半壓出紙邊 |
| 大小 | 10×10，`border-radius:50%`，邊框 2px（含邊 14×14） |
| 顏色 | 底 #D8473C、邊 #FFF6E6（用 theme.css 的變數；沒有對應的就新增變數，不寫死色碼） |
| 陰影 | `0 1px 2px rgba(0,0,0,.3)`（用現有的陰影 RGB 變數） |
| 其他 | 不改名牌寬度、名牌上的紅圖釘位置不動；名牌跟著全景縮放，紅點不縮（同名牌的字） |

## Goals / Non-Goals

**Goals:**

- 進城鎮就能從任務板名牌看出有沒有委託要處理。

**Non-Goals:**

- 不輪詢、不結算冒險、不改後端、不做其他紅點。

## Decisions

### 紅點由前端從任務板資料判斷

判斷寫成 `src/game/` 的純函式：`active` 有任何一張 `ready`，或 `available` 有任何一張 `daily` 且 `active` 的張數小於 `activeLimit`。可交付與可接的判定本身仍是後端給的旗標，前端只做「有沒有」的彙整，不重算任務規則。

### 城鎮每次顯示出來讀一次

城鎮顯示出來時（讀完角色進城鎮、從任何設施或冒險頁回到城鎮）送一次 `GET /api/missions`；用世代號或卸載旗標丟掉過期回應。讀取中沿用上一次的結果（第一次沒有結果就不顯示）；失敗時不顯示紅點、不提示錯誤（跟加成列一致）。不設定時器：跨過每日重置時間不會自己亮，下次回到城鎮才更新。

### 紅點只是視覺提示，另給輔助文字

紅點本身 `aria-hidden`；名牌按鈕的可及名稱在紅點亮時加上說明（例如「任務板，有委託要處理」），測試用這個判斷，不測樣式。

## Implementation Contract

- **行為**：城鎮公會前的任務板名牌在「有進行中委託可交付」或「有每日委託可接且手上未滿」時顯示紅點，否則不顯示；讀取中（第一次）與讀取失敗不顯示。
- **資料**：只用 `GET /api/missions` 現有欄位（`active[].ready`、`available[].daily`、`active` 長度、`activeLimit`）；不新增 API。
- **請求**：城鎮每次顯示出來一次；城鎮停留期間不重送；仍不得送 `POST /api/adventure/offline`、`POST /api/adventure/advance`。
- **驗收**：tasks 列的測試；實機在 390 與 430 寬看紅點位置與設計一致；`./scripts/check.sh` exit 0。
- **範圍**：只動 `frontend/src/game/`、`frontend/src/ui/town/`、`frontend/src/ui/GameScreen.tsx`（只為了建立並傳入保存上次結果的物件）與必要的 theme 變數；任務板畫面與後端不動。
- **上次結果放哪裡**：設施展開後 `GameScreen` 會卸下 `TownScreen`、收回時重新掛載，元件自己的 state 留不住上次結果。上次的紅點結果放在 `src/game/` 的純 TS 物件（做法比照 `keptOfflineReport`），由 `GameScreen` 建立一個、以 prop 傳給 `TownScreen`；`GameScreen` 卸載（登出）時跟著消失，不寫進瀏覽器儲存。

## Risks / Trade-offs

- 城鎮不結算，紅點可能落後於實際進度（玩家掛機很久沒進冒險頁時）；使用者已知。
- 每次回城鎮多一個請求（任務板資料）。
