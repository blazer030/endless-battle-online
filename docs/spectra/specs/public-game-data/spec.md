# public-game-data Specification

## Purpose

Public game data is game content that any visitor can read without signing in, such as the job list with its skills and the options offered when creating a character. Each kind of data has its own endpoint under one public prefix, so a screen requests only what it shows and the data can later move to a database without one endpoint gathering unrelated tables.

## Requirements

### Requirement: Public data prefix

Endpoints that serve game data readable without signing in SHALL live under `/api/public/` and SHALL respond without requiring authentication. A request carrying an expired or invalid access token SHALL receive the same public response as a request without a token. Screens SHALL read sex, element, birthplace and job data from these endpoints.

#### Scenario: Reading public data without signing in

- **WHEN** a client requests `GET /api/public/jobs` or `GET /api/public/settings` without an `Authorization` header
- **THEN** the API responds 200 with the data

#### Scenario: Expired token does not block public data

- **WHEN** a client requests `GET /api/public/settings` with an expired access token
- **THEN** the API responds 200 with the same body as a request without a token


<!-- @trace
source: game-api-dto-vo
updated: 2026-11-12
code:
  - backend/EndlessBattle.Api/Program.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/game/creationDraft.ts
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/src/game/skills.ts
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Domain/Items/BuffsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Tests/Domain/Rest/HotelTests.cs
  - frontend/src/ui/App.tsx
  - frontend/src/ui/CharacterScreen.tsx
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/InnEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/SocketTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/RefineTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - frontend/src/ui/CompanionsScreen.tsx
  - backend/EndlessBattle.Domain/Characters/BaseStats.cs
  - backend/EndlessBattle.Tests/Api/ApiHostStartupTests.cs
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - frontend/src/game/missions.ts
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/JobEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - frontend/src/api/publicData.ts
  - frontend/src/api/worldData.ts
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - frontend/src/game/world.ts
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Domain/Progression/ExperienceCurveTests.cs
  - backend/EndlessBattle.Domain/Forge/Socket.cs
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Domain/Rest/Inn.cs
  - backend/EndlessBattle.Tests/Api/MissionEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - backend/EndlessBattle.Domain/World/LevelRange.cs
  - backend/EndlessBattle.Tests/Domain/AdventureSettingsTests.cs
  - frontend/src/ui/ForgePage.tsx
  - backend/EndlessBattle.Domain/Forge/Refine.cs
  - frontend/src/ui/MissionsScreen.tsx
  - frontend/src/ui/WorldPanel.tsx
  - frontend/src/ui/SettingsPanel.tsx
  - backend/EndlessBattle.Domain/Pets/PetCare.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Domain/Battle/EscapeRules.cs
  - backend/EndlessBattle.Tests/Support/ApiClientExtensions.cs
  - backend/EndlessBattle.Domain/Missions/MissionRewards.cs
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - scripts/smoke-compose.sh
  - backend/EndlessBattle.Domain/Jobs/JobChange.cs
  - backend/EndlessBattle.Tests/Domain/Rest/InnTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/DeliveryTests.cs
  - frontend/src/ui/useAdventureLoop.ts
  - backend/EndlessBattle.Domain/Characters/DerivedStats.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleEventsTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Domain/Items/Buffs.cs
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - frontend/src/api/parse.ts
  - frontend/src/ui/MercenaryPage.tsx
  - backend/EndlessBattle.Domain/Pets/PetBattle.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - frontend/src/api/characterData.ts
  - frontend/src/ui/PetsPage.tsx
  - backend/EndlessBattle.Domain/Equipment/EquipmentRules.cs
  - frontend/src/game/stats.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCareTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - frontend/src/ui/BagScreen.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/EnhancementJson.cs
  - backend/EndlessBattle.Domain/World/Recommendation.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Api/Endpoints/ShopEndpoints.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - backend/EndlessBattle.Tests/Support/TestCharacters.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Domain/Economy/DepotRulesTests.cs
  - backend/EndlessBattle.Tests/Api/ContentEndpointsTests.cs
  - frontend/src/game/skillOverview.ts
  - backend/EndlessBattle.Domain/Battle/PotionRules.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Support/TestItems.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - admin/src/report/ReportPage.tsx
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/game/battlePlayback.ts
  - frontend/src/game/publicNames.ts
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Domain/Rest/Hotel.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/RestRulesTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Domain/Characters/CreateCharacterCommand.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Api/Endpoints/ContentEndpoints.cs
  - frontend/src/game/battleLog.ts
  - frontend/src/ui/InnPage.tsx
  - frontend/src/ui/SkillsScreen.tsx
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/DerivedStatsTests.cs
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - frontend/src/ui/bagWidgets.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - scripts/deploy-nas.sh
  - CLAUDE.md
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/game/types.ts
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - frontend/src/ui/create/CreateScreen.tsx
  - frontend/src/game/settings.ts
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentRulesTests.cs
  - backend/EndlessBattle.Domain/Progression/LevelUp.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Domain/Adventure/RestRules.cs
  - frontend/src/game/mercenaries.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - frontend/src/game/refreshSignals.ts
  - backend/EndlessBattle.Domain/Characters/AdventureSettings.cs
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Domain/Characters/CharacterFactory.cs
  - backend/EndlessBattle.Domain/Progression/ExperienceCurve.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
