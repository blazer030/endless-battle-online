## 1. 後端：一次賣出多筆

- [x] 1.1 Domain 能判斷一整批賣出能不能做、值多少錢（規格 bag-actions「Selling several items at once」）。在 `Shop` 加整批的檢查與總價（名稱由實作定，例如 `CanSellBatch`、`SellPriceOfBatch`），每筆沿用 `Shop.CanSell`／`Shop.SellPrice`（design「金額逐筆取整再相加」）。先在 EndlessBattle.Tests 的 Domain 測試寫失敗測試，一條一個行為：`SellBatch_TotalIsFlooredPerEntry`（10 藥×20、1 劍×15、7 礦×5 → 124）、`SellBatch_FirstRefusedEntryDecidesTheReasons`（藥、勳章 → `NOT_FOR_SALE`）、`SellBatch_EmptyDuplicateOrOversized_IsRequestInvalid`（空、同一個 inventoryId 兩次、501 筆）。用測試自己的假資料，不讀正式內容。
- [x] 1.2 [after: 1.1] `ShopService` 多一個整批賣出的用例：同一個 `unitOfWork` 裡檢查全部、通過才扣道具加錢並回背包（design「全部成功或全部不賣」）；裝備中的回 `EQUIPPED`、不在背包的回 `ITEM_NOT_FOUND`（與 `SellAsync` 同樣的判斷）。先寫 Application 層失敗測試 `SellBatchAsync_SellsEveryEntryAndAddsTheMoney` 與 `SellBatchAsync_OneRefusedEntry_ChangesNothing`（拒絕後背包與金錢都和之前相同）。
- [x] 1.3 [after: 1.2] `POST /api/shop/sell-batch` 收 `sales`、回背包，拒絕時 HTTP 400 帶原因代碼；Api 只轉資料。先寫用 Testcontainers 的 API 失敗測試（EndlessBattle.Tests/Api）：`SellBatch_三種道具一次賣出`（規格情境「Selling three kinds in one request」，2,000 → 2,124、藥剩 20）、`SellBatch_一筆不合整批不賣`、`SellBatch_整批層級的拒絕`（規格「batch refusals」表的每一列）。`dotnet build` 後 `backend/openapi/EndlessBattle.Api.json` 有新端點。

## 2. 前端：資料與狀態

- [x] 2.1 [after: 1.3] `pnpm generate:api` 更新 `src/api/schema.ts`；`ApiClient.sellBatch(sales)` 送 `POST /api/shop/sell-batch` 並把回應轉成 `InventoryVo`。先寫 client 的失敗測試（請求內容與回應轉換）。
- [x] 2.2 批次選取的規則放在 `frontend/src/game/batchSale.ts`（純 TS，不 import React）：切換一格（一疊＝整疊）、能不能選（勳章與售價 0 不行）、目前分類的全選對象（可賣且 `enhanced` 為 false；design「全選只選目前分類，略過強化過的裝備」）、是否已全選、全不選只清目前分類、各分類選了幾格、總件數、總金額（逐筆 `sellPrice` 相加）、確認清單的排序（強化過的在前，其餘照背包順序）、調整數量（1 到整疊）、重讀背包後的修正（不存在的拿掉、超過的降到現有）。每個行為先寫一條失敗測試（`batchSale.test.ts`），數字用規格 bag-screen 兩條條文的情境（24 件 237、全選略過 +2 鋼劍、25 件 437、12 件 307、8 件 80）。
- [x] 2.3 批次賣出失敗的文字：`ITEM_NOT_FOUND`、`INVALID_QUANTITY` → 「道具數量已變動」，其餘照既有的代碼文字或「連線失敗」。先寫失敗測試，再加在 `src/game`（與現有賣出錯誤文字同一處）。

## 3. 前端：畫面

