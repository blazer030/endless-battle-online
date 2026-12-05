## 1. 戰鬥內的時間（Domain）

規格：battle-pacing「Actions in a fight happen one after another」。設計：「戰鬥內用一個往前走的時鐘，每個動作佔 0.5 秒」「開場延遲 1 秒」「一場的長度由 `BattleOutcome` 帶回」「硬規則」（時間算法只寫在 Domain）。

- [x] 1.1 （Actions in a fight happen one after another）`BattleTiming` 新增 `ActionSeconds = 0.5` 與 `EncounterLeadSeconds = 1`，`WogBattle.Run` 的第一回合從 1 秒開始：`RoundEvent` 與第一個動作的 `AtSeconds` 都是 1.0。驗證：`WogBattleTests` 新測試 `First_round_starts_one_second_after_the_encounter`，先失敗再通過。
- [x] 1.2 [after: 1.1] 一回合內的出手照順序各隔 0.5 秒、跨回合接著排：先攻 1.0、後攻 1.5，第二回合的 `RoundEvent` 與先攻 2.0（沒有技能與寵物時）。驗證：`WogBattleTests` 新測試 `Attacks_follow_each_other_half_a_second_apart_across_rounds`；同檔既有以 0.8、0.4 寫死的時間斷言改成新時間，其他斷言不動。
- [x] 1.3 [after: 1.2] 連打整次出手算一個動作、共 0.5 秒，各下平均分在裡面（三下在 1.0、1.167、1.333，對方那一下 1.5）；被暈眩那一次佔 0.5 秒；命中後觸發的技能事件與那一下同一個時間、不往後推；`DefeatEvent` 與最後一個動作同一個時間。驗證：`WogBattleSkillTests` 新測試 `A_multi_hit_attack_takes_half_a_second_in_all`、`A_stunned_attack_takes_half_a_second`、`A_hit_triggered_skill_takes_no_time`。
- [x] 1.4 [after: 1.3] 出手前與回合結束記下的每個技能事件（主角與怪物）、每個持續傷害事件各佔 0.5 秒，照規格「Actions of two rounds」的表排列。驗證：`WogBattleSkillTests` 新測試 `Skill_then_attacks_then_next_round_times`（用表裡的秒數）、`WogBattleMonsterSkillTests` 新測試 `Monster_skill_takes_half_a_second`；兩個檔既有的時間斷言改成新時間。
- [x] 1.5 [after: 1.4] 喝補給、逃跑、寵物出手、寵物代擋各佔 0.5 秒；代擋就是怪物那一下，不另外多算。驗證：`WogBattlePotionTests` 新測試 `A_potion_takes_half_a_second_before_the_attacks`、`WogBattlePetTests` 新測試 `Pet_attack_follows_the_last_attack_by_half_a_second` 與 `Pet_guard_takes_the_place_of_the_monster_hit`、`WogBattleTests` 新測試 `Escape_takes_half_a_second`；既有時間斷言改成新時間。
- [x] 1.6 [after: 1.5] `BattleOutcome.DurationSeconds` 是最後一個動作結束的時間（第一下打倒＝1.5）；`TimeoutEvent` 的時間等於它（40 回合、每回合兩下＝41）。驗證：`WogBattleTests` 新測試 `Duration_ends_half_a_second_after_the_last_action`、`Timeout_is_at_the_end_of_the_last_action`。
- [x] 1.7 [after: 1.6] 結果不受時間影響：同一個種子下，把每個事件的 `AtSeconds` 清成 0 後，事件序列與改之前記下的序列逐項相同。驗證：`WogBattleTests` 新測試 `Same_seed_gives_the_same_events_apart_from_their_times`——在動 1.1 之前先用現有程式產生一份基準（固定種子、含技能與寵物的一場）寫進測試，這一項確認它在全部時間改完後仍然通過。

## 2. 場與場之間（Domain）

規格：battle-pacing「Time between fights」、inn「Automatic rest」。設計：「間隔與住宿」。

