# job-change Specification

## Purpose

Job change lets a character switch to another job once that job's conditions are met. It covers the conditions and their rejection order, what a change does to the character, and the job list the game shows with each job's proficiency and skills.

## Requirements

### Requirement: Job change conditions

A character SHALL be able to change to a job only when it is not the current job, every entry of the job's `proficiencyRequirements` is met — the character's proficiency level in that entry's job (see the `job-proficiency-levels` capability) is at least the entry's level — and every stat requirement is met by the character's adjusted base stat (see "Job bonuses adjust stats, ratings and armor" in the `job-bonuses` capability): its own stat plus its reached level bonuses and the bonus of its active equipment, with the percent bonuses of its current job and of its reached level bonuses applied. The conditions SHALL be checked only when the change is requested: a character whose adjusted stats later fall below a requirement of its current job SHALL stay in that job. When a condition is not met, `POST /api/jobs/change` SHALL respond 400 and SHALL change nothing; the `reasons` list SHALL contain, in this order, `SAME_JOB`, one `PROFICIENCY_LEVEL_TOO_LOW:<jobId>` per unmet proficiency requirement in the content's order, and one `STAT_TOO_LOW:<stat>` per unmet stat requirement, each only when it applies. The character's level SHALL NOT be a condition. An unknown job id SHALL be rejected with `JOB_UNKNOWN`.

#### Scenario: Parent job below the required level

- **WHEN** a 戰士 with 18,999 戰士 proficiency points (level 2) requests a change to 狂戰士 (`job-10`, requiring `job-6` at level 3)
- **THEN** the API responds 400 with `reasons` `PROFICIENCY_LEVEL_TOO_LOW:job-6` and the character is still a 戰士

##### Example: rejection reasons

| Character | Target | Reasons |
| --- | --- | --- |
| 戰士, 戰士 level 5 | 戰士 (`job-6`) | `SAME_JOB` |
| level 1 術士, 戰士 level 0 | 騎士 (`job-11`) | `PROFICIENCY_LEVEL_TOO_LOW:job-6` |
| 戰士, 戰士 level 3, 術士 level 1 | a job requiring `job-6` at level 3 and `job-7` at level 2, with a strength requirement the character does not meet | `PROFICIENCY_LEVEL_TOO_LOW:job-7`, `STAT_TOO_LOW:strength` |
| 戰士 | `job-9999` | `JOB_UNKNOWN` |

#### Scenario: Eligible change at a low character level

- **WHEN** a level 5 戰士 with 19,000 戰士 proficiency points (level 3) requests a change to 狂戰士
- **THEN** the API responds 200 with the character, whose job is 狂戰士

#### Scenario: A job that requires two jobs

- **GIVEN** a job requiring `job-6` at level 3 and `job-7` at level 3
- **WHEN** a character with 戰士 level 3 and 術士 level 3 requests a change to it
- **THEN** the API responds 200


<!-- @trace
source: job-mastery-rewards
updated: 2026-12-09
code:
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - admin/src/content/shared/ContentFormModal.tsx
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Tests/Domain/DerivedStatsTests.cs
  - backend/EndlessBattle.Application/Skills/EquippedSkills.cs
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/game/skillOverview.ts
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Domain/Jobs/ReachedLevelBonuses.cs
  - backend/EndlessBattle.Application/Characters/LevelBonusLoader.cs
  - backend/EndlessBattle.Application/Skills/SkillOverview.cs
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/content/skills.json
  - frontend/src/motion/timings.ts
  - backend/content/jobs.json
  - frontend/src/game/characterScreen.ts
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - frontend/src/ui/Mastery.css
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Domain/Content/JobBonus.cs
  - frontend/src/game/jobPages.ts
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - frontend/src/game/jobBonus.ts
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Domain/Characters/JobBonusRules.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - frontend/src/ui/character/StatDetailPage.tsx
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - frontend/src/ui/character/CharacterScreen.css
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/character/JobPages.css
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/game/equipmentActivity.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillLoadoutTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Application/Inventory/HealthPointsCap.cs
  - backend/EndlessBattle.Domain/Battle/BattleRatings.cs
  - admin/src/content/jobs/testData.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.css
  - frontend/src/game/statBreakdown.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentRules.cs
  - admin/src/api/schema.ts
  - frontend/src/game/statDetail.ts
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/openapi/EndlessBattle.Api.json
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Api/Endpoints/SkillEndpoints.cs
  - frontend/src/ui/character/JobDetail.tsx
  - backend/EndlessBattle.Domain/Jobs/MasterySkill.cs
  - backend/EndlessBattle.Application/Admin/Content/JobBonusCheck.cs
  - frontend/src/ui/character/AbilitiesPage.tsx
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillValueNamesTests.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/game/shop.ts
  - backend/EndlessBattle.Domain/Characters/StatBreakdown.cs
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Application/Honour/HonourService.cs
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - frontend/src/game/skills.ts
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Domain/Jobs/JobChange.cs
  - admin/src/content/jobs/JobVo.ts
  - backend/EndlessBattle.Tests/Domain/Jobs/ReachedLevelBonusesTests.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - admin/src/content/shared/saveError.ts
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Application/Jobs/JobService.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentRulesTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - backend/EndlessBattle.Api/Endpoints/JobEndpoints.cs
  - backend/EndlessBattle.Application/Admin/Content/JobMasterySkillCheck.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Domain/Skills/SkillLoadout.cs
  - backend/EndlessBattle.Application/Skills/SkillService.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Domain/Characters/DerivedStats.cs
  - backend/EndlessBattle.Application/Inventory/EquipmentBonusLoader.cs
  - frontend/src/ui/character/testing.ts
  - frontend/src/api/characterData.ts
  - backend/EndlessBattle.Tests/Application/PetServiceTests.cs
  - frontend/src/ui/adventure/AdventureStatus.css