tests:
  - frontend/src/ui/WorldPanel.test.tsx
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/game/stats.test.ts
  - frontend/src/game/refreshSignals.test.ts
  - frontend/src/ui/MissionsScreen.test.tsx
  - frontend/src/ui/SkillsScreen.test.tsx
  - frontend/src/ui/BagScreen.test.tsx
  - frontend/src/ui/InnPage.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/api/parse.test.ts
  - frontend/src/game/creationDraft.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/api/characterData.test.ts
  - frontend/src/ui/CharacterScreen.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/game/world.test.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/SettingsPanel.test.tsx
  - frontend/src/game/settings.test.ts
  - frontend/src/api/worldData.test.ts
  - frontend/src/game/missions.test.ts
  - admin/src/report/compare.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/create/CreateSubmit.test.tsx
  - frontend/src/api/skillData.test.ts
-->

---
### Requirement: Public job list with skills

`GET /api/public/jobs` SHALL return every job in the game content in content order. Each job SHALL carry its id, name, tier, parent job id (null for first-tier jobs), its proficiency requirements as `proficiencyRequirements` (one entry per requirement in the content's order with `jobId`, that job's `name` and the required `level`; empty when the job needs none), stat requirements, its main stat as `mainStat`, its growth as a minimum and maximum for each of `strength`, `intelligence`, `agility`, `spirit`, `maxHealthPoints` and `maxManaPoints`, and `startingHealthPoints` and `startingManaPoints` (null for a job above the first tier). Each job SHALL list the skills its job teaches, in the same order as the skill page lists them (the order of `backend/content/skills.json`); each skill SHALL carry its id, name, description, maximum level, prerequisite (skill id, skill name and required level, or null), and one entry per level with the level number and the effect summary text that the skill page shows for that level.

#### Scenario: Job carries its skills in teaching order

- **WHEN** a client requests `GET /api/public/jobs`
- **THEN** each job lists the skills that `backend/content/job-skills.json` assigns to it, in the same order as the skill page, each with a summary for every level from 1 to its maximum level

##### Example: warrior skills

- **GIVEN** the official content, where `job-6` (戰士) teaches `skill-701` 重斬 and `skill-702` 鐵壁 (each max level 5, no prerequisite)
- **WHEN** a client requests `GET /api/public/jobs`
- **THEN** the `job-6` entry lists 重斬, 鐵壁 in that order, each with prerequisite null and 5 level entries

##### Example: a skill with a prerequisite

- **GIVEN** the test content (`backend/EndlessBattle.Tests/TestContent`), where `berserker` (測試劍士) teaches `advanced-burst` 狂暴爆氣 (max level 5, prerequisite 爆氣 `burst` level 3)
- **WHEN** a client requests `GET /api/public/jobs`
- **THEN** in the `berserker` entry 狂暴爆氣 has `maxLevel` 5, prerequisite `{ "skillId": "burst", "name": "爆氣", "level": 3 }` and 5 level entries

#### Scenario: Level summary matches the skill page

- **WHEN** the job list includes a skill level
- **THEN** that level's summary text equals the summary the skill page shows for the same skill and level

