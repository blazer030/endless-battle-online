# job-change Specification

## Purpose

Job change lets a character switch to another job once that job's conditions are met. It covers the conditions and their rejection order, what a change does to the character, and the job list the game shows with each job's proficiency and skills.

## Requirements

### Requirement: Job change conditions

A character SHALL be able to change to a job only when it is not the current job, the character's level is at least the job's `unlockLevel`, the parent job's proficiency is at least the job's `proficiencyRequired` (always met for a job without a parent), and every stat requirement is met by the character's base stats (without equipment bonuses). When a condition is not met, `POST /api/jobs/change` SHALL respond 400 and SHALL change nothing; the `reasons` list SHALL contain, in this order, `SAME_JOB`, `LEVEL_TOO_LOW`, `PARENT_PROFICIENCY_TOO_LOW` and one `STAT_TOO_LOW:<stat>` per unmet stat requirement, each only when it applies. An unknown job id SHALL be rejected with `JOB_UNKNOWN`.

#### Scenario: Advanced job below its unlock level

- **WHEN** a level 120 戰士 with 3,500 戰士 proficiency requests a change to 狂戰士 (`job-10`, `unlockLevel` 150, parent 戰士, `proficiencyRequired` 3,500)
- **THEN** the API responds 400 with `reasons` `LEVEL_TOO_LOW` and the character is still a 戰士

##### Example: rejection reasons

| Character | Target | Reasons |
| --- | --- | --- |
| level 162 戰士, 戰士 proficiency 3,500 | 戰士 (`job-6`) | `SAME_JOB` |
| level 120 戰士, 戰士 proficiency 1,000 | 狂戰士 (`job-10`) | `LEVEL_TOO_LOW`, `PARENT_PROFICIENCY_TOO_LOW` |
| level 162 術士, 戰士 proficiency 0 | 騎士 (`job-11`) | `PARENT_PROFICIENCY_TOO_LOW` |
| level 162 戰士 | `job-9999` | `JOB_UNKNOWN` |

#### Scenario: Eligible change

- **WHEN** a level 162 戰士 with 3,500 戰士 proficiency requests a change to 狂戰士
- **THEN** the API responds 200 with the character, whose job is 狂戰士


<!-- @trace
source: character-jobs
updated: 2026-12-02
code:
  - tools/assets/src/process.ts
  - frontend/src/assets/character/guild-hall.webp
  - frontend/src/ui/character/testing.ts
  - frontend/src/ui/character/RegistrationCard.tsx
  - frontend/src/assets/character/tier-shield.webp
  - frontend/src/game/jobTexts.ts
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/ui/character/JobChangedPopup.tsx
  - tools/assets/src/preview.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/assets/placeholders/job-seals.svg
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/character/JobRowButton.tsx
  - docs/art/README.md
  - frontend/src/ui/SkillsScreen.tsx
  - frontend/src/render/portraitFigure.ts
  - frontend/src/game/jobPages.ts
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - frontend/src/ui/character/JobDetail.tsx
  - frontend/src/assets/placeholders/job-scenes.svg
  - frontend/src/assets/character/sheet.webp
  - frontend/src/game/skills.ts
  - frontend/src/ui/PortraitFigure.css
  - backend/EndlessBattle.Domain/Equipment/Unequipping.cs
  - frontend/src/ui/character/JobList.tsx
  - frontend/src/assets/character/sheet-top.webp
  - frontend/src/ui/create/JobBook.tsx
  - frontend/src/assets/placeholders/job-backgrounds.svg
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Domain/Equipment/UnequippingTests.cs
  - frontend/src/assets/character/info-frame.webp
  - frontend/src/ui/create/flavor.ts
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/JobPages.css
  - frontend/src/game/characterScreen.ts
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Api/Endpoints/JobEndpoints.cs
  - docs/superpowers/specs/2026-10-21-wog-remake-design.md
  - tools/assets/src/missing.ts
  - backend/EndlessBattle.Application/Jobs/JobService.cs
  - frontend/src/game/skillOverview.ts
  - frontend/src/ui/PortraitFigure.tsx
  - frontend/src/render/contentAssets.ts
  - frontend/src/ui/SkillsScreen.css
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/assets/character/tier-shield-selected.webp
tests:
  - tools/assets/src/missing.test.ts
  - frontend/src/render/contentAssets.test.ts
  - tools/assets/src/process.test.ts
  - frontend/src/ui/SkillsScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/api/skillData.test.ts
  - frontend/src/game/jobPages.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/skills.test.ts
  - tools/assets/src/cli.test.ts
  - frontend/src/test/fixtures.ts
