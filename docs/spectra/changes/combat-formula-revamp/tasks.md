## 1. 內容檔改用完整名稱（結構性，行為不變；design「Claude 的決定：內容檔的鍵與值用完整名稱」）

- [ ] 1.1 內容檔的鍵改完整名稱（需求「Content files use complete names」的鍵）：用一次性的轉換腳本把 `backend/content/*.json` 與 `EndlessBattle.Tests/TestContent/` 照 design 的對照表改名（數值、順序、排版不變），`JsonGameContent` 與各 Codec、`ContentFileFormatter` 改讀寫新鍵，出現舊鍵時載入失敗並指出檔案與鍵。先寫失敗測試 `Load_RejectsAbbreviatedKeys`（`at`、`str`、`hp`、`topr`、`meet` 各一例）；改名前先把 `OfficialContent_DefinitionsSnapshot`（各類筆數＋戰士、史萊姆、一把有精鍊與魔石範圍的武器逐欄的值）寫成綠的，改名後同一條測試不改斷言仍綠。動工前確認 `backend/content-draft/` 沒有未發布的草稿，有就停下回報。單獨以結構性變更 commit，後端全部測試綠。
- [ ] 1.2 內容檔的列舉值首字大寫、不縮寫（需求「Content files use complete names」的值）：`jobs.json` 的 `mainStat`、`skills.json` 的 `stat` 與 `basis`、密藥與房型的 `kind`（`Exp`→`Experience`、`JobExp`→`JobExperience`）照對照表改，舊值載入失敗。先寫 `Load_RejectsOldEnumerationValues`；`OfficialContent_DefinitionsSnapshot` 不改斷言仍綠。單獨 commit。 [after: 1.1]
- [ ] 1.3 內容試算表跟著新鍵：`tools/content-sheet` 的欄位由內容檔推導，把 `tables.test.ts` 等測試與說明裡寫死的舊鍵換成新鍵；`pnpm cli export` 後直接 `pnpm cli import` 輸出「內容檔沒有變更」，`cd tools/content-sheet && pnpm check` 綠。 [after: 1.2]
- [ ] 1.4 後台紀錄與草稿照常運作（需求「Editable content kinds」）：後台紀錄的欄位名不變，草稿檔用新鍵寫出。先把 API 測試 `AdminMonster_RecordKeepsItsFieldNamesAfterTheContentRename`（讀 `monster-1`、原樣存回，草稿檔該筆用新鍵且數值相同）寫成失敗，再修到綠；`backend/openapi/` 兩份文件 `git diff` 為空。 [after: 1.2]

## 2. 內容定義

- [ ] 2.1 職業有傷害設定（需求「Jobs define how damage is built」、design「Claude 的決定：12 個職業的示意數字」）：`JobDefinition` 多傷害權重、物理比例、穩定度，`jobs.json` 與 `TestContent` 的職業都加上 `damage`，缺少或超出範圍時載入失敗並指出職業。先寫失敗測試 `OfficialJobs_HaveTheDamageSettingsOfTheTable` 與 `Load_RejectsAJobWithoutDamageSettings`（缺少、權重全 0、物理比例 101、穩定度 0 各一例），再實作。驗收：兩條測試通過、後端全部測試綠。 [after: 1.4]
- [ ] 2.2 怪物有可選的戰鬥欄位（需求「Monsters use the same formulas with their content values」的載入部分、design「Claude 的決定：怪物機械式對應」）：`MonsterDefinition` 多 `Hit`、`Evasion`、`Stability`、`ArmorPenetration`（都可為空），穩定度不在 1～100 或穿甲不在 0～100 時載入失敗。先寫 `Load_ReadsOptionalMonsterCombatFields` 與 `Load_RejectsOutOfRangeMonsterCombatFields`。`monsters.json` 不改。
- [ ] 2.3 道具與強化資料有穿甲（需求「Armor reduces each part by its own damage」的來源部分）：道具加成、精鍊、魔石可以帶 `armorPenetration`，`EquipmentBonus` 合計它，`EnhancementJson` 讀寫它且舊資料照常讀回。先寫 `EquipmentBonus_SumsArmorPenetration` 與 `StoredBonus_WithoutArmorPenetration_ReadsAsZero`。`items.json` 不改。

## 3. 新算式（先加在旁邊，戰鬥還沒用）

