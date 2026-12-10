## 1. 技能的類型放在技能上，不是每一級

- [x] 1.1 結構性：`SkillDefinition` 多 `Role`（`SkillRole.Attack`／`Support`），所有建構處（測試輔助 `SkillPreset`、`SkillCodec`、`JsonGameContent`）先一律給 `Support`，行為不變；既有測試全綠。單獨以結構性變更 commit。
- [x] 1.2 內容讀寫 `role`：先寫失敗測試 `JsonGameContentTests.Skill_role_is_read_from_content`（`"role": "Attack"` 讀成 `Attack`）與 `SkillCodec` 來回轉換保留 `role` 的測試，再實作；此時缺 `role` 仍當 `Support`，正式內容還能載入。[after: 1.1] 需求：「Skills have a role」「Skills are assembled from conditions, costs and effects」。

## 2. 冷卻的算法不變

- [x] 2.1 補測試釘住現有行為：`SkillCasterTests.Cooldown_four_cast_in_round_one_is_ready_again_in_round_six`（冷卻 4、機率 100，第 1 與第 6 回合發動）。這條應該直接綠；紅的話停下回報，不要改冷卻的算法。 需求：「Cooldowns count rounds after the cast」。

## 3. 持續傷害移到回合開始，在倒數之前

- [x] 3.1 先寫失敗測試 `WogBattleSkillTests.Damage_over_time_is_settled_after_the_next_round_event`（第 1 回合上 3 回合的毒：持續傷害事件緊接在第 2、3、4 回合的回合事件之後、補給之前，共 3 次）與 `Monster_falls_to_poison_before_the_player`（雙方都會被毒死時玩家贏、玩家那回合不受傷）；再把 `WogBattle.Run` 的持續傷害從回合結束搬到回合事件之後、`ExpireAtRoundStart` 之前。既有測試裡依賴舊位置的預期值逐一更新成新位置（不放寬斷言）。 需求：「A round runs in a fixed order」「True damage ignores armor」「Skill effects work in both directions」。
- [ ] 3.2 測試 `WogBattleTests` 裡沒有技能的既有戰鬥：事件與耗用的亂數不變（既有測試原樣通過即為證明）；`battle-pacing` 的時間例子補一條「回合開始的持續傷害 3.0、接著的輔助技能 3.5」。[after: 3.1] 需求：「Actions in a fight happen one after another」。

## 4. 輔助階段就是現在的「出手前」；攻擊技能在輪到自己出手時才選

- [ ] 4.1 先寫失敗測試 `WogBattleSkillTests.Attack_skills_are_not_cast_in_the_support_phase`（一招 `Attack`、一招 `Support`，都機率 100：輔助的事件在決定先後之前，攻擊的事件緊接在玩家那一次出手之前）；`SkillCaster` 把 `BeforeAttack` 的施放拆成「輔助階段」（只試 `Support`）與「出手時」（只試 `Attack`，第一招發動後就停）。[after: 1.2] 需求：「Support skills are all tried in the support phase」。
- [ ] 4.2 先寫失敗測試 `Only_the_first_castable_attack_skill_is_used`，資料用規格的表（冷卻中、SP 不夠、機率沒擲中各自跳到下一招；兩招都在冷卻就打普通攻擊；第二招沒扣消耗、沒進冷卻、沒耗用亂數），再補齊實作。[after: 4.1] 需求：「At most one attack skill per action」。
- [ ] 4.3 先寫失敗測試 `Stunned_side_does_not_try_attack_skills` 與 `Silenced_side_tries_no_attack_skill`：被暈眩的那次出手沒有攻擊技能事件、技能不進冷卻；再把暈眩判定移到選攻擊技能之前。[after: 4.2]
- [ ] 4.4 怪物照同一條規則：先寫失敗測試 `WogBattleMonsterSkillTests.Monster_uses_one_attack_skill_per_action`（兩招發動率 100 的攻擊技能只記第一招），再接上怪物那一側。[after: 4.2] 需求：「Monster casts happen after the player's」。

## 5. 攻擊技能的效果會影響這一回合剩下的防守嗎

- [ ] 5.1 先寫失敗測試 `Attack_skill_effects_last_one_attack`（連打 2、冷卻 4：第 1 回合 2 下、第 2 回合 1 下）與 `Attack_skill_cost_on_the_caster_does_not_reach_the_opponents_attack`（先手用了自己物理護甲 −50% 的攻擊技能，同回合怪物的傷害照沒降的護甲算）；實作：攻擊技能作用在自己身上的效果在那一次出手結束時失效，對手身上的效果照回合數持續。[after: 4.2]
- [ ] 5.2 測試 `Support_effects_apply_to_an_attack_made_with_an_attack_skill`：生效中的輔助增益（物理傷害 +100%）加在攻擊技能的那一次出手上。[after: 5.1]

