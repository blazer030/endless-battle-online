# combat-stat-weights Specification

## Purpose

How a job's combat weights turn a character's base stats into its eight battle ratings and its base armor, how combatants without a job are handled, each job's critical damage, how skills change ratings, and how the APIs report the weights.

## Requirements

### Requirement: Jobs define combat weights

Every job in the content SHALL define `combatWeights` with exactly these ten keys: `hit`, `evasion`, `physicalCritical`, `magicCritical`, `physicalCriticalResistance`, `magicCriticalResistance`, `magicResistance`, `statusResistance`, `physicalArmor` and `magicArmor`. The value of each key SHALL be an object that MAY carry `strength`, `intelligence`, `agility` and `spirit`; a stat that is left out has weight 0. Every weight SHALL be a number from 0 to 5 with at most two decimals. Each of the eight rating keys SHALL have at least one weight above 0. `physicalArmor` SHALL use only `strength` and `agility`, `magicArmor` SHALL use only `intelligence` and `spirit`, and each of the two SHALL have at least one weight above 0. Loading the content and saving a job in the admin API SHALL apply the same check, implemented once in the Domain, and SHALL fail naming the job and the key when a rule is broken. In the official content no job SHALL have a job bonus whose target is one of the eight battle ratings, and every level bonus that adds a flat amount to a battle rating SHALL add 10.

#### Scenario: A complete set of weights loads

- **WHEN** a job defines all ten keys, `hit` as `{"strength": 0.3, "agility": 0.7}`, `physicalArmor` as `{"strength": 0.2}` and `magicArmor` as `{"spirit": 0.1}`
- **THEN** the content loads and the job's hit weights are strength 0.3, intelligence 0, agility 0.7 and spirit 0

##### Example: weights that are rejected

| `combatWeights` | Result |
| --- | --- |
| `evasion` is missing | rejected, naming the job and `evasion` |
| an extra key `armor` | rejected, naming the job and `armor` |
| `hit` is `{"agility": 0}` | rejected (no weight above 0) |
| `hit` is `{"agility": 5.5}` | rejected (above 5) |
| `hit` is `{"agility": -0.1}` | rejected (below 0) |
| `hit` is `{"agility": 0.123}` | rejected (more than two decimals) |
| `physicalArmor` is `{"spirit": 0.2}` | rejected (physical armor uses only strength and agility) |
| `magicArmor` is `{"strength": 0.2}` | rejected (magic armor uses only intelligence and spirit) |
| `magicArmor` is `{}` | rejected (no weight above 0) |

- **WHEN** a job with the `combatWeights` of a row is loaded, or saved in the admin API
- **THEN** the result is as in the row


<!-- @trace
source: combat-stat-weights
updated: 2026-12-09
code:
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/bag/testing.ts
  - backend/EndlessBattle.Tests/Fixtures/seven-stat-baseline.json
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Tests/Support/TestSkills.cs
  - frontend/src/api/characterData.ts
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - admin/src/report/ReportPage.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - frontend/src/ui/character/AbilitiesPage.tsx
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Domain/Battle/BattleRatings.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminBalanceEndpoints.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Support/WarriorHitWeights.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/CombatWeightsTests.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/EndlessBattle.Domain/Characters/DerivedStats.cs
  - backend/EndlessBattle.Tests/Domain/DerivedStatsTests.cs
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - frontend/src/game/jobBonus.ts
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillValueNamesTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - backend/EndlessBattle.Domain/Content/JobBonus.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Support/SkillPreset.cs
  - backend/content/skills.json
  - admin/src/content/jobs/jobBonuses.ts
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Application/Admin/Content/JobCombatWeightsCheck.cs
  - admin/src/api/report.ts
  - admin/src/content/jobs/jobCombatWeights.ts
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Domain/Characters/StatBreakdown.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/game/statDetail.ts
  - backend/EndlessBattle.Application/Balance/JobAbilitiesService.cs
  - admin/src/content/jobs/JobVo.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Domain/Battle/RatingPercents.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - admin/src/report/JobAbilitiesSection.tsx
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - frontend/src/game/statBreakdown.ts
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminEndpoints.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/debugMode.ts
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminBalanceEndpointsTests.cs
  - backend/EndlessBattle.Domain/Content/CombatWeights.cs
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Application/Admin/ContentJobAbilitiesService.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Application/JobAbilitiesServiceTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - admin/src/report/jobAbilities.ts
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
tests:
  - admin/src/content/skills/SkillEffect.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/statDetail.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/test/fixtures.ts
