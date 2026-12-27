開工前先讀 `design.md`（Design Source 的數值表、Decisions、Implementation Contract）、`.spectra/design-cache/shop-talk-screen/ShopTalk.dc.html`，以及共用筆記資料夾的 `design-shop-talk-handoff-2026-12-28.md` 與 `shop-talk-shots/` 截圖。新畫面先做在 `frontend/src/ui/shop/` 的新檔案裡，舊畫面的檔案與測試在第 6 組才換掉，中間每一步都要能 build、測試全綠。樣式不寫測試，只在第 7 組做畫面確認。

## 1. 共用元件

- [ ] 1.1 清單列右側的金額（ui-kit「List row price」；design「kit 補兩處；道具圖與標籤排搬到共用位置」）：`ListRow` 可以改給金額——千分位數字配錢袋圖示，列的朗讀名稱帶「<金額> 金錢」；標成不足時用錯誤色並可以從畫面查到是不足，列照樣能按；給文字或不給時外觀照舊。先在 `ListRow.test.tsx` 寫「A price on a row」「A price the character cannot pay」的失敗測試，再實作；story 加一般與不足兩個例子。尺寸照 design「商品清單」的價格。
- [ ] 1.2 能力比較列（ui-kit「Stat comparison lines」）：kit 新元件，一行一項——名稱、有正負號與千分位的數值、右側一欄差值（正 `▲N`、負 `▼N`、零 `—`，N 有千分位、不帶正負號）；沒給差值就不顯示。先寫「Higher, lower and equal」「No difference given」的失敗測試，再實作；加 story。尺寸與顏色照 design「前層」的能力列。背包的 `Difference` 不動。
- [ ] 1.3 結構性變更（單獨 commit，註明 refactor）：`ForgePicture`、`ForgeTags` 與 `game/forgeTags.ts` 搬到不屬於鐵舖的位置並改掉名字裡的 Forge（design 同一節），鐵舖改引用新位置；行為不變，搬動前後鐵舖與 kit 的測試都綠。

## 2. 資料準備（frontend/src/game）

- [ ] 2.1 結構性變更（單獨 commit，註明 refactor）：把 `frontend/src/game/shop.ts` 裡新畫面還要用的（`shops`、`shopOf`、`shopRevealOrigin`、分類順序、`goodsOf`、`priceTooHigh`、`purchaseTotal`、`canPurchase`）與只給翻書、紙頁、購買卡、提示用的（`openLine`／`closeLine`、`menuTop`、`rowEffect`、`rowRequirement`、`stepQuantity`、`quantityControls`、`purchaseNotice`、`purchaseFailureText`）分清楚，新畫面的檔案只引用前者；行為不變，前後測試都綠。
- [ ] 2.2 數量上限（shop-screen「Purchase confirmation」的「Upper end of the quantity」例表；design「金錢不夠的商品照樣開確認，數量上限是買得起的數量」）：純函式回傳某件商品在目前金錢下的數量上限——裝備固定 1，其餘 `min(99, max(1, floor(金錢 ÷ 單價)))`——以及把數量夾在 1 到上限之間。先寫例表四列的失敗測試，再實作。
- [ ] 2.3 商品列與確認卡的標籤資料（shop-screen「Goods panel」；design「消耗品的效果拆成標籤」）：純函式把商品轉成列上要畫的標籤——裝備是每項加成一個能力標籤（戰鬥值在後）、消耗品是背包效果文字照「、」拆開的標籤、材料沒有——以及條件標籤（能力名、數值、是否不足，用 `detailRequirements` 的判斷）。先寫「A consumable's effect」「Short of money and of a requirement」裡資料部分的失敗測試（`背包任一分類 +5 格` 是一個標籤；只有力量標成不足），再實作。
- [ ] 2.4 [after: 2.1] 商店的位置與談話步驟（design「頁面層次與台詞是 src/game 的純資料」；shop-screen「Purchase confirmation」「Purchase results」的台詞表、「Loading the shop screen」）：純資料描述商店街／店裡兩個位置、返回的標示（市集、商店街、鐵舖）、招呼、七位店長的確認／買到／錢不夠／格子滿／沒買成台詞、結果行文字（`買到 <名稱>` 與 ` ×N`、`金錢不足`、`<分類>的格子滿了`、`沒有買成`、`讀取失敗`）、讀取失敗的選項（再試一次、回商店街或回鐵舖）、名牌只取「・」後面的名字。先寫兩張台詞表與結果行的失敗測試，再實作。

## 3. 商店街與進店

