## 1. 伺服器只回報剛開打的那一場

- [ ] 1.1 〔結構性，行為不變〕`AdventureSimulator.Run` 多一個「從哪個時刻起回報事件」的輸入，預設算出來與現在的 30 秒窗口相同；`keepEvents` 改用它判斷（設計「回報的起點從請求時刻往回算，不從模擬結束的時刻」）。不新增測試；驗證：`cd backend && dotnet test` 全綠、斷言一條都沒改。單獨 commit（♻️ refactor）。
- [ ] 1.2 〔行為，修缺陷的第一條：API 層級〕在 `AdventureEndpointsTests` 寫失敗測試（需求「Only a battle that has just begun is reported as events」情境 Long absence reports a summary，取代移除的「Only the last 30 seconds are reported as events」；需求「Entering the adventure settles and reports the time away」）：角色 3600 秒前結算，`POST /api/adventure/offline` 的 `events` 裡沒有任何開打時刻早於「請求時刻 − 1 秒」的戰鬥、`summary.fights` 大於 0、`eventsCoverAll` 為 false、`waitSecondsLeft` 大於 0 且 `waitEvent` 不是 null。此時因為 30 秒窗口而失敗。 [after: 1.1]
- [ ] 1.3 〔行為，第二條：最小重現〕在 `AdventureSimulatorTests` 寫失敗測試：固定種子、一擊必殺的角色（每場 1.5 秒＋5 秒間隔），模擬 3 秒 → 沒有事件、`Summary.Fights` 1、`EventsCoverAll` false、`ConsumedSeconds` 6.5、`ClosingWait` 是那個間隔（情境 A battle already under way is not reported）；模擬 0.3 秒 → 事件是那一場從遭遇到間隔、`EventsCoverAll` true（情境 A battle that has just begun is reported）。 [after: 1.2]
- [ ] 1.4 讓 1.2、1.3 一起轉綠（設計「只回報還沒有動作發生的那一場」）：常數改名並取 `BattleTiming.EncounterLeadSeconds`，預設的回報起點改成往回 1 秒，`AdventureRun.cs` 的註解跟著改。同一步更新綁著 30 秒的既有斷言（`AdventureSimulatorTests`、`AdventureServiceTests` 裡用 `CatchUpWindowSeconds` 的那幾條，以及「Only an opening rest is skipped」對應的測試改成 20.5 秒），只改與事件範圍有關的斷言——`Summary`、角色、掉落、熟練度的斷言一律不動，動到就表示改壞了。驗證：`dotnet test` 全綠。 [after: 1.3]
- [ ] 1.5 通行證早已到期不回報（情境 Battles before an expired area pass are not reported；設計「回報的起點從請求時刻往回算，不從模擬結束的時刻」）：先在 `AdventureServiceTests` 寫失敗測試——禁區角色的通行證 2 小時前到期、到期前有戰鬥，推進的 `Events` 是空的、`Summary.Fights` 大於 0、`LastSettledAt` 等於請求時刻；再讓 `AdventureService` 把「`now` 往回 1 秒」傳給模擬器。 [after: 1.4]
- [ ] 1.6 釘住「整段合計不受影響」（設計「API 欄位不變」）：`AdventureServiceTests` 加一條——同一個種子、離開 3600 秒，`Summary`、`Offline`（items、missions、captured）、`LevelUp` 與結算後的角色，跟用「回報起點＝結算起點」（全部回報）跑出來的一模一樣。預期直接通過；把戰鬥結果寫成依賴回報起點時會失敗。 [after: 1.5]
- [ ] 1.7 平衡報告不受影響：確認 `BalanceReportService` 呼叫 `AdventureSimulator.Run` 的地方不讀事件；跑 `dotnet test --filter-class "*BalanceReportServiceTests"` 與 `--filter-class "*AdminReportTests"`，基準數字的斷言不改就全綠。 [after: 1.5]

## 2. 換技能欄位先結算（後端）