-->

---
### Requirement: Battle ratings come from weighted stats

Every combatant SHALL have eight battle ratings: hit, evasion, physical critical, magic critical, physical critical resistance, magic critical resistance, magic resistance and status resistance. A character's rating SHALL start from the sum of its four adjusted base stats (as the `job-bonuses` capability defines them) each multiplied by its current job's weight for that rating, the whole sum rounded half away from zero once; the sum of that rating from its active equipment (item bonuses, socketed stones and refinement) SHALL then be added, and the job bonuses and reached level bonuses for that rating SHALL be applied as the `job-bonuses` capability orders them. No coefficient SHALL multiply a rating. A combatant without a job SHALL use the default weights: agility 1 for hit, evasion and physical critical, strength 1 for physical critical resistance, intelligence 1 for magic critical, and spirit 1 for magic critical resistance, magic resistance and status resistance. A monster SHALL use the rating in its content when present and the default weights otherwise. The attacker's side of the magic resistance check SHALL be the attacker's adjusted intelligence and the attacker's side of the status resistance check SHALL be its adjusted spirit (a monster's content intelligence and spirit); no weight, equipment bonus to a rating, rating bonus or other content field adds to either. A weighted sum of 0 SHALL give a rating of 0; no stat or rating SHALL be raised to 1. A rating SHALL never be below 0 in a fight. In every formula of the `combat-formulas` capability that compares two combatants' values (hit, magic resistance, status resistance, initiative and escape), when both values are 0 the chance SHALL be computed as if both were 1, so that nothing is divided by zero; the critical chance is the exception: a critical rating of 0 SHALL give a critical chance of 0% whatever the resistance is. Base stats SHALL NOT change during a fight, so the weighted sums are computed when the fight starts; skills change ratings directly (see "Skills change battle ratings, not base stats"). Initiative and escape SHALL compare agility itself, not a rating.

#### Scenario: Ratings of a character

##### Example: ratings with and without equipment

- **GIVEN** a job without bonuses whose hit weights are strength 0.3 and agility 0.7, whose evasion, physical critical and physical critical resistance weights are agility 1, and whose other four rating weights are spirit 1

| Adjusted strength | Adjusted agility | Adjusted spirit | Equipment bonus | hit | evasion | physical critical | physical critical resistance | magic critical | magic critical resistance | magic resistance | status resistance |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 79 | 13 | 13 | none | 33 (23.7 + 9.1 = 32.8) | 13 | 13 | 13 | 13 | 13 | 13 | 13 |
| 79 | 13 | 13 | physical critical 40, status resistance 25 | 33 | 13 | 53 | 13 | 13 | 13 | 13 | 38 |
| 15 | 15 | 12 | none | 15 (4.5 + 10.5) | 15 | 15 | 15 | 12 | 12 | 12 | 12 |

- **WHEN** the ratings of a character of that job with the values of a row are computed
- **THEN** they are as in the row

#### Scenario: Default weights turn stats into ratings one for one

- **GIVEN** an attacker with agility 15 and a defender with strength 6 and agility 6, both using the default weights, neither with equipment or content ratings
- **WHEN** the physical critical chance and the hit chance are computed
- **THEN** the critical chance is 80% (physical critical rating 15 against physical critical resistance 6, a ratio of 2.5) and the hit chance is 100%

#### Scenario: A monster uses the default weights

- **GIVEN** a monster with strength 9, intelligence 4, agility 6 and spirit 12 and no ratings in its content
- **WHEN** its ratings are computed
- **THEN** its hit, evasion and physical critical are 6, its physical critical resistance is 9, its magic critical is 4 and its magic critical resistance, magic resistance and status resistance are 12