tests:
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/game/jobPages.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/api/characterData.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/api/skillData.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/game/skills.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/statDetail.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/api/inventoryData.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
-->

---

#### Scenario: Equipment and level bonuses count toward a stat requirement

- **GIVEN** a job that requires strength 60; a character with own strength 46, 戰士 proficiency level 1 (`Strength` `Flat` 10), an active ring with strength 5, and a current job with no bonus on strength
- **WHEN** it requests a change to that job, meeting its proficiency requirements
- **THEN** the API responds 200 (46 + 10 + 5 = 61)

#### Scenario: Below the requirement without the ring

- **GIVEN** the same character without the ring
- **WHEN** it requests the change
- **THEN** the API responds 400 with `reasons` `STAT_TOO_LOW:strength`

#### Scenario: Stats fall after the change

- **GIVEN** a character that changed to a job requiring strength 60 while its adjusted strength was 61
- **WHEN** it takes off the ring and its adjusted strength becomes 56
- **THEN** it is still in that job

---
### Requirement: A job change only changes the job

A successful job change SHALL change only the character's job. The character's level, experience, base stats, money, equipped items (including the supply slot), bag, skill slots, learned skills and every job's proficiency SHALL stay as they were; the response SHALL be the updated character. Growth on later level-ups SHALL use the new job's growth ranges, and the proficiency of later level-ups SHALL go to the new job. A job change SHALL NOT fail because the bag is full.

#### Scenario: Equipment stays equipped

- **GIVEN** a level 162 戰士 with 3,500 戰士 proficiency wearing a weapon, a body armour and 5 potions in the supply slot
- **WHEN** the character changes to 狂戰士
- **THEN** the weapon, the body armour and the 5 potions are still equipped and the bag is unchanged

#### Scenario: Full bag does not block a change

- **GIVEN** an eligible character whose bag is full in every category and who wears equipment
- **WHEN** the character changes job
- **THEN** the change succeeds and the equipment stays equipped

#### Scenario: Skill slots and skills stay

- **WHEN** a character with 爆氣 at level 6 in skill slot 1 changes job
- **THEN** 爆氣 is still level 6 and still in slot 1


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
### Requirement: Job list reports every job with its proficiency

