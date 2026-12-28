## 1. 盤點與登記表

- [x] 1.1 盤點（design「Context」的類別表）：列出遊戲畫面裡每一個可以退回一步的層——元件、所在頁面、現在怎麼退、是不是一直掛著只用樣式顯示隱藏、返回鍵要做什麼（照 device-back-key「The back key takes one step back on the topmost layer」的表歸類）。完成時：清單交給主 session，歸不進表裡任何一類的層先停下來問，不自己決定。
- [x] 1.2 登記表（design「誰最上面」「登記的內容有三種」；Implementation Contract 的 `backSteps.ts`）：`frontend/src/game/backSteps.ts` 純 TypeScript，可以登記一步或擋住、取消登記，`pressBack()` 只問最後登記的那一個並回報做了、被擋住或沒有人登記。完成時：單元測試涵蓋三種回報、後登記的先被問、取消登記後輪到前一個。

## 2. 接上瀏覽器的返回

- [x] 2.1 [after: 1.2] 進遊戲後返回鍵不離開（device-back-key「The back key stays in the game」；design「不改網址、只留一筆紀錄」）：`App.tsx` 進到 `GameScreen` 時放墊子紀錄，`popstate` 時呼叫 `pressBack()` 再把墊子放回去；網址不變、沒有可前進的紀錄；`/info` 不受影響。完成時：三個 Scenario 有測試並通過。
- [x] 2.2 [after: 2.1] 標題與建立角色（device-back-key「Before entering the game the back key may leave」；design「標題與建立角色沒得退時讓它離開」）：登記表不是空的才放墊子，空的時候返回鍵照瀏覽器原本的行為。完成時：兩個 Scenario 有測試並通過。

## 3. 各層登記

- [x] 3.1 [after: 2.1] 頁面返回鍵（device-back-key 表的最後一列與「Disabled back control」）：`kit/BackButton` 與 `companions/BackButton` 顯示時登記自己的 `onClick`，停用時登記成擋住。完成時：「Back from a screen」「A screen opened from the forge」「Town」「Disabled back control」有測試並通過。
- [x] 3.2 [after: 3.1] 彈窗（design「讀取失敗彈窗＝離開鍵」「彈窗走原本的淡出」）：`feedback/Popup` 可點遮罩的登記淡出關閉，`LoadFailurePopup` 登記離開鍵。完成時：「A popup closes first」「Load failure popup leaves」有測試並通過。
- [x] 3.3 [after: 3.1] NPC 對話與等待（device-back-key「The back key does nothing when there is no step back」）：`kit/TalkLayer` 開著時登記呼叫端的關閉、沒有就擋住；動作等待中擋住；進出場動畫中擋住（design「進出場動畫中不動」）。有選項的對話等於退回的那個選項、入口選單不算一層（design「盤點後補的歸類」）。完成時：「A dialogue closes first」「A result with options」「An entrance menu is not a layer」「Waiting for a result」「A blocked layer does not let the press through」有測試並通過。
- [x] 3.4 [after: 1.1, 3.1] 各頁自己的單據、明細、子頁：照 1.1 的清單逐一登記。含就地確認、職業介紹冊、空白登記證（design「盤點後補的歸類」）。完成時：「One step per press」「An in-place confirmation」「The blank registration card」「A paper on the character creation screen」「Title load failure」有測試並通過，1.1 清單上每一層都有一條測試或在同類的測試裡被涵蓋，清單對照表附在回報裡。

## 4. 驗證

- [x] 4.1 [after: 3.2, 3.3, 3.4] 實機確認（design「Risks」的三項）：用手機（Android 的返回鍵與 iPhone Safari 的邊緣右滑至少各一）或瀏覽器的手機模式加上一頁鍵，走過城鎮、每個內頁、對話與彈窗開著、等待中、冒險畫面、標題頁；記下點過畫面之前與之後按返回的差別、iPhone 右滑有沒有閃一下。沒有實機能測的項目在回報裡寫明沒測到。
- [x] 4.2 [after: 4.1] `./scripts/check.sh` exit code 0。