#### Scenario: A stat of 0 stays 0

- **GIVEN** a monster whose four base stats are 0 and that has no ratings in its content, fighting a character whose physical critical rating is 10
- **WHEN** the ratings and the physical critical chances are computed
- **THEN** each of the monster's eight ratings is 0, the character's critical chance against it is 100% and the monster's critical chance against the character is 0%

#### Scenario: Two zeros do not divide by zero

- **WHEN** a physical critical chance, a status resistance and an initiative chance are computed between two combatants whose four base stats are 0
- **THEN** they are 0%, 30% and 50%

#### Scenario: An equipment rating shifts the chance

- **GIVEN** an attacker with physical critical rating 15 from its stats wearing equipment that adds physical critical 4, against a defender whose physical critical resistance is 12
- **WHEN** the physical critical chance is computed
- **THEN** it is 43.33% (a ratio of 19 ÷ 12), where it would be 30% without the equipment


<!-- @trace
source: critical-curve-and-both-strikes
updated: 2026-12-13
code:
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - frontend/src/render/portraitFigure.ts
  - backend/content/monsters.json
  - admin/src/content/encounters/EncounterConverter.ts
  - backend/EndlessBattle.Tests/Support/TestEncounters.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - admin/src/content/world/testData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - admin/src/content/encounters/encounterRepository.ts
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminContentEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillPlaceTests.cs
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - admin/src/content/resources.ts
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Application/Content/IGameContent.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - admin/src/content/shared/DropList.tsx
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetBattleTests.cs
  - admin/src/content/monsters/MonsterVo.ts
  - frontend/src/game/world.ts
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Domain/World/MonsterPool.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftCheckTests.cs
  - admin/src/content/encounters/EncounterListPage.tsx
  - admin/src/content/skills/SkillVo.ts
  - admin/src/content/monsters/MonsterFormModal.tsx
  - admin/src/content/encounters/testData.ts
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - frontend/src/api/worldData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - CLAUDE.md
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - admin/src/content/world/AreaListPage.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - admin/src/content/monsters/MonsterListPage.tsx
  - admin/src/content/world/WorldConverter.ts
  - backend/EndlessBattle.Domain/World/PlaceDefinition.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceMonstersTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - docs/art/prompts/demo/BattleCodex.md
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - admin/src/content/shared/parse.ts
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Domain/Missions/KillPlace.cs
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - admin/src/content/encounters/EncounterVo.ts
  - admin/src/content/world/WorldVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Domain/World/PlaceEncounter.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - docs/art/prompts/demo/BattleCodexTier1.md
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/WorldCodecTests.cs
  - backend/EndlessBattle.Tests/TestContent/encounters.json
  - backend/EndlessBattle.Domain/World/PlaceMonsters.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Content/MonsterRosterTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ContentRecordService.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Domain/World/MonsterLevel.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Infrastructure/EndlessBattle.Infrastructure.csproj
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Api/EndlessBattle.Api.csproj
  - backend/EndlessBattle.Tests/Api/AdventureAdvanceTimingTests.cs
  - backend/EndlessBattle.Domain/World/EncounterRow.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterCodecTests.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterLevelTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - admin/src/content/shared/ContentFormModal.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillStrikeTests.cs
  - admin/src/content/world/PlaceListPage.tsx
tests:
  - frontend/src/ui/bag/BagScreen.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - admin/src/content/encounters/EncounterPages.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/world.test.ts
  - admin/src/content/monsters/MonsterListPage.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/test/fixtures.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/api/worldData.test.ts
  - frontend/src/render/portraitFigure.test.ts
  - admin/src/content/world/WorldPages.test.tsx
  - frontend/src/game/stageModel.test.ts
-->

---
### Requirement: Base armor comes from weighted stats

A character's base physical armor SHALL be the sum of its adjusted strength and agility each multiplied by its current job's `physicalArmor` weight, and its base magic armor the sum of its adjusted intelligence and spirit each multiplied by the job's `magicArmor` weight, each sum rounded half away from zero once. A character's physical armor and magic armor SHALL be the base armor plus the armor of its active equipment, with the job bonuses and reached level bonuses for that armor applied as the `job-bonuses` capability orders them. The base armor SHALL be computed when a fight starts. A monster SHALL have no base armor: its armor is the armor in its content.

