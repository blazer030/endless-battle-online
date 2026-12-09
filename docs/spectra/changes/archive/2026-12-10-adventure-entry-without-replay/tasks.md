每一步照 TDD：先寫會失敗的測試、看到它失敗，再寫剛好讓它通過的程式；每一步結束 `cd backend && dotnet test`（或 `cd frontend && pnpm check`）全綠。結構性與行為性變更分開 commit。

## 1. Domain：離線倍率與一次遭遇

- [x] 1.1 〔結構性，行為不變〕把 `AdventureSimulator.Run` 迴圈裡「一輪」（開打前住宿／NPC 遭遇／一場戰鬥加收尾的住宿或間隔）抽成可單獨呼叫的一段，`Run` 改成重複呼叫它（設計「模擬器的介面」）。不新增測試、不改任何斷言；驗證：`dotnet test` 全綠。單獨 commit（♻️ refactor）。
- [x] 1.2 〔行為〕離線倍率（需求「Idle waits are one and a half times as long」情境 Waits by pace 的三列；需求「Time between fights」前四個情境的等待開始時刻與兩種節奏的下一場時刻；設計「倍率是 Domain 的一個常數」）：在 `AdventureSimulatorTests` 寫失敗測試——倍率 1.5、一擊必殺的角色（每場 1.5 秒）模擬 65 秒，第一場在第 0 秒，之後每 9 秒一場；戰敗後的下一場在住宿開始後 30 秒、活著住宿後 15 秒；`ClosingWait` 的秒數仍是 5／10／20；回傳值能得到最後一段等待開始的時刻。再加 `BattleTiming.IdleWaitMultiplier = 1.5` 與模擬器的倍率輸入（預設 1）。期望值由常數算出，不寫死 7.5。 [after: 1.1]
- [x] 1.3 〔行為〕一次遭遇的入口（需求「Advance simulates the elapsed time」情境 One request, one battle、A character who must rest first；需求「The wait before the next fight is reported」三個情境；設計「advance 開打一場；offline 與其他『先結算』只結算離線的部分」）：四條失敗測試——一場戰鬥加間隔（事件從第 0 秒起、最後一個事件是間隔）；打完要住宿（最後是住宿、沒有間隔）；開打前就要住宿（只有住宿事件、`Summary.Fights` 0）；NPC 遭遇（NPC 事件與第 0 秒的間隔）。每條都只有一次遭遇。 [after: 1.2]
- [x] 1.4 〔行為〕事件改成「要或不要」，移除 30 秒窗口（需求「Only the encounter a request opens is reported as events」，取代移除的「Only the last 30 seconds are reported as events」；需求「The summary counts automatic rests」情境 Rests outside the reported events are counted）：先寫失敗測試——不輸出事件模擬 3600 秒，`Events` 是空的、`EventsCoverAll` false、`Summary` 與輸出事件時完全相同（同一個種子）。再移除 `CatchUpWindowSeconds`，改 `AdventureRun.cs` 的註解；綁著 30 秒窗口的既有測試改成新的輸入，只動與事件範圍有關的斷言，`Summary`、角色、掉落、熟練度的斷言不動。 [after: 1.3]
- [x] 1.5 〔行為〕兩段接起來（設計「模擬器的介面」；需求「Only the encounter a request opens is reported as events」情境 Idle battles are reported only in the summary）：失敗測試——先離線模擬一段、再從它的結果開一次遭遇，合併後的摘要、掉落、升級、任務進度、捕捉、補給剩餘與角色，等於「同一個種子分兩次各自算再手動相加」；事件只有第二段的。合併寫在 Domain。 [after: 1.4]

## 2. Application／Api：兩種請求