## 6. 攻擊技能的限制

- [ ] 6.1 載入檢查：先寫失敗測試 `JsonGameContentTests.Invalid_skill_roles_are_rejected`，資料用規格「rejected skills」的六列（缺 `role`、被動欄的攻擊技能、時機不是 `BeforeAttack`、某一級冷卻 0、連打持續 3 回合、沒有條件），訊息要點名技能編號；另一條 `Attack_skill_may_weaken_the_opponent_for_several_rounds` 能載入。檢查的規則寫在 Domain（`SkillPartRules` 或同層），`JsonGameContent` 只呼叫。這一項完成時 `TestContent/skills.json` 與正式內容都要已經帶合法的 `role`，所以排在 7.1 之後。[after: 7.1] 需求：「Roles are checked at load」。

## 7. 現有技能怎麼分類與填冷卻（暫定）

- [ ] 7.1 照 design.md 的分類規則與冷卻表轉換 `backend/content/skills.json` 的 88 招與 `backend/EndlessBattle.Tests/TestContent/skills.json`：每招加 `role`、每一級填冷卻、攻擊技能作用在自己身上的效果持續回合大於 1 的改成 1。用一次性腳本做，腳本不進 repo。驗證：內容測試 `OfficialSkillTests` 新增 `Every_skill_follows_the_provisional_role_and_cooldown_rules`（逐招用同一套規則算出預期的類型與冷卻並比對），以及規格例子的四招（爆氣 `Support` 6、連擊 `Attack` 4、瘟疫的微笑 `Attack` 6、華爾滋 `Support` 0）。完成後在回報裡附上每招的類型與冷卻清單，以及被改成 1 回合的效果清單。[after: 4.4, 5.2] 需求：「Existing skills carry a provisional role and cooldown」。
- [ ] 7.2 匯入腳本：查 `scripts/import-wog45.py` 與 `ImportScriptTests`、`WogImportTests` 是否會重寫或比對 `skills.json`。會的話讓腳本照同一套規則產出 `role` 與冷卻，使這兩個測試類別維持綠；不會的話在回報裡寫明查到的依據。[after: 7.1]
- [ ] 7.3 怪物與武器技能：`monster-skills.json` 與帶技能的武器不用改檔；測試 `Monster_and_weapon_skills_take_the_role_of_the_skill_they_name`（發動率取代機率後類型不變、冷卻照技能）。[after: 7.1]

## 8. 技能明細多一列類型

- [ ] 8.1 先寫失敗測試 `SkillSummaryTests.Rows_start_with_the_role_for_skills_with_conditions`（爆氣第 1 級：`Role` 輔助、`Trigger` 機率 40%、`Cost` SP 2、`Effect`、`Cooldown` 6 回合；華爾滋沒有 `Role` 列；攻擊技能第一列是 `Role` 攻擊），再改 `SkillSummary.RowsOf`。`dotnet build` 產生新的 OpenAPI，`cd frontend && pnpm generate:api`。[after: 7.1] 需求：「Skill level detail rows」。
- [ ] 8.2 前端技能頁：先寫失敗測試（`SkillsScreen` 的明細列出現「類型」「攻擊」），再在明細列名稱對照加上 `Role` → 「類型」，沿用現有明細列樣式，不新增樣式。`cd frontend && pnpm check` 綠。[after: 8.1]
- [ ] 8.3 後台技能表單：先寫失敗測試（`admin/src/content/skills/` 的表單值轉換含 `role`，選「攻擊」存檔後草稿是 `"role": "Attack"`），再加「類型」選擇，放在欄位類型與時機旁；`cd admin && pnpm generate:api`、`pnpm check` 綠。API 測試 `AdminContent` 補一條：草稿裡被動欄技能設成 `Attack` 時發布被拒絕、訊息點名該技能。[after: 6.1] 需求：「The skill form edits the role」。
- [ ] 8.4 內容試算表：`tools/content-sheet` 測試補一條匯出再匯入後 `role` 逐字保留；`cd tools/content-sheet && pnpm check` 綠。[after: 7.1]

## 9. 平衡報告的基準

- [ ] 9.1 平衡報告的測試（`BalanceReportServiceTests`、`BalanceTests`）在新流程下更新預期值並維持綠；回報裡寫出改了哪些預期值與原因。基準由主對話在實機驗證時重存，這一項不做。[after: 7.1]

## 10. 收尾

- [ ] 10.1 `./scripts/check.sh` exit code 0（背景執行時不接 `; echo`，以 exit code 判斷）。[after: 6.1, 7.2, 7.3, 8.2, 8.3, 8.4, 9.1]
