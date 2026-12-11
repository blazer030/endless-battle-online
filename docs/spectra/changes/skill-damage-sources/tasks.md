## 1. 職業的普通攻擊設定

- [x] 1.1 職業的 `damage.normalAttack` 可以載入並被檢查（規格 `combat-formulas`「Jobs define how damage is built」的載入檢查部分；設計「普通攻擊打哪一面由職業的 normalAttack 決定」）。先寫失敗測試 `JsonGameContentTests.Job_with_an_invalid_normal_attack_is_rejected`（缺少、`Ranged`、魔法加乘 0 卻填 `Both` 三種都丟指名職業的 `GameContentException`），再讓 `JobDamage` 帶 `NormalAttack`、`JobDamage.FindProblem` 檢查、`JsonGameContent` 讀取；同一步在 `backend/content/jobs.json` 與 `EndlessBattle.Tests/TestContent/jobs.json` 每個職業補上與現況相同的值（戰士、盜賊、狂戰士、騎士、刺客 `Physical`；術士、樂手、魔導師、風水師 `Magic`；武術家、舞者、獸師 `Both`），倍率先不動。驗證：新測試與 `dotnet test` 全綠。
- [x] 1.2 [after: 1.1] 普通攻擊改看職業的設定（規格「A normal attack strikes with the sides the job names」）。先寫失敗測試 `RoundResolverTests.Normal_attack_of_a_physical_job_with_magic_damage_has_one_part`（戰士物理 158～210、魔法 53～70，普通攻擊只有一份物理）與 `Normal_attack_of_Both_has_two_parts`；再讓 `CombatantState` 帶普通攻擊的面、`RoundResolver.PlayerKinds` 改用它而不是看哪一面是 null。怪物的 `RoundResolver.MonsterKind` 不改。驗證：新測試綠；既有 `WogBattleTests`、`RoundResolverTests` 不改斷言也全綠（官方職業的面與之前相同）。
- [x] 1.3 [after: 1.2] 九個職業的弱面倍率改成 0.5（設計「弱的那一面的倍率暫定 0.5」；規格「Jobs define how damage is built」的數值表與「A character's damage comes from its job, stats and equipment」）。先把 `JsonGameContentTests` 裡核對官方職業數值的測試改成新表（失敗），並在 `CombatFormulasTests` 加 `Warrior_has_magic_damage_from_the_half_multiplier`（基礎 140 → 魔法 53～70）與 `Knight_has_magic_damage_from_the_half_multiplier`（基礎 135 → 58～68）、`Multiplier_of_zero_gives_no_damage_of_that_kind`；再改 `backend/content/jobs.json`。規格情境「The weaker side still feeds skills」用 `SkillEffectTests.Bonus_damage_scaled_by_the_weaker_side_adds_to_the_normal_attack` 蓋住。驗證：`dotnet test` 全綠；`git diff --stat backend/content` 只有 `jobs.json`。

## 2. 技能的出手設定：內容與檢查

- [x] 2.1 技能每一級可以帶 `strike`（規格 `skill-strikes`「Attack skill levels can define a strike」；設計「出手設定放在技能每一級的 strike 欄位」）。先寫失敗測試 `JsonGameContentTests.Strike_is_loaded_with_its_values`（物理傷害 150%、1 下、真實、判定面物理）、`Strike_with_a_stat_source_names_its_judged_side`、`Official_skills_have_no_strike`；再在 `SkillLevel` 加可為 null 的出手設定型別（來源、倍率、下數、傷害類型、判定面）並讓內容讀取支援。驗證：三條測試綠。
- [x] 2.2 [after: 2.1] 不合法的出手設定在載入時被擋（規格「Strike settings are checked at load」）。先寫失敗測試 `JsonGameContentTests.Rejected_strikes`（規格例子表的八列各一筆，訊息含技能編號，等級有問題時含等級），再把檢查寫在 Domain 的共用規則（與 `SkillPartRules.RoleProblem` 同一處，讓後台存檔共用）。驗證：測試綠；官方內容仍能載入。