-->

---
### Requirement: A job change only changes the job

A successful job change SHALL change only the character's job. The character's level, experience, base stats, money, equipped items (including the supply slot), bag, skill slots, learned skills and every job's proficiency and skill points SHALL stay as they were; the response SHALL be the updated character. Growth on later level-ups SHALL use the new job's growth ranges. A job change SHALL NOT fail because the bag is full.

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
source: character-jobs
updated: 2026-12-02
code:
  - tools/assets/src/process.ts
  - frontend/src/assets/character/guild-hall.webp
  - frontend/src/ui/character/testing.ts
  - frontend/src/ui/character/RegistrationCard.tsx
  - frontend/src/assets/character/tier-shield.webp
  - frontend/src/game/jobTexts.ts
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/ui/character/JobChangedPopup.tsx
  - tools/assets/src/preview.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/assets/placeholders/job-seals.svg
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/character/JobRowButton.tsx
  - docs/art/README.md
  - frontend/src/ui/SkillsScreen.tsx
  - frontend/src/render/portraitFigure.ts
  - frontend/src/game/jobPages.ts
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - frontend/src/ui/character/JobDetail.tsx
  - frontend/src/assets/placeholders/job-scenes.svg
  - frontend/src/assets/character/sheet.webp
  - frontend/src/game/skills.ts
  - frontend/src/ui/PortraitFigure.css
  - backend/EndlessBattle.Domain/Equipment/Unequipping.cs
  - frontend/src/ui/character/JobList.tsx
  - frontend/src/assets/character/sheet-top.webp
  - frontend/src/ui/create/JobBook.tsx
  - frontend/src/assets/placeholders/job-backgrounds.svg
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Domain/Equipment/UnequippingTests.cs
  - frontend/src/assets/character/info-frame.webp
  - frontend/src/ui/create/flavor.ts
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/JobPages.css
  - frontend/src/game/characterScreen.ts
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Api/Endpoints/JobEndpoints.cs
  - docs/superpowers/specs/2026-10-21-wog-remake-design.md
  - tools/assets/src/missing.ts
  - backend/EndlessBattle.Application/Jobs/JobService.cs
  - frontend/src/game/skillOverview.ts
  - frontend/src/ui/PortraitFigure.tsx
  - frontend/src/render/contentAssets.ts
  - frontend/src/ui/SkillsScreen.css
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/assets/character/tier-shield-selected.webp
tests:
  - tools/assets/src/missing.test.ts
  - frontend/src/render/contentAssets.test.ts
  - tools/assets/src/process.test.ts
  - frontend/src/ui/SkillsScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/api/skillData.test.ts
  - frontend/src/game/jobPages.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/skills.test.ts
  - tools/assets/src/cli.test.ts
  - frontend/src/test/fixtures.ts
-->

---
### Requirement: Job list reports every job with its proficiency

`GET /api/jobs` SHALL list every job in the content's order with its id, name, tier, parent id and name, `unlockLevel`, `proficiencyRequired`, stat requirements, `mainStat`, growth ranges for the four base stats and for maximum HP and SP, the starting HP and SP (null above the first tier), the condition status described by the `game-api-contract` capability (`current`, `levelMet`, `parentProficiencyMet`, `met` per stat requirement, `eligible`), `proficiencyPercent`, and `proficiency`, the character's proficiency value for that job (0 for a job the character never held).

#### Scenario: Proficiency value and percent

- **GIVEN** a 戰士 with 2,450 戰士 proficiency who never was a 術士
- **WHEN** the client requests `GET /api/jobs`
- **THEN** 戰士 has `proficiency` 2,450 and `proficiencyPercent` 70, and 術士 has `proficiency` 0 and `proficiencyPercent` 0

#### Scenario: Growth and main stat

