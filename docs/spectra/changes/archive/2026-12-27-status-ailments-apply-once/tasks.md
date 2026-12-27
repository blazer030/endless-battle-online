## 1. 暈眩是狀態

- [x] 1.1 結構性：`WogBattle` 裡「這個戰鬥員這次會不會被暈住」集中成一個查詢，出手前與寵物步驟兩個呼叫點改用它；行為不變，前後跑全部測試（design.md「分段」第 1 段）。獨立一個 commit。
- [x] 1.2 [after: 1.1] 暈眩在上狀態時擲一次、上去後不再擲；起算回合看對方這回合的出手到了沒；重複上不疊加、取較晚結束（規格 skill-effects「Stun, silence and damage over time are applied once」；design.md「暈眩從『機率修正』改成戰鬥員身上的狀態」「起算回合」「擲骰順序」）。一次一個失敗測試：`A_stun_is_rolled_when_it_is_applied_not_at_each_action`、`A_stun_that_comes_after_the_action_counts_from_the_next_round`、`Stuns_do_not_stack`；規格 combat-formulas「Spirit resists stun, silence and damage over time」例子表的暈眩與封技兩欄；pet-combat「Effects stay with the combatant they belong to」的 `A_stun_of_the_pet_lengthens_the_heros_stun`。這一步出手以外的步驟先照舊。
- [x] 1.3 [after: 1.2] 暈眩中什麼都不做（規格 skill-effects「A stunned combatant does nothing」；battle-turn-flow「A round runs in a fixed order」「Support skills are all tried in the support phase」；design.md「暈眩擋什麼、不擋什麼」）。測試：`A_stunned_monster_casts_no_support_skill`、`A_stunned_combatant_is_still_hit_and_still_poisoned`、`A_stunned_holder_does_not_reflect`、`A_stun_cast_in_the_support_phase_stops_the_monsters_support_skills`、`A_stunned_player_neither_drinks_nor_flees`；被擋的技能不擲骰、不付消耗、不進冷卻各有斷言。
- [x] 1.4 [after: 1.3] 寵物（規格 pet-combat「A pet on the field acts only when its vigor roll passes」「A pet that acts casts and strikes as a combatant of its own」「The monster's effects on an opponent fall on its target of that round」）：寵物步驟時已暈眩不擲暈眩也不擲活力、記 `petIdle` `stunned` true；回合中才被暈到，之後不施放不出手、記寵物的 `stunned` 攻擊事件、仍是怪物這回合的目標；主角被暈不影響寵物。測試：`A_pet_already_stunned_when_the_round_begins_does_not_roll_vigor`、`A_pet_stunned_in_the_round_it_is_the_target_loses_its_strike_and_stays_the_target`、`A_stun_triggered_on_the_hero_does_not_stop_the_pet`（三條都是既有情境改寫，先改測試成新期望再實作）。
- [x] 1.5 [after: 1.3] 開場回合的暈眩在戰鬥開始時擲一次（規格 skill-effects「Effects limited to the opening rounds」例子表兩列）。測試 `An_opening_stun_is_rolled_against_the_resistance` 改成新期望。

## 2. 持續傷害與封技

- [x] 2.1 [after: 1.2] 不疊層的持續傷害在上狀態時擲 100×(1−抵抗)，沒過就沒有效果也沒有事件；上去後每次跳全額，疊層的維持上層時擲、傷害全額（規格 skill-effects「Stun, silence and damage over time are applied once」的 `Damage_over_time_is_all_or_nothing` 例子表三列；combat-formulas 例子表後兩欄；pet-combat「The monster's effects on an opponent fall on its target of that round」持續傷害那一句）。不再使用的減免函式移除。
- [x] 2.2 [after: 2.1] 封技可被淨化，順序暈眩 → 封技 → 持續傷害 → 能力下降；淨化解掉暈眩後那一回合還沒輪到的部分照常做（規格 skill-effects「Removing harmful effects from the caster」）。測試：`A_silence_is_ended_after_a_stun`，既有 `One_effect_is_ended_in_order` 保持通過。

## 3. 觸發的技能事件

- [x] 3.1 時機 `AfterHit`、`AfterMagicHit`、`AfterNormalAttackHit` 的技能事件 `triggered` 是 true，`triggerKind` 不變，其他欄位不變（規格 battle-turn-flow「Skills triggered by a hit are reported as triggered」；design.md「打中後觸發的技能事件」）。測試：`A_passive_that_restores_SP_on_a_magic_hit`、`A_hit_triggered_skill_with_a_chance`。前端若有測試或程式假設這類事件 `triggered` 是 false，一併改，並在回報裡列出。

## 4. 收尾

- [x] 4.1 [after: 1.4, 1.5, 2.2] 結構性：移除不再使用的暈眩機率修正（`BattleModifiers.StunChance`、`StunSources`、`StunChanceExcept`）與相關死碼；行為不變，獨立一個 commit。
- [x] 4.2 [after: 4.1, 3.1] 平衡報告基準重算，回報前後差異最大的職業與地點；因亂數消耗改變而改了期望值的既有測試列出檔名與原因（design.md「擲骰順序」）。不調任何數值。
- [x] 4.6 [after: 2.2] 跟新規則衝突的舊條文對應的既有測試改成新規則，各條情境都有測試：`skill-effects`「Activation conditions are a list」「Keeping the pet active」「Strengthening damage over time」（每跳不乘抵抗率，30% 抵抗時仍是 115）、`skill-strikes`「Skills can follow the caster's normal attack」（追加出手的暈眩在打中時擲一次）、`monster-skills`「The activation rate replaces the Chance condition」、`job-bonuses`「Damage over time bonuses strengthen the character's own damage over time」；另有四點補充（design.md「實作時補的決定」）：不屈、神恩、不離不棄在暈眩中照常發動，只有寵物暈眩時夾擊照補，暈眩中迴避不啟動必中與能力增減，寵物持有的開場暈眩不套用，各寫一條測試。
- [x] 4.5 [after: 4.2] 資訊頁機制分頁（`frontend/src/game/infoGuidePage.ts`）三張卡片的文字改成符合新規則：「一次出手」的暈眩、「異常狀態抵抗」、寵物「在場上」的暈眩那句；回報時列出前後對照，由主 session 定稿。規格 info-page 沒有釘這些文字，不用改規格。
- [x] 4.3 [after: 4.2] 實機確認（design.md Implementation Contract「驗收」三項）並截圖；回報沒驗到的項目。
- [x] 4.4 [after: 4.3] `./scripts/check.sh` exit code 0。