#### Scenario: A character without equipment has armor

- **GIVEN** a job whose `physicalArmor` weight is strength 0.2 and whose `magicArmor` weight is spirit 0.1, without armor bonuses, and a character of that job with adjusted strength 79 and spirit 13 wearing nothing
- **WHEN** its armor is computed
- **THEN** physical armor is 16 (15.8) and magic armor is 1 (1.3)

##### Example: base armor, equipment and bonuses

| Base armor | Equipment armor | Bonuses for that armor | Armor |
| --- | --- | --- | --- |
| 16 | 27 | none | 43 |
| 16 | 27 | job `PhysicalArmor` Percent 10 | 47 (43 × 1.1 = 47.3) |
| 16 | 0 | job `PhysicalArmor` Percent 10 | 18 (17.6) |
| 1 | −21 | job `MagicArmor` Percent −10 | −22 (−20 − 2) |

- **WHEN** the armor of a character with the values of a row is computed
- **THEN** it is as in the row


<!-- @trace
source: combat-stat-weights
updated: 2026-12-09
code:
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/bag/testing.ts
  - backend/EndlessBattle.Tests/Fixtures/seven-stat-baseline.json
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Tests/Support/TestSkills.cs
  - frontend/src/api/characterData.ts
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - admin/src/report/ReportPage.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - frontend/src/ui/character/AbilitiesPage.tsx
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Domain/Battle/BattleRatings.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminBalanceEndpoints.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Support/WarriorHitWeights.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/CombatWeightsTests.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/EndlessBattle.Domain/Characters/DerivedStats.cs
  - backend/EndlessBattle.Tests/Domain/DerivedStatsTests.cs
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - frontend/src/game/jobBonus.ts
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillValueNamesTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - backend/EndlessBattle.Domain/Content/JobBonus.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Support/SkillPreset.cs
  - backend/content/skills.json
  - admin/src/content/jobs/jobBonuses.ts
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Application/Admin/Content/JobCombatWeightsCheck.cs
  - admin/src/api/report.ts
  - admin/src/content/jobs/jobCombatWeights.ts
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Domain/Characters/StatBreakdown.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/game/statDetail.ts
  - backend/EndlessBattle.Application/Balance/JobAbilitiesService.cs
  - admin/src/content/jobs/JobVo.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Domain/Battle/RatingPercents.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - admin/src/report/JobAbilitiesSection.tsx
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - frontend/src/game/statBreakdown.ts
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminEndpoints.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/debugMode.ts
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminBalanceEndpointsTests.cs
  - backend/EndlessBattle.Domain/Content/CombatWeights.cs
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Application/Admin/ContentJobAbilitiesService.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Application/JobAbilitiesServiceTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - admin/src/report/jobAbilities.ts
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
tests:
  - admin/src/content/skills/SkillEffect.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/statDetail.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/test/fixtures.ts
-->

---
### Requirement: Skills change battle ratings, not base stats

A skill's `StatChange` effect SHALL NOT name a base stat: loading SHALL fail, naming the skill, when its `stat` is `Agility`, `Spirit`, `Strength` or `Intelligence`. `StatChange` SHALL accept the eight rating stats `HitRating`, `EvasionRating`, `PhysicalCriticalRating`, `MagicCriticalRating`, `PhysicalCriticalResistanceRating`, `MagicCriticalResistanceRating`, `MagicResistanceRating` and `StatusResistanceRating`, each with `percent`, `amount` or `scaling`, on the caster or the opponent. The changes to one rating of one combatant SHALL combine like the changes to damage and armor: the percents are summed and applied to the rating the combatant entered the fight with, the amounts and scaled amounts are added, and the result is at least 0: a rating SHALL never be negative, however large the reductions are, and the chance formulas SHALL treat a rating of 0 as they treat any other value (for the hit, magic resistance and status resistance chances two zeros give the middle of the range, and a critical rating of 0 gives a critical chance of 0%, as in "Two zeros do not divide by zero" of the `combat-formulas` capability). The rating changes SHALL apply to players and monsters alike, including a rating a monster's content gives directly. Initiative and escape SHALL NOT be changed by a rating change. The existing `HitRate`, `Evasion` and critical chance stats, which add percentage points to a chance, SHALL stay as they are. The generated effect text of a rating change SHALL use the rating's name and the percent or amount (for example `迴避 +10%`), distinct from the text of the percentage-point stats. The official skills SHALL contain no `StatChange` on a base stat.