- **WHEN** the client requests `GET /api/jobs` with the official content
- **THEN** 術士 has `mainStat` `intelligence` and growth `maxManaPoints` 8–12, and no job's growth has `life`, `vitality`, `charisma` or `faith`


<!-- @trace
source: stats-seven-to-four
updated: 2026-12-07
code:
  - backend/EndlessBattle.Tests/Support/ApiClientExtensions.cs
  - frontend/src/game/jobPages.ts
  - admin/src/content/items/ItemVo.ts
  - backend/db/ddl/V000000030__drop_removed_character_stats_columns.sql
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - frontend/src/ui/create/JobBook.css
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - frontend/src/ui/create/JobBook.tsx
  - backend/EndlessBattle.Domain/Pets/PetBattle.cs
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Application/Jobs/JobService.cs
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - frontend/src/game/battleLog.ts
  - frontend/src/ui/create/flavor.ts
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentRulesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Application/Honour/HonourService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/db/dml/V000000028__convert_characters_to_four_stats.sql
  - frontend/src/ui/character/CharacterScreen.css
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - frontend/src/api/publicData.ts
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - admin/src/content/jobs/JobVo.ts
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Domain/Forge/Socket.cs
  - admin/src/content/shared/stats.ts
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/db/ddl/V000000029__drop_removed_character_stats.sql
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Domain/Characters/DerivedStats.cs
  - backend/EndlessBattle.Domain/Characters/CreateCharacterCommand.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/ui/character/JobPages.css
  - backend/EndlessBattle.Tests/Domain/Pets/PetBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/DerivedStatsTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - backend/EndlessBattle.Domain/Forge/Refine.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/create/CreateScreen.tsx
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Tests/Domain/World/PlaceMonstersTests.cs
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Domain/Rest/Hotel.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/game/jobTexts.ts
  - frontend/src/game/bag.ts
  - backend/EndlessBattle.Domain/Equipment/EquipmentRules.cs
  - backend/EndlessBattle.Tests/Domain/Forge/SocketTests.cs
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - frontend/src/ui/shop/testing.ts
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Tests/Domain/Forge/StoneMergeTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - frontend/src/game/inventory.ts
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Domain/BaseStatsTests.cs
  - frontend/src/ui/character/AbilitiesPage.tsx
  - backend/EndlessBattle.Tests/Domain/Rest/InnTests.cs
  - frontend/src/ui/forge/testing.ts
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Tests/Api/HonourResponseTests.cs
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - backend/db/ddl/V000000027__character_stats_to_four.sql
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - frontend/src/ui/bag/StatsPanel.tsx
  - frontend/src/ui/character/JobDetail.tsx
  - admin/src/report/ReportPage.tsx
  - frontend/src/game/creationDraft.ts
  - backend/EndlessBattle.Domain/Characters/CharacterFactory.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - admin/src/content/monsters/MonsterVo.ts
  - backend/EndlessBattle.Domain/Characters/BaseStats.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReport.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Rest/HotelTests.cs
  - backend/content/skills.json
  - frontend/src/game/honour.ts
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/game/skillOverview.ts
  - frontend/src/api/characterData.ts
  - admin/src/content/monsters/monsterFormValues.ts
  - frontend/src/ui/bag/testing.ts
  - backend/EndlessBattle.Tests/Api/ErrorCodeFormatTests.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Support/TestSkills.cs
  - backend/openapi/EndlessBattle.Api.json
  - admin/src/content/items/testData.ts
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Domain/Progression/LevelUp.cs
  - backend/EndlessBattle.Tests/Content/OfficialItemStatsTests.cs
  - frontend/src/game/stats.ts
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - frontend/src/game/pets.ts
  - backend/EndlessBattle.Tests/Domain/Items/BuffsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/EnhancementJson.cs
  - backend/EndlessBattle.Tests/Domain/Forge/RefineTests.cs
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/content/items.json
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - frontend/src/game/characterScreen.ts
  - frontend/src/game/errorText.ts
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Tests/Application/PetServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - admin/src/content/items/itemLabels.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/game/jobBook.ts
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Application/Admin/Content/ContentRecords.cs
  - backend/EndlessBattle.Api/Endpoints/JobEndpoints.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Support/TestCharacters.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - admin/src/content/monsters/MonsterConverter.ts
