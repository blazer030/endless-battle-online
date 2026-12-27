# job-mastery-rewards Specification

## Purpose

Job mastery rewards define what a character keeps from the jobs it has trained: one permanent bonus for each proficiency level reached in a job, and a mastery skill granted when a job reaches proficiency level 5.

## Requirements

### Requirement: Jobs define five level bonuses and an optional mastery skill

Every job in the content SHALL define `proficiencyLevelBonuses`, a list of entries that each carry `level` (an integer from 1 to 5), `target`, `kind` and `value`. Every level from 1 to 5 SHALL have at least one entry and MAY have several. The entries SHALL be listed in ascending order of `level`. `level` SHALL be written as a JSON number with an integer value (`1.0` counts as 1; a quoted `"1"` is refused); the game's content loading and the admin SHALL accept and refuse the same forms of `level`, and the message SHALL name the job, the entry and the field. Within one level a target SHALL appear at most once; entries of different levels MAY name the same target. `target`, `kind` and `value` SHALL follow the same rules as a job bonus in the requirement "Jobs define bonuses" of the `job-bonuses` capability, with the same 17 targets. A job MAY define `masterySkillId`, the id of its mastery skill. A mastery skill SHALL be a skill of the skill content with exactly one level whose money cost is 0, SHALL NOT be taught by any job in `job-skills.json`, and SHALL be the mastery skill of at most one job. Content that breaks any of these rules SHALL be rejected when it is loaded, with a message naming the job. In the official content every job SHALL define level bonuses for all five levels and a mastery skill.

#### Scenario: Official content

- **WHEN** the official content is loaded
- **THEN** every job of the content has at least one level bonus for each of the levels 1 to 5 and a mastery skill that has one level

#### Scenario: Two bonuses in one level

- **WHEN** a job's `proficiencyLevelBonuses` has one entry for each of the levels 1 to 4 and, for level 5, `Strength` `Percent` 2 and `Intelligence` `Percent` 2
- **THEN** the content loads and level 5 of that job has both bonuses

##### Example: rejected job content

| Job content | Result |
| --- | --- |
| entries for the levels 1 to 4 only | rejected, names the job |
| `proficiencyLevelBonuses` missing | rejected, names the job |
| an entry with `level` 0, `level` 6 or `level` 1.5 | rejected, names the job |
| an entry of level 2 listed before an entry of level 1 | rejected, names the job |
| two entries of level 5 with target `Strength` | rejected, names the job |
| an entry with `value` 0 | rejected, names the job |
| an entry with `kind` `Percent` and `value` −101 | rejected, names the job |
| an entry with `kind` `Percent` and `value` 1.25 | rejected, names the job |
| an entry with target `MagicCriticalDamage` and `kind` `Percent` | rejected, names the job |
| an entry with a target that is not one of the 17 | rejected, names the job |
| `masterySkillId` naming a skill that does not exist | rejected, names the job |
| `masterySkillId` naming a skill with two levels | rejected, names the job |
| `masterySkillId` naming a skill whose level costs 100 money | rejected, names the job |
| `masterySkillId` naming a skill that `job-skills.json` lists for a job | rejected, names the job |
| two jobs naming the same `masterySkillId` | rejected, names the second job |
| no `masterySkillId` | accepted, the job has no mastery skill |

---
### Requirement: Reached level bonuses of every job apply permanently

A character SHALL have, for every job, every entry of that job's `proficiencyLevelBonuses` whose `level` is at most the character's proficiency level in that job (see the `job-proficiency-levels` capability). These reached level bonuses SHALL apply whatever the character's current job is, and SHALL be combined with the current job's bonuses as the requirement "Job bonuses adjust stats, ratings and armor" of the `job-bonuses` capability defines. A reached level bonus on `PhysicalCriticalDamage` or `MagicCriticalDamage` SHALL be added to the critical damage of the character's current job. Reached level bonuses SHALL NOT change the character's stored base stats, level-up growth, maximum HP or maximum SP, and SHALL NOT be stored: they SHALL be derived from the stored proficiency points each time values are computed.

#### Scenario: A bonus stays after changing job

- **GIVEN** a character with 戰士 proficiency level 3, where the 戰士 level bonuses are `Strength` `Flat` 10, 20, 30, 40 and 50 for the levels 1 to 5, whose current job is 術士
- **WHEN** its values are computed
- **THEN** its adjusted strength includes +60 from the 戰士 level bonuses

