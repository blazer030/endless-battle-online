## 1. 共用的孔元件

- [x] 1.1 新增 `frontend/src/ui/bag/SocketHole.tsx`：收一個孔（空孔，或有魔石的 `stoneId`），畫空孔圖；有魔石時把那顆魔石的道具圖疊在正中、寬高是孔圖的 104%（規格 bag-screen「Holes show the picture of the stone they hold」）。魔石圖用 `src/render/contentAssets.ts` 的查找（照 `ContentImage` 的做法），缺圖或載入失敗顯示道具佔位圖。元件測試：空孔只有空孔圖；有魔石時多一張指到該道具的圖；缺圖時是佔位圖。大小由外層決定（元件填滿容器），疊圖的定位與比例是樣式、不寫測試
- [x] 1.2 [after: 1.1] 背包格子（`BagCell.tsx`，含裝備欄）改用 `SocketHole`；（規格「Category tags and grid」改成照新條文畫孔）情境「Two stones of one kind and different levels」寫成元件測試（兩個孔各指到自己的魔石道具）。既有測試裡 `data-gem` 的斷言改成對應的魔石 id 或空孔

## 2. 其他畫孔的地方

- [x] 2.1 [after: 1.2] 背包道具詳情的鑲嵌列（`ItemDetails.tsx`）改用 `SocketHole`
- [x] 2.2 [after: 1.2] 鐵舖：清單格子的小孔與鑲嵌卡的孔列（`SocketCard.tsx`）、結果彈窗（`ForgeResultDialog.tsx`）改用 `SocketHole`；`forgeCards.ts` 的 `holeGems` 與孔列資料改成帶 `stoneId`（空孔為 null），不再帶顏色。結果彈窗「新鑲上的孔」的發光照舊加在整個孔上
- [x] 2.3 [after: 1.2] 商店的 `PictureHoles.tsx` 改用 `SocketHole`（都是空孔，畫面不變）；`ShopMenu.test.tsx`、`ShopPurchase.test.tsx` 的斷言跟著改

## 3. 移除六色寶石

- [x] 3.1 [after: 2.1, 2.2, 2.3] 刪掉 `frontend/src/game/bag.ts` 的 `Gem`、`gemOf`、`socketGem` 與 `bag.test.ts` 對應的測試、`frontend/src/ui/bag/gemImages.ts`、`frontend/src/assets/bag/gem-{red,purple,blue,white,green,yellow}.webp`；`grep -r "socketGem\|gemImages\|gem-red" frontend/src` 沒有結果。`socket-empty.webp` 留著，由 `SocketHole` 引用。`docs/art/README.md` 若列到這六張圖，一併更新

## 4. 驗證

- [x] 4.1 [after: 3.1] 實機（390 寬，正式內容的魔石圖）：背包格子、裝備欄、道具詳情、鐵舖清單、鐵舖鑲嵌卡、鑲嵌完成彈窗各截一張，確認魔石疊在空孔上、幾乎蓋滿、沒有被裁切或擠到旁邊的標記；對照 `.design-work/work/magic-stones/socket-D.png` 的 ③。小孔（12px）若魔石糊成一團看不出是哪一顆，回報截圖、不要自己改比例
- [x] 4.2 [after: 4.1] `./scripts/check.sh` exit code 0
