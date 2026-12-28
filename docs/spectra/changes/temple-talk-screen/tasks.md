## 1. 共用元件

- [x] 1.1 職業列（ui-kit「Job row」；design「Design Source」的職業列、大頭兩列）：kit 新增職業列——場景底、左邊立繪大頭（頭中心對 x 44）、職業名、名稱後的狀態標籤、熟練度一行、下方條件標籤；可給高度（預設 84）、變暗（大頭與場景變暗、文字不變）、選中（金框）；沒有立繪顯示「立繪待補」。完成時：kit 的元件測試覆蓋「A dimmed row keeps its text」「A row without a portrait」並通過，Storybook 有這個元件的頁面。
- [x] 1.2 等級滑桿（ui-kit「Level slider」）：kit 新增 1～M 的等級滑桿，沒有加減鈕，每級一個點、指定的等級畫大點；拖曳、點位置、方向鍵都能移動，並對輔助技術報出最小、最大與目前等級。完成時：元件測試覆蓋「Marked levels」「Moving with the keyboard」並通過，Storybook 有頁面。
- [x] 1.3 綠色狀態標籤與一般字色的原因（ui-kit「Success status tag and plain panel reason」）：`StatusTag` 多綠色；面板下方的原因可以指定一般字色，預設仍是紅。完成時：元件測試覆蓋「Plain reason」並通過，現有用到 `Panel` 原因的頁面測試不用改就通過。

## 2. 資料準備（frontend/src/game、src/render）

- [x] 2.1 職業列表的資料（temple-jobs「Job list in the temple」；design「資料與台詞是 src/game 的純資料」）：純函式把 `/api/jobs` 的資料轉成——目前職業那一列、五個分頁（沒有職業的停用）、每一階的列（熟練度、每個條件一個標籤含已達未達、能力條件、可不可轉、要不要變暗）、一開始停在哪一階。完成時：`src/game` 的測試覆蓋「Opens on the current tier」「Eligible and locked rows」的表、「Tiers without jobs」「A stat requirement」並通過。
- [x] 2.2 [after: 2.1] 職業詳情的資料（temple-jobs「Job detail in the temple」；design「使用者定的」的滑桿大點）：純函式產生橫幅、轉職條件（目前職業與沒有條件的職業沒有這一段）、每升一級、職業補正、熟練度獎勵、奧義、職業技能（每招的大點是每 5 級）、下方的原因與按鈕狀態、進階路線與前一階職業的列（沿用現有的 path 算法）；沿用 `jobPages.ts` 現有的算法，不重寫。完成時：測試覆蓋「Current job」「Locked job」「Slider marks every fifth level」的表、「Mastery skill not mastered」「Routes of a tier I job」「Previous tier jobs」並通過；`milestoneLevels` 沒有別處用到就刪掉，連同它的測試。
- [x] 2.3 轉生面板的資料（rebirth-screen「Rebirth panel」「Retain percent scale」「Ability rows show now and after rebirth」「Below level 100 the panel shows progress」）：純函式產生標題列、保留比例（沿用 `rebirth.ts` 的刻度算法）、四欄能力表、九個保留標籤、下方列的文字與按鈕狀態、未滿 100 的樣子。完成時：`src/game` 的測試覆蓋這四條的 Scenario 並通過。
- [x] 2.4 對話步驟與台詞（temple-jobs「Job change is confirmed every time」「Job change result」「Loading the job list」；rebirth-screen「Temple entry menu」「Rebirth is confirmed before it is sent」「Rebirth ceremony」「Temple load and send failures」的台詞；design「設計 session 定、跟整頁一起定案的（照做）」）：純資料描述入口、轉職確認（有無失效裝備）、轉職完成、轉職失敗（三種已知原因與其他）、轉生確認、轉生完成、轉生失敗、讀取失敗（從公會前來與從角色頁來的第二個選項不同）。完成時：測試覆蓋「Failure lines」的表與各台詞並通過。
- [x] 2.5 立繪的頭與腳位置（design「立繪對位資料放 src/render」）：`src/render` 新增 28 張立繪的頭 x 與兩腳中心（數值照交接筆記第 4 節的表），並提供職業列大頭、轉生站位要用的換算。完成時：有測試確認 28 個鍵都有資料、換算結果落在畫布內。

## 3. 新畫面（frontend/src/ui/temple）