#### Scenario: A character with no proficiency level

- **GIVEN** a character whose proficiency level is 0 in every job
- **WHEN** its values are computed
- **THEN** every value equals the value computed with the current job's bonuses alone

#### Scenario: A critical damage bonus

- **GIVEN** a character whose current job has magic critical damage 150 and who has reached level bonuses `MagicCriticalDamage` `Flat` 2 and `MagicCriticalDamage` `Flat` 4
- **WHEN** its values are computed
- **THEN** its magic critical damage is 156

##### Example: levels reached per job

| Proficiency | Level bonuses of the job | Reached bonuses |
| --- | --- | --- |
| level 0 | `Strength` `Flat` 10, 20, 30, 40, 50 for the levels 1 to 5 | none |
| level 2 | `Strength` `Flat` 10, 20, 30, 40, 50 for the levels 1 to 5 | `Strength` `Flat` 30 in total |
| level 5 | `Strength` `Percent` 1, 1.5, 2, 2.5, 3 for the levels 1 to 5 | `Strength` `Percent` 10 in total |
| level 4 | level 1 to 4 one entry each; level 5 `Strength` `Percent` 2 and `Intelligence` `Percent` 2 | the four entries of the levels 1 to 4 |
| level 5 | level 1 to 4 one entry each; level 5 `Strength` `Percent` 2 and `Intelligence` `Percent` 2 | all six entries |

---
### Requirement: A job at proficiency level 5 grants its mastery skill

A character SHALL have mastered a job's mastery skill exactly when its proficiency level in that job is 5; this SHALL be derived from the stored proficiency points and SHALL NOT be written to the character's learned skills. A mastered mastery skill SHALL be usable in a skill slot of its slot type as a learned skill at level 1, whatever the character's current job is: `PUT /api/skills/slots` SHALL accept it, and a battle SHALL use it from the slot with the conditions, costs, cooldown and effects of its single level, like any other slotted skill. A mastery skill that is not mastered SHALL be refused in a slot with `NOT_LEARNED`. A mastery skill SHALL NOT have any effect while it is not in a slot. `POST /api/skills/learn` SHALL refuse a mastery skill with `WRONG_JOB` and SHALL change nothing.

#### Scenario: Mastered skill used after changing job

- **GIVEN** a character with 50,000 戰士 proficiency points whose current job is 術士
- **WHEN** it puts the 戰士 mastery skill (a passive skill) into slot 4 and fights
- **THEN** the slot change is accepted and the skill's effect applies in the battle

#### Scenario: Not mastered

- **GIVEN** a character with 49,999 戰士 proficiency points
- **WHEN** it requests `PUT /api/skills/slots` with the 戰士 mastery skill in slot 4
- **THEN** the API responds 400 with `NOT_LEARNED` and the slots are unchanged

#### Scenario: Wrong slot type

- **WHEN** a character that mastered 戰士 puts the passive 戰士 mastery skill into slot 1
- **THEN** the request is refused the same way as any passive skill in an active slot

#### Scenario: Learning a mastery skill

- **WHEN** a character requests `POST /api/skills/learn` for a mastery skill
- **THEN** the API responds 400 with `WRONG_JOB` and its money and learned skills are unchanged


