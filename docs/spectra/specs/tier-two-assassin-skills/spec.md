# tier-two-assassin-skills Specification

## Purpose

The second-tier job 刺客 (`job-14`): the skills it teaches, its mastery skill and their icons.

## Requirements

### Requirement: job-14 is 刺客 and teaches three skills

The job `job-14` of the released content SHALL stay named 刺客; its tier, parents, growth, damage settings, combat weights, bonuses, proficiency costs and requirements SHALL stay as they were. The job–skill relation SHALL pair `job-14` with exactly `skill-731`, `skill-732` and `skill-733`. Its mastery skill SHALL stay `skill-609`. The skills `skill-227`, `skill-235`, `skill-242` and `skill-248` SHALL stay in the released content unchanged, SHALL stay usable by monsters and weapons that list them, and a character who learned one SHALL keep it and be able to upgrade and equip it.

#### Scenario: The job list shows the new skills

- **WHEN** the player requests the job list with the released content
- **THEN** `job-14` is named 刺客, requires 盜賊 at proficiency level 3, and lists the skills 要害狙擊, 煙霧彈 and 奇襲 and the mastery skill 致命暗殺

#### Scenario: Old skills stay learned

- **GIVEN** a character who learned `skill-242` at level 2 before this change
- **WHEN** the character opens the skill overview as 刺客
- **THEN** `skill-242` is listed among the other learned skills at level 2 and can be upgraded and equipped

<!-- @trace
source: tier-two-hexer
updated: 2026-12-21
code:
  - backend/EndlessBattle.Tests/Content/MageSkillsTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/content/missions.json
  - frontend/src/ui/character/JobChangedPopup.tsx
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleElementTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/content/monster-skills.json
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/FighterExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - backend/content/skills.json
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - tools/content-sheet/src/tables.ts
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/db/dml/V000000040__remove_old_poison_skill.sql
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/NextHitTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - admin/src/content/jobs/testData.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MageExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanJobTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingRoundsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPremiseTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - frontend/src/game/jobTexts.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - backend/EndlessBattle.Tests/Content/HexerJobTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - admin/src/content/shared/elements.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleArmorSubstitutionTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsForMonstersTests.cs
  - backend/EndlessBattle.Tests/Application/SkillPreviewTextTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillPointsBelowConditionTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Tests/Content/MinstrelSkillsTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Content/AssassinSkillsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TrueDamageShareTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - frontend/src/render/contentAssets.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillValueNamesTests.cs
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPremiseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - backend/EndlessBattle.Tests/Content/HexerSkillsBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - frontend/src/ui/character/JobDetail.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentUpdateTests.cs
  - backend/EndlessBattle.Tests/Content/SwordsmanSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - backend/content/job-skills.json
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Tests/Content/FighterSkillsTests.cs
  - backend/EndlessBattle.Tests/Content/HexerSkillsTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsTests.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPartsBesideOthersTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - README.md
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPartsCheck.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/FighterPartsBesideOthersTests.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsBattleTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingStatChangeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterLandingTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - frontend/src/game/jobPages.ts
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageToSkillPointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Support/ElementRolls.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPartsForMonstersTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - frontend/src/game/battleLog.ts
  - admin/src/content/skills/SkillConditionCostFields.tsx
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsBesideOthersTests.cs
  - admin/src/api/schema.ts
  - admin/src/content/skills/SkillEffectFields.tsx
  - admin/src/content/skills/SkillStrikeFields.tsx
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Tests/Domain/Battle/ShortenCooldownTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RandomElementTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - frontend/src/ui/character/JobRowButton.tsx
  - frontend/src/ui/town/TownScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
tests:
  - frontend/src/game/battleLog.test.ts
  - tools/content-sheet/src/cli.test.ts
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/battlePlayback.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - admin/src/content/skills/SkillConverter.test.ts
  - admin/src/test/skillTestPage.tsx
  - frontend/src/game/jobPages.test.ts
  - admin/src/content/skills/SkillConditionCost.test.tsx
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/jobBonus.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/api/skillData.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/stageModel.test.ts
-->