`GET /api/jobs` SHALL list every job in the content's order with its id, name, tier, parent id and name, stat requirements, `mainStat`, growth ranges for the four base stats and for maximum HP and SP, the starting HP and SP (null above the first tier), the condition status described by the `game-api-contract` capability (`current`, `met` per proficiency requirement and per stat requirement, `eligible`), and the character's proficiency in that job as the `job-proficiency-levels` capability defines it: `proficiency` (the accumulated points, at most the total of the five costs, 0 for a job the character never held), `proficiencyLevel` (0 to 5), `proficiencyInLevel` (the points inside the current level) and `proficiencyForNextLevel` (the points the next level needs, null at level 5). Each job SHALL carry `proficiencyRequirements`, one entry per requirement in the content's order with `jobId`, the required job's `name`, the required `level`, `currentLevel` (the character's level in that job) and `met`. The job list SHALL NOT carry `unlockLevel`, `proficiencyRequired`, `levelMet`, `parentProficiencyMet` or `proficiencyPercent`.

#### Scenario: Proficiency level and progress

- **GIVEN** a 戰士 with 12,450 戰士 proficiency points who never was a 術士
- **WHEN** the client requests `GET /api/jobs`
- **THEN** 戰士 has `proficiency` 12,450, `proficiencyLevel` 2, `proficiencyInLevel` 2,450 and `proficiencyForNextLevel` 9,000, and 術士 has `proficiency` 0, `proficiencyLevel` 0, `proficiencyInLevel` 0 and `proficiencyForNextLevel` 4,000

#### Scenario: A job at level 5

- **WHEN** a character with 50,000 戰士 proficiency points requests `GET /api/jobs`
- **THEN** 戰士 has `proficiencyLevel` 5, `proficiencyInLevel` 0 and `proficiencyForNextLevel` null

#### Scenario: Requirements with the character's levels

- **GIVEN** a 戰士 with 戰士 level 2
- **WHEN** the client requests `GET /api/jobs`
- **THEN** 狂戰士 has `proficiencyRequirements` with one entry: `jobId` `job-6`, `name` 戰士, `level` 3, `currentLevel` 2 and `met` false, and 戰士 has an empty `proficiencyRequirements`

#### Scenario: Growth and main stat

- **WHEN** the client requests `GET /api/jobs` with the official content
- **THEN** 術士 has `mainStat` `intelligence` and growth `maxManaPoints` 8–12, and no job's growth has `life`, `vitality`, `charisma` or `faith`


<!-- @trace
source: job-mastery-levels
updated: 2026-12-08
code:
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/ProficiencyLevelTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Domain/Jobs/JobProficiencyDisplay.cs
  - backend/EndlessBattle.Api/Endpoints/JobEndpoints.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/game/characterScreen.ts
  - backend/EndlessBattle.Tests/Api/CharacterResponseTests.cs
  - frontend/src/ui/character/JobPages.css
  - backend/EndlessBattle.Application/Characters/IJobProficiencyRepository.cs
  - frontend/src/game/skillOverview.ts
  - backend/EndlessBattle.Domain/Jobs/JobChange.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Tests/Support/TestJobs.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - frontend/src/game/jobPages.ts
  - frontend/src/ui/character/testing.ts
  - frontend/src/ui/character/JobList.tsx
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - admin/src/content/jobs/JobConverter.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - frontend/src/game/proficiency.ts
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Application/Jobs/JobService.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - frontend/src/api/publicData.ts
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - admin/src/content/jobs/JobListPage.tsx
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/ui/character/CharacterScreen.css
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - admin/src/api/schema.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Domain/Jobs/ProficiencyLevel.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - frontend/src/api/skillData.ts
  - frontend/src/game/jobBook.ts
  - frontend/src/ui/character/JobDetail.tsx
  - frontend/src/ui/character/JobRowButton.tsx
  - backend/EndlessBattle.Application/Admin/Content/JobProficiencyCheck.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - frontend/src/ui/character/RegistrationCard.tsx
  - admin/src/content/jobs/JobVo.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/game/skills.ts
tests:
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/skills.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/api/skillData.test.ts
  - frontend/src/api/publicData.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/jobPages.test.ts
-->

---
### Requirement: Job list carries each job's skills

Each job in `GET /api/jobs` SHALL carry `skills`, the skills the job teaches in the skills content order. Each skill SHALL have its id, name, description, slot type, icon (null when the content has none), maximum level, `level` (the character's current level of that skill, 0 when not learned), its prerequisite (skill id, name and required level, or null) and `levels`, one entry per level from 1 to the maximum, each with that level's detail rows (kind `Trigger`, `Cost`, `Effect` or `Cooldown` and text) exactly as the skill overview builds them (see the `skill-learning` capability). The job list SHALL NOT carry reason codes.

#### Scenario: Skills of 戰士

- **GIVEN** a character with 重斬 at level 3 and 鐵壁 not learned
- **WHEN** the client requests `GET /api/jobs`
- **THEN** 戰士's skills are 重斬 with `maxLevel` 5, `level` 3 and 5 `levels`, and 鐵壁 with `level` 0 and a null prerequisite; 騎士's skills include 反擊 with prerequisite 重擊 level 3

#### Scenario: A job never held still lists its skills

- **WHEN** a character who never was a 盜賊 requests `GET /api/jobs`
- **THEN** 盜賊 lists every skill it teaches, each with `level` 0 unless the character learned it

<!-- @trace
source: tier-one-job-skills
updated: 2026-12-12
code:
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillPartsCheck.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/bag/BagScreen.css
  - frontend/src/ui/character/SkillsPage.tsx
  - tools/assets/src/process.ts
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - frontend/src/assets/character/skill-disc-active.webp
  - frontend/src/ui/adventure/AdventureSkillSlot.css
  - frontend/src/game/skills.ts
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Application/Jobs/JobService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - admin/src/content/skills/SkillConditionCostFields.tsx
  - docs/art/README.md
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/content/job-skills.json
  - docs/art/prompts/demo/SkillIcons.md
  - frontend/src/api/adventureData.ts
  - admin/src/content/skills/skillFormValues.ts
  - frontend/src/assets/character/skill-disc-passive.webp
  - frontend/src/ui/Mastery.css
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/api/schema.ts
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - frontend/src/assets/content-manifest.json
  - frontend/src/ui/adventure/AdventureStatus.css
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Application/Skills/SkillService.cs
  - frontend/src/ui/character/JobPages.css
  - admin/src/content/skills/SkillEffectFields.tsx
  - frontend/src/ui/stage/screenImages.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/content/skills.json
  - frontend/src/game/battleEvents.ts
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/ui/character/JobDetail.tsx
  - admin/src/content/skills/SkillStrikeFields.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/game/battleLog.ts
tests:
  - frontend/src/game/skills.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/stageModel.test.ts
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - admin/src/content/skills/SkillConditionCost.test.tsx
  - frontend/src/api/adventureData.test.ts
  - tools/assets/src/process.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - tools/content-sheet/src/cli.test.ts
-->