<!-- @trace
source: proficiency-from-level-ups
updated: 2026-12-09
code:
  - frontend/src/api/characterData.ts
  - frontend/src/game/skillOverview.ts
  - backend/EndlessBattle.Tests/TestContent/items.json
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - frontend/src/motion/timings.ts
  - backend/content/skills.json
  - backend/EndlessBattle.Tests/Support/TestInventoryServices.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/game/bagText.ts
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillDefinitionTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/Progression/JobProficiency.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Application/Admin/Content/JobMasterySkillCheck.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - backend/EndlessBattle.Tests/Support/TestSkills.cs
  - docs/art/prompts/demo/AssetsJ.md
  - backend/EndlessBattle.Tests/Domain/Skills/SkillLearningTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Application/Characters/LevelUpProficiencyService.cs
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpReportTests.cs
  - frontend/src/ui/feedback/LevelUpPopup.tsx
  - backend/EndlessBattle.Domain/Jobs/ProficiencyRules.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - frontend/src/ui/missions/MissionsScreen.tsx
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Domain/Missions/MissionRewards.cs
  - backend/EndlessBattle.Domain/Skills/SkillLearning.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - admin/src/content/monsters/MonsterVo.ts
  - frontend/src/game/levelUpPopup.ts
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - frontend/src/game/offlineSummary.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - admin/src/content/skills/SkillFormModal.tsx
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Api/MercenaryEndpointsTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - frontend/src/ui/character/CharacterScreen.css
  - admin/src/content/skills/SkillVo.ts
  - frontend/src/ui/theme.css
  - scripts/import-wog45.py
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Application/LevelUpProficiencyServiceTests.cs
  - backend/db/ddl/V000000031__drop_job_skill_points.sql
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/game/skills.ts
  - frontend/src/ui/adventure/AdventureLog.tsx
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Application/Characters/IJobProficiencyRepository.cs
  - frontend/src/assets/adventure/log-level-up.webp
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Tests/Support/InMemoryJobProficiencyRepository.cs
  - frontend/src/api/missionData.ts
  - frontend/src/game/missions.ts
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Application/Missions/MissionCompletion.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JobProficiencyRepositoryTests.cs
  - frontend/src/game/battlePlayback.ts
  - backend/EndlessBattle.Infrastructure/Persistence/JobProficiencyRepository.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - frontend/src/ui/adventure/AdventureLog.css
  - frontend/src/game/proficiency.ts
  - frontend/src/ui/feedback/LevelUpPopup.css
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentUpdateTests.cs
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Jobs/MasterySkill.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Domain/Progression/LevelUpReport.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - docs/research/wog45/gaps.md
  - backend/EndlessBattle.Api/Endpoints/SkillEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/ReachedLevelBonusesTests.cs
  - frontend/src/ui/character/CharacterScreen.tsx
  - backend/EndlessBattle.Domain/Items/ConsumableKind.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/content/items.json
  - backend/EndlessBattle.Domain/Jobs/ProficiencyStep.cs
  - frontend/src/game/battleLog.ts
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterJobProficiency.cs
  - backend/EndlessBattle.Infrastructure/Content/RemovedContentKeys.cs
  - backend/EndlessBattle.Tests/Api/MissionEndpointsTests.cs
  - docs/art/prompts/demo/generations.jsonl
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - backend/EndlessBattle.Domain/Progression/LevelUp.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - backend/EndlessBattle.Application/Skills/SkillOverview.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - docs/art/prompts/demo/AssetsJSpare.md
  - README.md
  - backend/EndlessBattle.Tests/Api/CharacterResponseTests.cs
  - admin/src/content/items/itemLabels.ts
  - admin/src/content/skills/testData.ts
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceMonstersTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - frontend/src/api/schema.ts
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/characterScreen.ts
  - backend/EndlessBattle.Application/Skills/SkillService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - admin/src/content/items/ItemVo.ts
tests:
  - frontend/src/game/levelUpPopup.test.ts
  - frontend/src/ui/feedback/LevelUpPopup.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/game/offlineSummary.test.ts
  - admin/src/content/skills/SkillListPage.test.tsx
  - frontend/src/game/bag.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/test/fixtures.ts
  - tools/content-sheet/src/cli.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/game/missions.test.ts
  - frontend/src/api/missionData.test.ts
  - frontend/src/api/skillData.test.ts
  - frontend/src/api/client.test.ts
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
-->

---
### Requirement: APIs report level bonuses and mastery skills

`GET /api/jobs` SHALL carry for every job `proficiencyLevelBonuses`, one entry for every level bonus of the job in the order of the content, each with `level` (1 to 5), `target`, `kind`, `value` (a number with at most one decimal) and `reached` (whether the character's proficiency level in that job is at least `level`), and `masterySkill`: null when the job has none, otherwise `id`, `name`, `slotType`, `timing`, `description`, `icon`, `rows` (the detail rows of its single level, in the same form as a skill's level rows) and `mastered`. The stats, battle ratings, damage, armor and critical damage that `GET /api/characters/me` and every other character response report SHALL include the reached level bonuses.

#### Scenario: Job list for a character at level 2

- **GIVEN** a character with 戰士 proficiency level 2
- **WHEN** the client requests `GET /api/jobs`
- **THEN** the 戰士 entry's `proficiencyLevelBonuses` has `reached` true for the entries of the levels 1 and 2 and false for the entries of the levels 3 to 5, and its `masterySkill.mastered` is false