---
### Requirement: 要害狙擊

`skill-731` 要害狙擊 SHALL be an active attack skill with timing `BeforeAttack`, 10 levels, the condition `Chance` 100, a `SkillPoints` cost and one strike entry of 1 hit of source `PhysicalDamage` at the level's percent with damage type `Physical`. Levels 1 to 9 SHALL have a `StatChange` effect on the caster's `HitRating` of the level's negative percent with `rounds` 1, which SHALL count for this hit only. From level 5 the entry SHALL have the adjustment `AlwaysCritical`. At level 10 the entry SHALL also have the adjustment `DamageMultiplier` 130 with `opponentHitPointsBelow` 30.

#### Scenario: 要害狙擊 by level

##### Example: values

| Level | Money | SP cost | Cooldown | Damage % | Own hit rating % | Adjustments |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 5000 | 12 | 6 | 150 | −50 | — |
| 2 | 15000 | 13 | 6 | 157 | −45 | — |
| 3 | 40000 | 14 | 6 | 163 | −40 | — |
| 4 | 90000 | 15 | 6 | 170 | −35 | — |
| 5 | 180000 | 16 | 6 | 177 | −30 | always critical |
| 6 | 320000 | 17 | 5 | 183 | −24 | always critical |
| 7 | 520000 | 18 | 5 | 190 | −18 | always critical |
| 8 | 800000 | 19 | 5 | 197 | −12 | always critical |
| 9 | 1200000 | 20 | 5 | 203 | −6 | always critical |
| 10 | 1800000 | 21 | 5 | 210 | — | always critical; damage ×1.3 while the opponent's HP is below 30% |

- **WHEN** the released content is loaded
- **THEN** each level of `skill-731` has the values of its row

#### Scenario: The hit rating is lowered for this hit only

- **GIVEN** a 刺客 with hit rating 1000 using `skill-731` at level 1
- **WHEN** the skill is activated in round 1 and the 刺客 makes a normal attack in round 2
- **THEN** the hit of the skill is judged with hit rating 500 and the normal attack with hit rating 1000

#### Scenario: Level 5 always lands a critical when it hits

- **GIVEN** a 刺客 using `skill-731` at level 5 against a monster whose critical resistance leaves a critical chance of 5 percent
- **WHEN** the hit lands
- **THEN** the hit is a critical

#### Scenario: Level 10 hits a weakened opponent harder

- **GIVEN** a 刺客 with physical damage 100 to 100 using `skill-731` at level 10, and the hit lands

##### Example: damage before armor and before the critical multiplier

| Monster HP / maximum HP | Damage |
| --- | --- |
| 300 / 1000 | 210 |
| 299 / 1000 | 273 |

- **WHEN** the skill is activated
- **THEN** the hit's damage before armor and before the critical multiplier is the value of the row


<!-- @trace
source: tier-two-assassin
updated: 2026-12-14
code:
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/Content/AssassinSkillsTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OpponentHitPointsMultiplierTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleExecuteTests.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AssassinPremiseTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/content/missions.json
  - frontend/src/api/schema.ts
  - backend/content/job-skills.json
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AssassinPartsForMonstersTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - admin/src/api/schema.ts
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleGuaranteedStrikeTests.cs
  - backend/content/encounters.json
  - backend/content/monster-skills.json
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - admin/src/content/skills/SkillStrikeFields.tsx
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OpeningRoundsTests.cs
  - backend/content/skills.json
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - admin/src/content/skills/skillEffectRows.ts
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPartsCheck.cs
tests:
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/game/battleLog.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/stageModel.test.ts
-->

---
### Requirement: 煙霧彈

`skill-732` 煙霧彈 SHALL be an active support skill with timing `BeforeAttack`, 10 levels, the condition `Chance` 100, a `SkillPoints` cost and a `StatChange` effect on the caster's `EvasionRating` of the level's percent for the level's rounds. From level 5 it SHALL also have a `DamageReduction` of attack kind `Any` of 10 percent for the same rounds. At level 10 it SHALL also have a `GuaranteedStrike` effect with `alwaysHit` and `alwaysCritical` true, `rounds` 0 and `trigger` `Evaded`.