- [ ] 3.1 [after: 2.4] 商店街面板（shop-screen「Shop list」、「Shopkeeper greeting and layers」的層次部分）：新的商店畫面在商店街顯示街景、返回「市集」、金錢與面板「商店街」，七間店照等級一間一張卡（Lv 標籤、店名、店長稱號與名字），不顯示商品數或價格，清單在面板內捲動。先寫「Cards carry no goods summary」的失敗測試，再實作。版面照 design「商店街」。
- [ ] 3.2 [after: 3.1] 進店的招呼與返回（shop-screen「Shopkeeper greeting and layers」；design「招呼是進店的一步，商品在招呼時就開始讀」）：點店卡進店並送那家的商品請求（讀過不重送）；先顯示店長、名牌與招呼，沒有選項、不壓暗、還沒有商品面板；點對話框或背景收起並顯示商品面板；店裡返回標示「商店街」，招呼時也能按，回商店街後清單捲回進店前的位置；每次進店都再說一次招呼。先寫「Greeting before the goods」「Dismissing the greeting」「Back during the greeting」「Going back keeps the list position」（含 490 px 的例子）「Greeting again on re-entering」「High-level shop is enterable」的失敗測試，再實作。店長位置照 design「前層」的 left 表。
- [ ] 3.3 [after: 3.2] 讀取與讀取失敗（shop-screen「Loading the shop screen」、action-feedback「Shared load failure popup」「Loading and failures are announced」；design「商品、角色、背包任一還沒到，商品面板都顯示佔位列」「購買的結果與商品讀取失敗由店長說，角色或背包讀不到仍用共用彈窗」「商品讀取失敗的台詞沿用『沒買成』那一句」）：角色讀到前金錢顯示「—」；商品、角色或背包還沒到時商品面板是六列空白佔位、沒有分頁；商品讀不到時不開共用彈窗，店長說失敗結果「讀取失敗」與該店的沒買成台詞，選項「再試一次」「回商店街」，再失敗再出現，回商店街後再進同一家會重讀；角色或背包讀不到時顯示共用的讀取失敗彈窗（回城鎮），這時店長不說讀取失敗。先寫「Goods fail and retry」「Leaving after the goods fail」「Goods still loading after the greeting」「Shop list fails」與 action-feedback「A failed load of a shop's goods is announced by the dialogue box」的失敗測試，再實作。

## 4. 商品面板

- [ ] 4.1 [after: 3.3, 1.1, 1.3, 2.3] 商品面板（shop-screen「Goods panel」、bag-screen「Rating bonuses on items are listed by name」）：標題是店名；分頁只列這家有賣的分類、照固定順序、沒有「全部」、進店時在第一個；換分頁顯示該分類的商品（照伺服器順序）並捲回最上面；一列有道具圖（孔畫在圖下緣）、名稱、價格、標籤、`需要`＋條件標籤；金錢不夠的價格標成不足、條件不足的那一項標成不足且圖示框變錯誤色，每一列都能按；沒有商品的店只有標題。先寫「Tabs follow the stock」「Changing the tab goes back to the top」「Holes on the picture」「A consumable's effect」「Short of money and of a requirement」的失敗測試，再實作。bag-screen 那一條只是把條文裡商店的名稱換成新的，戰鬥值加成排在其他加成後面由 2.3 的標籤資料涵蓋，不另寫測試。尺寸照 design「商品清單」。

## 5. 購買

- [ ] 5.1 [after: 4.1, 1.2, 2.2] 購買確認（shop-screen「Purchase confirmation」；design「金錢不夠的商品照樣開確認，數量上限是買得起的數量」）：按商品列開確認、不送請求——店長與對話框到前層並壓暗、返回按不到、選項「購買＋總價」（主要）與「取消」、選項上面是商品卡；卡上有道具圖與孔、名稱、分類；裝備列能力比較（同部位身上那件，空著當 0）與有條件時的 `需要<能力>` 各行，條件不足不擋購買；消耗品列效果標籤；消耗品與材料有數量（−、＋、滑桿，1 到上限），總價跟著數量；買得起一個時說該店的確認台詞，否則「購買」停用、失敗結果「金錢不足」與錢不夠台詞；取消回到同一分頁、同一捲動位置；有選項時按背景不動作。先寫該條五個 Scenario（含例表）與「有選項時按背景不動作」的失敗測試，再實作。尺寸照 design「前層」。
- [ ] 5.2 [after: 5.1] 購買結果（shop-screen「Purchase results」、action-feedback「Shared failure popup」的「The shop does not use the popup」、「Money is reloaded after NOT_ENOUGH_MONEY」；design「購買失敗後回清單，不留確認」「用字：金錢不足，不寫金幣不夠」）：「購買」用共用的動作等待送出、選項外觀不變；結果是沒有選項與卡片的談話步驟——買到（多個時 ` ×N`）、`NOT_ENOUGH_MONEY`「金錢不足」、`BAG_FULL`「<分類>的格子滿了」、其他「沒有買成」，各配該店長的台詞；點對話框或背景回商品面板（同分頁、同位置），成敗都一樣；成功後換上回傳的背包、重讀角色並更新金錢與各列的不足標記，`NOT_ENOUGH_MONEY` 後在背景重讀角色；不出現彈窗與定時提示。先寫該條六個 Scenario 與 action-feedback 兩個相關 Scenario 的失敗測試，再實作。
- [ ] 5.3 [after: 5.2] 從鐵舖來（shop-screen「Arriving from the forge」；design「從鐵舖來：跳過招呼，直接開那件的確認」）：帶著店等級與道具打開時不經商店街與招呼，商品到了就顯示那件所在的分頁並開它的確認；那家沒賣就停在第一個分頁、不開確認；取消或買完留在商品面板；返回一律標示「鐵舖」並帶最新的角色回鐵舖，到不了商店街；商品讀不到時第二個選項是「回鐵舖」，角色或背包讀不到時彈窗的離開鈕是「關閉」並回鐵舖。先寫該條四個 Scenario 的失敗測試，再實作；forge-screen「Opening a source outside the forge」的「Back from the shop」測試仍然通過。