#### Scenario: A job with two bonuses in level 5

- **GIVEN** a job whose content has one level bonus for each of the levels 1 to 4 and two for level 5
- **WHEN** the client requests `GET /api/jobs`
- **THEN** that job's `proficiencyLevelBonuses` has six entries and the last two have `level` 5

#### Scenario: Character values include reached level bonuses

- **GIVEN** a 術士 with 戰士 proficiency level 3, where the 戰士 level bonuses are `Strength` `Flat` 10, 20, 30, 40 and 50 for the levels 1 to 5
- **WHEN** the client requests `GET /api/characters/me`
- **THEN** its strength is 60 higher than that of the same character with no 戰士 proficiency

---
### Requirement: Stat breakdown reports how every value is built

`GET /api/characters/me/stat-breakdown` SHALL require a signed-in account with a character and SHALL return how the character's current values are built, produced by the same computation that produces the character's values. `values` SHALL have 14 entries in the order strength, intelligence, agility, spirit, hit, evasion, physical critical, magic critical, physical critical resistance, magic critical resistance, magic resistance, status resistance, physical armor, magic armor. Each entry SHALL carry `target`; `terms` (empty for a base stat; for a battle rating or an armor, one entry per base stat whose combat weight for that value is above 0, in the order strength, intelligence, agility, spirit, each with `stat`, the adjusted `value`, `weight` and the unrounded `product`); `base` (the character's own stat for a base stat; for a battle rating or an armor, the sum of the products rounded half away from zero, which is the rating from stats or the base armor); `equipment` (the active equipment's bonus to that value, or its armor); `jobFlat` and `jobPercent` (the current job's bonus for that target, 0 when it has none of that kind); `proficiencyFlat` and `proficiencyPercent` (the sums of the reached level bonuses for that target); and `value`, which SHALL equal the value the character response reports. The entries SHALL NOT carry `fromStat`. Each entry SHALL also carry `subtotal` (`base` + `equipment` + `jobFlat` + `proficiencyFlat`, the value before the percents are applied) and `floored` (true when the computed stat or rating was below 0 and `value` is reported as 0; always false for armor). Every entry of a damage breakdown's `terms` SHALL carry `product` (the stat value × the weight, unrounded), and the products SHALL sum to `baseDamage`. `physicalDamage` and `magicDamage` SHALL each be null when every one of the job's weights for that side is 0, and otherwise carry `terms` (one entry per base stat whose weight in the job's `physicalWeights` — for `magicDamage`, its `magicWeights` — is not 0, in the order strength, intelligence, agility, spirit, each with `stat`, the adjusted `value` and `weight`), `baseDamage` (the unrounded sum of value × weight for that side), `equipmentAttack` (the active equipment's physical or magic attack), `maximum`, `stability` and `minimum`, where `maximum` and `minimum` SHALL equal the damage range the character's battles use. A damage breakdown SHALL NOT carry `multiplier`.

#### Scenario: A base stat with every kind of contribution

- **GIVEN** a character with own strength 340, active equipment giving strength 21, reached level bonuses `Strength` `Flat` 30, and a current job with `Strength` `Percent` 10
- **WHEN** the client requests the stat breakdown
- **THEN** the strength entry has `base` 340, `equipment` 21, `jobFlat` 0, `proficiencyFlat` 30, `jobPercent` 10, `proficiencyPercent` 0 and `value` 430 (391 × 1.1 = 430.1)

#### Scenario: A battle rating lists its terms

- **GIVEN** the same character with adjusted strength 430 and agility 171, a job whose hit weights are strength 0.3 and agility 0.7, no equipment bonus to hit and no bonus on hit
- **WHEN** the client requests the stat breakdown
- **THEN** the hit entry has `terms` strength 430 × 0.3 with `product` 129 and agility 171 × 0.7 with `product` 119.7, `base` 249 (248.7) and `value` 249

#### Scenario: An armor lists its terms and its equipment

- **GIVEN** the same character, a job whose `physicalArmor` weight is strength 0.2 and whose bonus is `PhysicalArmor` `Percent` 10, and active equipment with physical armor 785
- **WHEN** the client requests the stat breakdown
- **THEN** the physical armor entry has `terms` strength 430 × 0.2 with `product` 86, `base` 86, `equipment` 785, `subtotal` 871, `jobPercent` 10 and `value` 958 (871 × 1.1 = 958.1)

##### Example: damage of a physical job

- **GIVEN** a job with physical weights strength 1.2 and agility 0.4, no magic weights and stability 75; a character with adjusted strength 430 and agility 171 whose active equipment has physical attack 30
- **WHEN** the client requests the stat breakdown
- **THEN** `physicalDamage` has `terms` strength 430 × 1.2 and agility 171 × 0.4, `baseDamage` 584.4, no `multiplier`, `equipmentAttack` 30, `maximum` 760 (584.4 × 1.3 = 759.72), `stability` 75 and `minimum` 570, and `magicDamage` is null

##### Example: damage of a job that strikes both ways

- **GIVEN** a job with physical weights spirit 0.5 and agility 0.3, magic weights spirit 1 and intelligence 0.6 and stability 70; a character with adjusted spirit 385, agility 270 and intelligence 200 whose active equipment has physical attack 20 and magic attack 35
- **WHEN** the client requests the stat breakdown
- **THEN** `physicalDamage` has `terms` agility 270 × 0.3 and spirit 385 × 0.5, `baseDamage` 273.5, `maximum` 328 (273.5 × 1.2 = 328.2) and `minimum` 230; `magicDamage` has `terms` intelligence 200 × 0.6 and spirit 385 × 1, `baseDamage` 505, `maximum` 682 (505 × 1.35 = 681.75) and `minimum` 477

#### Scenario: No character

- **WHEN** an account without a character requests the stat breakdown
- **THEN** the API responds the same way `GET /api/characters/me` does for an account without a character


<!-- @trace
source: split-damage-weights
updated: 2026-12-26
code:
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - frontend/src/ui/character/JobList.tsx
  - admin/src/report/jobAbilities.ts
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - backend/EndlessBattle.Tests/Support/TestJobs.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Domain/Content/CombatWeights.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/game/jobTexts.ts
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobDamageDominantAttackKindTests.cs
  - admin/src/content/jobs/JobVo.ts
  - backend/EndlessBattle.Tests/Application/JobAbilitiesServiceTests.cs
  - frontend/src/api/schema.ts
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/ReachedLevelBonusesTests.cs
  - backend/EndlessBattle.Domain/Characters/StatBreakdown.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - frontend/src/game/jobPages.ts
  - frontend/src/ui/create/JobBook.css
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - frontend/src/api/characterData.ts
  - frontend/src/game/statDetail.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - frontend/src/game/statBreakdown.ts
  - frontend/src/ui/character/JobDetail.tsx
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - frontend/src/api/inventoryData.ts
  - admin/src/content/jobs/JobConverter.ts
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
tests:
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/jobPages.test.ts
  - frontend/src/game/statDetail.test.ts
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/game/jobTexts.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/create/JobBook.test.tsx
  - frontend/src/api/characterData.test.ts
  - frontend/src/test/fixtures.ts
-->

---
### Requirement: Inventory reports the reached level bonuses

`GET /api/inventory` SHALL return `proficiencyLevelBonuses`: the level bonuses the character has reached in every job (each with `target`, `kind` and `value`), next to the current job's `jobBonuses`. Every value, requirement check and inactive-equipment warning the game client computes from the inventory response (the stats block of the bag's equipment page, the `換上之後` and `拿下來之後` values of the bag's item card, the requirement rows of an item, the shop's requirement checks, and the warnings before equipping, unequipping or changing job) SHALL count these bonuses with the same rule as the server: flat amounts of the current job and of the reached level bonuses are added first, then their percents are summed and applied once. A job change preview SHALL replace only the job's bonuses and keep the reached level bonuses.