#### Scenario: 煙霧彈 by level

##### Example: values

| Level | Money | SP cost | Cooldown | Evasion rating % | Rounds | Damage reduction % | After evading |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 5000 | 16 | 8 | 20 | 3 | — | — |
| 2 | 15000 | 17 | 8 | 23 | 3 | — | — |
| 3 | 40000 | 19 | 8 | 26 | 3 | — | — |
| 4 | 90000 | 20 | 8 | 28 | 4 | — | — |
| 5 | 180000 | 21 | 8 | 31 | 4 | 10 | — |
| 6 | 320000 | 23 | 7 | 34 | 4 | 10 | — |
| 7 | 520000 | 24 | 7 | 37 | 4 | 10 | — |
| 8 | 800000 | 25 | 7 | 39 | 5 | 10 | — |
| 9 | 1200000 | 27 | 7 | 42 | 5 | 10 | — |
| 10 | 1800000 | 28 | 7 | 45 | 5 | 10 | next action always hits and is always critical |

- **WHEN** the released content is loaded
- **THEN** each level of `skill-732` has the values of its row

#### Scenario: Evading under the smoke arms the next action

- **GIVEN** a 刺客 with `skill-732` at level 10 in force
- **WHEN** a monster's physical hit misses the 刺客 and the 刺客 then makes a normal attack
- **THEN** that normal attack hits and is a critical, and the normal attack after it is judged as usual

#### Scenario: Below level 10 evading arms nothing

- **GIVEN** a 刺客 with `skill-732` at level 9 in force
- **WHEN** a monster's physical hit misses the 刺客 and the 刺客 then makes a normal attack
- **THEN** that normal attack is judged as usual


<!-- @trace
source: tier-two-assassin
updated: 2026-12-14
code:
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/Content/AssassinSkillsTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OpponentHitPointsMultiplierTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleExecuteTests.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AssassinPremiseTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/content/missions.json
  - frontend/src/api/schema.ts
  - backend/content/job-skills.json
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AssassinPartsForMonstersTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - admin/src/api/schema.ts
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleGuaranteedStrikeTests.cs
  - backend/content/encounters.json
  - backend/content/monster-skills.json
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - admin/src/content/skills/SkillStrikeFields.tsx
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OpeningRoundsTests.cs
  - backend/content/skills.json
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - admin/src/content/skills/skillEffectRows.ts
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPartsCheck.cs
tests:
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/game/battleLog.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/stageModel.test.ts
-->

---
### Requirement: 奇襲

`skill-733` 奇襲 SHALL be a passive support skill with timing `BeforeAttack`, 5 levels, no conditions, no costs, cooldown 0 and two `StatChange` effects on the opponent with `rounds` 0 and the level's `openingRounds`: `HitRating` and `EvasionRating`, each lowered by the level's percent. At level 5 it SHALL also have a `Stun` effect of chance 100 with `rounds` 0 and `openingRounds` 1.

#### Scenario: 奇襲 by level

##### Example: values

| Level | Money | Hit and evasion ratings % | Opening rounds | Stun |
| --- | --- | --- | --- | --- |
| 1 | 5000 | −15 | 3 | — |
| 2 | 40000 | −18 | 3 | — |
| 3 | 180000 | −21 | 3 | — |
| 4 | 520000 | −24 | 3 | — |
| 5 | 1200000 | −30 | 5 | chance 100 in round 1 |

- **WHEN** the released content is loaded
- **THEN** each level of `skill-733` has the values of its row

#### Scenario: The opponent is slowed for the opening rounds only

- **GIVEN** a 刺客 with `skill-733` at level 1 equipped and a monster with hit rating 1000 and evasion rating 400
- **WHEN** a battle of 4 rounds is fought
- **THEN** in rounds 1 to 3 the monster's hit rating is 850 and its evasion rating 340, and in round 4 they are 1000 and 400

