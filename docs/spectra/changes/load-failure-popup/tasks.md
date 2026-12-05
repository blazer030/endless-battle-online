## 1. 共用的讀取失敗彈窗

規格：action-feedback「Shared load failure popup」「Loading and failures are announced」。設計：「讀取失敗一律用共用彈窗，NPC 不說」「彈窗兩顆鈕，第二顆依讀取的範圍決定」「文字固定「讀取失敗」，不分原因」「硬規則」「Design Source」。

- [x] 1.1 （Shared load failure popup）新增共用元件：`role="alertdialog"`、名稱「讀取失敗」、文字「讀取失敗」、兩顆淺色鈕——右「再試一次」按下呼叫重試並收起，左依參數是「回城鎮」或「關閉」並呼叫對應的處理；點遮罩不關。先寫失敗測試：`LoadFailurePopup.test.tsx` 的 `shows 讀取失敗 with retry and the town button`、`shows 關閉 for a part of a screen`、`pressing outside does nothing`。
- [x] 1.2 [after: 1.1] 樣式照「Design Source」的數值（兩顆鈕的排法、寬度、顏色用 `theme.css` 既有變數，淡入淡出用 `timings.ts` 既有常數）。樣式不寫測試；驗證：瀏覽器量彈窗與兩顆鈕的尺寸符合設計數值。照 Design Source 的表：兩鈕各 120×36、間距 10、文字下方 14px，直接用既有 `.popup__button`。

## 2. 整頁讀取失敗改用彈窗

設計：「彈窗後面是讀取中的樣子」。每一項單獨一個行為性 commit；移除後用不到的 CSS、台詞與型別在同一個 commit 一起拿掉。

- [x] 2.1 [after: 1.1] （inn-screen「Inn load failure」「Innkeeper lines」）旅館讀取失敗顯示共用彈窗（回城鎮），背後是讀取中的櫃檯，瑪莎不說讀取失敗的句子；台詞表拿掉「哎呀，今天的房帳一時找不到……」。先改寫既有的讀取失敗測試並新增 `InnScreen` 測試 `a failed load shows the load failure popup and retry loads the rooms`、`回城鎮 leaves the inn`。
- [x] 2.2 [after: 1.1] （companions-screen「Companions load failure」）同伴入口讀取失敗顯示共用彈窗（回城鎮），讀取成功前門不能按，米菈與巴頓不說讀取失敗的句子。測試：`CompanionsScreen` 的 `a failed load at the entrance shows the load failure popup`、`the doors do not respond until a load succeeds`。
- [ ] 2.3 [after: 1.1] （honour-screen「Honour loading and load failure」「Lise speaks feedback and errors」）勳章所讀取失敗顯示共用彈窗（回城鎮），莉瑟維持讀取中的句子；台詞表拿掉「哎呀，帳冊一時翻不到了……」。測試：`HonourScreen` 的 `a failed load shows the load failure popup and retry greets the player`。
- [ ] 2.4 [after: 1.1] （missions-screen「Loading, load failure and empty boards」）任務板讀取失敗顯示共用彈窗（回城鎮），軟木板維持 6 張空白紙條，莉瑟不說讀取失敗的句子。測試：`MissionsScreen`（或 `MissionBoard`）的 `a failed load shows the load failure popup over the blank board`。
- [ ] 2.5 [after: 1.1] （character-screen「Loading and load failure」）角色頁七個請求任一失敗顯示共用彈窗（回城鎮），登記證與手札維持讀取中；「再試一次」七個全部重送。測試：`CharacterScreen` 的 `a failed request shows the load failure popup and retry sends all seven again`。
- [ ] 2.6 [after: 1.1] （bag-screen「Loading the bag screen」）背包讀取失敗顯示共用彈窗（回城鎮），格子維持讀取中。測試：`BagScreen` 的 `a failed load shows the load failure popup and retry shows the bag`。
- [ ] 2.7 [after: 1.1] （shop-screen「Loading the shop screen」的角色與背包）商店街讀取失敗顯示共用彈窗（回城鎮），隱藏的讀取失敗 alert 一併移除。測試：`ShopScreen` 的 `a failed character or inventory load shows the load failure popup`。
- [ ] 2.8 [after: 1.1] （forge-screen「Loading the forge screen」）鐵舖三個請求任一失敗顯示共用彈窗（回城鎮），不論帳簿有沒有翻開；鐵匠不說「嘖，帳簿一時找不到……」，重試三個全部重送。測試：`ForgeScreen` 的 `a failed load shows the load failure popup whether or not a ledger is open`、`the smith does not speak the load failure`。

- [ ] 2.9 [after: 2.1, 2.2, 2.3, 2.4, 2.8] （Shared load failure popup）彈窗出現時 NPC 的台詞泡泡不顯示（旅館、同伴、勳章所、任務板、鐵舖）。測試：`ForgeScreen` 的 `the speech bubble is hidden under the load failure popup`，其餘四頁在各自 2.x 的測試裡加同一個斷言。

## 3. 局部讀取失敗改用彈窗

- [ ] 3.1 [after: 2.2] （companions-screen「Companions load failure」）獸欄與傭兵所讀取失敗顯示共用彈窗（關閉），關閉回入口；背後只有空欄位或空名冊。測試：`StablePage`、`HallPage` 各一條 `a failed load shows the load failure popup and 關閉 returns to the entrance`。
- [ ] 3.2 [after: 3.1] （companions-screen「Deploy place list load failure」）派遣地點清單讀取失敗顯示共用彈窗（關閉），關閉收起派遣單；巴頓不說「嘖，冒險地的清單一時翻不到……」。測試：`HallPage` 的 `a failed place list shows the load failure popup and 關閉 closes the deploy sheet`。
- [ ] 3.3 [after: 2.7] （shop-screen「Loading the shop screen」的商品）商品讀取失敗顯示共用彈窗（關閉），關閉回商店街；頁面維持六列空白。測試：`MenuPage`（或 `ShopScreen`）的 `failed goods show the load failure popup and 關閉 returns to the shop list`。
- [ ] 3.4 [after: 1.1] （adventure-screen「Map and moving」）地圖的世界清單讀取失敗顯示共用彈窗（關閉），關閉收起地圖。測試：`AdventureMap` 的 `a failed world list shows the load failure popup and 關閉 closes the map`。

## 4. 收尾

- [ ] 4.1 [after: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9, 3.1, 3.2, 3.3, 3.4] （Loading and failures are announced）頁面裡不再有讀取失敗的 `role="alert"` 訊息。驗證：`LoadFailurePopup` 或任一頁的測試 `a load failure is announced only by the popup`；`grep -rn "資料讀不到\|一時找不到\|一時翻不到\|一下子找不到" frontend/src` 沒有讀取失敗用的字串。
- [ ] 4.2 [after: 4.1] 實機確認：`preview_start` 開 api 與 web，在頁面攔下請求讓它失敗，13 處各看一次——彈窗出現、背後是讀取中、「再試一次」成功後顯示內容、第二顆鈕回到規格表列的地方；舞台高 624 與 780 各看一次彈窗沒有超出舞台。
- [ ] 4.3 [after: 4.2] `./scripts/check.sh` exit 0。
