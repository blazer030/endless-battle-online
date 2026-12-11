## 1. 內容形狀與載入檢查

- [x] 1.1 結構性變更（單獨 commit、行為不變）：`SkillStrike` 多 `Modifiers`、`OnHit` 兩個預設空的清單，`SkillEffect` 多可為 null 的 `When`，新增 `StrikeModifier` 與兩個列舉（設計「Implementation Contract」）。這一步內容檔還讀不到新欄位。驗證：前後 `dotnet test` 全綠、沒有改任何斷言。
- [x] 1.2 [after: 1.1] 載入每一筆出手的 `modifiers`（規格 `skill-strikes`「Strike entries can carry adjustments」）。一次一條、先紅後綠，寫在 `JsonGameContentTests`：`Strike_modifiers_are_loaded_in_order`、`Entry_without_modifiers_has_none`（沒有鍵與空清單各一列）、`Rejected_strike_modifiers`（規格例子表 18 列，訊息指名技能與第 2 級）、`Accepted_strike_modifiers`（3 列）。檢查規則寫在 `SkillPartRules`，載入只負責讀與呼叫。
- [x] 1.3 [after: 1.2] 載入每一筆出手的 `onHit`（規格「Strike entries can carry effects on hit」的形狀與拒絕表）。先紅後綠：`Strike_on_hit_effects_are_loaded`、`Rejected_strike_on_hit_effects`（4 列）。`onHit` 的每個效果用讀 `effects` 的同一段程式與同一套檢查，不另寫一份。
- [x] 1.4 [after: 1.3] 載入效果的 `when`，並放寬攻擊技能的回合數檢查（規格「Level effects can wait for the strikes」的拒絕表、「Triggered effects last their rounds」的「A lasting attack skill loads」、`battle-turn-flow`「Roles are checked at load」）。先紅後綠：`Effect_when_is_loaded`、`Rejected_effect_timings`（4 列）、`Lasting_triggered_effects_load`；`battle-turn-flow` 例子表新增的那一列（有出手、自己身上 3 回合、沒有 `when` 仍被拒）加進現有的拒絕測試。

## 2. 戰鬥

- [x] 2.1 [after: 1.2] 調整套用在那一筆的每一下（規格「Adjustments change the hits of their entry」；設計「調整的種類與算法」）。一次一條、先紅後綠，寫在 `WogBattleSkillTests`（或 `RoundResolver` 的測試）：`Damage_multiplier_scales_the_range`（100～200、80%、×150 → 120～240）、`Chance_modifier_is_rolled_per_hit_before_the_hit_roll`、`Hit_rate_points`（3 列）、`Critical_chance_points`（3 列）、`Always_hit_and_always_critical_draw_no_roll`（比對耗用的亂數）、`Always_critical_on_a_miss_deals_nothing`、`Ignore_armor`（5 列，斷言減傷用的護甲值）、`Modifiers_stay_on_their_own_entry`。再加一條 `Strikes_without_modifiers_are_unchanged`：固定亂數序列下，沒有調整的清單事件與耗用的亂數與這次變更前相同（寫好就該是綠的，紅了要停下回報）。
- [x] 2.2 [after: 1.3, 2.1] `onHit` 在那一筆第一次打中時生效（規格「Strike entries can carry effects on hit」的戰鬥情境）。先紅後綠：`First_hit_breaks_armor_for_the_later_hits`（護甲 100 → 第二、三下用 80）、`Only_the_first_landing_hit_triggers`、`No_hit_lands_no_trigger`、`Each_entry_triggers_its_own_effects`、`Restore_by_damage_uses_the_triggering_hit`（300 傷害、50% → 150）、`Trigger_comes_before_the_after_hit_skill`（事件順序：攻擊、觸發的技能事件、嗜血）。`SkillCaster` 負責讓效果生效並回傳結算結果，`WogBattle` 只在時間點上呼叫。
- [x] 2.3 [after: 1.4, 2.2] 有 `when` 的效果在出手打完後依命中結果生效（規格「Level effects can wait for the strikes」）。先紅後綠：`Buff_after_every_hit_landed`（3 列）、`Any_hit_is_enough`、`Waiting_effect_needs_a_hit`（全部落空：不生效、不擲機率）、`Waiting_effect_chance_is_rolled_after_the_hits`、`Waiting_effect_does_not_count_for_its_own_action`、`Restore_by_damage_uses_the_whole_action`（200、落空、300、10% → 50）。
- [x] 2.4 [after: 2.3] 觸發的效果照回合數持續、持續中不再發動（規格「Triggered effects last their rounds」；設計「持續中不重複發動的回合數算進新的效果」）。先紅後綠：`Buff_from_an_attack_skill_outlives_the_action`（第 2、3 回合有、第 4 回合沒有）、`Armor_break_lasts_its_rounds`、`Not_activated_again_while_lasting`（冷卻 1、`onHit` 3 回合、全部落空：第 2、3 回合不發動，第 4 回合可以）。
- [x] 2.5 [after: 2.3] 觸發的當下結算效果產生技能事件（規格「Triggered effects resolved at once are reported as skill events」）。先紅後綠：`Heal_on_hit_is_reported_as_a_triggered_event`（時間等於那一下、消耗 0、`Triggered` true）、`Trigger_with_nothing_to_restore_records_no_event`、`Activation_events_are_not_triggered`；API 測試一條確認事件 JSON 有 `triggered`。同一個 commit 重新產生 `backend/openapi/EndlessBattle.Api.json` 與 `frontend/src/api/schema.ts`。
- [x] 2.6 [after: 2.4, 2.5] 怪物與武器附帶的技能規則相同（設計「onHit」「when」）。先紅後綠：`WogBattleMonsterSkillTests.Monster_on_hit_effect_triggers`、`Guarded_hit_does_not_trigger`（被寵物代擋的那一下不觸發、`AllStrikesHit` 也不成立）、`Monster_waiting_effect_after_all_hits`；武器技能一條 `Weapon_skill_modifiers_apply`。

