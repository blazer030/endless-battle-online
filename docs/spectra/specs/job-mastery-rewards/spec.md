# job-mastery-rewards Specification

## Purpose

Job mastery rewards define what a character keeps from the jobs it has trained: one permanent bonus for each proficiency level reached in a job, and a mastery skill granted when a job reaches proficiency level 5.

## Requirements

### Requirement: Jobs define five level bonuses and an optional mastery skill

Every job in the content SHALL define `proficiencyLevelBonuses`: exactly five entries, the n-th entry being the bonus of proficiency level n. Each entry SHALL carry `target`, `kind` and `value` with the same targets (the four base stats, the eight battle ratings, physical armor and magic armor) and kinds (`Percent`, `Flat`) as a job bonus in the `job-bonuses` capability. Two entries of one job MAY name the same target. A job MAY define `masterySkillId`, the id of its mastery skill. A mastery skill SHALL be a skill of the skill content with exactly one level whose money cost and skill-point cost are both 0, SHALL NOT be taught by any job in `job-skills.json`, and SHALL be the mastery skill of at most one job. Content that breaks any of these rules SHALL be rejected when it is loaded, with a message naming the job. In the official content every one of the 12 jobs SHALL define five level bonuses and a mastery skill.

#### Scenario: Official content

- **WHEN** the official content is loaded
- **THEN** 戰士 (`job-6`) has five level bonuses, each `Strength` `Flat` 10, and a mastery skill that is a passive skill with one level

##### Example: rejected job content

| Job content | Result |
| --- | --- |
| `proficiencyLevelBonuses` with four entries | rejected, names the job |
| `proficiencyLevelBonuses` missing | rejected, names the job |
| an entry with `value` 0 | rejected, names the job |
| an entry with `kind` `Percent` and `value` −101 | rejected, names the job |
| an entry with a target that is not one of the 14 | rejected, names the job |
| `masterySkillId` naming a skill that does not exist | rejected, names the job |
| `masterySkillId` naming a skill with two levels | rejected, names the job |
| `masterySkillId` naming a skill whose level costs 100 money | rejected, names the job |
| `masterySkillId` naming a skill that `job-skills.json` lists for a job | rejected, names the job |
| two jobs naming the same `masterySkillId` | rejected, names the second job |
| no `masterySkillId` | accepted, the job has no mastery skill |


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
### Requirement: Reached level bonuses of every job apply permanently

A character SHALL have, for every job, the first n entries of that job's `proficiencyLevelBonuses`, where n is the character's proficiency level in that job (see the `job-proficiency-levels` capability). These reached level bonuses SHALL apply whatever the character's current job is, and SHALL be combined with the current job's bonuses as the requirement "Job bonuses adjust stats, ratings and armor" of the `job-bonuses` capability defines. Reached level bonuses SHALL NOT change the character's stored base stats, level-up growth, maximum HP or maximum SP, and SHALL NOT be stored: they SHALL be derived from the stored proficiency points each time values are computed.

#### Scenario: A bonus stays after changing job

- **GIVEN** a character with 戰士 proficiency level 3, where each 戰士 level bonus is `Strength` `Flat` 10, whose current job is 術士
- **WHEN** its values are computed
- **THEN** its adjusted strength includes +30 from the 戰士 level bonuses

#### Scenario: A character with no proficiency level

- **GIVEN** a character whose proficiency level is 0 in every job
- **WHEN** its values are computed
- **THEN** every value equals the value computed with the current job's bonuses alone

##### Example: levels reached per job

| Proficiency | Level bonuses of the job | Reached bonuses |
| --- | --- | --- |
| 戰士 level 0 | five × `Strength` `Flat` 10 | none |
| 戰士 level 2 | five × `Strength` `Flat` 10 | `Strength` `Flat` 20 in total |
| 戰士 level 5 and 騎士 level 1 | 戰士 five × `Strength` `Flat` 10; 騎士 five × `PhysicalArmor` `Percent` 2 | `Strength` `Flat` 50 and `PhysicalArmor` `Percent` 2 |
| a job at level 3 whose entries are `Agility` `Flat` 5, `Evasion` `Flat` 50, `Agility` `Percent` 3, `Evasion` `Flat` 50, `Agility` `Percent` 3 | — | `Agility` `Flat` 5, `Evasion` `Flat` 50, `Agility` `Percent` 3 |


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
- **THEN** the API responds 400 with `WRONG_JOB` and its money, skill points and learned skills are unchanged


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
### Requirement: APIs report level bonuses and mastery skills

`GET /api/jobs` SHALL carry for every job `proficiencyLevelBonuses`, five entries in level order each with `level` (1 to 5), `target`, `kind`, `value` and `reached` (whether the character's proficiency level in that job is at least `level`), and `masterySkill`: null when the job has none, otherwise `id`, `name`, `slotType`, `timing`, `description`, `icon`, `rows` (the detail rows of its single level, in the same form as a skill's level rows) and `mastered`. The stats, battle ratings, damage and armor that `GET /api/characters/me` and every other character response report SHALL include the reached level bonuses.

#### Scenario: Job list for a character at level 2

- **GIVEN** a character with 戰士 proficiency level 2
- **WHEN** the client requests `GET /api/jobs`
- **THEN** the 戰士 entry's `proficiencyLevelBonuses` has `reached` true for levels 1 and 2 and false for levels 3 to 5, and its `masterySkill.mastered` is false

#### Scenario: Character values include reached level bonuses

