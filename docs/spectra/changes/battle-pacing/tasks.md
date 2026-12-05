## 1. 戰鬥內的時間（Domain）

規格：battle-pacing「Actions in a fight happen one after another」。設計：「戰鬥內用一個往前走的時鐘，每個動作佔 0.5 秒」「開場延遲 1 秒」「一場的長度由 `BattleOutcome` 帶回」「硬規則」（時間算法只寫在 Domain）。

- [ ] 1.1 （Actions in a fight happen one after another）`BattleTiming` 新增 `ActionSeconds = 0.5` 與 `EncounterLeadSeconds = 1`，`WogBattle.Run` 的第一回合從 1 秒開始：`RoundEvent` 與第一個動作的 `AtSeconds` 都是 1.0。驗證：`WogBattleTests` 新測試 `First_round_starts_one_second_after_the_encounter`，先失敗再通過。
- [ ] 1.2 [after: 1.1] 一回合內的出手照順序各隔 0.5 秒、跨回合接著排：先攻 1.0、後攻 1.5，第二回合的 `RoundEvent` 與先攻 2.0（沒有技能與寵物時）。驗證：`WogBattleTests` 新測試 `Attacks_follow_each_other_half_a_second_apart_across_rounds`；同檔既有以 0.8、0.4 寫死的時間斷言改成新時間，其他斷言不動。
- [ ] 1.3 [after: 1.2] 連打整次出手算一個動作、共 0.5 秒，各下平均分在裡面（三下在 1.0、1.167、1.333，對方那一下 1.5）；被暈眩那一次佔 0.5 秒；命中後觸發的技能事件與那一下同一個時間、不往後推；`DefeatEvent` 與最後一個動作同一個時間。驗證：`WogBattleSkillTests` 新測試 `A_multi_hit_attack_takes_half_a_second_in_all`、`A_stunned_attack_takes_half_a_second`、`A_hit_triggered_skill_takes_no_time`。
- [ ] 1.4 [after: 1.3] 出手前與回合結束記下的每個技能事件（主角與怪物）、每個持續傷害事件各佔 0.5 秒，照規格「Actions of two rounds」的表排列。驗證：`WogBattleSkillTests` 新測試 `Skill_then_attacks_then_next_round_times`（用表裡的秒數）、`WogBattleMonsterSkillTests` 新測試 `Monster_skill_takes_half_a_second`；兩個檔既有的時間斷言改成新時間。
- [ ] 1.5 [after: 1.4] 喝補給、逃跑、寵物出手、寵物代擋各佔 0.5 秒；代擋就是怪物那一下，不另外多算。驗證：`WogBattlePotionTests` 新測試 `A_potion_takes_half_a_second_before_the_attacks`、`WogBattlePetTests` 新測試 `Pet_attack_follows_the_last_attack_by_half_a_second` 與 `Pet_guard_takes_the_place_of_the_monster_hit`、`WogBattleTests` 新測試 `Escape_takes_half_a_second`；既有時間斷言改成新時間。
- [ ] 1.6 [after: 1.5] `BattleOutcome.DurationSeconds` 是最後一個動作結束的時間（第一下打倒＝1.5）；`TimeoutEvent` 的時間等於它（40 回合、每回合兩下＝41）。驗證：`WogBattleTests` 新測試 `Duration_ends_half_a_second_after_the_last_action`、`Timeout_is_at_the_end_of_the_last_action`。
- [ ] 1.7 [after: 1.6] 結果不受時間影響：同一個種子下，把每個事件的 `AtSeconds` 清成 0 後，事件序列與改之前記下的序列逐項相同。驗證：`WogBattleTests` 新測試 `Same_seed_gives_the_same_events_apart_from_their_times`——在動 1.1 之前先用現有程式產生一份基準（固定種子、含技能與寵物的一場）寫進測試，這一項確認它在全部時間改完後仍然通過。

## 2. 場與場之間（Domain）

規格：battle-pacing「Time between fights」、inn「Automatic rest」。設計：「間隔與住宿」。

