## 1. obtained 改成帶編號、名稱、分類、數量的清單

- [ ] 1.1 `POST /api/inventory/use` 的 `obtained` 回 `{ itemId, name, category, quantity }` 清單（規格 item-use「Using an item reports the items it granted」），同一種合併、依抽出順序；OpenAPI 文件與 `frontend/src/api/schema.ts` 重新產生。驗證：`InventoryEndpointsTests` 涵蓋該規格的三個情境。
- [ ] 1.2 [after: 1.1] 前端 `ItemUseVo.obtained` 改成物件清單，轉換只在 `inventoryData.ts`；提示條與舊畫面顯示名稱的地方改讀 `name`，顯示的文字不變。驗證：`inventoryData.test.ts`、`bagText.test.ts`、`inventory.test.ts` 通過，`tsc -b` 沒有錯誤。

## 2. 只有寶箱類用彈窗

- [ ] 2.1 [after: 1.2] 背包頁使用 `StoneBox`／`RefineBox` 成功時不出提示條，改出證書紙的「開箱結果」彈窗：寶箱圖與名稱、每項一列（圖或分類佔位圖、名稱、×數量），超過 4 列在框內捲動；其他消耗品照舊出提示條（規格 bag-screen「Opening a box shows a result popup」與修改後的「Item actions」）。樣式照 design.md 的 Design Source 表，顏色用 theme.css 變數。驗證：`BagScreen.test.tsx` 涵蓋「Open one of several boxes」「Open the last box」「Other consumables keep the notice」。

## 3. 剩餘數量與「再開一個」由新的背包內容算

- [ ] 3.1 [after: 2.1] `src/game/` 有純函式從使用後的背包算出同種寶箱還剩幾個、下一個要用哪一格；彈窗在還有時顯示「剩 N 個」與「確定」「再開一個」，沒有時只有「確定」。驗證：單元測試涵蓋規格「popup content」表的三列。
- [ ] 3.2 [after: 3.1] 「再開一個」再送一次使用：等待時共用等待點擋住輸入，成功後彈窗只顯示新結果與新的剩餘數量、背包跟著更新，失敗時關掉結果彈窗並跳共用失敗彈窗。驗證：`BagScreen.test.tsx` 涵蓋「Open another」「Opening another fails」。

## 4. 驗收

- [ ] 4.1 [after: 3.2] 實機：在本機開魔石寶箱（還有剩）、大魔石寶箱、最後一個寶箱、連按「再開一個」到背包已滿，624 與 780 高各截圖存 `.design-work/shots/bag-chest-popup-impl/`，並在 430 寬視窗放大檢查證書紙邊沒有露線。
- [ ] 4.2 [after: 4.1] `./scripts/check.sh` 以 exit code 0 通過。
