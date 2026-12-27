開工前先讀 `design.md`（Design Source 的數值表、Decisions、Implementation Contract）、`.spectra/design-cache/inn-talk-screen/InnTalk.dc.html`，以及共用筆記資料夾的 `design-inn-talk-handoff-2026-12-27.md` 與 `inn-talk-shots/` 截圖。新畫面先做在 `frontend/src/ui/inn/` 的新檔案裡，舊畫面的檔案與測試在第 6 組才換掉，中間每一步都要能 build、測試全綠。樣式不寫測試，只在第 7 組做畫面確認。

## 1. 共用元件（frontend/src/ui/kit）

- [x] 1.1 對話框的主題行（ui-kit「Dialogue subject line」；design「kit 補三處，名稱由實作決定」）：`DialogueBox` 可以多給一組名稱與附註，顯示在台詞上面、名稱在前；沒給就沒有這一行；型別上不能同時給主題與結果。先在 `DialogueBox.test.tsx` 加「A confirmation names its subject」失敗測試，再實作；story 加一個帶主題與選項的例子。尺寸照 design「前層」的確認主題行。`TalkLayer` 把這個欄位照樣傳下去。
- [x] 1.2 面板標題列右側的內容（ui-kit「Panel title aside」）：`Panel` 有標題時可以多給一段內容，顯示在標題列右端、與標題同一行；沒給時標題列照舊。先在 `Panel.test.tsx` 加「A title with an aside」失敗測試，再實作；story 加一個例子。
- [x] 1.3 滑桿最小值的關閉樣子（ui-kit「Slider off position」）：`Slider` 可以標明最小值是關閉；值在最小時握把灰色、軌道不填色，其他值與沒標明時外觀照舊，回報的值不受影響。先在 `Slider.test.tsx` 加「Off at the minimum」失敗測試（按「+」仍回報 5），再實作；外觀用 story 確認（握把 grey-200、沒有那 11px 的填色）。

## 2. 資料準備（frontend/src/game）

- [x] 2.1 結構性變更（單獨 commit，註明 refactor）：把 `frontend/src/game/inn.ts` 裡新畫面還要用的函式（`roomEffect`、`stayLength`、`remainingClock`、`stayRemainingClock`、`activeRoom`、`stayProgress`、`restFeeText`、`innRevealOrigin`）與只給舊泡泡、橫幅、詳情用的（`innkeeperLine`、`InnkeeperEvent`、`isInnkeeperFailure`、`lodgingLine`、`replaceNotice`）分清楚，新畫面的檔案只引用前者；行為不變，前後測試都綠。`stepThreshold` 冒險頁設定（`frontend/src/game/settings.ts`）還在用，不動。
- [x] 2.2 旅館門檻的換算（design「『略過』與 0 合併只做在旅館畫面，後端不改」；inn-screen「Automatic rest panel」的 threshold steps 例表）：純函式把存的值換成畫面上的值與字（−1 與 0 都是最左邊「略過」，33 顯示 `33%`）、−／＋ 的下一個值（略過 → 5、5 → 略過、33 → 35／30、100 不能再加）、畫面的值換回要送的值（最左邊送 −1）、兩組值算不算相同（−1 與 0 相同）。先寫例表的失敗測試，再實作；放 `frontend/src/game/`。
- [x] 2.3 [after: 2.1] 旅館的位置與談話步驟（design「頁面層次與台詞是 src/game 的純資料」；inn-screen「Innkeeper talk and layers」「Booking confirmation」「Booking results」的台詞表）：純資料描述入口／客房／自動住宿三個位置、入口三種台詞（剛進來沒入住、剛進來有入住、從面板回來）、訂房確認三種台詞與主題行（房名、`效果・時長`）、訂房三種結果、存門檻兩種結果、讀取失敗的台詞與選項。先寫台詞表的失敗測試，再實作。

## 3. 入口與讀取

- [x] 3.1 [after: 1.1, 2.3] 入口與層次（inn-screen「Innkeeper talk and layers」）：新的旅館畫面顯示大廳背景、返回與金錢；入口是瑪莎、名牌「瑪莎」、依情況的台詞與選項「客房」「自動住宿」；選了之後瑪莎與對話框收起、顯示該面板，返回標示「旅館」、按了回入口並說「還有什麼要幫忙的嗎？」；談話步驟時返回按不到。先寫「Greeting follows the stay」「Choosing a panel and coming back」兩條失敗測試，再實作。版面照 design「前層」「背景」。
- [x] 3.2 [after: 3.1] 讀取與讀取失敗（inn-screen「Inn load failure」、action-feedback「Shared load failure popup」「Loading and failures are announced」）：開啟時讀旅館清單，讀取中入口可用、打開的面板顯示空白佔位列與一個名為「讀取中」的狀態；失敗時不開共用彈窗，瑪莎在前層說失敗結果「讀取失敗」「登記簿不知道放哪了，／我再找找。」，選項「再試一次」「回市集」，失敗結果以 `role="alert"` 朗讀、沒有 alertdialog。先寫「The innkeeper speaks the failure」「Retry after a failed load」「Leaving after a load failure」與 action-feedback「An inn load failure is announced by the dialogue box」的失敗測試，再實作。