- [ ] 2.1 〔API 層級〕在 `SkillEndpointsTests` 寫失敗測試（需求「Changing skill slots settles the adventure first」情境 Time before the change is fought with the old slots）：角色 60 秒前結算、欄位 1 裝著必定施放的技能，`PUT /api/skills/slots` 把欄位 1 清空後，角色的 `last_settled_at` 不早於請求時刻，回應的欄位 1 是空的。
- [ ] 2.2 〔最小重現〕在 `SkillServiceTests`（沒有就新增）寫失敗測試（情境 Battles after the change use the new slots）：固定種子與假時鐘，同樣的角色呼叫 `SetSlotsAsync` 清空欄位 1 之後，`last_settled_at` 不早於當下；把時鐘往後撥到等待結束再 `AdvanceAsync`，那次的 `Summary.SkillsCast` 是 0。對照組：不換欄位直接推進同一段時間，`SkillsCast` 大於 0。 [after: 2.1]
- [ ] 2.3 讓 2.1、2.2 一起轉綠（設計「換技能欄位比照改設定：後端先結算，前端先走輪詢那條路」）：`SkillService` 注入 `AdventureService`，`SetSlotsAsync` 驗證通過後先 `AdvanceAsync`，用結算後的角色做版本鎖的寫入與 `loadout.ReplaceAsync`，寫法比照 `CharacterService.UpdateSettingsAsync`。 [after: 2.2]
- [ ] 2.4 邊界（情境 An invalid request settles nothing、Nothing to settle）：兩條測試——裝沒學過的技能被拒絕時 `last_settled_at` 不變；結算點在 4 秒後的角色換欄位成功，`last_settled_at` 與存下來的等待不變。再一條：結算與寫入之間角色被別的請求改過時回 409、欄位不變（比照設定的衝突測試）。先看到該失敗的失敗再補。 [after: 2.3]

## 3. 前端照伺服器的時間播

- [ ] 3.1 只有摘要的回應接上倒數（需求「The adventure screen resumes a wait it did not see begin」情境 Entering with only a summary to show；設計「只有摘要的回應也要接上倒數」）：先在 `battlePlayback.test.ts` 寫失敗測試——回應沒有事件、`summary.fights` 30、`eventsCoverAll` false、`waitSecondsLeft` 4、`waitEvent` 是間隔：`takeDue` 交出摘要行，`resumeWait` 回 `{ wait: 那個間隔, secondsLeft: 4 }`，`timelineEndsAt` 是收到後 4 秒。再改 `enqueue`／`resumeWait`。驗證：`cd frontend && pnpm check`。
- [ ] 3.2 對齊伺服器時間（需求「The adventure screen plays events at the server's time」情境 A response that arrives a little late；設計「前端照伺服器的時間排事件」）：先寫失敗測試——事件為遭遇 0、攻擊 1、打倒 1.5、間隔 1.5（等 5 秒），`waitSecondsLeft` 6.2，在時刻 T 收到：遭遇在 T 就到期、攻擊在 T+700ms、`timelineEndsAt` 是 T+6200ms。再實作，並拿掉「有摘要時把第一個事件往前移」的 `offset`（既有測試裡依賴它的斷言改成新規則）。 [after: 3.1]
- [ ] 3.3 不累積、不亂序（情境 Delays do not add up、Order is kept when events are still queued）：兩條 `battlePlayback.test.ts`——連續 20 批、每批晚 300ms 收到，第 20 批的遭遇到期時刻不晚於它收到的時刻、`timelineEndsAt` 等於收到的時刻加 `waitSecondsLeft`；佇列裡還有 400ms 後到期的事件時收到新的一批，新批第一個事件排在那個事件之後。事件不是以等待收尾的回應照舊從收到時排，補一條把它釘住。 [after: 3.2]
- [ ] 3.4 進場不重播（需求「Settling on entry and polling」情境 Entering shows nothing from the time away；需求「Battle log line for battles that were not played」三個情境；設計「進場時打到一半的那一場不播，剩餘時間併進倒數」「摘要行照現況補規格，不改內容」）：`AdventureScreen.test.tsx` 寫——進場回應 30 場、沒有事件、間隔剩 4 秒：戰報只有 `離開期間戰鬥 30 場（勝 28）、獲得經驗 4,200、金錢 1,350。`，舞台有「下一場」與 4，狀態框是結算後的經驗與金錢；4 秒後送出 advance。`battleLog.test.ts` 若還沒有摘要行的測試，補「選填三段都有」與 `eventsCoverAll` true 不寫兩條（描述現況，預期直接通過）。 [after: 3.3]
- [ ] 3.5 回到前景（情境 Coming back to the page shows nothing from the time hidden；需求「The adventure screen resumes a wait it did not see begin」情境 Entering while a battle is under way）：`useAdventureLoop.test.tsx` 或畫面測試——分頁隱藏後變回可見，送的是 `enterAdventure`；回應沒有事件、間隔剩 8 秒時舞台從 8 倒數、戰報多一行摘要、沒有新的戰鬥明細。先看到失敗（若 3.1～3.4 已讓它通過，改成把 3.1 的修改暫時拿掉確認會失敗）。 [after: 3.4]