## 3. 戰鬥：技能的一擊

- [x] 3.1 [after: 2.1, 1.2] 結構性變更，單獨 commit：把 `RoundResolver.Part` 裡「判定面」與「防禦種類」分成兩個參數（普通攻擊兩者相同），並讓呼叫端可以傳入這一份的傷害上下限；行為不變。驗證：改動前後 `dotnet test` 全綠、不改任何斷言。
- [x] 3.2 [after: 3.1] 一擊的傷害照來源算（規格「A strike's damage is computed from its source」；設計「傷害照來源算，輔助增益只加在自己那一面」）。一次一條、先紅後綠，寫在 `RoundResolverTests`：`Strike_of_physical_damage_at_150_percent_rolls_237_to_315`（暴擊 473）、`Support_buff_applies_to_its_own_side_only`、`Strike_of_spirit_at_200_percent_rolls_112_to_160`、`Strike_from_a_side_without_damage_deals_1`，以及 `Bonus_damage_of_the_judged_side_or_Any_is_added_whole`。驗證：五條測試綠。
- [x] 3.3 [after: 3.2] 命中與暴擊照判定面（規格「Hit and critical follow the judged side」；設計「命中與暴擊照判定面，防禦照造成的類型」的前半）。先紅後綠：`Physical_judged_true_strike_can_miss`、`Magic_judged_physical_strike_always_hits_and_uses_magic_critical`、`Stat_source_follows_judgedAs`。驗證：三條測試綠，且用固定亂數確認判定面是魔法時沒有擲命中。
- [x] 3.4 [after: 3.3] 防禦照造成的類型（規格「Defense follows the damage type」）。先紅後綠：`True_strike_ignores_armor_resistance_and_reduction`（擲 300、物理護甲 100000、物理減傷 50% → 300）、`Physical_damage_dealt_as_magic_uses_magic_armor_and_resistance`、`Magic_damage_dealt_as_physical_skips_magic_resistance`、`Element_multiplier_applies_to_a_true_strike`。驗證：四條測試綠。
- [x] 3.5 [after: 3.4] 有出手設定的攻擊技能取代那一次的普通攻擊（規格「A strike replaces the normal attack of that action」；設計「有出手設定的技能取代那一次的普通攻擊」）。先紅後綠，寫在 `WogBattleSkillTests` 與 `WogBattleMonsterSkillTests`：`Strike_of_three_hits_makes_three_events_and_no_normal_attack`、`Strike_stops_when_the_defender_falls`、`Attack_skill_without_a_strike_keeps_the_normal_attack`、`Monster_strike_replaces_its_normal_attack`、`Pet_guard_takes_a_hit_of_a_monster_strike`、`After_hit_skill_triggers_on_a_physical_judged_strike_only`。玩家、怪物、武器附帶的技能走同一段程式。驗證：六條測試綠；既有戰鬥測試不改斷言全綠（沒有出手設定時擲骰順序不變）。
- [x] 3.6 [after: 3.5] 攻擊事件每一份帶造成的類型（規格「Attack events carry one entry per part」；設計「攻擊事件每一份帶造成的類型」）。先寫失敗的 API 測試（Testcontainers，`EndlessBattle.Tests` 裡現有檢查冒險事件形狀的測試類別）`Attack_event_parts_carry_the_damage_type`，再讓 `StrikePart` 與 API 的回應型別帶 `damageType`；`dotnet build` 重新產生 `backend/openapi/EndlessBattle.Api.json`。驗證：測試綠；普通攻擊每一份的 `damageType` 等於 `kind`。

## 4. 效果文字

- [x] 4.1 [after: 2.1] 效果摘要多出手列（規格「Effect text describes the strike」；設計「效果文字的出手列」）。先寫失敗測試 `SkillSummaryTests.Strike_lines`（規格例子表五列），再改 `SkillSummary`，出手列排在其他效果之前。驗證：測試綠。

## 5. 後台