## 4. 客房

- [x] 4.1 [after: 3.2, 1.2] 客房面板（inn-screen「Rooms panel」；design「住宿時長寫在面板標題，用第一間房的秒數」）：標題「客房」右側「一次 <時長>」；目前入住一行（房名、效果、`剩 <時間>`、時間條），每秒更新、不到一小時改 MM:SS、到期或沒有入住寫「目前沒有住宿加成」且不畫時間條；六間房照 API 順序一間一列（房間圖、房名、效果、價格），入住中的那間標「入住中」，金錢不夠的價格標成不足但列仍可按，不顯示房徽。先寫「Stay line for an active stay」「Stay line counts seconds under an hour」「The stay ends while the panel is shown」「Stay length text」「A room the character cannot afford」的失敗測試，再實作。尺寸照 design「客房面板」。
- [x] 4.2 [after: 4.1] 訂房確認（inn-screen「Booking confirmation」；design「換房不再寫被取代那間的剩餘時間」——確認裡不寫被取代那間的效果與剩餘時間）：按金錢夠的房間開確認、不送請求，對話框有主題行、依入住狀況的台詞、選項「入住＋價格」（主要）與「取消」；取消回面板；有選項時按背景不動作；按金錢不夠的房間不開確認、不送請求，直接出金錢不足的失敗結果。先寫該條五個 Scenario 的失敗測試，再實作。
- [x] 4.3 [after: 4.2] 訂房結果（inn-screen「Booking results」、action-feedback「Shared failure popup」的「The inn does not use the popup」；design「用字：金錢不足，不寫金幣不夠」）：送出時用共用的動作等待、選項外觀不變；成功「入住成功」、`NOT_ENOUGH_MONEY`「金錢不足」並在背景重讀角色更新金錢、其他失敗「沒有入住成功」，各配瑪莎的台詞、沒有選項，按對話框或背景回客房面板；成功後金錢、目前入住、「入住中」都更新，失敗後維持原樣；不出現任何彈窗。先寫「Booking succeeds」「Money spent elsewhere」「Connection failure」「Slow booking shows the waiting ink dots」的失敗測試，再實作。

## 5. 自動住宿

- [x] 5.1 [after: 3.2, 1.2, 1.3, 2.2] 自動住宿面板（inn-screen「Automatic rest panel」的顯示與調整、「Rest fee display」）：標題「自動住宿」右側「一次 免費」或「一次 <費用> 起」，不寫等級；HP、SP 各一列（標籤、「低於」、滑桿與 −／＋、數值），0～100 一格 5，最左邊顯示「略過」、滑桿是關閉樣子、− 停用，100 時 ＋ 停用；存的 −1 與 0 都顯示在最左邊；不是 5 的倍數的值照原值顯示、動了才對齊；調整不送請求。先寫「Stepping a threshold」「Confirm is disabled until something changes」「Skip and zero count as the same value」「Rest fee text」的失敗測試，再實作。尺寸照 design「自動住宿面板」。
- [x] 5.2 [after: 5.1] 確認才存與結果（inn-screen「Automatic rest panel」的儲存部分）：「確認」在兩個值都跟存好的一樣時停用；按了用共用的動作等待送一次設定更新、帶兩個門檻、最左邊送 −1；成功「設定好了」、失敗「沒有存成功」，各配台詞、沒有選項，關掉後回面板——成功時顯示存好的值且「確認」停用，失敗時留著玩家改的值且「確認」可按；沒按確認就返回，再進來是存好的值、沒有送過請求。先寫「Saving sends both thresholds once」「Saved」「Saving fails」「Leaving without confirming」的失敗測試，再實作。

## 6. 換上新畫面與清理

- [x] 6.1 [after: 4.3, 5.2] `GameScreen.tsx` 改用新的旅館畫面：從市集點旅館以圓形展開進入、入口按「市集」以反向收回並帶著最新的角色回市集、旅館開著時不送冒險請求（inn-screen「Enter and leave the inn from the market」不變，三個 Scenario 的測試在新畫面上仍然通過）。
- [x] 6.2 [after: 6.1] 大廳背景重新轉檔（design「大廳背景重新轉檔，舊圖與樣式只清旅館自己的」）：在 `tools/assets` 用 `pnpm cli design inn lobby <原圖>` 從 `.design-work/assets/c04de1d40fd03bff6157d1578f06da45.jpg` 轉出 1280 寬的 `frontend/src/assets/inn/lobby.webp`；不上傳 R2、內容圖清單沒有變更（`git status` 只有這一張圖變了）。驗證：檔案寬 1280，H 780 的實機畫面背景不模糊。
- [x] 6.3 [after: 6.1] 刪掉舊旅館：舊的 `InnScreen`／`InnAutoRest` 實作與測試、`inn.ts` 裡只給泡泡、橫幅、詳情用的函式與測試、`InnThresholdSaveDelayMilliseconds`（確認沒有別處使用）、旅館自己才用的樣式與圖。刪之前逐一 grep：`InnScreen.css` 裡任務、勳章所、角色、商店、背包、同伴、神殿引用的樣式留著；`assets/inn/` 的 `parchment*`、`pin`、`close`、`counter-*`、`door-plate` 與 `counterTop`、房徽圖都有別頁在用，留著；`screenImages.ts` 的旅館預載清單改成新畫面實際用到的圖。驗證：`pnpm check` 通過，其他頁的測試不受影響。action-feedback「Popup papers」「Disabled controls look」只是條文拿掉旅館的詳情紙卡、註明旅館改用 kit 元件，沒有新行為，不另寫測試；刪掉詳情紙卡後確認沒有殘留的引用。保留行為的測試（剩餘時間格式、到期、`NOT_ENOUGH_MONEY` 後重讀、離開時交回角色、不送冒險請求）確認都在新測試裡。