- [x] 2.1 [after: 1.6] （Time between fights）`AdventureSimulator` 的下一場開始時間＝這一場的 `DurationSeconds`＋`FightIntervalSeconds`，`FightIntervalSeconds` 改成 5：第一下打倒的一場之後，下一個遭遇在 6.5 秒；NPC 遭遇後隔 5 秒。驗證：`AdventureSimulatorTests` 新測試 `Next_encounter_is_five_seconds_after_the_fight_ends`、`Npc_encounter_is_followed_by_five_seconds`；同檔既有用 `Rounds × 0.8 + 2` 算出的時間斷言改成新時間。
- [x] 2.2 [after: 2.1] （Automatic rest）住宿等 10 秒、倒下後 20 秒（`RestWaitSeconds`、`RestWaitWhenDeadSeconds`），住宿後直接判斷下一場、不另加 5 秒。驗證：`HotelTests` 的等待秒數斷言改成 10／20（`Rest waiting time` 情境）；`AdventureSimulatorTests` 新測試 `Fight_starts_right_after_the_rest_wait`。
- [x] 2.3 [after: 2.2] 結構性變更（單獨 commit）：刪除不再使用的 `BattleTiming.SecondsPerRound` 與 `WogBattle` 的後攻、寵物位移常數。驗證：`grep -rn SecondsPerRound backend --include='*.cs'` 沒有結果，`dotnet build` 無警告、測試全綠。

## 3. 離線結算（Application）

規格：battle-pacing「Offline settlement uses the same timing」、adventure-catch-up「Only the last 30 seconds are reported as events」。設計：「離線結算用同一套時間」。

- [x] 3.1 [after: 2.2] （Offline settlement uses the same timing；Only the last 30 seconds are reported as events）離線結算照同一條時間軸算場數：每場第一下打倒、不住宿的角色離開 65 秒，離線報告是 10 場（遭遇在 0、6.5、…、58.5）。驗證：`AdventureServiceTests` 新測試 `Offline_counts_fights_by_their_actual_length`；同檔既有依舊時間算出的場數與秒數斷言改成新值（含 `adventure-catch-up` 情境「resting first and then fighting from second 20」）。
- [x] 3.2 [after: 3.1] 同一個角色狀態、種子與經過時間，離線結算與 advance 的場數與合計相同。驗證：`AdventureServiceTests` 新測試 `Offline_and_advance_settle_the_same_fights`。

## 4. 冒險頁的動作長度（frontend）

規格：battle-pacing「The adventure screen plays one action at a time」。設計：「前端的動作長度」。

- [x] 4.1 結構性變更（單獨 commit）：`AdventureRoundMilliseconds` 改名 `AdventureActionMilliseconds`、CSS 變數 `--adventure-round-duration` 改名 `--adventure-action-duration`，數值仍是 800。驗證：`grep -rn "AdventureRoundMilliseconds\|adventure-round-duration" frontend/src` 沒有結果，`cd frontend && pnpm check` 通過。
- [x] 4.2 [after: 4.1] （The adventure screen plays one action at a time）`AdventureActionMilliseconds` 改成 500：出手、被打、傷害數字、技能牌、印章發光都是 0.5 秒。樣式不寫測試；驗證：`cd frontend && pnpm check` 通過（`AdventureStage.test.tsx` 用常數推進計時器，不寫死數字），並在瀏覽器確認 `.adventure-stage` 的 `--adventure-action-duration` 是 `500ms`。

## 5. 文件與收尾

- [x] 5.1 [after: 2.3] 裁定彙整 `docs/superpowers/specs/2026-10-22-wog-remake-rulings.md` 逃跑計時那一條補註「已由 battle-pacing 取代：逃跑佔一個動作 0.5 秒」。驗證：內容檢查。
- [x] 5.2 [after: 3.2, 4.2, 5.1] 實機確認：`preview_start` 開 api 與 web，出發後看一場戰鬥——怪物出現後約 1 秒才第一次出手、動作之間有停頓、打倒後約 5 秒才有下一隻；用 advance 回應的 `events` 核對 `atSeconds` 相鄰動作差 0.5。
- [x] 5.3 [after: 5.2] `./scripts/check.sh` exit 0。

## 6. 等下一場的倒數（2026-12-05 追加）

規格：battle-pacing「Time between fights」「The wait before the next fight is reported」「The adventure screen counts down to the next fight」。設計：「間隔與住宿」「等下一場的 5 秒由後端說」「前端播放要把等待的時間算進去」「Design Source」。任務 2.1、2.2 已完成的「一場之後固定加 5 秒」由 6.1 補正（見設計的 Supersedes）。

