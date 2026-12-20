# job-proficiency-levels Specification

## Purpose

A character's proficiency in each job is a number of points that gives a level from 0 to 5. These requirements describe how points become a level, where the points stop, and what the job content must define; what a level unlocks is described by the capabilities that use it.

## Requirements

### Requirement: Proficiency points give a level from 0 to 5

Each job SHALL define `proficiencyLevelCosts`, five positive whole numbers: the points needed to rise to level 1, 2, 3, 4 and 5, each counted from the previous level. A character's proficiency level in a job SHALL be the number of those costs its accumulated proficiency points cover in order, from 0 (also for a job the character never held) to 5. The points inside the current level SHALL be the accumulated points minus the costs of the levels already reached, and the points needed for the next level SHALL be that level's cost; at level 5 there SHALL be no next level and the points inside the level SHALL be 0. Staying in one job SHALL be enough to reach level 5. The level SHALL be computed from the points each time it is needed and SHALL NOT be stored.

#### Scenario: A level is reached exactly at its cost

- **GIVEN** a job with `proficiencyLevelCosts` 4,000, 6,000, 9,000, 13,000 and 18,000
- **WHEN** a character has 10,000 proficiency points in it
- **THEN** its level is 2 with 0 points inside the level and 9,000 needed for the next

##### Example: points to level

| Points | Level | Inside the level | Needed for the next |
| --- | --- | --- | --- |
| 0 | 0 | 0 | 4,000 |
| 3,999 | 0 | 3,999 | 4,000 |
| 4,000 | 1 | 0 | 6,000 |
| 9,999 | 1 | 5,999 | 6,000 |
| 19,000 | 3 | 0 | 13,000 |
| 49,999 | 4 | 17,999 | 18,000 |
| 50,000 | 5 | 0 | none |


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
### Requirement: Proficiency points stop at the total of the five costs

A job's accumulated proficiency points SHALL NOT rise above the sum of its `proficiencyLevelCosts`. A gain that would pass that sum SHALL add only the part that reaches it, and SHALL add nothing once it is reached; the part that does not fit SHALL be lost and SHALL NOT go to another job. When several levels are gained at once the limit SHALL be applied level by level. Stored points above the sum SHALL be read as the sum.

#### Scenario: A level-up that passes the total

- **GIVEN** a 戰士 with 49,900 戰士 proficiency points, where the costs add up to 50,000
- **WHEN** the character gains one level
- **THEN** the 戰士 proficiency is 50,000

#### Scenario: Nothing is added at the total

- **GIVEN** a 戰士 with 50,000 戰士 proficiency points
- **WHEN** the character gains two levels
- **THEN** the 戰士 proficiency is still 50,000 and no other job's proficiency changes

#### Scenario: Older saves above the total

- **WHEN** a stored row has 62,000 proficiency points for a job whose costs add up to 50,000
- **THEN** the job is reported with 50,000 points at level 5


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
### Requirement: Job content carries level costs and proficiency requirements

Every job in `jobs.json` SHALL have `proficiencyLevelCosts` and `proficiencyRequirements`, a list of entries with `jobId` and `level`, empty for a job that needs none. Loading SHALL fail, naming the job, when `proficiencyLevelCosts` does not hold exactly five positive whole numbers, or when a requirement names a job that does not exist, names the job itself, repeats a job, or has a level outside 1 to 5. Job content SHALL NOT have `unlockLevel` or `proficiencyRequired`. In the official content every first-tier and second-tier job SHALL have the costs 4,000, 6,000, 9,000, 13,000 and 18,000, every first-tier job SHALL have no requirement, and every second-tier job SHALL require level 3 of its parent job; a second-tier job reached from two first-tier jobs SHALL require, after its parent job, level 3 of the other one, as its own capability says (`job-18` requires `job-6` and then `job-7`).

#### Scenario: The official content

- **WHEN** the official content is loaded
- **THEN** 戰士 (`job-6`) has no proficiency requirement, 劍士 (`job-10`) requires `job-6` at level 3, and 元素劍士 (`job-18`) requires `job-6` at level 3 and `job-7` at level 3, in this order

##### Example: rejected job content