- [x] 3.1 [after: 2.4] 入口選單與背景（rebirth-screen「Temple entry menu」「Enter and leave the temple from the guild square」）：神殿背景母檔用 `tools/assets` 的 `design` 指令匯入 `src/assets/temple/`（做法同鐵舖與店的正方形背景）；新的神殿畫面開啟時顯示背景、返回「公會前」、瑟蕾娜（高 720）、兩個選項，並讀 `/api/jobs` 與轉生預覽；公會前名牌小字改「轉職・轉生」（放不下就停下回報）。完成時：`TempleScreen.test.tsx` 覆蓋「Menu options」「Open the temple」「Back returns to the guild square」並通過。
- [x] 3.2 [after: 3.1, 1.1, 2.1, 2.5] 職業列表（temple-jobs「Job list in the temple」「Loading the job list」；design「主 session 定的（列給使用者，可以改）」）：選「轉職」顯示面板——目前職業固定在上、分頁、每階的列；換分頁回到頂端；資料還沒到時面板沒有列；讀取失敗由瑟蕾娜說、兩個選項。完成時：畫面測試覆蓋「Opens on the current tier」「Tiers without jobs」「The list cannot be loaded」並通過。
- [x] 3.3 [after: 3.2, 1.2, 1.3, 2.2] 職業詳情（temple-jobs「Job detail in the temple」）：點列開詳情、返回「職業列表」回到那一階；七個區塊照 2.2 的資料畫；技能一次展開一招，展開時滑桿停在自己的等級；技能圖示用現行的圓角方框；下方固定「轉職」與原因；最下面的進階路線／前一階職業可以點，換成那個職業的詳情（回到頂端、技能收起），返回一律回列表並停在正在看的職業那一階。完成時：畫面測試覆蓋「Following a route and going back」「One skill open at a time」「Current job」「Locked job」並通過。
- [x] 3.4 [after: 3.3] 轉職確認與結果（temple-jobs「Job change is confirmed every time」「Job change result」；action-feedback「Confirmation before equipment becomes inactive」）：按「轉職」先讀背包再由瑟蕾娜問（有無失效裝備兩種）；選「轉職」送一次請求、送出中擋重複；成功顯示職業場景滿版與全身立繪、點了回列表並停在新職業那一階，角色用回應的並回報、重讀 `/api/jobs`；失敗照表顯示第一行、點了回詳情，已知原因的拒絕要重讀。完成時：畫面測試覆蓋這兩條的全部 Scenario 與 action-feedback 的「A job change shows the list in its confirmation」並通過。
- [x] 3.5 [after: 3.1, 2.3] 轉生面板與確認（rebirth-screen「Rebirth panel」「Below level 100 the panel shows progress」「Rebirth is confirmed before it is sent」「Temple load and send failures」的讀取部分）：選「轉生」顯示面板；按「轉生」先讀背包再由瑟蕾娜問，卡片列出等級、保留比例與會失效的裝備；取消回面板；預覽讀取失敗由瑟蕾娜說。完成時：畫面測試覆蓋「Panel of an eligible character」「Level 62」、確認的四個 Scenario、「Preview fails to load」並通過。
- [x] 3.6 [after: 3.5] 轉生演出與失敗（rebirth-screen「Rebirth ceremony」「Temple load and send failures」的送出部分；「The offline report of a rebirth is kept for the adventure screen」不變）：成功後播 3.4 秒演出（時間照 design 的時間表，常數放 `src/motion/timings.ts`），結尾顯示回應的數字；演出中點一下跳到結尾、結尾再點回面板並重讀預覽；減少動態時直接顯示結尾；角色用回應的並回報；離線報告照現行規則保留；失敗由瑟蕾娜說、面板數字不動。完成時：畫面測試覆蓋「Result of the ceremony」「Pressing twice」「Reduced motion」「Rebirth request fails」「Second press while sending is ignored」並通過，現有離線報告的兩個測試照樣通過。

## 4. 接線與清理

- [x] 4.1 [after: 3.4] 從角色頁來，並拿掉角色頁的轉職（temple-jobs「Arriving from the character screen」；character-screen「Registration card and portrait」與移除的四條；action-feedback「Popup button colours」「Disabled controls look」「Popup papers」——轉職成功彈窗與職業詳情的紅色「轉職」不再存在）：角色頁的「轉職」開神殿的職業列表（沒有入口、返回寫「角色」、不提供轉生），回角色頁時顯示最新的角色；刪掉 `JobList.tsx`、`JobDetail.tsx`、`JobRowButton.tsx`、`JobChangedPopup.tsx` 與 `CharacterScreen` 裡對應的流程、測試與只給它們用的函式和樣式。完成時：`GameScreen.test.tsx` 覆蓋「Round trip」、`CharacterScreen.test.tsx` 覆蓋「The job change button leads to the temple」並通過；角色頁其他測試通過。
- [x] 4.2 [after: 3.6, 4.1] 返回鍵（rebirth-screen「Device back key in the temple」；device-back-key「The back key takes one step back on the topmost layer」的「One step per press」）：神殿的每一層照表登記返回鍵的動作。完成時：測試覆蓋表上八種情況（含「Back key on the job detail」「Back key while sending」）並通過。
- [x] 4.3 [after: 3.6] 刪掉舊神殿（design「舊素材只清神殿自己的」）：刪掉 `RebirthConfirmPopup.tsx`、`RebirthDonePopup.tsx`、舊的 `TempleScreen.css` 內容與只給舊畫面用的函式、`theme.css` 裡只給舊神殿用的變數；`assets/temple/` 的 `oath-paper`、`quill`、`stamp`、`interior` 先搜尋確認沒有別處引用再刪。完成時：搜尋這些檔名在 `frontend/src` 沒有結果，`pnpm check` 通過。

## 5. 驗證

- [x] 5.1 [after: 4.2, 4.3] 實機確認並截圖（樣式不寫測試，在這裡看）：用測試帳號在舞台高 624、683、780 各走一遍——入口、職業列表一階與二階、條件未達的列、女性角色、職業詳情（可轉、未達、目前職業）、技能展開與滑桿（大點在 5、10）、轉職確認（有與沒有失效裝備）、轉職完成、轉職失敗、從角色頁進來再回去、轉生面板（可轉生、未滿 100）、轉生確認、轉生演出（逐格記錄出現的元素，不只看結尾）、轉生失敗、讀取失敗、公會前名牌小字。28 張立繪逐張看：職業列的大頭有沒有對到頭、轉職完成有沒有置中、轉生時腳有沒有在法陣中心、武器有沒有超出畫面。截圖放共用筆記並回報哪些沒看到。
- [x] 5.2 [after: 5.1] `./scripts/check.sh` exit code 0。
