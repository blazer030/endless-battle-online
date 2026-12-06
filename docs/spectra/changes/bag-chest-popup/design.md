## Context

`POST /api/inventory/use` 現在把 `ItemUseResult.GrantedItemIds` 轉成名稱字串放在 `obtained`；背包頁（`frontend/src/ui/bag/BagScreen.tsx`）使用成功後一律走提示條（`noticeText`）。寶箱只有三種（`backend/content/items.json`）：`stone-box`（1 顆魔石）、`large-stone-box`（2 顆不重複的魔石）、`refine-box`（1 顆 LV3 精鍊石）；背包已滿在抽之前就以 `BAG_FULL` 拒絕（規格 item-use），所以開到的道具一定都進了背包。鐵舖異類合成的回應已經用 `{ itemId, name, quantity }` 的 `obtained`（規格 forge）。

## Design Source

新比例成品 Y1nSuzweihhZm9NQEbZSts v96，BagFit 的狀態 boxOne／useBox／boxRefine／boxLast／boxMany／ngUseFull；截圖 `.design-work/shots/bag-chest-result-624.png`、`bag-chest-result-780.png`、`bag-chest-result-zoom110.png`。色碼在實作時對應到 `theme.css` 變數，不寫死。

| 部位 | 數值 |
| --- | --- |
| 紙 | 證書紙（共用 `.popup--certificate`），左右各留 32（寬 326），內距 0 16px 14px，最高 `calc(100% - 48px)`，直向 flex |
| 標題 | 「開箱結果」19px 900（標題字型） |
| 寶箱 | 圖 63×63，名稱 17px 900 |
| 清單框 | 底 rgba(255,250,238,.7)＋1px 框，內距 4px 10px，上距 10 |
| 清單一列 | 高 52、gap 10：44 的圖框、名稱 15px 700、數量「×N」Cinzel 16px 綠（稿 #2F7A6A）；列與列之間 1px 虛線 |
| 超過 4 列 | 清單最高 238，在框內捲動，下緣 28px 淡出 |
| 剩餘 | 「剩 N 個」13px（稿 #7A6040），只在還有同種寶箱時出現 |
| 按鈕（還有） | 「確定」（淺）＋「再開一個」（紅），等寬，間距 10 |
| 按鈕（最後一個） | 只有淺色「確定」，寬 150 |

## Goals / Non-Goals

**Goals:**

- 開寶箱的結果看得到道具圖、名稱、數量，並停在畫面上直到玩家按掉。
- 有好幾個同種寶箱時可以連續開。

**Non-Goals:**

- 抽取規則、背包已滿檢查、內容圖、開箱動畫、一次開多個。

## Decisions

### obtained 改成帶編號、名稱、分類、數量的清單

`UseItemResponse.Obtained` 改成物件清單 `{ itemId, name, category, quantity }`，依抽出順序、同一個 `itemId` 合併並加總數量；跟鐵舖異類合成的 `obtained` 同樣的欄位名，多一個 `category`（前端用它找內容圖與佔位圖）。轉換只在 Api 的回應組裝做（查內容取名稱與分類），Domain 與 Application 的 `GrantedItemIds` 不動。不另開新欄位並存：這個回應只有自家前端在用，一次換掉。

### 只有寶箱類用彈窗

以道具的 `consumable` 是 `StoneBox` 或 `RefineBox` 判斷（寫成 `src/game/` 的純函式），不是看 `obtained` 有沒有東西；其他消耗品照舊走提示條。寶箱成功時不出提示條。

### 剩餘數量與「再開一個」由新的背包內容算

「剩 N 個」＝使用後回來的背包裡，同一個 `itemId` 的寶箱數量總和（純函式）。N ≥ 1 才有「再開一個」，它對其中一格（優先原本那一格，不在了就用同 `itemId` 的另一格）再送一次使用；等待時用共用等待點擋住輸入，成功後彈窗內容整個換成新結果（不累加），失敗時關掉結果彈窗、跳共用失敗彈窗。按「確定」關掉彈窗，詳情卡也已關閉（照現有成功流程）。

### 彈窗用共用 Popup 與證書紙

寶箱不會結算冒險（規格 item-use：只給道具的箱子 `offline` 為 null），彈窗不處理摘要。用 `frontend/src/ui/feedback/Popup.tsx` 加 `.popup--certificate`，符合規格 action-feedback「Popup papers」的獲得類；點遮罩等同「確定」。圖用 `contentAssets.ts` 的查找，缺圖顯示分類佔位圖。

## Implementation Contract

- **API**：`POST /api/inventory/use` 的 `obtained` 是 `[{ itemId, name, category, quantity }]`；沒給道具時是空清單。開 `large-stone-box` 得到兩項、各 `quantity` 1。OpenAPI 文件與 `frontend/src/api/schema.ts` 重新產生。
- **前端資料**：`ItemUseVo.obtained` 改成物件清單，轉換只在 `inventoryData.ts`；現有顯示名稱的地方（`bagText.ts`、`inventory.ts` 的 `itemUseResultLines`、舊畫面）改讀 `name`，文字不變。
- **背包頁**：使用寶箱成功 → 背包與角色照舊更新、詳情卡關閉、不出提示條、出現可及名稱「開箱結果」的彈窗；內容與按鈕照規格 bag-screen「Opening a box shows a result popup」。
- **範圍**：後端只動 Api 的回應與測試；前端動 `src/api/`、`src/game/`、`src/ui/bag/`，舊畫面只做型別跟進。樣式不寫測試。
- **驗證**：後端 API 測試、前端單元與畫面測試、`./scripts/check.sh`、實機截圖（624 與 780 高、430 寬放大檢查紙邊）。

## Risks / Trade-offs

- [回應形狀改變，漏改的地方會壞] → 型別由 `schema.ts` 產生，`tsc -b` 會擋；`check.sh` 會擋過期的 OpenAPI 文件。
- [寶箱與魔石沒有內容圖，彈窗都是佔位圖] → 接受；補圖是另一件事。