- [x] 6.1 （Time between fights）一場結束後角色符合住宿條件時，住宿從戰鬥結束那一刻開始、不先等 5 秒：倒下的一場結束在 T，住宿事件在 T、等 20 秒，下一個遭遇在 T＋20；打贏但 HP 低於門檻時住宿在 T、下一個遭遇在 T＋10；不用住宿時仍是 T＋5。擲骰順序不變。驗證：`AdventureSimulatorTests` 新測試 `Rest_starts_when_a_lost_fight_ends`、`Rest_after_a_won_fight_replaces_the_interval`；同檔與 `AdventureServiceTests` 裡因此變動的時間斷言改成新值（含 adventure-catch-up「resting first and then fighting from second 20」仍成立）。
- [x] 6.2 [after: 6.1] （The wait before the next fight is reported）`AdventureSimulator` 每次套用 5 秒間隔時發 `IntervalEvent(AtSeconds, WaitSeconds: 5)`：戰鬥後在戰鬥結束的時刻、NPC 遭遇後在遭遇的時刻；接著住宿時不發；事件跟著它那一場進出 30 秒窗口。驗證：`AdventureSimulatorTests` 新測試 `Interval_event_follows_a_fight_that_needs_no_rest`、`No_interval_event_before_a_rest`、`Npc_encounter_reports_its_interval`、`Interval_event_is_dropped_with_a_fight_outside_the_window`。
- [x] 6.3 [after: 6.2] API 把間隔事件送出去（`type` 與 `waitSeconds`，寫法照住宿事件的回應），OpenAPI 文件與 `frontend/src/api/schema.ts` 重產。驗證：既有測 advance 事件回應的 API 測試類別新增 `Advance_reports_the_interval_before_the_next_fight`；`./scripts/check.sh` 的「API 文件與型別是否最新」通過。
- [x] 6.4 [after: 6.3] 前端狀態：`adventureData` 把間隔事件轉成 VO；`stageModel.applyToStage` 收到間隔事件時記下「下一場」與秒數，收到遭遇、NPC、住宿事件時清掉；戰報不為它加一行。驗證：`adventureData` 與 `stageModel` 的測試各新增一條（`converts an interval event`、`an interval shows the next-fight wait until the next encounter, npc or rest`）。
- [x] 6.5 [after: 6.4] （The adventure screen counts down to the next fight）舞台顯示「下一場」倒數牌：出現時是事件的秒數，每秒減一，下一個遭遇、NPC 或住宿時消失；有休息牌時不顯示；`role="status"`。驗證：`AdventureStage.test.tsx` 新增 `counts down to the next fight` 與 `shows only the rest plate when the hero falls`。
- [x] 6.6 [after: 6.5] 樣式照「Design Source」：倒數牌的位置、尺寸、字級與淡入（顏色用 `theme.css` 既有變數，淡入時長放 `timings.ts`）；任務達成／捕捉成功緞帶中心改到 x 240。樣式不寫測試；驗證：瀏覽器在舞台高 624、700、780 量倒數牌的 left／top／寬高符合設計數值，且與掉落名稱、緞帶、升級字不重疊。
- [x] 6.9 [after: 6.6] 播放時一批事件的結尾跟後端的時間接上：最後一個事件是間隔或住宿時，下一批等它的 `waitSeconds` 走完才開始播（不再只隔 `RestAfterBatchSeconds`）；最後不是這兩種事件時維持原本的 1 秒。驗證：`battlePlayback.test.ts` 新測試 `the next batch starts after the wait of a closing interval`、`the next batch starts after the wait of a closing rest`。
- [x] 6.10 [after: 6.9] 連著兩次間隔（或補播時同一批裡有好幾次）每次都從該事件的秒數重新倒數。驗證：`AdventureStage.test.tsx` 新測試 `restarts the countdown for each interval`。
- [x] 6.7 [after: 6.10] 實機確認：打倒後看到「下一場 5→1」再出現下一隻；倒下後直接是休息牌 20；advance 回應裡間隔事件的 `atSeconds`＋5 等於下一個遭遇的 `atSeconds`。
- [x] 6.8 [after: 6.7] `./scripts/check.sh` exit 0。

## 7. 移動後等待的倒數（2026-12-05 追加）

規格：battle-pacing「A move keeps the wait in view」。設計：「移動後等待還在，倒數也要還在」。