## 3. 效果文字

- [x] 3.1 [after: 1.4] 效果文字寫出調整、命中後效果與時機（規格「Effect text describes adjustments and triggered effects」）。先把例子加進 `SkillSummaryTests`（失敗）：`Strike_lines_with_modifiers`（6 列）、`On_hit_and_waiting_effect_parts`（三段的順序與文字）、`On_hit_parts_name_the_entry_when_there_are_several`；再改 `SkillSummary`。現有的 `Strike_lines` 不改斷言。

## 4. 遊戲前端

- [x] 4.1 [after: 2.5] `triggered` 的技能事件只顯示結果（規格 `adventure-screen`「Triggered skill events are shown as results only」）。先寫失敗測試：事件轉換帶出 `triggered`；`battleLog` 對玩家與怪物的 `triggered` 事件各一條（只有結果行、沒有「施展了」與消耗行）；`stageModel` 一條（沒有施展技能的演出、仍有數字）；`triggered` false 的現有測試不改斷言。驗證：`cd frontend && pnpm check`。

## 5. 後台

- [x] 5.1 [after: 1.4] 技能紀錄帶新欄位、存檔檢查與載入相同（規格 `content-draft`「Skill records carry adjustments, effects on hit and effect timing」）。先紅後綠，寫在 `AdminSkillTests`：`Skill_with_modifiers_on_hit_and_when_round_trips`（草稿逐字不變）、`Skill_without_the_new_fields_writes_no_keys`、`Refused_strike_adjustment_records`（5 列，400、草稿不變）。檢查呼叫 Domain 同一套規則。同一個 commit 重新產生 `backend/openapi/EndlessBattle.Api_admin.json` 與 `admin/src/api/schema.ts`。
- [x] 5.2 [after: 5.1] 後台表單編輯每一筆的「調整」（規格 `admin-console`「The skill form edits adjustments, effects on hit and effect timing」的「Adding an adjustment」「An adjustment with a chance」「Kinds that do not fit are not offered」「Empty lists are not written」）。先寫失敗的 Vitest，再改 `SkillStrikeFields` 與轉換。驗證：`cd admin && pnpm check`。
- [x] 5.3 [after: 5.2] 後台表單編輯每一筆的「命中後的效果」（規格「An effect on hit」）：沿用效果欄位的元件，種類沒有連擊、沒有生效時機。先寫失敗的 Vitest。
- [x] 5.4 [after: 5.3] 後台表單的效果多「生效時機」（規格「Effect timing」「Timing goes away with the strikes」）：只有這一級有出手時顯示；出手全部移除時存檔不寫 `when`。先寫失敗的 Vitest。

## 6. 試算表

- [x] 6.1 [after: 1.4] 試算表往返保留新欄位（設計「後台與試算表」）。在 `tools/content-sheet` 的往返測試加一招：一筆有 `modifiers`（含帶 `chance` 的）、一筆有 `onHit`（含帶 `scaling` 的效果）、一個帶 `when` 的效果，另一招完全沒有新欄位；匯出再匯入 JSON 逐字相同。現有的子表機制不支援這一層時停下回報，不自己改欄位格式。驗證：`cd tools/content-sheet && pnpm check`。