- [x] 5.1 [after: 1.1, 2.2] 職業與技能紀錄帶新欄位並套用相同檢查（規格 `content-draft`「Records carry the normal attack and the strike」）。先寫失敗的 API 測試（Testcontainers）：`AdminJobTests.Normal_attack_round_trips`、`AdminSkillTests.Skill_without_a_strike_round_trips`（草稿該筆不變、沒有 `strike` 鍵）、`AdminSkillTests.Invalid_strike_is_refused`、`AdminJobTests.Normal_attack_on_a_side_without_damage_is_refused`；再改 `JobRecord`、`SkillRecord`、`JobDamageCheck` 與技能的存檔檢查。`dotnet build` 重新產生 `backend/openapi/EndlessBattle.Api_admin.json`。驗證：四條測試綠。
- [x] 5.2 [after: 5.1] 職業表單可以選普通攻擊（規格 `admin-console`「The job form edits the normal attack」；設計「後台與試算表跟著新欄位」）。`cd admin && pnpm generate:api` 後，先寫失敗的 Vitest：職業表單把武術家從兩面改成物理後送出的紀錄 `damage.normalAttack` 是 `Physical`；存檔被拒時表單顯示檢查失敗。再改 `admin/src/content/jobs` 的 Vo、Converter 與表單。驗證：`cd admin && pnpm check`。
- [x] 5.3 [after: 5.1] 技能表單可以編輯出手（規格 `admin-console`「The skill form edits the strike」）。先寫失敗的 Vitest：攻擊技能每一級有「出手」區，開啟並填物理傷害、150、1、真實後送出的該級有對應的 `strike`；來源選精神時出現「判定」且送出帶 `judgedAs`；輔助技能沒有這一區；關閉時送出的該級沒有 `strike`。再改 `admin/src/content/skills`。驗證：`cd admin && pnpm check`。
- [x] 5.4 [after: 2.1] 試算表往返保留出手設定（設計「後台與試算表跟著新欄位」）。在 `tools/content-sheet` 加一條測試：含 `strike`（一筆帶 `judgedAs`、一筆不帶）與不含 `strike` 的技能匯出再匯入，JSON 逐字相同。這條測試如果一開始就綠，代表現有的巢狀物件機制已經支援，不需要改程式，照實回報。驗證：`cd tools/content-sheet && pnpm check`。

## 6. 遊戲前端

- [x] 6.1 [after: 3.6] 跳字照造成的類型上色（規格 `adventure-screen`「Damage numbers are coloured by damage type」）。`cd frontend && pnpm generate:api` 後，先寫失敗的 Vitest：攻擊事件的一份 `kind` 是 `Physical`、`damageType` 是 `True` 時，播放模型給跳字的種類是真實；普通攻擊兩份的種類不變。再改 `frontend/src/game` 的事件轉換與播放模型（樣式不寫測試）。驗證：`cd frontend && pnpm check`。

## 7. 收尾

- [x] 7.1 [after: 3.5, 1.3] 平衡報告基準不變：用現有的重算流程比對基準，預期每個數字相同（現有內容沒有 `strike`，參考角色用的是自己職業的強面）。有任何差異就停下回報差在哪個職業與哪個數字，不要重存基準。驗證：把比對結果（相同或差異清單）寫進回報。
- [x] 7.2 [after: 6.1, 5.3, 5.2, 5.4, 4.1, 7.1] 全部檢查通過：`./scripts/check.sh` exit code 0（背景執行時不要接 `; echo`）。

## 8. 審查後的修正