- [x] 7.0 （Time between fights）打完要住宿時，住宿跟那一場在同一次結算裡：住宿事件與它的等待秒數在同一輪加上，就算那場打到可用時間之後也一樣；一開始就符合住宿條件的情況照舊在開頭住宿。擲骰順序不變。驗證：`AdventureSimulatorTests` 新測試 `Rest_is_settled_with_a_fight_that_runs_past_the_window`（可用 10 秒、第 8 秒開打、第 12 秒倒下：同一次結算有第 12 秒的住宿事件，消耗 32 秒）；既有測試因此變動的斷言改成新值。
- [x] 7.1 [after: 7.0] （A move keeps the wait in view）移動成功的回應帶回還要等多久：到下一場遭遇可以開始的秒數（沒有等待時 0），以及移動那次結算的最後一個事件是間隔或住宿時的那個事件；移動不改變等待的結束時間。修缺陷寫兩條：API 層 `Move_reports_the_wait_left_after_a_defeat`（倒下後第 8 秒移動，回應是 12 秒）與最小重現（Application 或 Domain 層，同一個秒數計算）；另加 `Move_reports_the_rest_of_a_fight_it_settled`（移動那次結算打輸的一場，回應帶住宿事件）與 `Move_reports_no_wait_when_none_is_left`。OpenAPI 文件與 `frontend/src/api/schema.ts` 重產。
- [x] 7.6 [after: 7.1] （A move keeps the wait in view）住宿事件帶 `defeated`（住宿開始時 HP ≤ 0，在 Domain 判斷），API 送出、OpenAPI 與 `schema.ts` 重產；前端的休息牌與主角倒下改看這個欄位，不再靠前一個打倒事件推。驗證：`AdventureSimulatorTests` 新測試 `Rest_event_says_whether_it_follows_a_defeat`、API 住宿事件測試補欄位、`stageModel` 測試 `a rest shows the fallen hero from its own defeated flag`。
- [x] 7.2 [after: 7.6] 前端狀態：移動回應轉成 VO；播放模型記得最後收到的間隔或住宿事件（播過或還在佇列），丟掉佇列後仍拿得到；舞台狀態能從「等待事件＋剩餘秒數」重建（倒下的住宿主角是倒下的）。驗證：`adventureData`（或移動回應的轉換）、`battlePlayback.test.ts`、`stageModel` 測試各新增一條（`converts the wait of a move`、`remembers the last wait after the queue is discarded`、`a wait restored after a move keeps its plate and the seconds left`）。
- [x] 7.3 [after: 7.2] （A move keeps the wait in view）冒險頁移動成功後，秒數大於 0 就顯示對應的倒數牌並從剩餘秒數數起：移動回應帶的事件優先，其次是移動前最後收到的等待事件，都沒有就是「下一場」；秒數 0 時沒有牌。驗證：`AdventureScreen.test.tsx` 新增 `keeps the rest countdown after moving while fallen`、`keeps the next-fight countdown after moving`、`shows the rest reported by the move itself`、`shows no plate after moving with no wait left`。
- [x] 7.4 [after: 7.3] 實機確認：倒下後休息牌數到一半時換地點——地點列換成新地點、主角仍倒下、休息牌接著數，數完才出現下一隻；「下一場」倒數時換地點同樣接著數。
- [x] 7.5 [after: 7.4] `./scripts/check.sh` exit 0。
- [x] 7.7 （A move keeps the wait in view）移動後剩餘秒數走完就立刻送一次 advance，不等下一次輪詢；倒數牌最低停在 1。主 session 2026-12-05 實機：倒下 14 時移動、回應 11.59 秒，牌從 12 數到 0 後停了約 8 秒才出現下一隻（輪詢 10 秒一次，等待結束時沒有請求）。送請求仍走 `useAdventureLoop` 唯一的 `send`（不會跟輪詢重複送）；離開頁面或再移動時取消。驗證：`useAdventureLoop` 測試新增 `sends an advance when the wait left after a move runs out`，`AdventureStage.test.tsx` 新增 `a restored countdown stops at 1`。
- [x] 7.9 [after: 7.7] （The adventure screen counts down to the next fight）不只移動後的第一次：收到的事件都播完、收尾的等待走完、佇列裡沒有下一批時，立刻送一次 advance（走 `useAdventureLoop` 唯一的 `send`，輪詢保留當後備；同一段等待只送一次，請求失敗或沒有新事件時交回輪詢，不連續重送）。EBO-dev 2026-12-05 實機：移動後每次「下一場 1」之後停 3～5 秒才出下一隻。7.7 的「移動後等待走完送 advance」併進這個通則，不留兩套。驗證：`useAdventureLoop` 測試新增 `sends an advance when the played timeline runs out`、`does not resend when the advance brings no events`；7.7 的測試照樣通過。
- [ ] 7.10 [after: 7.9] （adventure-screen「Settling on entry and polling」）輪詢改成「距離上一次送出結算請求滿 10 秒才送」：每次 `send` 之後重新計時，平常每場約一次請求，輪詢只在停下來時補上（請求失敗、沒有新事件、回到前景之後）；背景時不送、失敗後最晚 10 秒重試照舊。驗證：`useAdventureLoop` 測試新增 `another request restarts the polling interval`，既有以固定間隔斷言的輪詢測試確認仍成立或照新規則改寫並在回報列出。
- [ ] 7.8 [after: 7.10] 實機確認：倒下時移動，牌數到 1 之後 1.5 秒內出現下一隻（「1」本身停 1 秒，加請求來回）；移動後連續看 5 場，每次「下一場 1」之後也在 1.5 秒內出現下一隻；`./scripts/check.sh` exit 0。