- [x] 2.1 〔修缺陷第一條：API 層級〕在 `AdventureEndpointsTests` 寫失敗測試（需求「Advance simulates the elapsed time」情境 One request, one battle、A request before the wait is over）：等待剛過的角色 `POST /api/adventure/advance`，`events` 只有一場（第一個事件在第 0 秒、最後是間隔或住宿）、`eventsCoverAll` true、`summary.fights` 1；緊接著再送一次，`events` 是空的、`waitSecondsLeft` 大於 0。此時因為伺服器照時鐘開打而失敗。 [after: 1.5]
- [x] 2.2 〔第二條：最小重現〕在 `AdventureServiceTests`（假時鐘、固定種子、一擊必殺的角色）寫失敗測試：需求「Advance simulates the elapsed time」例子表的五列（第 4、6.6、8、12、16 秒），每列斷言離線場數、有沒有開遭遇、`WaitSecondsLeft`、`LastSettledAt`。 [after: 2.1]
- [x] 2.3 讓 2.1、2.2 一起轉綠（設計「等待從它開始的時刻算起，兩種節奏共用同一段等待」「沒在看的時間照離線節奏結算，不回報事件」「advance 開打一場；offline 與其他『先結算』只結算離線的部分」）：`AdventureService` 加結算入口（只做離線：從 `LastSettledAt + (倍率 − 1) × SavedWait.WaitSeconds` 起算，結束後 `LastSettledAt`＝最後等待開始＋基本秒數）；`AdvanceAsync` 先結算，等待已過且能打再開一次遭遇。沒有離線場次也沒開遭遇時不寫入。傭兵、寵物飢餓、掉落、熟練度的寫入順序不變。 [after: 2.2]
- [x] 2.4 離線結算的情境（需求「Time without a watching request is settled at the idle pace」五個情境）：先寫失敗測試再補——65 秒 7 場且 `LastSettledAt` 落在第 63 秒；第 2 秒不寫入；打到一半的整場算完（另含需求「Time between fights」情境 A lost fight that runs past the time available：第 8 秒開打、第 12 秒戰敗，`LastSettledAt` 在第 32 秒、存下來的等待是那次住宿）；通行證到期前才算；沒有存等待的角色從 `LastSettledAt` 起算。24 小時上限的既有測試照舊通過。 [after: 2.3]
- [x] 2.5 `/api/adventure/offline` 改用結算入口（需求「Entering the adventure settles and reports the time away」情境 Returning after an hour、Entering opens no encounter；設計同 2.3）：`AdventureEndpointsTests` 先寫失敗測試——離開 3600 秒進場，`events` 是空的、`eventsCoverAll` false、`summary.fights` 大於 0、`offline.awaySeconds` 3600；等待剛過 1 秒進場，沒有事件、`waitSecondsLeft` 0、資料庫的角色沒被改。 [after: 2.4]
- [x] 2.6 其他先結算的呼叫端改用結算入口（設計同 2.3）：`CharacterService.UpdateSettingsAsync`、`InventoryService`、`WorldService` 各先寫一條失敗測試——等待已過的角色做這個操作後，沒有開遭遇（`LastSettledAt` 沒有往未來移動、場數不變），離線場次照算。移動回報的等待（需求「A move keeps the wait in view」，不改）既有測試照舊通過。 [after: 2.5]
- [x] 2.7 住宿在兩種節奏之間切換（需求「Idle waits are one and a half times as long」情境 Entering during an idle wait、Leaving during a watched wait；設計「等待從它開始的時刻算起，兩種節奏共用同一段等待」的表）：`AdventureServiceTests` 照設計表的五列各一條；需求「Automatic rest」情境 Rest waiting time：住宿事件的秒數在兩種節奏都是 10／20。 [after: 2.6]
- [x] 2.8 不能多打（需求「Advance simulates the elapsed time」情境 Switching between requests cannot fight more、An expired area pass）：假時鐘每 0.25 秒交替呼叫結算與推進共 60 秒，總場數不超過「每次等待一過就推進」的對照組；禁區通行證到期的角色推進不開遭遇、`waitSecondsLeft` 0。 [after: 2.7]
- [x] 2.9 平衡報告不受影響（設計「模擬器的介面」）：`BalanceReportService` 用預設倍率，呼叫方式不變；跑 `dotnet test --filter-class "*BalanceReportServiceTests"` 與 `--filter-class "*AdminReportTests"`，基準數字的斷言不改就全綠。在報告用到模擬器的地方加一行註解：估的是看著的節奏，離線約為它的七成。 [after: 2.8]
- [x] 2.10 兩個視窗不能多打（需求「Advance simulates the elapsed time」情境 Two windows cannot fight more 與例子 Two advances for the same wait；設計「多個視窗同時開著冒險頁」）：先讀 `AdventureService.AdvanceAsync` 的交易與衝突處理，確認兩個同時到的 advance 不會各開一場；在 `AdventureEndpointsTests`（真資料庫）寫測試——同一個角色等待一過同時送兩個 advance，只有一個回應帶事件，另一個是沒有事件的回應或 409，角色的經驗與金錢只多一場的量；再用假時鐘跑 60 秒「兩個用戶端各自播完就送、另外亂送」，總場數不超過單一用戶端的對照組。沒有保護就先補到測試通過。 [after: 2.8]