- [ ] 3.1 傷害上下限（需求「A character's damage comes from its job, stats and equipment」、design「使用者定案的公式」「Claude 的決定：數值怎麼取整與擲骰」）：在 Domain 新增 `CombatFormulas`，由能力、職業傷害設定、裝備的物理與魔法攻擊算出兩份的上限與下限。先寫 `Damage_OfAWarriorWithASword`（140／210／158、沒有魔法份）與 `Damage_OfADancerWithoutEquipment`（42／29、98／69）。
- [ ] 3.2 一份傷害的擲骰與暴擊（需求「Each part of a strike is rolled between its minimum and maximum」）：下限到上限之間取整數；暴擊取上限×暴擊傷害、不擲骰。先寫 `Part_RollsBetweenMinimumAndMaximum` 與 `CriticalPart_TakesTheMaximumTimesCriticalDamage`（物理 210→315、加 50 百分點→420；魔法 210→273、加 50→378；且沒有消耗傷害的骰）。 [after: 3.1]
- [ ] 3.3 護甲減傷與穿甲（需求「Armor reduces each part by its own damage」）：先寫 `Mitigation_FollowsTheTable`，逐列照規格的減傷表（含護甲 0、上限 90%、穿甲 50、至少 1）。 [after: 3.1]
- [ ] 3.4 命中率（需求「Hit compares a hit value with an evasion value」、design「Claude 的決定：命中值與迴避值的來源」）：先寫 `HitChance_FollowsTheTable`（規格表七列，含技能百分點與 20%～100% 的界線）與 `HitValue_BelowOneCountsAsOne`。機率用 `IRandomSource.NextDouble() × 100 < 機率` 判定，寫 `Roll_SucceedsWhenTheRollIsBelowTheChance`。 [after: 3.1]
- [ ] 3.5 暴擊率、先攻率、逃跑率、抵抗率（需求「Critical chance follows the ratio of agility or spirit」「Initiative follows the squared ratio of agility」「Escape chance follows agility」「Spirit resists stun, silence and damage over time」的算式部分）：四條表格測試 `CriticalChance_FollowsTheTable`、`Initiative_FollowsTheTable`、`EscapeChance_FollowsTheTable`、`Resistance_FollowsTheTable`，數字照規格；另寫 `MagicResistanceChance_FollowsTheTable`（需求「Spirit gives magic resistance」的算式）。 [after: 3.1]

## 4. 戰鬥切到新算式