#### Scenario: A rating percent raises the caster's rating

- **GIVEN** a caster who entered the fight with evasion 200 and a skill with `StatChange` caster `EvasionRating` percent 10 for 3 rounds
- **WHEN** the skill takes effect
- **THEN** the caster's evasion is 220 for those rounds and its hit, which the skill does not name, is unchanged

##### Example: combining changes to one rating

| Rating on entering the fight | Changes in effect | Rating |
| --- | --- | --- |
| 200 | percent 10 and percent 5 | 230 |
| 200 | percent −30 from the opponent | 140 |
| 200 | percent 10 and amount 40 | 260 |
| 20 | percent −150 | 0 |
| 200 | amount −490 | 0 |
| 200 | amount −490 and percent 50 | 0 |
| 0 | percent 50 | 0 |
| 0 | amount 30 | 30 |

- **WHEN** the changes of a row are in effect on a combatant
- **THEN** its rating is as in the row

#### Scenario: A rating reduced to 0 leaves no chance

- **GIVEN** an attacker whose physical critical rating is 300 under an opponent's effect of `PhysicalCriticalRating` amount −490, and a defender whose physical critical resistance is 300
- **WHEN** the attacker's physical critical chance is computed
- **THEN** the rating used is 0 and the chance is 0%

#### Scenario: Critical damage does not go below 100

- **GIVEN** an attacker whose physical critical damage is 140 under an effect of `PhysicalCriticalDamage` −60
- **WHEN** it lands a critical physical part whose maximum is 200
- **THEN** the part's damage before armor is 200

#### Scenario: A base stat is rejected

- **WHEN** a skill whose effect is `StatChange` caster `Agility` percent 10 is loaded
- **THEN** loading fails naming the skill

#### Scenario: Initiative ignores rating changes

- **GIVEN** two combatants with agility 100 each, one of them under an effect that raises its evasion rating by 30%
- **WHEN** the initiative chance is computed
- **THEN** it is 50%


<!-- @trace
source: critical-curve-and-both-strikes
updated: 2026-12-13
code:
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - frontend/src/render/portraitFigure.ts
  - backend/content/monsters.json
  - admin/src/content/encounters/EncounterConverter.ts
  - backend/EndlessBattle.Tests/Support/TestEncounters.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - admin/src/content/world/testData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - admin/src/content/encounters/encounterRepository.ts
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminContentEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillPlaceTests.cs
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - admin/src/content/resources.ts
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Application/Content/IGameContent.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - admin/src/content/shared/DropList.tsx
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetBattleTests.cs
  - admin/src/content/monsters/MonsterVo.ts
  - frontend/src/game/world.ts
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Domain/World/MonsterPool.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftCheckTests.cs
  - admin/src/content/encounters/EncounterListPage.tsx
  - admin/src/content/skills/SkillVo.ts
  - admin/src/content/monsters/MonsterFormModal.tsx
  - admin/src/content/encounters/testData.ts
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - frontend/src/api/worldData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - CLAUDE.md
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - admin/src/content/world/AreaListPage.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - admin/src/content/monsters/MonsterListPage.tsx
  - admin/src/content/world/WorldConverter.ts
  - backend/EndlessBattle.Domain/World/PlaceDefinition.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceMonstersTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - docs/art/prompts/demo/BattleCodex.md
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - admin/src/content/shared/parse.ts
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Domain/Missions/KillPlace.cs
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - admin/src/content/encounters/EncounterVo.ts
  - admin/src/content/world/WorldVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Domain/World/PlaceEncounter.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - docs/art/prompts/demo/BattleCodexTier1.md
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/WorldCodecTests.cs
  - backend/EndlessBattle.Tests/TestContent/encounters.json
  - backend/EndlessBattle.Domain/World/PlaceMonsters.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Content/MonsterRosterTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ContentRecordService.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Domain/World/MonsterLevel.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Infrastructure/EndlessBattle.Infrastructure.csproj
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Api/EndlessBattle.Api.csproj
  - backend/EndlessBattle.Tests/Api/AdventureAdvanceTimingTests.cs
  - backend/EndlessBattle.Domain/World/EncounterRow.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterCodecTests.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterLevelTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - admin/src/content/shared/ContentFormModal.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillStrikeTests.cs
  - admin/src/content/world/PlaceListPage.tsx