- [x] 8.1 只有出手設定的一級可以載入並發動（規格 `skill-strikes`「A level with a strike needs no effect」；設計「只有出手設定的一級不需要其他效果」）。一次一條、先紅後綠：`JsonGameContentTests.Level_with_only_a_strike_is_loaded`、`Level_without_strike_or_effect_is_rejected`；`WogBattleSkillTests.Strike_only_level_strikes_at_full_health`、`Strike_with_a_restore_still_strikes_at_full_health`；`WogBattleMonsterSkillTests.Monster_strike_only_level_strikes`；`SkillSummaryTests.Strike_only_level_has_the_strike_line_alone`。再放寬 `JsonGameContent` 的「至少要有一個效果」與 `SkillCaster.RestoresOnlyFullResources`（有 `strike` 時回 false）。測試輔助方法裡為了繞過舊規則放的假效果（`WeakenOpponent`、`StrikeSkill` 等）拿掉。驗證：新測試綠，`dotnet test` 全綠。
- [x] 8.2 [after: 8.1] 後台跟著放寬（規格同上的「admin draft checks」）。先寫失敗測試：`AdminSkillTests.Strike_only_level_round_trips`（存檔成功、草稿該級 `effects` 是空清單）、`AdminSkillTests.Strike_on_some_levels_only_is_refused`（只有第 1 級有 `strike`：欄位是 `levels`、訊息與載入時相同、草稿沒有寫入）；admin Vitest：攻擊技能開啟出手後可以把效果刪到一個不剩並送出。再改存檔檢查與表單的必填規則；倍率欄位加「必須大於 0」的表單驗證（原本 `min={0}` 可以填 0）。驗證：新測試綠，`cd admin && pnpm check`。
- [x] 8.3 草稿檔的 `normalAttack` 不是字串時回報檢查失敗而不是 500。修缺陷兩條測試：API 層級 `AdminJobTests.Job_list_reports_a_non_string_normal_attack`（草稿寫 `"normalAttack": 1`，讀職業列表不是 500）與最小重現（`JobCodec` 讀到數字節點時給 null）；順手讓 `JobCodec` 與 `JsonGameContent` 的名稱解析共用 `ContentCodec.ToEnum`（結構性，另一個 commit）。驗證：兩條測試一起轉綠。
- [x] 8.4 [after: 8.1] 補上審查指出測試釘不住的地方（只加測試；任何一條一寫就紅代表實作有錯，停下回報）：
  - `RoundResolverTests`：判定面魔法、類型物理、守方只有物理減傷 50% 時傷害減半，只有魔法減傷時不減（減傷照造成的類型）。
  - 增益只加在自己那一面：把同一個 `BattleModifiers` 也傳進 `SkillHit`；`WogBattleSkillTests` 加一條輔助技能物理 +20% 生效時，精神來源的出手仍是 112～160；再一條同一級有 `strike` 與對自己的物理傷害 +20%，出手的範圍有乘上去（規格「A strike's damage is computed from its source」的「這一招自己對施放者的效果」）。
  - 倍率的四捨五入（會遇到 .5 的一列）、真實傷害最少 1（來源那面沒有傷害、類型真實）、四項能力來源各一列（Theory，含效果文字的力量／智力／敏捷／精神）、20 下可以載入、未命中的出手沒有屬性倍率、能力來源多下的效果文字。
  - `JsonGameContentTests.Job_with_an_invalid_normal_attack_is_rejected` 加兩列：物理加乘 0 選 `Physical`、物理加乘 0 選 `Both`。
  - 怪物以魔法判定面出手、帶命中後觸發的技能時不觸發；武器附帶的技能有 `strike` 時照樣出手；追加傷害在判定面物理、類型魔法時照判定面取。
- [x] 8.5 [after: 8.2, 8.3, 8.4] `strike.percent` 加上限 10000（載入與後台同一條規則，訊息指名技能與等級；規格「Strike settings are checked at load」的例子表加一列），先寫失敗測試 `Rejected_strikes` 新增一筆。最後 `./scripts/check.sh` exit code 0。

## 9. 出手改成清單

2026-12-11 使用者決定把每一級的 `strike` 物件改成 `strikes` 清單（設計「出手改成清單 strikes，一筆一擊」）。前面各項已完成的紀錄不動；以下把已做好的單一出手改成清單。正式內容沒有用到，不需要轉換資料。