#### Scenario: Level 5 stuns in the first round

- **GIVEN** a 刺客 with `skill-733` at level 5 equipped and a monster with status resistance rate 0
- **WHEN** a battle is fought
- **THEN** the monster cannot act in round 1 and is rolled for no stun of this skill from round 2 on


<!-- @trace
source: tier-two-assassin
updated: 2026-12-14
code:
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/Content/AssassinSkillsTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OpponentHitPointsMultiplierTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleExecuteTests.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AssassinPremiseTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/content/missions.json
  - frontend/src/api/schema.ts
  - backend/content/job-skills.json
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AssassinPartsForMonstersTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - admin/src/api/schema.ts
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleGuaranteedStrikeTests.cs
  - backend/content/encounters.json
  - backend/content/monster-skills.json
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - admin/src/content/skills/SkillStrikeFields.tsx
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OpeningRoundsTests.cs
  - backend/content/skills.json
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - admin/src/content/skills/skillEffectRows.ts
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPartsCheck.cs
tests:
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/game/battleLog.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/stageModel.test.ts
-->

---
### Requirement: 致命暗殺

`skill-609` SHALL be named 致命暗殺 and SHALL be a passive support skill with 1 level, money 0, no conditions, no costs, cooldown 0 and one effect: `Execute` with `opponentHitPointsBelow` 15, `rounds` 0 and `trigger` `CriticalHit`.

#### Scenario: A critical finishes a weakened opponent

- **GIVEN** a character with `skill-609` equipped and a monster with maximum HP 1000 and 300 HP
- **WHEN** the character's critical hit of 160 after armor lands
- **THEN** the monster is left at 0 HP and a skill event of `skill-609` with `triggerKind` `Executed` and damage 140 is recorded

#### Scenario: It works on any job

- **GIVEN** a 戰士 who mastered 刺客 and has `skill-609` equipped
- **WHEN** a battle is fought
- **THEN** the execution applies as it does for a 刺客


<!-- @trace
source: tier-two-assassin
updated: 2026-12-14
code:
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/Content/AssassinSkillsTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OpponentHitPointsMultiplierTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleExecuteTests.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AssassinPremiseTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/content/missions.json
  - frontend/src/api/schema.ts
  - backend/content/job-skills.json
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AssassinPartsForMonstersTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - admin/src/api/schema.ts
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleGuaranteedStrikeTests.cs
  - backend/content/encounters.json
  - backend/content/monster-skills.json
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - admin/src/content/skills/SkillStrikeFields.tsx
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OpeningRoundsTests.cs
  - backend/content/skills.json
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - admin/src/content/skills/skillEffectRows.ts
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPartsCheck.cs
tests:
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/game/battleLog.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/stageModel.test.ts
-->

---
### Requirement: The four assassin skills have icons

The content manifest SHALL have a skill icon for `skill-731`, `skill-732`, `skill-733` and `skill-609`, imported with the skill icon specification of the `content-assets` capability.

#### Scenario: Icons are listed

- **WHEN** `pnpm cli missing skills` is run in `tools/assets` after the import
- **THEN** none of the four skills is reported missing

<!-- @trace
source: tier-two-assassin
updated: 2026-12-14
code:
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/Content/AssassinSkillsTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OpponentHitPointsMultiplierTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleExecuteTests.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AssassinPremiseTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/content/missions.json
  - frontend/src/api/schema.ts
  - backend/content/job-skills.json
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AssassinPartsForMonstersTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - admin/src/api/schema.ts
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleGuaranteedStrikeTests.cs
  - backend/content/encounters.json
  - backend/content/monster-skills.json
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - admin/src/content/skills/SkillStrikeFields.tsx
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OpeningRoundsTests.cs
  - backend/content/skills.json
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - admin/src/content/skills/skillEffectRows.ts
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPartsCheck.cs
tests:
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/game/battleLog.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/stageModel.test.ts
-->