## 1. 共用元件與純資料

- [x] 1.1 對話框不放名牌（ui-kit「Dialogue box without a name plate」）：`DialogueBox` 與 `TalkLayer` 不給說話的人時不顯示名牌、不留空位，其餘照舊；補 Storybook 與測試（沒有名牌、結果行與選項仍在）。
- [x] 1.2 [after: 1.1] 對話框上方的輸入區（ui-kit「Dialogue box input area」；design「Design Source」的名字輸入區）：呼叫端給的輸入區放在選項的位置、與對話框同寬；有輸入區時不顯示「還有下文」的記號、按對話框或背景不前進也不搶走 focus；補 Storybook 與測試。
- [x] 1.3 抽出職業介紹的共用版面（design「Implementation Contract」的職業介紹）：把 `ui/temple/JobDetailPanel`、`JobSkills` 的橫幅、六欄數值、技能列抽成共用元件，神殿改用它；結構性變更，神殿現有測試不改就通過，單獨 commit。
- [x] 1.4 標題的純資料（title-and-character-creation「The title starts with Touch to Start」「Sign in on the title panel」「Register on the title panel」「Where the title opens after leaving the game」「Load the character before entering」）：`src/game` 新檔，標題的狀態與轉換——開始、登入、註冊（兩邊各自保留內容、切換清錯誤、等待中不能切）、送出等待、讀角色、讀取失敗、歡迎；打開時依「有沒有 token、從哪裡回來」決定第一個畫面與帳號欄；註冊成功但登入失敗的結果。vitest 照規格的情境寫。
- [x] 1.5 建立角色的純資料（title-and-character-creation「Character creation asks one question at a time」「The registry card follows the answers」「Submit or leave character creation」）：步驟與「答完去哪一題」的規則（規格例子表四列）、名字長度檢查（沿用 `creationDraft` 的字數算法）、登記證各列的內容與能不能點、確認時的六個數值、送出結果對應的步驟與台詞（名字重複、`CHARACTER_NAME_` 開頭、其他代碼、連不上）、離開的詢問（招呼時不問）。台詞照 design「Design Source」的台詞表；`flavor.ts` 拿掉不再出現的字。
- [x] 1.6 公開職業清單的技能加 `slotType`（public-game-data「Public job list with skills」；design「主 session 定的（列給使用者，可以改）」的 `slotType`）：先寫 API 測試（用 TestContent，一個主動、一個被動），回應型別加欄位，`dotnet build` 重產 OpenAPI，`pnpm generate:api` 重產 `schema.ts`。

## 2. 標題頁

- [x] 2.1 [after: 1.4] 開始與登入面板（title-and-character-creation「The title starts with Touch to Start」「Sign in on the title panel」；design「Design Source」的標題尺寸與面板樣式、「主 session 定的（列給使用者，可以改）」的自動填入與輸入法）：招牌與「Touch to Start」、點舞台開面板；毛玻璃面板、兩個欄位（`autocomplete` 照現行）、登入鈕的啟用條件、Enter 送出（選字中不送）、等待中不能重按與 .45 秒後的三個點、錯誤行與改字消失；自動填入時欄位底色不變。
- [x] 2.2 [after: 2.1] 註冊（title-and-character-creation「Register on the title panel」）：「我要註冊」「返回登入」切換與面板長高、三欄都有字才能按、兩次密碼不一樣不送出、註冊後自動登入並直接讀角色、註冊成功但登入失敗時換到登入並填好帳號。
- [x] 2.3 [after: 2.1] 讀角色、讀取失敗、歡迎回來（title-and-character-creation「Load the character before entering」；design「設計 session 定、跟整頁一起定案的（照做）」）：面板淡出與背景推近、沒有名牌的讀取失敗對話框與「重試」、歡迎回來沿用當下背景並可點一下提早進城、城鎮圓形展開；時長放 `motion/timings.ts`。
- [x] 2.4 [after: 2.3] 打開遊戲與回到標題的入口（title-and-character-creation「Load the character before entering」「Where the title opens after leaving the game」；design「使用者定的」的登入過直接進、「主 session 定的（列給使用者，可以改）」）：`App.tsx` 有 token 時先顯示標題背景加三個點（沒有招牌與 Touch to Start），讀不到就清 token 並直接開登入面板；登出、401、離開建立角色回標題時直接開登入面板，帳號欄照規格。