tests:
  - frontend/src/ui/bag/BagScreen.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - admin/src/content/encounters/EncounterPages.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/world.test.ts
  - admin/src/content/monsters/MonsterListPage.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/test/fixtures.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/api/worldData.test.ts
  - frontend/src/render/portraitFigure.test.ts
  - admin/src/content/world/WorldPages.test.tsx
  - frontend/src/game/stageModel.test.ts
-->

---
### Requirement: Jobs define their critical damage

Every job in the content SHALL define `criticalDamage` with `physical` and `magic`, each an integer from 100 to 300; loading and the admin save SHALL reject a job without it or with a value out of range, naming the job. A character's physical and magic critical damage SHALL be its current job's value plus the sum of the `Flat` values of the job bonuses and reached level bonuses whose target is `PhysicalCriticalDamage` or `MagicCriticalDamage`, and at least 100. Job bonuses and level bonuses SHALL accept these two targets only with kind `Flat`; a `Percent` bonus on either SHALL be rejected by the same content check. A critical part's damage SHALL use the attacker's critical damage for that kind of part in place of the fixed 150% and 130%, and a skill's critical damage change SHALL still be added to it; the critical damage used for a part SHALL be at least 100 after every change, so a critical part never does less than the part's maximum. A combatant without a job SHALL use 150 for physical and 130 for magic. A pet's strike SHALL keep its own fixed 150% (see "A pet's strike uses the new critical and armor rules" in the `combat-formulas` capability). The character response's `stats` SHALL carry `physicalCriticalDamage` and `magicCriticalDamage`.

#### Scenario: A job's critical damage is used

- **GIVEN** a job with `criticalDamage` physical 170 and magic 130
- **WHEN** a character of that job lands a critical physical part whose rolled damage before the critical is 200
- **THEN** the part is 340 before armor

##### Example: critical damage with bonuses

| Job's value | Bonuses on that target | Skill change in effect | Critical damage |
| --- | --- | --- | --- |
| physical 150 | none | none | 150 |
| physical 170 | level bonus `PhysicalCriticalDamage` Flat 10 | none | 180 |
| physical 170 | level bonus Flat 10 | +20 | 200 |
| magic 130 | job bonus `MagicCriticalDamage` Flat −40 | none | 100 |

- **WHEN** a character with the values of a row lands a critical part of that kind
- **THEN** the multiplier is the row's critical damage

#### Scenario: A percent bonus on critical damage is rejected

- **WHEN** a job defines the bonus `PhysicalCriticalDamage` `Percent` 10
- **THEN** loading fails naming the job

#### Scenario: A monster keeps the fixed values

- **WHEN** a monster lands a critical physical part
- **THEN** the multiplier is 150%