| Content | Result |
| --- | --- |
| `proficiencyLevelCosts` with four numbers | loading fails |
| `proficiencyLevelCosts` 4000, 0, 9000, 13000, 18000 | loading fails |
| a requirement for `job-9999` | loading fails |
| `job-10` requiring `job-10` | loading fails |
| two requirements for `job-6` | loading fails |
| a requirement with level 6 | loading fails |


<!-- @trace
source: tier-two-elemental-swordsman
updated: 2026-12-21
code:
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - admin/src/content/skills/SkillConditionCostFields.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/NextHitTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Application/SkillPreviewTextTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleElementTests.cs
  - backend/EndlessBattle.Tests/Support/ElementRolls.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsForMonstersTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Tests/Domain/Battle/FighterExistingPartsTests.cs
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleArmorSubstitutionTests.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPremiseTests.cs
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterLandingTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentUpdateTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPartsCheck.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/balance-baseline/report.json
  - frontend/src/game/jobTexts.ts
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/FighterPartsBesideOthersTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillPointsBelowConditionTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/content/jobs.json
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - admin/src/content/shared/elements.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - README.md
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanJobTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MageExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TrueDamageShareTests.cs
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Tests/Content/FighterSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ShortenCooldownTests.cs
  - backend/EndlessBattle.Tests/Content/SwordsmanSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - admin/src/content/skills/SkillVo.ts
  - backend/content/monsters.json
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/content/skills.json
  - backend/EndlessBattle.Tests/Domain/Battle/StackingRoundsTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RandomElementTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageToSkillPointsTests.cs
  - backend/content/job-skills.json
  - backend/content/missions.json
  - backend/EndlessBattle.Tests/Domain/Battle/StackingStatChangeTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - frontend/src/api/schema.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsBesideOthersTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/content/monster-skills.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/EndlessBattle.Tests/Content/MinstrelSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Tests/Content/MageSkillsTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - frontend/src/ui/adventure/testing.ts
  - admin/src/content/skills/SkillStrikeFields.tsx
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
tests:
  - admin/src/test/skillTestPage.tsx
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/api/skillData.test.ts
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/game/jobPages.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/game/battlePlayback.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - admin/src/content/skills/SkillConditionCost.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/battleEvents.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/jobBonus.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/game/skills.test.ts
-->

---
### Requirement: Every level-up adds proficiency to the current job

Each level a character gains SHALL add proficiency points to the job the character has at that moment: 400 multiplied by the `JobExperience` multiplier in effect at the level-up (see the `elixir-buffs` capability) and rounded like PHP `round`, limited by the job's total (see "Proficiency points stop at the total of the five costs"). A gain of several levels at once SHALL add the points once for each level. This SHALL apply to every source of a level-up: an adventure battle, a mercenary fight, a mission reward and an experience capsule. Winning a battle SHALL NOT add proficiency by itself, and nothing SHALL be added to any other job. The number 400 SHALL be defined in one place in the Domain.

#### Scenario: One level in a battle

- **GIVEN** a 戰士 with 1,000 戰士 proficiency points and no active bonus
- **WHEN** a settlement contains a battle after which the character gains one level
- **THEN** the 戰士 proficiency is 1,400

#### Scenario: A battle without a level-up

- **GIVEN** a 戰士 with 1,000 戰士 proficiency points
- **WHEN** a settlement contains 20 won battles and no level-up
- **THEN** the 戰士 proficiency is still 1,000

#### Scenario: Several levels at once

- **GIVEN** a 戰士 with 0 戰士 proficiency points and no active bonus
- **WHEN** an experience capsule raises the character by three levels
- **THEN** the 戰士 proficiency is 1,200

#### Scenario: Only the current job gains

- **GIVEN** a character who was a 戰士 with 5,000 戰士 proficiency points and is now a 術士 with 0 術士 proficiency points
- **WHEN** the character gains one level
- **THEN** the 術士 proficiency is 400 and the 戰士 proficiency is still 5,000

##### Example: sources of a level-up

| Source of the level | Proficiency added to the current job (no bonus, below the total) |
| --- | --- |
| an adventure battle | 400 |
| a mercenary fight | 400 |
| a completed mission's experience | 400 |
| an experience capsule | 400 |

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