## 3. 換技能欄位先結算（後端）

- [x] 3.1 〔API 層級〕在 `SkillEndpointsTests` 寫失敗測試（需求「Changing skill slots settles the adventure first」情境 Idle time before the change is fought with the old slots）：等待在 60 秒前結束、欄位 1 裝著必定施放的技能的角色，`PUT /api/skills/slots` 清空欄位 1 後，回應的欄位 1 是空的，緊接著 `POST /api/adventure/offline` 的 `summary.fights` 是 0（那 60 秒已經結算掉）。 [after: 2.6]
- [x] 3.2 〔最小重現〕在 `SkillServiceTests`（沒有就新增）寫失敗測試（情境 Battles after the change use the new slots）：假時鐘、固定種子，`SetSlotsAsync` 清空欄位 1 之後把時鐘撥到等待結束再 `AdvanceAsync`，那一場的 `Summary.SkillsCast` 是 0；對照組不換欄位則大於 0。 [after: 3.1]
- [x] 3.3 讓 3.1、3.2 一起轉綠（設計「換技能欄位：後端先結算，前端不改」）：`SkillService` 注入 `AdventureService`，`SetSlotsAsync` 驗證通過後先呼叫結算入口，用結算後的角色做版本鎖的寫入與 `loadout.ReplaceAsync`，寫法比照 `CharacterService.UpdateSettingsAsync`。 [after: 3.2]
- [x] 3.4 邊界（情境 An invalid request settles nothing、Nothing to settle）：裝沒學過的技能被拒絕時 `last_settled_at` 不變；結算點在 4 秒後的角色換欄位成功，`last_settled_at` 與存下來的等待不變；結算與寫入之間角色被別的請求改過時回 409、欄位不變。先看到該失敗的失敗。 [after: 3.3]

## 4. 前端