<!-- @trace
source: combat-stat-weights
updated: 2026-12-09
code:
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/bag/testing.ts
  - backend/EndlessBattle.Tests/Fixtures/seven-stat-baseline.json
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Tests/Support/TestSkills.cs
  - frontend/src/api/characterData.ts
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - admin/src/report/ReportPage.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - frontend/src/ui/character/AbilitiesPage.tsx
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Domain/Battle/BattleRatings.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminBalanceEndpoints.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Support/WarriorHitWeights.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/CombatWeightsTests.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/EndlessBattle.Domain/Characters/DerivedStats.cs
  - backend/EndlessBattle.Tests/Domain/DerivedStatsTests.cs
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - frontend/src/game/jobBonus.ts
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillValueNamesTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - backend/EndlessBattle.Domain/Content/JobBonus.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Support/SkillPreset.cs
  - backend/content/skills.json
  - admin/src/content/jobs/jobBonuses.ts
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Application/Admin/Content/JobCombatWeightsCheck.cs
  - admin/src/api/report.ts
  - admin/src/content/jobs/jobCombatWeights.ts
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Domain/Characters/StatBreakdown.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/game/statDetail.ts
  - backend/EndlessBattle.Application/Balance/JobAbilitiesService.cs
  - admin/src/content/jobs/JobVo.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Domain/Battle/RatingPercents.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - admin/src/report/JobAbilitiesSection.tsx
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - frontend/src/game/statBreakdown.ts
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminEndpoints.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/debugMode.ts
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminBalanceEndpointsTests.cs
  - backend/EndlessBattle.Domain/Content/CombatWeights.cs
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Application/Admin/ContentJobAbilitiesService.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Application/JobAbilitiesServiceTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - admin/src/report/jobAbilities.ts
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
tests:
  - admin/src/content/skills/SkillEffect.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/statDetail.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/test/fixtures.ts
-->

---
### Requirement: The inventory reports the current job's combat weights

`GET /api/inventory` SHALL return `combatWeights` of the character's current job with the ten keys, each carrying `strength`, `intelligence`, `agility` and `spirit` as numbers (0 for a stat the job does not use), so that the game client can preview battle values with the same computation as the server, and SHALL NOT return `ratingPerStat`. `GET /api/jobs` SHALL NOT return combat weights or critical damage: the game does not show them.

#### Scenario: The inventory carries the current job's weights

- **GIVEN** a job whose `hit` is `{"strength": 0.3, "agility": 0.7}`
- **WHEN** a character of that job requests `GET /api/inventory`
- **THEN** the response's `combatWeights.hit` is `{"strength": 0.3, "intelligence": 0, "agility": 0.7, "spirit": 0}` and the response has no `ratingPerStat`

#### Scenario: The job list does not carry the weights

- **WHEN** a client requests `GET /api/jobs`
- **THEN** no job in the response has `combatWeights` or `criticalDamage`

<!-- @trace
source: combat-stat-weights
updated: 2026-12-09
code:
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/bag/testing.ts
  - backend/EndlessBattle.Tests/Fixtures/seven-stat-baseline.json
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Tests/Support/TestSkills.cs
  - frontend/src/api/characterData.ts
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - admin/src/report/ReportPage.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - frontend/src/ui/character/AbilitiesPage.tsx
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Domain/Battle/BattleRatings.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminBalanceEndpoints.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Support/WarriorHitWeights.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/CombatWeightsTests.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/EndlessBattle.Domain/Characters/DerivedStats.cs
  - backend/EndlessBattle.Tests/Domain/DerivedStatsTests.cs
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - frontend/src/game/jobBonus.ts
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillValueNamesTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - backend/EndlessBattle.Domain/Content/JobBonus.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Support/SkillPreset.cs
  - backend/content/skills.json
  - admin/src/content/jobs/jobBonuses.ts
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Application/Admin/Content/JobCombatWeightsCheck.cs
  - admin/src/api/report.ts
  - admin/src/content/jobs/jobCombatWeights.ts
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Domain/Characters/StatBreakdown.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/game/statDetail.ts
  - backend/EndlessBattle.Application/Balance/JobAbilitiesService.cs
  - admin/src/content/jobs/JobVo.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Domain/Battle/RatingPercents.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - admin/src/report/JobAbilitiesSection.tsx
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - frontend/src/game/statBreakdown.ts
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminEndpoints.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/debugMode.ts
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminBalanceEndpointsTests.cs
  - backend/EndlessBattle.Domain/Content/CombatWeights.cs
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Application/Admin/ContentJobAbilitiesService.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Application/JobAbilitiesServiceTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - admin/src/report/jobAbilities.ts
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
tests:
  - admin/src/content/skills/SkillEffect.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/statDetail.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/test/fixtures.ts
-->