## 3. 建立角色

- [x] 3.1 [after: 1.2, 1.5] 問答與登記證（title-and-character-creation「Character creation asks one question at a time」「The registry card follows the answers」；design「Design Source」的建立角色尺寸）：公會大廳與莉瑟、招呼、名字輸入區（字數、長度不合的提示、Enter 與選字）、性別與出身的選項、職業那一句；登記證同步顯示、正在問的列標示、點填過的列回去改。
- [x] 3.2 [after: 1.3, 1.6, 3.1] 職業介紹面板（title-and-character-creation「Job introduction panel」）：四個分頁、橫幅（場景、依性別的立繪、定位、介紹）、起始能力、每升一級、職業補正、職業技能（主動／被動、「需要 ○○ Lv3」、沒有前置不寫字）、換分頁捲回最上面、「目前選的職業」、「就職」與返回「登記證」。
- [x] 3.3 [after: 3.2] 確認、送出與離開（title-and-character-creation「Confirm and depart」「Submit or leave character creation」）：莉瑟退場換成自己的角色與職業場景、登記證變大多六個數值、「出發」的等待、各種失敗的畫面、返回「標題」與離開的詢問。
- [x] 3.4 [after: 3.3] 出發過場與進城（title-and-character-creation「Confirm and depart」；design「Design Source」的出發過場的時間）：各段時長放 `motion/timings.ts`、途中點一下跳到結尾、結尾 1.5 秒內的第一下只跳過動畫、最後點一下暖光蓋滿再露出城鎮、過場中先載好城鎮的圖。

## 4. 返回鍵與清理

- [x] 4.1 [after: 2.4, 3.4] 裝置返回鍵（title-and-character-creation「Device back key on the title and in character creation」）：註冊回登入、關職業介紹、建立角色詢問離開（招呼時直接離開）、關掉詢問、送出中沒有反應。
- [x] 4.2 [after: 4.1] 清理（design「Implementation Contract」的清理）：刪掉 `Seal`、`JobBook`、舊的 `Passage` 用不到的部分與 `assets/title/` 不再引用的圖（刪之前搜尋引用）；舊測試裡仍成立的行為都已在新測試裡。

## 5. 確認

- [x] 5.1 [after: 4.2] 實機確認（design「Implementation Contract」的驗收、「Risks / Trade-offs」）：624、683、780 三種高度走完沒登入過、註冊到進城、登入過直接進、各種錯誤與讀取失敗、離開、返回鍵，逐格截圖；design「稿上沒畫、照現行保留的」逐項確認還在；用手機尺寸與鍵盤彈出的情況看登入面板與名字輸入區有沒有被蓋住，有的話回報、不自行改版面。
- [x] 5.2 [after: 5.1] `./scripts/check.sh` 通過。

## 6. 其他規格跟上新畫面（實作後補上，只改文件）

- [x] 6.1 `device-back-key`「The back key takes one step back on the topmost layer」「Before entering the game the back key may leave」改成新的標題面板與職業介紹面板；`public-game-data`「Public job data for the information page」的情境不再寫公開職業清單的欄位沒變（多了 `slotType`）。行為已由 1.6 與 4.1 實作。
- [x] 6.2 `action-feedback`「Feedback timings live with the other motion constants」改成標題頁共用同一個等待時間（實作已在 2.1 完成）；`public-game-data` 拿掉「公開職業清單不變」那一句。

## 7. 對照規格後的修正