- [ ] 4.1 （結構性）`CombatantState` 的 `Attack`、`MagicAttack`、`Defense`、`MagicDefense` 改名為 `PhysicalDamage`、`MagicDamage`、`PhysicalArmor`、`MagicArmor`，`BattleModifiers` 與 `Buffs.ApplyTo` 對應的欄位一起改名，行為不變。單獨以結構性變更 commit，改名前後後端測試都綠。 [after: 2.3]
- [ ] 4.2 參戰數值照新規則建立（需求「Battle values come from stats, equipment and the stored maximums」）：`DerivedStats` 與 `CombatBridge.ToCombatant` 需要職業，產生兩份傷害的上下限、護甲、命中值與迴避值、穿甲；`CombatantState.From(monster)` 照怪物對應（需求「Monsters use the same formulas with their content values」的數值部分）。先寫 `Derived_OfAnEquippedWarrior`（規格例：76／0／25／6／20／20／1000／80）、`Derived_ArmorIsZeroWithoutEquipment`、`Monster_WaterSpiritUsesItsContentValues`（水妖：14～20、18～25、護甲 5／12、命中迴避 6）。這一步戰鬥仍用舊算式讀 `PhysicalDamage` 的上限，測試全綠。 [after: 4.1, 3.1, 2.1, 2.2]
- [ ] 4.3 一次出手改用新算式（需求「Each part of a strike is rolled between its minimum and maximum」「Hit compares a hit value with an evasion value」「Attack events carry one entry per part」的 Domain 部分）：`RoundResolver.Strike` 依攻方的份數逐份處理：物理擲命中、魔法必中，中了才擲暴擊，再算傷害、減傷，魔法那一份最後判魔法抵抗（需求「Spirit gives magic resistance」）；`AttackEvent` 改帶各份的結果；玩家不再有整場的攻擊方式，怪物每次出手選一份。先寫 `Strike_OfAMixedJobCanHitWithOnePartOnly`、`MagicPart_AlwaysHits`、`MagicPart_IsHalvedWhenResisted`、`PhysicalPart_IsNeverResisted`、`Strike_OfAPhysicalJobHasOnePart`、`MonsterStrike_IsMagicWithEightyPercentWhenMagicIsHigher`、`StunnedAttacker_HasNoParts`，再把 `WogBattle` 切過去並刪掉 `WogDamage.Fight` 與 `RoundResolver.ChooseKind`、`CriticalOdds` 的舊算式；`WogBattleTests`、`RoundResolverTests`、`WogDamageTests` 依新規則改寫。驗收：後端全部測試綠，`grep -rn "WogDamage" backend --include='*.cs'` 沒有結果。 [after: 4.2, 3.2, 3.3, 3.4, 3.5]
- [ ] 4.4 先攻與逃跑改用新算式（需求「Initiative follows the squared ratio of agility」「Escape chance follows agility」）：先寫 `Round_FirstStrikeFollowsTheSquaredRatio` 與 `Escape_UsesAgilityAndSkillBonusCappedAtNinety`（敏捷相同＋技能 50 → 90%）；`EscapeRules.Chance` 的固定 10% 移除。 [after: 4.3]
- [ ] 4.5 技能效果對應到新數值（需求「Skill effects apply to the new battle values」、design「Claude 的決定：技能效果對應到新數值」）：`SkillStat`、`SkillScalingBasis` 改名，`skills.json` 與 `TestContent` 的值跟著改，舊名稱載入失敗；百分比乘上下限、固定值加上限、追加傷害照份分配、暴擊上限改成暴擊傷害、密藥與住宿乘新數值。先寫 `PercentIncrease_ScalesBothBounds`（158～210 加 10% → 174～231）、`BonusDamageOfAnyKind_IsSplitByThePhysicalShare`（30／70）、`Load_RejectsOldBattleValueNames`、`OfficialSkills_KeepTheirNumbersAfterTheRename`（改名前後除了名稱與假死之外逐招相同，用轉換腳本前的檔案內容當對照寫在測試資料裡的筆數與抽查）。 [after: 4.3]
- [ ] 4.6 異常狀態由精神抵抗、持續傷害是真實傷害（需求「Spirit resists stun, silence and damage over time」「True damage ignores armor」「Silence blocks the opponent during a battle」「A stun chance can depend on comparing a stat」的移除）：暈眩與封技的機率乘（1−抵抗率），持續傷害乘（1−抵抗率）且不看護甲，直接扣血不看護甲，`SkillEvent` 標示真實傷害；`StunEffect.ChanceByStat` 與假死的 `chanceByStat` 移除，內容出現時載入失敗。先寫 `Stun_IsReducedByTheTargetsResistance`（50% → 35%）、`Silence_IsReducedByTheTargetsResistance`、`DamageOverTime_IgnoresArmorAndIsResisted`（100 → 70，護甲 100000）、`Load_RejectsChanceByStat`。 [after: 4.5]
- [ ] 4.7 寵物的一擊（需求「A pet's strike uses the new critical and armor rules」、design「Claude 的決定：寵物的一擊」）：先寫 `PetStrike_UsesTheCriticalFormulaAndArmor`（攻 100、護甲 100 → 50，暴擊 90，暴擊率 20%），再改 `PetBattle.Strike`；`WogBattlePetTests` 依新規則改寫。 [after: 4.3]
- [ ] 4.8 冒險設定沒有攻擊方式（需求「The job decides the attack, not a setting」）：`AdventureSettings.Attack` 移除、`WogBattle.Run` 不再收 `playerPreferred`、`ErrorCodes.InvalidAttack` 移除、資料表欄位不再讀寫（不動 migration 與 scaffold 產生檔）；傭兵戰鬥照職業出手。先寫 API 測試 `PutSettings_IgnoresAnAttackField` 與 `GetCharacter_SettingsHaveNoAttack`（Testcontainers）。前端的設定轉換層與 `src/game/settings.ts` 同一項裡拿掉 `attack`，冒險設定面板的攻擊方式那一列先整列移除（需求「Adventure settings sheet」的行為；排法等第 6 組），`pnpm check` 綠。 [after: 4.3]

## 5. API 與後台