## 4. 換技能欄位先結算（前端）

- [ ] 4.1 `AdventureSkillSlot` 存檔前先結算（需求「Skill slot sheet」情境 Saving settles first、A failed settlement fails the save；設計「換技能欄位比照改設定：後端先結算，前端先走輪詢那條路」）：先在 `AdventureSkillSlot.test.tsx` 寫失敗測試——點卡片時 `settle` 先被呼叫且完成後才呼叫 `setSkillSlots`；`settle` 拒絕時不呼叫 `setSkillSlots`、印章還原、失敗彈窗是「連線失敗」；「卸下」同樣先結算。再加 `settle` prop 並在 `AdventureScreen` 把 `settleRef` 接過去（比照 `AdventureSettings`）。 [after: 3.5]
- [ ] 4.2 畫面層（情境 The next fight uses the new slots）：`AdventureScreen.test.tsx`——一場戰鬥播到一半時換欄位：請求順序是結算（advance）→ `PUT slots`；正在播的那一場的事件照原樣播完；之後那次 advance 的事件才出現新技能。 [after: 4.1]

## 5. 文件

- [ ] 5.1 `grep -rn "30 秒\|CatchUpWindow\|最後一段" backend frontend/src CLAUDE.md README.md docs/research docs/art`（排除 `bin`、`obj`、`node_modules`）找出還在講 30 秒窗口的註解與文件並改掉；CLAUDE.md 與 README 目前沒有提到（提案時已查），若仍沒有就不動。「EBO 遊戲機制」成品若有寫 30 秒，回報給主 session 更新，不在這裡改。 [after: 4.2]

## 6. 驗證

- [ ] 6.1 `./scripts/check.sh` exit code 0（機器負載低時跑；背景跑時不要在指令後面接會蓋掉 exit code 的東西）。 [after: 5.1]
- [ ] 6.2 實機：進場不重播（需求「Settling on entry and polling」「The adventure screen resumes a wait it did not see begin」）。本機起 API 與前端，測試角色在冒險地區：離開 1～2 分鐘後進冒險頁，逐格記錄——戰報只多一行摘要、沒有任何一場的明細；舞台是倒數牌（數字可能大於 5）；倒數結束後才出現第一場遭遇。攔 `fetch` 記下每個回應的 `events` 長度與 `waitSecondsLeft` 佐證。390×624 與 390×780 各截圖。 [after: 6.1]
- [ ] 6.3 實機：不累積（需求「The adventure screen plays events at the server's time」）。連續看 10 分鐘以上，攔 `fetch` 記每次 advance「送出時刻 − 上一批的結束時刻」與回應的 `eventsCoverAll`：沒有出現 false（沒有場次被略過），差距不隨場數變大。再用瀏覽器網路節流加 1.5 秒延遲看一次：被略過的場次以摘要行出現、畫面仍然接得上倒數，記下發生頻率回報（設計 Open Questions 3）。 [after: 6.2]
- [ ] 6.4 實機：換技能後下一場就用新技能（需求「Skill slot sheet」「Changing skill slots settles the adventure first」）。裝一個幾乎每回合都會施放的主動技能，戰鬥中把它卸下：正在播的那一場可能還有施放，下一場遭遇起不再出現；再裝回去，下一場起又出現。Network 面板看得到 advance 在 `PUT /api/skills/slots` 之前。 [after: 6.3]
- [ ] 6.5 實機：離開超過 10 分鐘（把測試角色的 `last_settled_at` 往前調，或實際等）進冒險頁——離開期間彈窗照舊出現、數字合理；那段期間有升級時，關掉後接著跳升級彈窗；兩個彈窗關掉後舞台是倒數、戰報有摘要行。背包用密藥留存的離線報告進場時照舊先跳（需求「Entering the adventure settles and reports the time away」）。 [after: 6.4]
- [ ] 6.6 實機：分頁切到背景 2 分鐘再回來——不重播背景期間的戰鬥，戰報多一行摘要，舞台接倒數；回來前還在佇列裡的事件一次播完不算重播。 [after: 6.5]