- **GIVEN** a 術士 with 戰士 proficiency level 3, where each 戰士 level bonus is `Strength` `Flat` 10
- **WHEN** the client requests `GET /api/characters/me`
- **THEN** its strength is 30 higher than that of the same character with no 戰士 proficiency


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
### Requirement: Stat breakdown reports how every value is built

`GET /api/characters/me/stat-breakdown` SHALL require a signed-in account with a character and SHALL return how the character's current values are built, produced by the same computation that produces the character's values. `values` SHALL have 14 entries in the order strength, intelligence, agility, spirit, hit, evasion, physical critical, magic critical, physical critical resistance, magic critical resistance, magic resistance, status resistance, physical armor, magic armor. Each entry SHALL carry `target`; `fromStat` (null for a base stat and for armor, `agility` or `spirit` for a battle rating); `base` (the character's own stat for a base stat, the adjusted agility or spirit × the rating coefficient for a battle rating, 0 for armor); `equipment` (the active equipment's bonus to that value, or its armor); `jobFlat` and `jobPercent` (the current job's bonus for that target, 0 when it has none of that kind); `proficiencyFlat` and `proficiencyPercent` (the sums of the reached level bonuses for that target); and `value`, which SHALL equal the value the character response reports. Each entry SHALL also carry `subtotal` (`base` + `equipment` + `jobFlat` + `proficiencyFlat`, the value before the percents are applied) and `floored` (true when the computed stat or rating was below 0 and `value` is reported as 0; always false for armor). Every entry of a damage breakdown's `terms` SHALL carry `product` (the stat value × the weight, unrounded), and the products SHALL sum to `baseDamage`. `physicalDamage` and `magicDamage` SHALL each be null when the job makes no strike of that kind, and otherwise carry `terms` (one entry per base stat whose job weight is not 0, in the order strength, intelligence, agility, spirit, each with `stat`, the adjusted `value` and `weight`), `baseDamage` (the unrounded sum of value × weight), `multiplier`, `equipmentAttack` (the active equipment's physical or magic attack), `maximum`, `stability` and `minimum`, where `maximum` and `minimum` SHALL equal the damage range the character's battles use.

#### Scenario: A base stat with every kind of contribution

- **GIVEN** a character with own strength 340, active equipment giving strength 21, reached level bonuses `Strength` `Flat` 30, and a current job with `Strength` `Percent` 10
- **WHEN** the client requests the stat breakdown
- **THEN** the strength entry has `base` 340, `equipment` 21, `jobFlat` 0, `proficiencyFlat` 30, `jobPercent` 10, `proficiencyPercent` 0 and `value` 430 (391 × 1.1 = 430.1)

#### Scenario: A battle rating names the stat it comes from

- **GIVEN** the same character with adjusted agility 171, no equipment bonus to hit and no bonus on hit
- **WHEN** the client requests the stat breakdown
- **THEN** the hit entry has `fromStat` `agility`, `base` 1710 and `value` 1710

##### Example: damage of a physical job

- **GIVEN** a job with damage weights strength 1.2 and agility 0.4, physical multiplier 1, magic multiplier 0 and stability 75; a character with adjusted strength 430 and agility 171 whose active equipment has physical attack 30
- **WHEN** the client requests the stat breakdown
- **THEN** `physicalDamage` has `terms` strength 430 × 1.2 and agility 171 × 0.4, `baseDamage` 584.4, `multiplier` 1, `equipmentAttack` 30, `maximum` 760 (584.4 × 1.3 = 759.72), `stability` 75 and `minimum` 570, and `magicDamage` is null

##### Example: damage of a job that strikes both ways

- **GIVEN** a job with damage weights spirit 1.1 and agility 0.6, physical multiplier 0.3, magic multiplier 0.7 and stability 70; a character with adjusted spirit 385 and agility 270 whose active equipment has physical attack 20 and magic attack 35
- **WHEN** the client requests the stat breakdown
- **THEN** `baseDamage` is 585.5 in both; `physicalDamage` has `maximum` 211 (585.5 × 0.3 × 1.2 = 210.78) and `minimum` 148; `magicDamage` has `maximum` 553 (585.5 × 0.7 × 1.35 = 553.30) and `minimum` 387

#### Scenario: No character

- **WHEN** an account without a character requests the stat breakdown
- **THEN** the API responds the same way `GET /api/characters/me` does for an account without a character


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
### Requirement: Inventory reports the reached level bonuses

`GET /api/inventory` SHALL return `proficiencyLevelBonuses`: the level bonuses the character has reached in every job (each with `target`, `kind` and `value`), next to the current job's `jobBonuses`. Every value, requirement check and inactive-equipment warning the game client computes from the inventory response (the bag's stats panel and its previews, the requirement rows of an item, the shop's requirement checks, and the warnings before equipping, unequipping or changing job) SHALL count these bonuses with the same rule as the server: flat amounts of the current job and of the reached level bonuses are added first, then their percents are summed and applied once. A job change preview SHALL replace only the job's bonuses and keep the reached level bonuses.

#### Scenario: The bag shows the same strength as the character page

- **GIVEN** a warrior (strength +10%) with base strength 22 who has reached five level bonuses of strength +10 each
- **WHEN** the bag's stats panel is shown with no equipment bonus to strength
- **THEN** the panel shows strength 79, the same value the character response reports

#### Scenario: A requirement met only through a level bonus

- **GIVEN** an item that requires strength 60 and a character whose strength is 40 without level bonuses and 70 with them
- **WHEN** the inventory is loaded with that item equipped
- **THEN** the response marks the item as active
- **AND** the client shows the requirement as met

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