- [ ] 5.1 角色戰鬥數值與道具加成的新欄位（需求「Battle values and item bonuses use the new names in the APIs」「Complete field names in the game API」、design「Claude 的決定：名稱與 API 欄位」）：角色 `stats` 改成六項戰鬥數值加上限，道具加成、精鍊範圍、魔石值用 `physicalAttack`、`physicalArmor`、`magicArmor`、`armorPenetration`。先寫 API 測試 `GetCharacter_NewWarriorHasTheNewBattleValues`（22／0／0／0／10／10）與 `GetInventory_BonusesUseTheNewNames`。同一項裡重新產生 `backend/openapi/EndlessBattle.Api.json` 與 `frontend/src/api/schema.ts`，前端轉換層把新欄位對應到現有的顯示物件，畫面不變（design「畫面改動等設計稿」），`cd frontend && pnpm check` 綠。 [after: 4.2, 4.8]
- [ ] 5.2 攻擊事件帶各份的結果到 API（需求「Attack events carry one entry per part」）：冒險的事件回應帶 `parts` 與合計 `damage`，技能事件帶 `trueDamage`。先寫 API 測試 `Advance_AttackEventsCarryParts`；前端 `src/game/battleEvents.ts` 的轉換先把各份加總，沿用現有的傷害數字顯示（暴擊＝任一份暴擊、未命中＝全部沒中），畫面不變，`pnpm check` 綠。 [after: 4.6, 5.1]
- [ ] 5.3 後台紀錄帶戰鬥設定（需求「Records carry the combat settings」）：職業、怪物、道具、技能的紀錄與驗證照規格；先寫 `AdminJob_ReadsAndSavesDamageSettings`、`AdminJob_RefusesStabilityZero`、`AdminMonster_WithoutOptionalFieldsRoundTrips`，重新產生 `backend/openapi/EndlessBattle.Api_admin.json` 與 `admin/src/api/schema.ts`。 [after: 4.5, 2.2, 2.3]
- [ ] 5.4 後台表單（需求「Job form edits the damage settings」）：職業表單的「傷害」區、怪物表單的可選欄位、道具表單的新名稱與穿甲、技能表單的數值名稱。先寫 `JobForm_EditsDamageSettings`、`JobForm_ShowsMagicShare`、`MonsterForm_LeavesOptionalFieldsUnset`；`cd admin && pnpm check` 綠。 [after: 5.3]

## 6. 平衡報告與內容檢查

- [ ] 6.1 平衡報告用新公式（需求「The report fights with the combat formulas」、design「Claude 的決定：平衡報告的基準」）：參考角色的數值由職業傷害設定產生，報告不再有攻擊方式；舊基準檔照常讀得進、不重存。先寫 `Matchups_JobsDifferOnTheSameStatTable`（四項各 25：戰士物理 40、術士魔法 40）與 `Baseline_SavedBeforeTheNewFormulasStillReads`。驗收：`git diff --stat backend/balance-baseline/` 為空。 [after: 4.7, 4.8]
- [ ] 6.2 `BalanceTests` 照新公式更新：「起始地區太強的怪」清單用新算式重新產生，並在測試註解寫明是過渡狀態（怪物未重調）。驗收：後端全部測試綠；把清單的隻數與最大單擊寫進回報。 [after: 6.1]
- [ ] 6.3 內容試算表來回：`cd tools/content-sheet && pnpm cli export` 後直接 `pnpm cli import`，輸出「內容檔沒有變更」且 `git diff backend/content` 為空；`pnpm check` 綠。有差異就修工具並補測試。 [after: 4.5, 2.1]
- [ ] 6.4 對照舊基準並回報：啟動 API 與後台，平衡報告頁選「基準」，記下技能最高級、平均分配下每個職業在中央平原的每秒傷害與能撐幾回合（舊 → 新），以及 PUT 以外的報告請求時間；寫進完成回報，不重存基準。 [after: 6.2, 5.4]

## 7. 畫面（等 EBO-design 的稿，design「畫面改動等設計稿」；Design Source 補齊前不得開始）

- [ ] 7.1 角色頁戰鬥數值六格：物理傷害、魔法傷害、物理護甲、魔法護甲、命中、迴避，不再列 HP、SP 上限；排法等新稿。規格差異、測試名稱與視覺數值由 `/spectra-ingest` 補。 [after: 5.1]
- [ ] 7.2 背包能力面板與穿脫預覽改成新的戰鬥數值；道具詳情、商店、鐵舖的屬性改用全名（物理攻擊、魔法攻擊、物理護甲、魔法護甲）。規格差異與視覺數值由 `/spectra-ingest` 補。 [after: 5.1]
- [ ] 7.3 冒險頁的傷害數字分三種顏色（物理紅、魔法藍、真實白），混合職業一次出手同時顯示兩個數字，物理未命中、暴擊、魔法被抵抗各自用數字的樣子區分（不加字，物理未命中顯示 MISS）；顏色加在 `theme.css` 的變數。規格差異與視覺數值由 `/spectra-ingest` 補。 [after: 5.2]
- [ ] 7.4 冒險設定面板拿掉攻擊方式後的排法照稿（需求「Adventure settings sheet」的版面）。 [after: 4.8]

## 8. 收尾

- [ ] 8.1 清理：`grep -rnE "playerPreferred|InvalidAttack|ChanceByStat|CriticalCap|物攻|魔攻|物防|魔防" backend frontend/src admin/src --include='*.cs' --include='*.ts' --include='*.tsx'` 的結果逐筆分類寫進回報，只留舊 migration、基準檔與刻意保留的測試；`CLAUDE.md` 與 `docs/` 提到舊算式的地方更新。 [after: 7.1, 7.2, 7.3, 7.4, 6.4]
- [ ] 8.2 `./scripts/check.sh` exit code 0。 [after: 8.1]