## 7. 驗證

- [x] 7.1 [after: 6.2, 6.3] 實機確認並截圖：用測試帳號在舞台高 624、700、780 各走一遍——入口（有入住、沒入住）；客房（清單、訂房確認三種台詞、成功、換房、續住、金錢不夠的房間、連線失敗、剩餘時間每秒更新）；自動住宿（略過、拖拉、− ＋、確認成功、存失敗後數字還在、沒確認就返回、Lv 夠高時的費用）；讀取失敗的再試一次與回市集。逐格確認：前層整層一起淡入淡出不閃、失敗時對話框輕晃、最長的主題行「鬥士通鋪　物理傷害 ×1.05・8 小時」不折行、624 高時六間房不用捲。回頭看鐵舖的對話框、面板、滑桿外觀沒有變。截圖放共用筆記資料夾，回報跟稿子不一樣的地方。
- [x] 7.2 [after: 7.1] `./scripts/check.sh` exit code 0。

## 8. 驗收後的修正

驗收（主 session 2026-12-27：check.sh、讀改動、Codex 審查、實機）發現的三項。7.1、7.2 已完成的紀錄不動，修完重跑檢查。

- [x] 8.1 存門檻等待中不能改值（inn-screen「Automatic rest panel」的「No edits while saving」）：`ActionWait` 只擋滑鼠與觸控，等待回應時用鍵盤仍能改滑桿與 −／＋，存成功後那些改動被丟掉。先在 `RestPanel.test.tsx` 寫失敗測試（按「確認」、回應前對 HP 滑桿按右方向鍵，值不變；成功後顯示送出的值、「確認」停用），再讓等待中的門檻不接受變更。
- [x] 8.2 等級變了就重讀旅館清單（inn-screen「Rooms panel」的「Prices follow a level gained in the inn」）：存門檻會結算冒險、角色可能升級，房價與休息費用依等級計算，但清單只在進旅館時讀一次（實機：Lv 14 存完變 Lv 19，畫面仍是 700／1,400，重進才是 950／1,900）。旅館的動作回來的角色等級跟讀清單時不同，就在背景重讀清單（不出墨點），成功後換上新的價格與費用，失敗維持原樣、不說失敗。先寫該情境的失敗測試與「重讀失敗時維持原樣、沒有失敗對話」的測試，再實作。
- [x] 8.3 前層不能被捲動：`TalkLayer` 的外層是 `overflow-hidden`，立繪超出舞台底讓它可以被捲（scrollHeight 840 對 700）；焦點或程式把裡面的元素捲進視野時，整個前層連對話框一起往上移（實機用自動化點擊時移了 108px）。改成不能捲的裁切（`overflow-clip`），鐵舖一起受益。樣式類，不寫測試；驗證：瀏覽器裡對前層設 `scrollTop = 100` 後讀回仍是 0，旅館與鐵舖的前層外觀不變。
- [x] 8.4 [after: 8.1, 8.2, 8.3] `./scripts/check.sh` exit code 0。

## 9. 確認鈕改平面按鈕

使用者 2026-12-27 的決定，見 design「自動住宿的確認用平面按鈕」。

- [ ] 9.1 平面按鈕的大尺寸（ui-kit「Large panel button」）：`PanelButton` 可以選大尺寸——44 高、宋體 700 16px、字距 .06em、寬度由外面給；沒選時外觀照舊（鐵舖不變）。先寫「A large primary action」的失敗測試（停用時是名為「確認」的停用按鈕、按了不呼叫），再實作；story 加大尺寸的一般與停用兩個例子。顏色照 design 那一節。
- [ ] 9.2 [after: 9.1] 自動住宿的「確認」改用大尺寸的平面主要按鈕，150×44、置中、上 6 下 14、面板高度不變；行為不變，`RestPanel.test.tsx` 現有測試照樣通過。樣式不寫測試；驗證：實機截圖一般與停用兩種狀態，沒有紙紋、邊框、陰影。
- [ ] 9.3 [after: 9.2] `./scripts/check.sh` exit code 0。