- [x] 4.1 只有摘要的回應接上倒數（需求「The adventure screen resumes a wait it did not see begin」情境 Entering with only a summary to show、Entering while an idle battle is under way；設計「前端：播完才要下一場，往返時間不補償」第 1 點）：先在 `battlePlayback.test.ts` 寫失敗測試——回應沒有事件、`summary.fights` 30、`eventsCoverAll` false、`waitSecondsLeft` 4、`waitEvent` 是間隔：`takeDue` 交出摘要行，`resumeWait` 回傳那個間隔與 4 秒，`timelineEndsAt` 是收到後 4 秒。再讓 `resumeWait` 不被摘要行擋住。
- [x] 4.2 進場不用等就立刻要第一場（需求「The adventure screen asks for one encounter at a time」情境 Entering with the wait already over、Nothing to fight；設計同上第 2 點）：`useAdventureLoop.test.tsx` 先寫兩條失敗測試——`enterAdventure` 回沒有事件、`waitSecondsLeft` 0（有摘要與沒摘要各一種），`advance` 立刻被呼叫一次；`advance` 回沒有事件、`waitSecondsLeft` 0 時，10 秒內不再送。 [after: 4.1]
- [x] 4.3 409 一秒後重送（需求「Settling on entry and polling」情境 A conflict is retried after a second；設計「請求失敗與 409」）：`useAdventureLoop.test.tsx` 先寫失敗測試——時間線走完送出的 advance 回 409，1 秒後再送一次、不顯示錯誤；其他失敗顯示「連線不穩」並在 2 秒後重試一次（情境 A failed advance is retried once after two seconds），再失敗才交回 10 秒輪詢。兩個毫秒數都放 `frontend/src/motion/timings.ts`。 [after: 4.2]
- [x] 4.4 一請求一場的請求順序（需求「The adventure screen asks for one encounter at a time」情境 One request, one fight；需求「Settling on entry and polling」）：`useAdventureLoop.test.tsx` 或 `battlePlayback.test.ts`——回應在 T 收到（遭遇 0、攻擊 1、打倒 1.5、間隔 1.5 等 5 秒）：T + 6.5 秒之前沒有送 advance，T + 6.5 秒送一次。預期直接通過（現有行為）；把它寫成收到就送時會失敗。 [after: 4.3]
- [x] 4.5 畫面層（需求「Settling on entry and polling」情境 Entering shows nothing from the time away、Coming back to the page shows nothing from the time hidden；需求「Battle log line for battles that were not played」四個情境；設計「摘要行照現況補規格，不改內容」）：`AdventureScreen.test.tsx`——進場回應 13 場、沒有事件：戰報只多一行摘要、沒有任何一場的明細；摘要行的文字照規格（含三個選用段與千分位）；`eventsCoverAll` true 時沒有摘要行；分頁隱藏後變回可見送的是 `enterAdventure`。更新假設「一次回應多場」或「進場帶最後 30 秒事件」的既有測試。 [after: 4.4]
- [x] 4.6 換技能後下一場生效（需求「The adventure screen asks for one encounter at a time」情境 A setting changed during a fight applies to the next one）：`AdventureScreen.test.tsx`——一場戰鬥播到一半時換欄位：只送 `PUT slots`、沒有多送結算請求；正在播的那一場照原樣播完；之後那次 advance 的事件才出現新技能。 [after: 4.5]

## 5. 文件

- [x] 5.1 `grep -rn "30 秒\|CatchUpWindow\|最後一段\|FightInterval\|5 秒" backend frontend/src CLAUDE.md README.md docs/research docs/art`（排除 `bin`、`obj`、`node_modules`）找出還在講 30 秒窗口、或把 5／10／20 秒說成固定節奏的註解與文件並改掉；CLAUDE.md 與 README 提案時沒有提到，仍沒有就不動。「EBO 遊戲機制」成品要補「離線等待 1.5 倍、看著時一請求一場」，回報給主 session 更新，不在這裡改。 [after: 4.6]

## 6. 驗證