- [ ] 2.1 [after: 1.6] （Time between fights）`AdventureSimulator` 的下一場開始時間＝這一場的 `DurationSeconds`＋`FightIntervalSeconds`，`FightIntervalSeconds` 改成 5：第一下打倒的一場之後，下一個遭遇在 6.5 秒；NPC 遭遇後隔 5 秒。驗證：`AdventureSimulatorTests` 新測試 `Next_encounter_is_five_seconds_after_the_fight_ends`、`Npc_encounter_is_followed_by_five_seconds`；同檔既有用 `Rounds × 0.8 + 2` 算出的時間斷言改成新時間。
- [ ] 2.2 [after: 2.1] （Automatic rest）住宿等 10 秒、倒下後 20 秒（`RestWaitSeconds`、`RestWaitWhenDeadSeconds`），住宿後直接判斷下一場、不另加 5 秒。驗證：`HotelTests` 的等待秒數斷言改成 10／20（`Rest waiting time` 情境）；`AdventureSimulatorTests` 新測試 `Fight_starts_right_after_the_rest_wait`。
- [ ] 2.3 [after: 2.2] 結構性變更（單獨 commit）：刪除不再使用的 `BattleTiming.SecondsPerRound` 與 `WogBattle` 的後攻、寵物位移常數。驗證：`grep -rn SecondsPerRound backend --include='*.cs'` 沒有結果，`dotnet build` 無警告、測試全綠。

## 3. 離線結算（Application）

規格：battle-pacing「Offline settlement uses the same timing」、adventure-catch-up「Only the last 30 seconds are reported as events」。設計：「離線結算用同一套時間」。

- [ ] 3.1 [after: 2.2] （Offline settlement uses the same timing；Only the last 30 seconds are reported as events）離線結算照同一條時間軸算場數：每場第一下打倒、不住宿的角色離開 65 秒，離線報告是 10 場（遭遇在 0、6.5、…、58.5）。驗證：`AdventureServiceTests` 新測試 `Offline_counts_fights_by_their_actual_length`；同檔既有依舊時間算出的場數與秒數斷言改成新值（含 `adventure-catch-up` 情境「resting first and then fighting from second 20」）。
- [ ] 3.2 [after: 3.1] 同一個角色狀態、種子與經過時間，離線結算與 advance 的場數與合計相同。驗證：`AdventureServiceTests` 新測試 `Offline_and_advance_settle_the_same_fights`。

## 4. 冒險頁的動作長度（frontend）

規格：battle-pacing「The adventure screen plays one action at a time」。設計：「前端的動作長度」。

- [ ] 4.1 結構性變更（單獨 commit）：`AdventureRoundMilliseconds` 改名 `AdventureActionMilliseconds`、CSS 變數 `--adventure-round-duration` 改名 `--adventure-action-duration`，數值仍是 800。驗證：`grep -rn "AdventureRoundMilliseconds\|adventure-round-duration" frontend/src` 沒有結果，`cd frontend && pnpm check` 通過。
- [ ] 4.2 [after: 4.1] （The adventure screen plays one action at a time）`AdventureActionMilliseconds` 改成 500：出手、被打、傷害數字、技能牌、印章發光都是 0.5 秒。樣式不寫測試；驗證：`cd frontend && pnpm check` 通過（`AdventureStage.test.tsx` 用常數推進計時器，不寫死數字），並在瀏覽器確認 `.adventure-stage` 的 `--adventure-action-duration` 是 `500ms`。

## 5. 文件與收尾

- [ ] 5.1 [after: 2.3] 裁定彙整 `docs/superpowers/specs/2026-10-22-wog-remake-rulings.md` 逃跑計時那一條補註「已由 battle-pacing 取代：逃跑佔一個動作 0.5 秒」。驗證：內容檢查。
- [ ] 5.2 [after: 3.2, 4.2, 5.1] 實機確認：`preview_start` 開 api 與 web，出發後看一場戰鬥——怪物出現後約 1 秒才第一次出手、動作之間有停頓、打倒後約 5 秒才有下一隻；用 advance 回應的 `events` 核對 `atSeconds` 相鄰動作差 0.5。
- [ ] 5.3 [after: 5.2] `./scripts/check.sh` exit 0。