- [x] 7.1 名字重複後不能原樣再送（title-and-character-creation「Submit or leave character creation」）：名字被用過之後，點登記證改別題再回到名字那一題，「已被使用」仍在、`就這樣` 仍停用，改了字才能按。先在 `creationTalk.test.ts` 寫這條路徑的失敗測試。
- [x] 7.2 出發過場任何時候點兩下都不會直接進城（title-and-character-creation「Confirm and depart」的「An early tap does not enter the town」）：已到城外、對話框還沒出來時點一下，只顯示結尾那一句，1.5 秒內的下一下只跳過動畫、不進城。改 `departure.test.ts` 對應的測試。
- [x] 7.3 [after: 7.1, 7.2] `PublicEndpointsTests` 裡 `The_creation_job_list_is_unchanged` 與上方註解改成新情境名「The creation job list is a separate endpoint」（結構性，單獨 commit）；`./scripts/check.sh` 通過。

## 8. 程式碼審查後的修正

- [x] 8.1 等待建立角色的回應時，登記證的列不能用鍵盤操作（title-and-character-creation「Device back key on the title and in character creation」的送出中沒有反應、design「Implementation Contract」的等待）：按「出發」後、回應到之前，用 Tab 與 Enter 點登記證的名字或職業列都沒有反應，過場照常播放。先寫等待中用鍵盤按登記證列的失敗測試；`onRevisit` 比照返回鈕用 `feedback.unlessBusy`。
- [x] 8.2 出發途中點一下，角色與暖光真的很快到位（title-and-character-creation「Confirm and depart」的 A tap during the departure SHALL jump to its end；`motion/timings.ts` 的註解）：走路途中點一下，角色在 0.25 秒左右站到正中間，不再照原速走完；已到城外、暖光正在退時點一下，暖光也很快退完。進行中的 CSS transition 改變數不會重算，要讓動畫重開或直接結束。樣式不寫測試，改完在瀏覽器逐格看（按出發後約 0.3 秒點一下）。
- [x] 8.3 「歡迎回來」的淡色底改用色票（design「Design Source」的顏色全部用 `theme.css` 的色票；CLAUDE.md 遊戲前端第 3 條）：`TitleScene.css` 不再用 `--glow-rgb`、`--night-rgb`，換成最接近的色票加透明度，白天與夜晚看起來跟現在相近；回報換成哪兩個色票。
- [x] 8.4 [after: 8.1] 登記證的六個數值與職業介紹的六欄數值共用同一個格子元件（結構性，單獨 commit，畫面不變）：`RegistryCard` 不再複製 `ui/jobs/JobIntroduction.tsx` 的 `JobStats` 的格子，兩邊各自決定欄數。
- [x] 8.5 [after: 8.2, 8.3, 8.4] `./scripts/check.sh` 通過。

## 9. Codex 審查後的修正

- [ ] 9.1 出發過場按裝置返回鍵不會進城（device-back-key「Before entering the game the back key may leave」；title-and-character-creation「Device back key on the title and in character creation」）：「登記完成」那一句出現後按返回鍵，不觸發暖光、不進城，交給瀏覽器。原因是 `TalkLayer` 把 `onAdvance` 登記成返回鍵的一步。先寫失敗測試。
- [ ] 9.2 登入過的人打開遊戲，沒有角色、接著問帳號被拒絕為未授權時，不進建立角色（title-and-character-creation「Load the character before entering」）：照讀取失敗處理——清 token、直接開登入面板。`loadCreation` 現在把問帳號的所有錯誤都當成空字串。先寫失敗測試；其他錯誤（連不上、5xx）照舊不擋。
- [ ] 9.3 `TitleScreen_TappingTheWelcome_EntersEarlyAndOnce` 點完後把剩下的 2.4 秒走完再確認只進一次（現在不走時間，之後再呼叫一次也會過）。
- [ ] 9.4 [after: 9.1, 9.2, 9.3] `./scripts/check.sh` 通過。