tests:
  - frontend/src/api/publicData.test.ts
  - admin/src/report/compare.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/game/jobPages.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/stats.test.ts
  - frontend/src/game/inventory.test.ts
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/shop.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/ui/create/CreateSubmit.test.tsx
  - frontend/src/game/skills.test.ts
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/create/JobBook.test.tsx
  - admin/src/report/ReportPage.test.tsx
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/game/creationDraft.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/errorText.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/honour.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/create/CreateScreen.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/api/skillData.test.ts
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - admin/src/content/jobs/JobListPage.test.tsx
-->

---
### Requirement: Job list carries each job's skills

Each job in `GET /api/jobs` SHALL carry `skills`, the skills the job teaches in the skills content order. Each skill SHALL have its id, name, description, slot type, icon (null when the content has none), maximum level, `level` (the character's current level of that skill, 0 when not learned), its prerequisite (skill id, name and required level, or null) and `levels`, one entry per level from 1 to the maximum, each with that level's detail rows (kind `Trigger`, `Cost`, `Effect` or `Cooldown` and text) exactly as the skill overview builds them (see the `skill-learning` capability). The job list SHALL NOT carry reason codes.

#### Scenario: Skills of 戰士

- **GIVEN** a character with 爆氣 at level 6 and 防禦心得 not learned
- **WHEN** the client requests `GET /api/jobs`
- **THEN** 戰士's skills include 爆氣 with `maxLevel` 10, `level` 6 and 10 `levels`, and 防禦心得 with `level` 0 and prerequisite 爆氣 level 3

#### Scenario: A job never held still lists its skills

- **WHEN** a character who never was a 盜賊 requests `GET /api/jobs`
- **THEN** 盜賊 lists every skill it teaches, each with `level` 0 unless the character learned it

<!-- @trace
source: character-jobs
updated: 2026-12-02
code:
  - tools/assets/src/process.ts
  - frontend/src/assets/character/guild-hall.webp
  - frontend/src/ui/character/testing.ts
  - frontend/src/ui/character/RegistrationCard.tsx
  - frontend/src/assets/character/tier-shield.webp
  - frontend/src/game/jobTexts.ts
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/ui/character/JobChangedPopup.tsx
  - tools/assets/src/preview.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/assets/placeholders/job-seals.svg
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/character/JobRowButton.tsx
  - docs/art/README.md
  - frontend/src/ui/SkillsScreen.tsx
  - frontend/src/render/portraitFigure.ts
  - frontend/src/game/jobPages.ts
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - frontend/src/ui/character/JobDetail.tsx
  - frontend/src/assets/placeholders/job-scenes.svg
  - frontend/src/assets/character/sheet.webp
  - frontend/src/game/skills.ts
  - frontend/src/ui/PortraitFigure.css
  - backend/EndlessBattle.Domain/Equipment/Unequipping.cs
  - frontend/src/ui/character/JobList.tsx
  - frontend/src/assets/character/sheet-top.webp
  - frontend/src/ui/create/JobBook.tsx
  - frontend/src/assets/placeholders/job-backgrounds.svg
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Domain/Equipment/UnequippingTests.cs
  - frontend/src/assets/character/info-frame.webp
  - frontend/src/ui/create/flavor.ts
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/JobPages.css
  - frontend/src/game/characterScreen.ts
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Api/Endpoints/JobEndpoints.cs
  - docs/superpowers/specs/2026-10-21-wog-remake-design.md
  - tools/assets/src/missing.ts
  - backend/EndlessBattle.Application/Jobs/JobService.cs
  - frontend/src/game/skillOverview.ts
  - frontend/src/ui/PortraitFigure.tsx
  - frontend/src/render/contentAssets.ts
  - frontend/src/ui/SkillsScreen.css
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/assets/character/tier-shield-selected.webp
tests:
  - tools/assets/src/missing.test.ts
  - frontend/src/render/contentAssets.test.ts
  - tools/assets/src/process.test.ts
  - frontend/src/ui/SkillsScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/api/skillData.test.ts
  - frontend/src/game/jobPages.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/skills.test.ts
  - tools/assets/src/cli.test.ts
  - frontend/src/test/fixtures.ts
-->