## 7. 收尾

- [x] 7.1 [after: 2.6, 3.1, 4.1, 5.4, 6.1] 確認正式內容沒有變動（`git diff` 對 `backend/content/` 沒有差異）、平衡報告基準重算後與存檔相同（有差異回報、不重存）、`./scripts/check.sh` exit code 0。

## 8. 審查後的修正

6.1 的範圍說明：往返測試沒有放 onHit 裡帶 `scaling` 的效果（子表名稱超過 Excel 的 31 字元，工具這次不改，記在 `.spectra/todos.json`）。

- [x] 8.1 冒險摘要的施放技能次數不算觸發事件（規格 adventure-screen「Triggered skill events are shown as results only」）。先寫失敗測試：`AdventureSimulator` 一場戰鬥裡玩家的攻擊技能發動 1 次並觸發 1 次有回復量的 onHit，摘要的 `SkillsCast` 是 1。完成：該測試通過。
- [x] 8.2 無視護甲用整數計算（設計「審查後的補充」）。`Ignore_armor` 加兩列 (護甲 5, 90%) → 1 與 (護甲 25, 90%) → 3，並把 15／50% 那一列換成能分辨 7 與 8 的傷害值；另加一條「先無視、再扣穿甲」的測試（穿甲不是 0，兩種順序結果不同）。完成：新列在修改前是紅的、修改後全綠。
- [x] 8.3 效果機率的規則搬進 Domain 並放寬（規格 skill-effects「Activation conditions are a list」）。結構性 commit：把「效果機率必須在 1～100」與對象限制從 `JsonGameContent` 搬到 `SkillPartRules`，行為不變。行為性 commit：`StatChange` 對自己也可以帶 `chance`；測試 `Stat_change_on_the_caster_can_have_its_own_chance`（載入成功，戰鬥中擲中才生效、擲不中不生效），以及把規格情境「The effect's own chance is rolled after the hits」用內容檔載入的版本補上。後台表單若擋了這個欄位一併放開。完成：測試通過，原本斷言這種寫法被拒絕的測試列改成接受並在回報中列出。
- [x] 8.4 補沒被釘住的行為（都是現在就該綠的測試，紅的話停下回報；每條做一次變異確認抓得到）：
  - `Waiting_restore_still_resolves_when_the_defender_falls`：`AnyStrikeHit` 的回復，第一下打倒對手仍然回復；玩家與怪物各一條。
  - `Triggered_effect_chance_can_miss`（`when` 的效果機率擲不中就不生效）、`On_hit_effect_rolls_its_own_chance`、`Triggered_silence_is_rolled_on_trigger`（onHit 的封鎖在觸發時擲、之後對手的技能不發動）。
  - `Triggered_percent_damage_is_reported`（觸發的 PercentDamage 有事件、能打倒對手並結束戰鬥）、`Triggered_skill_point_drain_is_reported`。
  - `Bonus_damage_is_not_multiplied`（DamageMultiplier 不乘追加傷害）、`Magic_judged_hit_takes_critical_adjustments`（照魔法判定的筆吃 CriticalChance 與 AlwaysCritical）。
  - `Shorter_triggered_effect_ends_first`（onHit 1 回合＋`when` 3 回合，1 回合的先失效）。
  - `Rejected_on_hit_effect_values`（onHit 裡 `Stun` chance 0、`DamageReduction` percent 150 載入被拒）。
- [x] 8.5 `Rejected_effect_timings` 前兩列只留一個拒絕原因：第 1 級放同一種效果（不帶 `when`），斷言訊息提到 `when`。讀取器對 `"when": null`、`"when": 1` 的訊息改成說明值不對，而不是「缺少 when」。完成：把讀取器改成忽略不認得的 `when` 時這兩列會紅（做一次變異確認）。
- [ ] 8.6 小修：整次出手打中的傷害總和用 `long` 累加再夾回 `int` 範圍（測試：20 下、每下接近 int 上限時依傷害回復不為負）；`triggeredEntries` 直接用索引取、不給預設空集合；`AllStrikesHit` 的判斷只留 `landed == allHits`；拿掉出手結束時多餘的 `ApplyModifiers()`（結構性，行為不變，現有測試全綠）。
- [ ] 8.7 [after: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6] `./scripts/check.sh` exit 0；平衡基準重算後與存檔相同；`git diff` 對 `backend/content/` 沒有差異。