- [x] 9.1 [after: 8.5] 內容與載入改成 `strikes` 清單（規格 `skill-strikes`「Attack skill levels can define a strike」「Strike settings are checked at load」）。一次一條、先紅後綠，寫在 `JsonGameContentTests`：`Strikes_list_is_loaded_in_order_with_each_entry_s_values`（兩筆：80%×2 物理、200% 真實；`hits` 省略是 1）、`Rejected_strikes` 改成新例子表的 12 列（含空清單、舊的 `strike` 鍵、總下數 21）、`Accepted_strikes`（一筆 20 下；第 1 級一筆、第 2 級三筆）。`SkillLevel` 改持有出手清單，規則仍放在 `SkillPartRules`，載入與後台共用。既有用單一 `strike` 的測試內容改寫成一筆的清單，斷言不變。驗證：`dotnet test` 全綠；`grep -rn '"strike"' backend/content backend/EndlessBattle.Tests/TestContent` 沒有結果。
- [x] 9.2 [after: 9.1] 戰鬥依序打每一筆（規格「A strike replaces the normal attack of that action」）。先紅後綠：`WogBattleSkillTests.Entries_of_different_settings_strike_in_order`（80%×2 物理再 200% 真實：三筆攻擊事件，前兩筆 damageType Physical、第三筆 True，傷害照各自的倍率）、`Later_entries_are_skipped_when_the_defender_falls`、`After_hit_skill_is_decided_hit_by_hit`（一筆判定面物理、一筆判定面魔法：只有物理那一下之後觸發）；`WogBattleMonsterSkillTests.Monster_strikes_of_two_entries`。全部下數平均分在一個動作裡（用事件時間斷言）。玩家、怪物、武器附帶的技能走同一段。出手算這一級的一種效果（規格「A level with a strike needs no effect」）：8.1 的判斷改成共用的「這一級的效果（含出手）」而不是 `strike` 特例分支。驗證：新測試綠；沒有出手的技能與普通攻擊的既有測試不改斷言全綠。
- [x] 9.3 [after: 9.1] 效果文字寫多筆（規格「Effect text describes the strike」；設計同上）。先把 `SkillSummaryTests.Strike_lines` 改成新例子表的 7 列（失敗），再改 `SkillSummary`。驗證：測試綠。
- [x] 9.4 [after: 9.1] 後台紀錄、檢查與表單改成清單（規格 `content-draft`「Records carry the normal attack and the strike」、`admin-console`「The skill form edits the strike」）。先寫失敗測試：`AdminSkillTests.Skill_with_two_strike_entries_round_trips`（第二筆沒有 `hits` 鍵）、既有的出手測試改成清單形狀；`dotnet build` 重新產生 `backend/openapi/EndlessBattle.Api_admin.json`，`cd admin && pnpm generate:api`；admin Vitest：新增兩筆出手並依序送出（第一筆 `hits` 2、第二筆不帶 `hits`）、移除到一筆不剩時送出的該級沒有 `strikes`、來源選精神時該筆出現「判定」、有出手時可以沒有其他效果、倍率 0 在表單就擋下。再改 `SkillRecord`、`SkillStrikeCheck`、`SkillCodec` 與 `admin/src/content/skills`。驗證：`cd admin && pnpm check`。
- [x] 9.5 [after: 9.1] 試算表往返（設計同上）。把 `tools/content-sheet` 的 `ExportImport_SkillStrikeRoundTrip` 改成 `strikes` 清單（一筆、兩筆、沒有出手各一招，含帶與不帶 `hits`、`judgedAs` 的筆）：匯出再匯入 JSON 逐字相同。清單是等級底下的清單；現有的子表機制不支援這一層時停下回報，不要自己改欄位格式。驗證：`cd tools/content-sheet && pnpm check`。
- [x] 9.6 [after: 9.2, 9.3, 9.4, 9.5] 收尾：遊戲 API 的形狀若有變動就重新產生 `backend/openapi/EndlessBattle.Api.json` 與 `frontend/src/api/schema.ts`（攻擊事件形狀預期不變）；平衡報告基準比對仍相同（有差異回報、不重存）；`./scripts/check.sh` exit code 0。