- [x] 6.1 `./scripts/check.sh` exit code 0（機器負載低時跑；背景跑時不要在指令後面接會蓋掉 exit code 的東西）。 [after: 5.1]
- [x] 6.2 平衡基準：後台的平衡報告重跑一次，與存下來的基準比對，數字不變（設計「模擬器的介面」）。 [after: 6.1]
- [x] 6.10 新角色第一次進冒險頁才開始算（需求「Time without a watching request is settled at the idle pace」情境 A new character's first entry settles nothing、Time before the first entry is never made up；設計「新角色：第一次進冒險頁才開始算」）。先寫 API 層級的失敗測試：建角 60 秒後 offline 沒有摘要與離線報告、接著的 advance 回第一場的事件；建角一小時後先改設定或移動、再進場，三個請求都不結算。現有角色（已送過冒險請求或已有結算紀錄）行為不變，要有一條測試釘住。完成後 check.sh exit 0。 [after: 6.2]
- [x] 6.3 實機：看著時一請求一場（需求「The adventure screen asks for one encounter at a time」「Advance simulates the elapsed time」）。本機起 API 與前端，冒險頁放在前景連續看 10 分鐘，攔 `fetch` 記每次 advance 的送出時刻與回應：帶事件的回應都剛好一次遭遇、`eventsCoverAll` 都是 true；每次送出都在上一批事件與等待播完之後；戰報沒有摘要行。逐格看舞台：倒數牌數到 1 之後才出現下一場遭遇。 [after: 6.1]
- [x] 6.4 實機：換技能、改設定下一場生效（需求「Changing skill slots settles the adventure first」）。裝一個幾乎每回合都會施放的主動技能，戰鬥中把它卸下：正在播的那一場可能還有施放，下一場起不再出現；再裝回去，下一場起又出現。改住宿門檻同樣在下一場生效。 [after: 6.3]
- [x] 6.5 實機：離線 20 分鐘（需求「Time without a watching request is settled at the idle pace」「Idle waits are one and a half times as long」）。把測試角色的 `last_settled_at` 往前調 20 分鐘（或實際離開），進冒險頁：戰報只有一行摘要、沒有明細；離線彈窗的場數與算式相符——用同一個角色看著打 5 分鐘量出平均一場的戰鬥秒數 D，離線場數約為 1200 ÷（D + 7.5），看著約 1200 ÷（D + 5 + 往返），比值約七成；有升級時關掉離線彈窗後接著跳升級彈窗。 [after: 6.4]
- [x] 6.6 實機：住宿與戰敗的等待（需求「Automatic rest」「Idle waits are one and a half times as long」）。讓角色打輸（去打不過的地區）：看著時住宿牌從 20 倒數、數完才開下一場；活著住宿（調高住宿門檻）從 10 倒數。離線：查資料庫的 `last_settled_at` 與摘要的場數、住宿次數，確認戰敗後 30 秒、住宿後 15 秒才有下一場（用一段只會戰敗的離線時間算：場數約為時間 ÷（D + 30））。 [after: 6.5]
- [x] 6.7 實機：進出頁面不能多打（需求「Advance simulates the elapsed time」情境 Switching between requests cannot fight more）。記下角色的總場數（任務進度或經驗），5 分鐘內反覆進出冒險頁、切換分頁：場數不超過 6.3 量到的看著 5 分鐘的場數。回城鎮幾秒又進來：舞台接倒數或立刻開打，不重播。 [after: 6.6]
- [x] 6.8 實機：請求失敗（設計「請求失敗與 409」）。用瀏覽器把 advance 擋掉 15 秒再放行：畫面顯示「連線不穩」，恢復後戰報出現一行摘要、接著繼續一請求一場；存設定與 advance 撞在一起（409）時畫面不報錯、約 1 秒後繼續。擋掉一次就放行時：2 秒後重試成功、戰報沒有摘要行。 [after: 6.7]
- [x] 6.9 實機：兩個視窗（需求「Advance simulates the elapsed time」情境 Two windows cannot fight more；需求「Settling on entry and polling」情境 A second window shows the state without the fight）。同一個角色開兩個分頁都停在冒險頁、都在前景（兩個視窗並排）5 分鐘：用資料庫或任務進度算總場數，不超過 6.3 量到的單一視窗 5 分鐘場數；兩邊都不報錯、能力列數字一致、經驗與金錢沒有重複入帳。 [after: 6.8]

## 實機紀錄（2026-12-10，Edge，本機）

6.3～6.9 依使用者同意照實際做到的範圍勾選，與任務原文的差距如下：

- 6.3：分段合計約 12 分鐘（沒有連續 10 分鐘）；每個帶戰鬥的回應都是一場、都在上一批播完後才送；沒檢查 `eventsCoverAll`、沒逐格看倒數牌。
- 6.4：裝卸技能六輪約 30 場、住宿門檻改 100% 下一場生效，完整做過。
- 6.5：離開 1 小時 29 分只有摘要（529 場）；場數比例沒有照任務的算法量。
- 6.6：看著時戰敗 20 秒、活著住宿 10 秒的倒數都確認；離線的 30／15 秒沒有查資料庫，只有自動測試。
- 6.7：回城鎮 30 秒再進來只有摘要、倒數接續；沒有做 5 分鐘的場數比對。
- 6.8：擋 60 秒——2 秒重試一次、之後每 10 秒、放行後恢復；409 在兩個視窗時出現 4 次都不報錯；「擋一次就放行」沒有單獨做。
- 6.9：兩個視窗 56 秒（不是 5 分鐘），合計 8 場、金錢一致、不報錯。