#### Scenario: Job carries its main stat, growth and starting values

- **WHEN** a client requests `GET /api/public/jobs` with the official content
- **THEN** `job-6` (戰士) has `mainStat` `strength`, growth `strength` 2–3, `maxHealthPoints` 40–60 and `maxManaPoints` 2–4, `startingHealthPoints` 350 and `startingManaPoints` 60, and `job-10` (劍士) has `startingHealthPoints` null


<!-- @trace
source: tier-two-mage
updated: 2026-12-19
code:
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageToSkillPointsTests.cs
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Content/SwordsmanSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Content/MinstrelSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - frontend/src/ui/character/testing.ts
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/content/missions.json
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/content/job-skills.json
  - frontend/src/game/jobTexts.ts
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterLandingTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/content/jobs.json
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - README.md
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - backend/EndlessBattle.Tests/Content/MageSkillsTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleArmorSubstitutionTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ShortenCooldownTests.cs
  - backend/content/skills.json
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/content/monster-skills.json
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - admin/src/content/skills/skillEffectRows.ts
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/openapi/EndlessBattle.Api.json
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MageExistingPartsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
tests:
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/jobTexts.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/jobBonus.test.ts
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/skills/SkillConverter.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/game/jobPages.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/api/skillData.test.ts
-->

---
### Requirement: Public character options

`GET /api/public/settings` SHALL return the options used to create and describe a character: sexes and birthplaces, each as a numeric id with a name, in id order. The response SHALL NOT list elements.

#### Scenario: Options are listed with numeric ids

- **WHEN** a client requests `GET /api/public/settings`
- **THEN** the response lists sexes 1 男 and 2 女 and birthplaces 1 中央大陸 to 4 末日王城, and has no `elements`

<!-- @trace
source: remove-character-and-equipment-elements
updated: 2026-12-12
code:
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/DerivedStatsTests.cs
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/assets/title/element-fire.webp
  - admin/src/content/items/ItemConverter.ts
  - frontend/src/game/creationDraft.ts
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - frontend/src/ui/create/art.ts
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - backend/EndlessBattle.Domain/Battle/ElementTable.cs
  - frontend/src/assets/title/element-poison.webp
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Domain/Characters/CharacterFactory.cs
  - frontend/src/api/publicData.ts
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - backend/EndlessBattle.Tests/Support/TestCharacters.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/content/items.json
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - frontend/src/assets/title/element-water.webp
  - frontend/src/assets/title/element-wind.webp
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - admin/src/content/items/ItemVo.ts
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - frontend/src/game/errorText.ts
  - backend/EndlessBattle.Tests/Support/TestItems.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - admin/src/content/items/itemFormValues.ts
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/create/CreateScreen.css
  - docs/art/README.md
  - admin/src/content/items/ItemFormModal.tsx
  - frontend/src/game/characterScreen.ts
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - backend/EndlessBattle.Tests/Api/ErrorCodeFormatTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/db/ddl/V000000035__drop_character_element.sql
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Domain/Characters/CharacterOptions.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/api/characterData.ts
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - frontend/src/assets/title/element-wood.webp
  - frontend/src/game/creationOptions.ts
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - frontend/src/ui/character/testing.ts
  - frontend/src/ui/create/CreateScreen.tsx
  - backend/EndlessBattle.Application/Balance/JobAbilitiesService.cs
  - frontend/src/ui/character/RegistrationCard.tsx
  - frontend/src/ui/create/flavor.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleElementTests.cs
  - backend/EndlessBattle.Tests/Support/ApiClientExtensions.cs
  - backend/EndlessBattle.Domain/Characters/CreateCharacterCommand.cs
  - frontend/src/assets/title/element-earth.webp
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
tests:
  - frontend/src/game/creationDraft.test.ts
  - frontend/src/game/errorText.test.ts
  - frontend/src/ui/create/CreateScreen.test.tsx
  - frontend/src/api/publicData.test.ts
  - frontend/src/test/fixtures.ts
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/api/client.test.ts
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/ui/create/CreateSubmit.test.tsx
  - frontend/src/api/characterData.test.ts
  - frontend/src/game/characterScreen.test.ts
-->