#### Scenario: The bag shows the same strength as the character page

- **GIVEN** a warrior (strength +10%) with base strength 22 who has reached five level bonuses of strength +10 each
- **WHEN** the bag's equipment page is shown with no equipment bonus to strength
- **THEN** the stats block shows strength 79, the same value the character response reports

#### Scenario: A requirement met only through a level bonus

- **GIVEN** an item that requires strength 60 and a character whose strength is 40 without level bonuses and 70 with them
- **WHEN** the inventory is loaded with that item equipped
- **THEN** the response marks the item as active
- **AND** the client shows the requirement as met

<!-- @trace
source: bag-talk-screen
updated: 2026-12-28
code:
  - frontend/src/game/inventory.ts
  - frontend/src/ui/bag/PickListPanel.tsx
  - frontend/src/ui/kit/Button.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/bag/useScrollHints.ts
  - frontend/src/ui/bag/GainedShowcase.tsx
  - frontend/src/ui/bag/LevelUpCard.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/bag/InactiveEquipmentCard.tsx
  - frontend/src/game/bagStats.ts
  - frontend/src/ui/bag/BatchSaleBar.tsx
  - frontend/src/ui/bag/SortSlip.tsx
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/BatchBar.tsx
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/StatsPanel.tsx
  - frontend/src/ui/kit/StatLines.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - docs/art/prompts/demo/PetEggs.md
  - frontend/src/ui/kit/StatLines.stories.tsx
  - frontend/src/game/bagCard.ts
  - frontend/src/ui/bag/DetailActions.tsx
  - frontend/src/game/inactiveConfirm.ts
  - frontend/src/ui/kit/RoundButton.tsx
  - frontend/src/ui/bag/BagTalkLayer.tsx
  - frontend/src/ui/bag/ExpansionCard.css
  - frontend/src/ui/kit/StatTag.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/game/equipmentStats.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - frontend/src/ui/bag/CardSection.tsx
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/ui/bag/BagPage.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/shop/shopScreenTesting.tsx
  - frontend/src/ui/kit/RoundButton.stories.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/bag/SortButton.tsx
  - frontend/src/ui/ContentImage.tsx
  - frontend/src/ui/bag/Difference.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/ui/bag/BagItemPicture.tsx
  - frontend/src/ui/bag/ExpansionCard.tsx
  - frontend/src/ui/bag/CategoryTabs.tsx
  - frontend/src/ui/bag/BagDialog.tsx
  - frontend/src/assets/shop/item-frame.webp
  - frontend/src/ui/bag/EquipmentStats.tsx
  - frontend/src/ui/bag/bagScreenTesting.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/items/ItemTags.tsx
  - frontend/src/ui/bag/BatchCell.tsx
  - frontend/src/ui/bag/ItemCard.tsx
  - frontend/src/assets/content-manifest.json
  - frontend/src/ui/bag/testing.ts
  - frontend/src/assets/bag/tag.webp
  - frontend/src/ui/kit/PictureFrame.tsx
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/api/inventoryData.ts
  - docs/art/README.md
  - docs/art/prompts/demo/README.md
  - frontend/src/game/bagPlaces.ts
  - frontend/src/ui/bag/BagCell.tsx
  - frontend/src/assets/bag/tray-wood.webp
  - frontend/src/game/bagTalk.ts
  - frontend/src/ui/bag/SaleDialog.tsx
  - frontend/src/game/bag.ts
  - frontend/src/ui/bag/ChestResultPopup.tsx
  - frontend/src/ui/bag/GainedShowcase.css
  - frontend/src/ui/bag/BagGrid.tsx
  - frontend/src/ui/bag/BatchSaleCard.tsx
  - frontend/src/ui/bag/BatchSaleDialog.tsx
  - frontend/src/ui/bag/characterReads.ts
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/bag/CardRow.tsx
  - frontend/src/ui/bag/SaleCard.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/bag/ExpansionDialog.tsx
  - frontend/src/ui/kit/classes.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/api/schema.ts
  - frontend/src/ui/bag/BagScreen.css
tests:
  - frontend/src/ui/bag/BagInactiveMarks.test.tsx
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/ui/bag/characterReads.test.ts
  - frontend/src/ui/bag/BagBatchSale.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/bag/BagUse.test.tsx
  - frontend/src/ui/bag/useScrollHints.test.tsx
  - frontend/src/game/buffs.test.ts
  - frontend/src/game/bagPlaces.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/kit/StatLines.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/kit/Button.test.tsx
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/ui/bag/PickListPanel.test.tsx
  - frontend/src/test/talkScreen.tsx
  - frontend/src/ui/bag/BagInactiveConfirm.test.tsx
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/test/apiDto.ts
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/ui/bag/BagPage.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/bag/BagExpansion.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/shop/ShopGoods.test.tsx
  - frontend/src/game/bagCard.test.ts
-->