## 6. 換上新畫面與清理

- [ ] 6.1 [after: 5.3] `GameScreen.tsx` 改用新的商店畫面：從市集點商店街以圓形展開進入、商店街按「市集」以反向收回並帶著最新的角色回市集、商店開著時不送冒險請求（shop-screen「Entering and leaving the shop screen」不變，兩個 Scenario 的測試在新畫面上仍然通過）；從鐵舖開商店照 5.3。
- [ ] 6.2 [after: 6.1] 刪掉舊商店與翻書（design「翻書模組與舊素材只清商店自己的」）：舊的 `ShopInterior`、`MenuPage`、`PurchaseCard`、`PictureHoles`、`shopLayout` 與它們的測試、樣式；`shop.ts` 裡只給舊畫面用的函式與測試；`game/book.ts`、`render/shopMenuBook.ts`、`render/bookFlip.ts`（含 `shopMenuCover` 若還在）與測試；`ShopZoomMilliseconds`、`ShopLeaveMilliseconds`、`ShopNoticeMilliseconds` 等只有舊畫面用的常數；`assets/shop/` 的菜單封面、內頁、皮扣帶；`theme.css` 的 `--shop-*` 變數。每一項刪之前 grep 確認沒有別處使用，有別頁在用的留著（`item-frame.webp`、`assets/title/` 的書籤圖、`ShopScreen.css` 與 `InnScreen.css` 裡被別頁引用的樣式）；`screenImages.ts` 的商店預載清單改成新畫面實際用到的圖（街景、店背景、店長）。驗證：`pnpm check` 通過，其他頁的測試不受影響，`frontend/src` 裡 grep 不到 `shopMenuBook`、`bookFlip`、`game/book`。action-feedback「Disabled controls look」只是條文拿掉商店的數量鈕、註明商店改用 kit 元件，沒有新行為，不另寫測試。保留行為的測試（回商店街捲回原位、`NOT_ENOUGH_MONEY` 後重讀、離開時交回角色、不送冒險請求、商品讀過不重讀）確認都在新測試裡。

## 7. 驗證

- [ ] 7.1 [after: 6.2] 實機確認並截圖：用測試帳號在舞台高 624、700、780 各走一遍——商店街（捲動、七張卡）；進店招呼（點對話框、點背景、招呼時按返回）；商品面板（Lv 1 與 Lv 4 的七個分頁不折行、Lv 7 只有武器、換分頁回頂端、條件不足與金錢不夠的列）；確認（裝備比較、有條件與沒條件、道具數量到上限、金錢不夠）；結果（買到一個、買到多個、格子滿、連線失敗、金錢不足後金錢更新）；商品讀取失敗的再試一次與回商店街；從鐵舖的材料來源進商店、買完回鐵舖數量有更新。逐格確認：背景淡入不閃、前層整層一起淡入淡出、失敗時對話框輕晃、最長的價格（七位數）與最長的標籤排不溢出、確認卡內容多時在卡內捲動。對照 `shop-talk-shots/` 五張截圖，回頭看鐵舖的清單與標籤外觀沒有變。截圖放共用筆記資料夾，回報跟稿子不一樣的地方，以及高 780 時店背景糊不糊。
- [ ] 7.2 [after: 7.1] `./scripts/check.sh` exit code 0。