## 10. 清單化後的審查修正

2026-12-11 對 `adf871e..9546f8a` 的規格驗證與程式審查結果。前面各項已完成的紀錄不動。

- [x] 10.1 [after: 9.6] 修缺陷：`MultiHitEffectRecord.Hits` 在 `22d79cd` 被改成可省略，連打效果的下數必填（只有出手的 `hits` 可省略）。先寫兩條失敗測試：API 層級 `AdminSkillTests.MultiHit_without_hits_is_refused`（PUT 一個缺 `hits` 的 `MultiHit` 回 400、草稿不變），以及紀錄層級的最小重現；再改回 `required int`，`dotnet build` 重新產生 `backend/openapi/EndlessBattle.Api_admin.json`、`pnpm generate:api` 重新產生 `admin/src/api/schema.ts`。驗證：兩條測試綠，`schema.ts` 裡 `MultiHit` 的 `hits` 回到必填。
- [x] 10.2 [after: 10.1] 修缺陷：`SkillPartRules` 的總下數加總在 `hits` 極大或極小時會丟 `OverflowException`，載入與後台都應回一般的出手問題（指名技能與等級）。先寫兩條失敗測試：`AdminSkillTests`（兩筆 `hits` 各 2147483647 回 400，不是 500）與 `JsonGameContentTests.Rejected_strikes` 新增同樣的一列（丟 `GameContentException`）；再改成逐筆檢查在前或用不會溢位的加總。
- [x] 10.3 [after: 10.2] 空清單與 null 元素、寫錯的鍵（規格「Strike settings are checked at load」；`content-draft` 的存檔檢查與載入相同）。一次一條、先紅後綠：`AdminSkillTests.Empty_strikes_list_is_refused`（每級 `"strikes": []` 回 400、草稿不寫入）；`"strikes": [null]` 在載入丟 `GameContentException`、後台回 400（各一條）；出手那一筆有不認得的鍵（例如把 `hits` 寫成 `hit`）在載入時拒絕、訊息指名技能與等級（`Rejected_strikes` 新增一列）。空清單的規則與訊息只留一份（載入用原始的可為 null 清單呼叫 Domain 的檢查，或共用同一個訊息來源），不要兩處各寫。
- [x] 10.4 [after: 9.6] 補釘住規格的測試（不改產品程式；若寫出來是紅的就停下回報）：
  - `WogBattleSkillTests.After_hit_skill_is_decided_hit_by_hit` 改成先魔法、後物理的兩筆，斷言命中後技能在第二下的時間發動（現在的順序分不出「逐下判定」與「只看第一筆」）。
  - `WogBattleMonsterSkillTests`：怪物兩筆不同判定面的出手＋玩家的命中後技能，同樣反序、斷言在第二下觸發。
  - `Monster_strikes_of_two_entries` 加上各下 `AtSeconds` 平均分在一個動作裡的斷言。
  - `SkillSummaryTests.Strike_lines` 加一列三筆的例子（第二、第三筆都以「再」開頭）。
  - `AdminSkillTests`：兩筆都沒有 `hits`、其中一筆旁邊是 19 下（總共 20 下可存、把省略當成 2 就會超過）——釘住省略等於 1。
  - `JsonGameContentTests.Rejected_strikes` 的「輔助技能帶出手」「只有第 1 級有出手」兩列改斷言規則本身的訊息，不只斷言技能編號。
- [ ] 10.5 [after: 10.3, 10.4] 結構性整理（另外 commit、行為不變、前後都跑測試）：`WogBattle` 怪物有出手時不要用假的 `AttackKind.Physical` 當 `normalKind`（把選份與擲骰放進沒有出手的分支，或改成可為 null）；`SkillPartRules` 裡 `level.Strikes!` 改成不需要 `!` 的寫法。
- [ ] 10.6 [after: 10.5] `./scripts/check.sh` exit code 0；平衡報告基準比對仍相同（有差異回報、不重存）。