- [x] 3.1 開工前向 EBO-design 確認這個模式要用的新圖（「批次賣出／全選」按鈕、勾選圓圈、底列、確認視窗的紙）有哪些、放在 `frontend/src/assets/bag/` 的檔名；沒有的圖不自己畫。驗證：回報裡列出收到的檔案清單。
- [x] 3.2 [after: 2.2, 3.1] 進入與離開批次模式、點格子選取、不能選的格子、吊牌上的選取數、「全選／全不選」、底列的件數與金額（規格 bag-screen「Batch sale mode」的六個情境）。先在 `BagScreen.test.tsx`（或新的 `BagBatchSale.test.tsx`）寫失敗測試，一個情境一條，名稱用情境名；批次模式下點格子不開詳情、「＋」格不在畫面上、上半部的按鈕停用也各有斷言。位置、透明度、尺寸照 design.md 的 Design Source 表，不寫測試。
- [x] 3.3 [after: 2.3, 3.2] 批次確認視窗與送出（規格 bag-screen「Batch sale dialog」的七個情境）：清單排序與紅字、−／＋ 的上下限、「共 N 件／獲得 N 金錢」、取消保留選取與數量、成功後離開模式並顯示「賣出 N 件，獲得 N 金錢」、連不上時視窗與選取保留、`INVALID_QUANTITY`／`ITEM_NOT_FOUND` 時重讀背包並修正選取（design「被伺服器拒絕時重新讀背包」）。一個情境一條失敗測試。等待與失敗用 `useActionFeedback`、`ActionWait`、`FailurePopup`，按鈕顏色照 `action-feedback` 規格（確定賣出紅、取消淺色）。
- [x] 3.4 [after: 3.3] 單件賣出不受影響：現有 `BagScreen.test.tsx` 的賣出測試全部維持通過，另加一條 `BagScreen_AfterLeavingBatchMode_CellOpensItemDetails`。

## 4. 驗證

- [x] 4.1 [after: 3.4] 實機確認：390×780 與 390×624 各走一次「進入→在三個分類各選幾件→全選→賣出→在視窗把一疊減少→確定賣出」，對照板子的 `msSome`、`msAskLossy`、`msAskMany`（`.design-work` 下 `zsh work/bagfit/shots.sh …`）；清單很長時在視窗內捲動、不出現整頁捲動；Network 只有一次 `sell-batch`。把看到的差異寫在回報裡。
- [x] 4.2 [after: 4.1] `./scripts/check.sh` exit code 0。

## 5. 審查後的修正

- [x] 5.1 取消 500 筆上限（規格 bag-actions 已改；design「全部成功或全部不賣」下的說明）：移除 `Shop.MaxBatchSales` 與對應的拒絕，刪掉測試裡 501 筆那一項；空清單與重複編號仍是 `REQUEST_INVALID`。先把 `SellBatch_EmptyDuplicateOrOversized_IsRequestInvalid` 改名並改成只測空與重複，另加一條 `SellBatch_ManyEntries_IsAllowed`（600 筆都合規 → 沒有拒絕原因）。
- [x] 5.2 [after: 5.1] 一次請求的背包扣除一起寫入：Application 的背包介面多一個「一次更新多格數量、移除多格」的操作，`SellBatchAsync` 只呼叫它一次，Infrastructure 的實作讀一次、存一次。先寫用 Testcontainers 的失敗測試：賣三格（一格賣光、兩格部分）後背包內容正確；並在 Application 測試斷言批次賣出對背包只有一次寫入呼叫。單件賣出的行為不變。
- [x] 5.3 批次確認視窗開著時，背後的格子、分類吊牌、「全選」與底列滑鼠鍵盤都碰不到（規格 bag-screen「The controls behind the dialog cannot change the selection」）。先寫失敗測試 `BatchDialog_ControlsBehindAreInert`（比照 `AdventureScreen_SettingsOpen_ControlsBehindAreInert`）；失敗彈窗要仍然按得掉。
- [ ] 5.4 [after: 5.2, 5.3] `./scripts/check.sh` exit code 0。

