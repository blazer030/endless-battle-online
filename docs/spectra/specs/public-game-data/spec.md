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
  - backend/EndlessBattle.Tests/Support/TestCharacters.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/game/battleEvents.ts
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

- **GIVEN** content where `job-6` (戰士) teaches `skill-701` 重斬 and `skill-702` 鐵壁 (each max level 5, no prerequisite)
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

- **GIVEN** content in which `job-6` (戰士) is a first-tier job with the values below and `job-10` (劍士) is a second-tier job
- **WHEN** a client requests `GET /api/public/jobs`
- **THEN** `job-6` (戰士) has `mainStat` `strength`, growth `strength` 2–3, `maxHealthPoints` 40–60 and `maxManaPoints` 2–4, `startingHealthPoints` 350 and `startingManaPoints` 60, and `job-10` (劍士) has `startingHealthPoints` null


<!-- @trace
source: rule-specs-without-content
updated: 2026-12-26
code:
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - DESIGN.md
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/RefineTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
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

---
### Requirement: Public job data for the information page

`GET /api/public/info/jobs` SHALL return, without a token, every job in the game content in content order, with everything the job section of the information page (capability `info-page`) shows. Each job SHALL carry its `id`, `name`, `tier`, `statRequirements` (each with `stat` and `minimum`), `proficiencyRequirements` (one entry per requirement in the content's order with `jobId`, that job's `name` and the required `level`; empty when the job needs none), `mainStat`, its `growth` as a minimum and maximum for each of `strength`, `intelligence`, `agility`, `spirit`, `maxHealthPoints` and `maxManaPoints`, `startingHealthPoints` and `startingManaPoints` (null for a job above the first tier), and its `bonuses`. Each job SHALL also carry `damage` with `physicalWeights` and `magicWeights` (each with `strength`, `intelligence`, `agility` and `spirit`, 0 for a stat the job does not use), `stability` and `normalAttack`; `combatWeights` with the same four numbers for each of `physicalArmor`, `magicArmor`, `hit`, `evasion`, `physicalCritical`, `magicCritical`, `physicalCriticalResistance`, `magicCriticalResistance`, `magicResistance` and `statusResistance`; `criticalDamage` with `physical` and `magic`; `proficiencyLevelCosts`, the proficiency needed for each of the five levels; and `proficiencyLevelBonuses`, one entry per bonus with `level`, `target`, `kind` and `value`.

Each job SHALL carry `skills`: the skills the job teaches in the same order as the skill page lists them, followed by its mastery skill when it has one. Each skill SHALL carry `id`, `name`, `type`, `description`, `icon`, `maxLevel`, `mastery` (true only for the mastery skill) and `levels`, one entry per level from 1 to the maximum with `level`, `money` (the cost of learning that level) and `rows` — the same information rows, each with `kind` and `text`, that the signed-in skill page returns for that skill and level.

The response SHALL NOT carry texts computed from the numbers (formulas, condition lines or totals). `GET /api/public/jobs` SHALL be unchanged.

#### Scenario: Readable without a token

- **WHEN** a client without a token requests `GET /api/public/info/jobs`
- **THEN** the response is 200 with one entry per job in content order

#### Scenario: A job carries what the page computes from

- **GIVEN** the test content, with a job whose physical weights are strength 1.2 and agility 0.4, whose magic weights are intelligence 0.6, whose stability is 75, whose proficiency level costs are 100, 200, 400, 800 and 1600 and whose level bonuses include strength +10 at level 5
- **WHEN** a client requests `GET /api/public/info/jobs`
- **THEN** that job has `damage.physicalWeights` `{ "strength": 1.2, "intelligence": 0, "agility": 0.4, "spirit": 0 }`, `damage.magicWeights.intelligence` 0.6, `damage.stability` 75, `proficiencyLevelCosts` `[100, 200, 400, 800, 1600]` and a `proficiencyLevelBonuses` entry with level 5, target strength and value 10

#### Scenario: Requirements carry the job's name

- **GIVEN** the test content, with a job that requires level 3 of another job
- **WHEN** a client requests `GET /api/public/info/jobs`
- **THEN** that job's `proficiencyRequirements` has one entry with the other job's id, its name and level 3, and a job with no requirement has an empty list

#### Scenario: Skills end with the mastery skill

- **GIVEN** the test content, with a job that teaches two skills and has a mastery skill
- **WHEN** a client requests `GET /api/public/info/jobs`
- **THEN** that job's `skills` has three entries, the two taught skills in the skill page's order with `mastery` false and then the mastery skill with `mastery` true

#### Scenario: Skill levels carry the cost and the information rows

- **GIVEN** the test content, with a taught skill of 5 levels
- **WHEN** a client requests `GET /api/public/info/jobs`
- **THEN** the skill has 5 level entries, each with the money that level costs and the same rows as the signed-in skill page returns for that skill and level

#### Scenario: The creation job list is unchanged

- **WHEN** a client requests `GET /api/public/jobs`
- **THEN** the response has the same fields as before this endpoint was added

<!-- @trace
source: info-page-jobs
updated: 2026-12-27
code:
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - frontend/src/game/forgeRecipes.ts
  - frontend/package.json
  - frontend/.prettierignore
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Application/Missions/CompletedMissions.cs
  - backend/EndlessBattle.Tests/Infrastructure/RefineStoneRecipeContentTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - scripts/check-test-rules.sh
  - backend/EndlessBattle.Tests/TestContent/recipes.json
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - frontend/src/ui/info/SegmentedSwitch.tsx
  - frontend/src/ui/shop/ShopInterior.css
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - frontend/src/ui/kit/StatTag.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - frontend/src/ui/kit/TopBar.stories.tsx
  - backend/EndlessBattle.Tests/Domain/Forge/SynthesisTests.cs
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - backend/EndlessBattle.Domain/Items/Recipe.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - admin/src/content/jobs/JobVo.ts
  - frontend/src/ui/kit/MoneyPill.stories.tsx
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterTargetTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillValueNamesTests.cs
  - backend/EndlessBattle.Domain/Characters/StatBreakdown.cs
  - frontend/src/ui/info/info.css
  - frontend/src/api/characterData.ts
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/kit/Tabs.stories.tsx
  - frontend/src/ui/kit/BackButton.tsx
  - frontend/src/game/stageModel.ts
  - docs/art/prompts/demo/RefineStones.md
  - backend/EndlessBattle.Tests/Content/MagicKingdomTables.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - frontend/src/ui/kit/Panel.stories.tsx
  - frontend/src/game/statBreakdown.ts
  - frontend/src/ui/info/sex.ts
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - frontend/src/game/battleSprites.ts
  - frontend/src/api/forgeData.ts
  - frontend/src/ui/adventure/useMissionPlaque.ts
  - backend/EndlessBattle.Tests/Application/MercenaryServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Content/FileContentDraftStore.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPremiseTests.cs
  - frontend/src/game/forgeCards.ts
  - backend/EndlessBattle.Tests/Support/HonourExampleContent.cs
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - frontend/src/ui/info/PhrasedText.tsx
  - backend/EndlessBattle.Tests/Content/DoomKingdomStructureTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/RefineStoneRecipesTests.cs
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Content/MagicKingdomMonstersTests.cs
  - scripts/test-rules.tsv
  - frontend/src/ui/info/useInfoRoute.ts
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - tools/content-sheet/src/testing/paths.ts
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ActionFinishTests.cs
  - frontend/src/ui/kit/Slider.tsx
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Content/HexerJobTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CodecRoundTrip.cs
  - admin/src/content/items/itemsOfEveryShape.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterCodecTests.cs
  - backend/EndlessBattle.Tests/Content/DoomKingdomSkillPartsTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - frontend/src/ui/kit/classes.ts
  - tools/content-sheet/src/testing/sampleContent.ts
  - backend/EndlessBattle.Tests/Domain/Jobs/JobDamageDominantAttackKindTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/World/ItemSources.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/EquipmentDropsTests.cs
  - backend/EndlessBattle.Tests/Content/CentralContinentMonstersTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/NextHitTests.cs
  - backend/EndlessBattle.Tests/Support/AdminContentDirectories.cs
  - frontend/.storybook/preview.tsx
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - frontend/src/game/forge.ts
  - frontend/src/game/forgeResults.ts
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - docs/art/prompts/demo/AssetsJBg.md
  - backend/EndlessBattle.Domain/Content/CombatWeights.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - frontend/src/ui/kit/LevelTag.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminWorldTests.cs
  - backend/EndlessBattle.Application/Forge/ForgeListService.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Infrastructure/Content/MissionSummaryCodec.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminContentEndpoints.cs
  - backend/EndlessBattle.Tests/Content/MageSkillsTests.cs
  - frontend/src/ui/info/JobDetail.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/AttackSkillIdTests.cs
  - frontend/src/ui/character/JobList.tsx
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Tests/Content/AssassinSkillsTests.cs
  - frontend/src/game/infoJobPage.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/EquipmentDropTests.cs
  - frontend/src/game/infoJobs.ts
  - frontend/src/game/infoPath.ts
  - frontend/src/ui/adventure/AdventureStage.css
  - backend/EndlessBattle.Tests/Infrastructure/MonsterCodecTests.cs
  - frontend/src/ui/character/CharacterScreen.css
  - backend/EndlessBattle.Tests/Domain/Battle/StackingStatChangeTests.cs
  - frontend/eslint.config.js
  - frontend/src/game/skillEffectTable.ts
  - backend/content/recipes.json
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/render/skillEffects/shapes.ts
  - frontend/src/ui/info/JobCard.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - frontend/src/ui/adventure/EffectLayer.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Tests/Application/ContentRecordServiceTests.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/game/inventory.ts
  - frontend/src/ui/adventure/AdventurePet.css
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - frontend/src/ui/kit/PanelButton.stories.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/EndlessBattle.Tests/Content/WildFrontierStructureTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterPhysicalStrikeTests.cs
  - frontend/src/game/jobPages.ts
  - frontend/src/game/skillEffects.ts
  - frontend/src/ui/shop/ShopInterior.tsx
  - frontend/src/game/monsterPose.ts
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminOpenApiTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - backend/EndlessBattle.Tests/Application/JobAbilitiesServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/ContentFileFormatterTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/assets/content-manifest.json
  - frontend/src/render/skillEffects/magic.ts
  - frontend/src/ui/kit/StatTag.stories.tsx
  - frontend/src/game/battlePlayback.ts
  - frontend/tsconfig.app.json
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/content/jobs.json
  - frontend/src/api/infoData.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/World/ItemSourcesTests.cs
  - frontend/src/ui/forge/ForgeCard.tsx
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - frontend/src/ui/create/JobBook.css
  - backend/EndlessBattle.Tests/Infrastructure/ItemCodecTests.cs
  - frontend/src/ui/info/SkillRow.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Content/KnightSkillsTests.cs
  - frontend/.storybook/storybook.lock
  - frontend/src/ui/adventure/AdventurePet.tsx
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsBattleTests.cs
  - backend/EndlessBattle.Tests/Content/TamerSkillScenarioTests.cs
  - frontend/src/game/missionPlaque.ts
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminDraftEndpoints.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterMagicDrainTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/game/statDetail.ts
  - CLAUDE.md
  - frontend/src/ui/kit/ProgressBar.stories.tsx
  - backend/EndlessBattle.Tests/Content/OfficialLiberationContentTests.cs
  - frontend/src/ui/forge/ForgeScreen.tsx
  - backend/EndlessBattle.Tests/Content/RestrictedZoneStructureTests.cs
  - backend/EndlessBattle.Tests/Content/CentralContinentTables.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Application/Inventory/EquipmentBonusLoader.cs
  - backend/EndlessBattle.Tests/Content/ItemTableTests.cs
  - frontend/src/api/adventureData.ts
  - frontend/src/ui/info/GrowthTable.tsx
  - frontend/src/ui/shop/ShopScreen.tsx
  - backend/EndlessBattle.Tests/Api/ActiveMissionsResponseTests.cs
  - frontend/src/ui/info/InfoTag.tsx
  - admin/src/content/jobs/testData.ts
  - frontend/src/ui/kit/LevelRow.stories.tsx
  - frontend/src/ui/kit/RequirementTag.tsx
  - frontend/src/ui/kit/BackButton.stories.tsx
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ContentRecordService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveTests.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Tests/Api/ForgeSourcesEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsTests.cs
  - backend/EndlessBattle.Tests/Content/HexerSkillsTests.cs
  - frontend/src/ui/adventure/MissionPlaque.css
  - frontend/src/assets/ui/grain.webp
  - backend/EndlessBattle.Application/Jobs/InfoJobService.cs
  - backend/EndlessBattle.Application/Skills/EquippedSkills.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - frontend/src/ui/adventure/useEffectMotion.ts
  - frontend/src/ui/forge/ForgePage.css
  - frontend/vite.config.ts
  - frontend/src/ui/kit/Amount.tsx
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - frontend/src/ui/info/useInfoJobs.ts
  - frontend/src/ui/kit/Button.tsx
  - frontend/src/ui/kit/PanelButton.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveSettlementTests.cs
  - frontend/src/ui/kit/Panel.tsx
  - backend/EndlessBattle.Tests/Infrastructure/UnreadableContentTests.cs
  - backend/EndlessBattle.Tests/Content/MinstrelSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/RefineTests.cs
  - frontend/src/render/skillEffects/support.ts
  - admin/src/content/skills/skillsOfEveryShape.ts
  - admin/src/content/skills/partSkills.ts
  - frontend/src/render/skillEffects/index.ts
  - frontend/src/ui/kit/RoundButton.tsx
  - backend/EndlessBattle.Tests/Content/UnusedMaterialsTests.cs
  - backend/EndlessBattle.Tests/Content/TamerReviveBattleTests.cs
  - frontend/src/game/petPose.ts
  - frontend/src/ui/honour/HonourScreen.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/game/jobTexts.ts
  - docs/art/prompts/demo/UiKit.md
  - backend/EndlessBattle.Tests/Content/CompanionTableTests.cs
  - backend/EndlessBattle.Tests/Content/OldPlaceDrops.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetAssistTests.cs
  - frontend/src/ui/forge/RecipeCard.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanJobTests.cs
  - backend/EndlessBattle.Tests/Content/RestrictedZoneSkillPartsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleReflectTests.cs
  - backend/EndlessBattle.Tests/Api/MapOfflineReportTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - frontend/src/game/itemSources.ts
  - frontend/src/ui/adventure/DamageNumbers.tsx
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Content/WildFrontierSkillPartsTests.cs
  - frontend/src/render/skillEffects/colors.ts
  - frontend/src/game/damagePushes.ts
  - backend/EndlessBattle.Tests/Content/OfficialItemStatsTests.cs
  - frontend/src/ui/info/JobArt.tsx
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs
  - frontend/src/ui/forge/testing.ts
  - frontend/src/ui/kit/Button.stories.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/render/skillEffects/physical.ts
  - frontend/src/api/client.ts
  - frontend/src/ui/adventure/renderAdventure.tsx
  - frontend/src/ui/forge/RefineCard.tsx
  - backend/EndlessBattle.Tests/Content/HexerSkillsBattleTests.cs
  - scripts/check.sh
  - frontend/src/ui/kit/kit.css
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Infrastructure/RemovedPlaceAndItemFieldsTests.cs
  - frontend/src/ui/kit/RoundButton.stories.tsx
  - backend/EndlessBattle.Tests/Content/TierTwoTamerContentTests.cs
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - frontend/src/ui/adventure/AdventureScreen.css
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Application/Missions/MissionBoardReader.cs
  - frontend/src/ui/forge/SourceList.tsx
  - backend/EndlessBattle.Tests/Content/TamerSkillsBattleTests.cs
  - frontend/pnpm-workspace.yaml
  - frontend/src/motion/timings.ts
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Application/Content/IGameContent.cs
  - admin/src/api/request.ts
  - backend/EndlessBattle.Application/World/WorldService.cs
  - frontend/src/ui/kit/ProgressBar.tsx
  - backend/EndlessBattle.Domain/Forge/RefineStoneRecipes.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/adventure/AdventureStage.tsx
  - frontend/src/render/skillEffects/brush.ts
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - frontend/src/ui/adventure/AdventureMap.tsx
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RandomElementTests.cs
  - frontend/src/game/bagStats.ts
  - frontend/Dockerfile
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Tests/TestContent/missions.json
  - scripts/check_nine_slice.py
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - backend/EndlessBattle.Application/Missions/ActiveMissionsReader.cs
  - backend/EndlessBattle.Tests/Content/SkillPartText.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/EndlessBattle.Tests/Content/MagicKingdomSkillsBattleTests.cs
  - backend/EndlessBattle.Tests/Content/FighterSkillsTests.cs
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - frontend/src/ui/info/classes.ts
  - frontend/src/ui/adventure/SkillEffects.stories.tsx
  - backend/EndlessBattle.Tests/Content/MonsterRosterTests.cs
  - frontend/src/ui/kit/StoryStage.tsx
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentCreateTests.cs
  - frontend/src/ui/info/InfoHeader.tsx
  - backend/EndlessBattle.Tests/Support/DeliveryMissionContent.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleExecuteTests.cs
  - frontend/src/ui/kit/LevelRow.tsx
  - frontend/src/ui/adventure/BattleSpriteFigure.tsx
  - backend/EndlessBattle.Tests/Support/TestJobs.cs
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - frontend/src/ui/App.tsx
  - frontend/src/ui/kit/MoneyPill.tsx
  - frontend/src/ui/info/InfoPage.tsx
  - frontend/src/ui/info/InfoWindow.tsx
  - backend/EndlessBattle.Domain/Forge/Synthesis.cs
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - frontend/src/ui/forge/RecipeCards.tsx
  - frontend/src/ui/kit/TopBar.tsx
  - backend/EndlessBattle.Tests/Api/HonourResponseTests.cs
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - frontend/.storybook/main.ts
  - frontend/src/ui/kit/LevelTag.stories.tsx
  - DESIGN.md
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterSkillPartsTests.cs
  - backend/EndlessBattle.Tests/Content/SwordsmanSkillsTests.cs
  - frontend/src/ui/info/JobSection.tsx
  - frontend/src/ui/shop/MenuPage.tsx
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentUpdateTests.cs
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/adventure/useStageMarks.ts
  - backend/EndlessBattle.Tests/Domain/Jobs/ReachedLevelBonusesTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/WorldCodecTests.cs
  - admin/src/report/jobAbilities.ts
  - frontend/src/ui/kit/Tabs.tsx
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - frontend/src/game/missions.ts
  - backend/EndlessBattle.Tests/Support/HighestRandom.cs
  - frontend/src/ui/kit/RequirementTag.stories.tsx
  - frontend/src/api/schema.ts
tests:
  - frontend/src/ui/info/InfoPage.test.tsx
  - admin/src/content/shared/invalidDraft.test.tsx
  - frontend/src/ui/adventure/EffectLayer.test.tsx
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/game/infoJobPage.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/game/monsterPose.test.ts
  - frontend/src/ui/kit/RequirementTag.test.tsx
  - frontend/src/ui/kit/Panel.test.tsx
  - frontend/src/game/infoPath.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/ui/kit/BackButton.test.tsx
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/kit/LevelRow.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/shop/ShopMenu.test.tsx
  - frontend/src/ui/App.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/ui/forge/ForgeSources.test.tsx
  - frontend/src/ui/kit/ProgressBar.test.tsx
  - frontend/src/game/battleSprites.test.ts
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/theme.test.ts
  - frontend/src/api/infoData.test.ts
  - frontend/src/render/contentAssets.test.ts
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/game/skillEffects.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/api/characterData.test.ts
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/ui/create/JobBook.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/statDetail.test.ts
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - tools/content-sheet/src/contentFile.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/test/honourContent.ts
  - frontend/src/game/itemSources.test.ts
  - frontend/src/ui/kit/PanelButton.test.tsx
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/ui/kit/RoundButton.test.tsx
  - frontend/src/ui/kit/Button.test.tsx
  - frontend/src/test/setup.ts
  - frontend/src/ui/companions/HallPage.test.tsx
  - frontend/src/api/forgeData.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/game/jobPages.test.ts
  - tools/content-sheet/src/cli.test.ts
  - admin/src/test/officialContent.ts
  - frontend/src/game/stageEffects.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - admin/src/content/jobs/JobListPage.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/missionPlaque.test.ts
  - frontend/src/game/petPose.test.ts
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/ui/kit/MoneyPill.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/ui/kit/Tabs.test.tsx
-->

---
### Requirement: Public monster data for the information page

`GET /api/public/info/monsters` SHALL return, without a token, everything the monster section of the information page (capability `info-page`) shows, as one object with `areas`, `places` and `monsters`. Every number in it SHALL be computed by the same domain rules the game uses when the monster is met (capabilities `monster-levels`, `monster-experience`, `monster-skills`, `equipment-drops`); the response SHALL NOT leave any of those rules for the client to apply.

`areas` SHALL list the public areas in content order, each with `id` and `name`. An area is public unless its content record has `published` set to false; an area without the field is public. The flag SHALL only decide what the public information data lists and SHALL NOT change where a character can travel, fight or liberate. `places` SHALL list the places of the public areas, ordered by area and then by the place's position in its area, each with `id`, `name`, `areaId`, `subPlaces` (the names of its sub-places), `stars` and `drops`. A place's `stars` SHALL have one entry per star level of its area, each with `stars`, `minimumLevel` and `maximumLevel` — the place's recommended levels plus that star level's level bonus. A place's `drops` SHALL list the place's own drops in content order, each with `itemId`, `itemName`, `denominator`, `minimumMonsterLevel` and `maximumMonsterLevel` (null when the drop has no such limit).

`monsters` SHALL list every monster that has an encounter row in a public place and no other monster, ordered by place and then by the number in the monster id. Each SHALL carry `id`, `name`, `element`, `elementName`, `rarity`, `placeId`, `subPlaces` (the names of the sub-places its encounter rows name; empty when a row covers the whole place or the rows together name every sub-place), `drops` and `stars`. A monster's `drops` SHALL list its own drops in content order, each with `itemId`, `itemName`, `denominator`, `minimumMonsterLevel` and `maximumMonsterLevel` (null when the drop has no such limit).

A `denominator` SHALL be the denominator the drop roll uses for a player's own battle: the drop's rarity times 0.9 rounded down, and 1 when that is below 1. The drop roll and this response SHALL take it from the same domain function.

A monster's `stars` SHALL have one entry per star level of its area at which the monster is met — from the lowest `minimumStars` of its encounter rows in that place up to the area's highest star level — each with `stars`, `minimumLevel`, `maximumLevel`, `minimum`, `maximum` and `skills`. The levels SHALL be the lowest and highest level of the monster's encounter rows that are met at that star level (rows whose `minimumStars` is not above it) plus the star level's level bonus. `minimum` and `maximum` SHALL each carry the monster at that level: `healthPoints`, `manaPoints`, `physicalDamage`, `magicDamage`, `physicalArmor`, `magicArmor`, `strength`, `intelligence`, `agility`, `spirit`, `experience` (for a defeat, including the area's and the star level's experience multipliers) and `money`. `skills` SHALL list the monster's skills in content order, each with `id`, `name`, `rate` (its activation rate), `level` (the skill level the monster uses at `minimumLevel`) and `rows` — the same information rows, each with `kind` and `text`, that the skill page gives for that skill at that level.

#### Scenario: Readable without a token

- **WHEN** a client without a token requests `GET /api/public/info/monsters`
- **THEN** the response is 200 with `areas`, `places` and `monsters`

#### Scenario: Unpublished areas are left out

- **GIVEN** content with the areas `central` and `hidden`, where `hidden` has `published` false, each with one place and one monster met there
- **WHEN** a client requests `GET /api/public/info/monsters`
- **THEN** `areas` holds only `central`, `places` holds only the place of `central`, and `monsters` holds only the monster met there

#### Scenario: An area without the flag is public

- **GIVEN** content with the areas `central` and `restricted`, neither with a `published` field, each with one place and one monster met there
- **WHEN** a client requests `GET /api/public/info/monsters`
- **THEN** `areas` holds both areas in content order and `monsters` holds both monsters

#### Scenario: A monster that is met nowhere is left out

- **GIVEN** content with a monster that no encounter row names
- **WHEN** a client requests `GET /api/public/info/monsters`
- **THEN** `monsters` does not contain it

#### Scenario: Levels and numbers per star level

- **GIVEN** an area with an experience multiplier of 1 whose star levels are level bonus 0 with experience multiplier 1 and level bonus 12 with experience multiplier 1.2, and a monster with 100 health points, 50 experience and 20 money at level 1 whose encounter rows in a place of that area span levels 3 to 4
- **WHEN** a client requests `GET /api/public/info/monsters`
- **THEN** the monster's `stars` are as in the example

##### Example: the monster at each star level

| stars | minimumLevel | maximumLevel | minimum.healthPoints | maximum.healthPoints | minimum.experience | maximum.experience | minimum.money | maximum.money |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 3 | 4 | 110 | 116 | 55 | 58 | 22 | 23 |
| 2 | 15 | 16 | 198 | 208 | 119 | 125 | 40 | 42 |

#### Scenario: Encounter rows are merged

- **GIVEN** a monster with one encounter row for sub-place 1 at levels 1 to 2 and another for sub-place 2 at levels 2 to 3, in a place with three sub-places named 甲, 乙 and 丙
- **WHEN** a client requests `GET /api/public/info/monsters`
- **THEN** the monster's first star level has `minimumLevel` 1 and `maximumLevel` 3, and its `subPlaces` are 甲 and 乙

#### Scenario: A monster met in the whole place names no sub-place

- **GIVEN** a monster whose encounter row names no sub-place
- **WHEN** a client requests `GET /api/public/info/monsters`
- **THEN** its `subPlaces` is empty

#### Scenario: Skill level follows the monster's level

- **GIVEN** the area of the earlier scenario, and a monster met at levels 3 to 4 with a skill configured at level 1 and an activation rate of 15, whose skill has at least two levels
- **WHEN** a client requests `GET /api/public/info/monsters`
- **THEN** the skill has `rate` 15 at both star levels, `level` 1 with the rows of level 1 at star level 1, and `level` 2 with the rows of level 2 at star level 2

#### Scenario: Drop denominators

- **WHEN** a client requests `GET /api/public/info/monsters` for content whose drops have the rarities in the example
- **THEN** each drop carries the denominator in the example and the item's name

##### Example: rarity to denominator

| dropRarity | denominator |
| --- | --- |
| 1 | 1 |
| 4 | 3 |
| 112 | 100 |
| 1440 | 1296 |

#### Scenario: Place drops are listed with the place

- **GIVEN** a place with a drop of item 甲 at rarity 112 and a monster met there with a drop of item 乙 at rarity 4
- **WHEN** a client requests `GET /api/public/info/monsters`
- **THEN** the place's `drops` holds 甲 with denominator 100 and the monster's `drops` holds only 乙 with denominator 3

#### Scenario: The job data is unchanged

- **WHEN** a client requests `GET /api/public/info/jobs`
- **THEN** the response is the same as before this endpoint existed






<!-- @trace
source: area-publish-flag
updated: 2026-12-28
code:
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/character/CharacterScreen.tsx
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - tools/content-sheet/src/tables.ts
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - admin/src/content/world/WorldConverter.ts
  - frontend/src/ui/kit/ListRow.tsx
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - frontend/src/game/characterScreen.ts
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Api/InfoGuideEndpointsTests.cs
  - backend/EndlessBattle.Tests/Support/EditedTestContent.cs
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Application/World/InfoWorld.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - frontend/src/game/characterSkills.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Battle/OpponentCriticalDamageTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleGuaranteedStrikeTests.cs
  - backend/EndlessBattle.Tests/Api/InfoMonsterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - frontend/src/ui/character/SkillsPage.tsx
  - admin/src/content/world/AreaListPage.tsx
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/game/infoGuidePage.ts
  - admin/src/content/world/WorldVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - admin/src/content/world/testData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - backend/EndlessBattle.Tests/Api/InfoItemEndpointsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AreaPublishedContentTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminWorldTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
tests:
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/characterSkills.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/ui/character/CharacterSkills.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - admin/src/content/world/WorldPages.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
-->

---

#### Scenario: A monster met from star level 3

- **GIVEN** an area with 5 star levels and a monster whose only encounter row in a public place has `minimumStars` 3
- **WHEN** the monster data is requested
- **THEN** the monster's `stars` has the entries of star levels 3, 4 and 5 and no other

#### Scenario: Rows that start at different star levels

- **GIVEN** an area whose star levels all have level bonus 0, and a monster with one encounter row at levels 2 to 4 with `minimumStars` 1 and another at levels 8 to 9 with `minimumStars` 2 in the same place
- **WHEN** the monster data is requested
- **THEN** the entry of star level 1 has levels 2 to 4 and the entry of star level 2 has levels 2 to 9

#### Scenario: An area with two star levels

- **GIVEN** a public area with 2 star levels
- **WHEN** the monster data is requested
- **THEN** every place and every monster of that area has at most the entries of star levels 1 and 2

#### Scenario: A place drop with a level limit

- **GIVEN** a public place that lists a drop limited to monster levels 10 and above
- **WHEN** the monster data is requested
- **THEN** that drop has `minimumMonsterLevel` 10 and `maximumMonsterLevel` null

---
### Requirement: Public item data for the information page

`GET /api/public/info/items` SHALL return, without a token, an object with `items`: the public items, ordered by category (weapon, head, body, hand, foot, accessory, consumable, stone, refine stone, material, medal, key) and then by content order, with everything the item section of the information page (capability `info-page`) shows.

An item is obtainable when any of the following holds, applied repeatedly until nothing more is added: the shop sells it; a place of a public area lists it as a drop or a monster met in a public place drops it; it is the result of a content recipe; it is the result of an honour exchange; it is a stone with a box class of 1 or more and some stone box is obtainable; it is a refine stone and a refine box whose amount equals its level is obtainable; or it is the result of a derived refine-stone recipe whose materials are all obtainable. The public items SHALL be the obtainable items, the materials of content recipes and the costs of honour exchanges, and no other item. Public areas are those of capability `public-game-data` requirement "Public monster data for the information page".

Each item SHALL carry `id`, `name`, `category`, `price`, `sellPrice` (what the shop pays for one, null when the shop does not buy it), `bonus`, `requires`, `holes`, `refineMax`, `supplyHealthPoints`, `supplyManaPoints`, `consumable`, `amount`, `elixir`, `stone`, `refineLevel`, `refineRanges`, `eggPlaceName` and `weaponSkill` (null, or `skillId`, `name`, `level`, `rate` and the information `rows` of that skill at that level), with the same meaning these fields have in the signed-in item responses.

Each item SHALL carry `sources`: `shop` (`level` and `price`, null when the shop does not sell it); `monsterDrops`, one entry per public monster that drops it with `monsterId`, `monsterName`, `placeName` and `denominator`, from the lowest denominator to the highest; `placeDrops`, one entry per public place that lists it with `placeId`, `placeName`, `areaId`, `areaName` and `denominator`, from the lowest denominator to the highest; `recipes`, the recipes that make it — content recipes first, then derived refine-stone recipes whose materials are all obtainable — each with `id`, `resultQuantity`, `successRate`, `cost`, `materials` (`itemId` and `quantity`) and `requiredMissionTitle` (the title of the mission the recipe requires, null when it requires none or is a derived recipe); `honour`, the honour exchanges that give it, each with `quantity` and `cost` (`itemId` and `quantity`); `boxes`, the `itemId` of each obtainable box that can give it; and `unreleasedDrop`, true only when every other source is empty and a place or monster outside the public areas drops it. A `denominator` SHALL be the one defined for the monster data.

Each item SHALL carry `usedIn`: the ids of the public items that a recipe makes from it, without repeats, in content order.

#### Scenario: Readable without a token

- **WHEN** a client without a token requests `GET /api/public/info/items`
- **THEN** the response is 200 with `items`

#### Scenario: Which items are public

- **GIVEN** content with the items of the example and nothing else that gives them
- **WHEN** a client requests `GET /api/public/info/items`
- **THEN** each item is listed or left out as in the example

##### Example: public or not

| Item | In the content | Listed |
| --- | --- | --- |
| 木刀 | sold by the shop | yes |
| 獸皮 | dropped by a monster met in a public place | yes |
| 祕境之牙 | dropped only by a monster met in an area whose `published` is false | no |
| 鐵劍 | result of a content recipe from 鐵礦 | yes |
| 鐵礦 | material of that recipe, no source of its own | yes |
| 勳章劍 | result of an honour exchange costing 銅勳章 | yes |
| 銅勳章 | cost of that exchange, no source of its own | yes |
| 古老之盾 | no source, not a material, not a cost | no |

#### Scenario: Boxes and derived recipes

- **GIVEN** a refine box of amount 1 sold by the shop, a refine stone 白精鍊石LV1 of level 1 and 白精鍊石LV2 of the same kind at level 2, neither with any other source, and a refine stone 黑精鍊石LV2 of another kind with no level 1 stone
- **WHEN** a client requests `GET /api/public/info/items`
- **THEN** 白精鍊石LV1 is listed with the box in `sources.boxes`, 白精鍊石LV2 is listed with a recipe of two 白精鍊石LV1 at success rate 100 and cost 0, and 黑精鍊石LV2 is not listed

#### Scenario: Sources of an item

- **GIVEN** an item sold by the shop at shop level 3 for 200, listed as a drop of rarity 112 by a public place 中央平原 of 中央大陸, and dropped at rarity 4 by 史萊姆 met in 中央平原
- **WHEN** a client requests `GET /api/public/info/items`
- **THEN** the item has `price` 200, `sellPrice` 100, `sources.shop` with level 3 and price 200, one `placeDrops` entry for 中央平原 of 中央大陸 with denominator 100, one `monsterDrops` entry for 史萊姆 at 中央平原 with denominator 3, and `unreleasedDrop` false

#### Scenario: An item that only unreleased places drop

- **GIVEN** an item that is the material of a content recipe and is dropped only by a monster met in an area whose `published` is false
- **WHEN** a client requests `GET /api/public/info/items`
- **THEN** the item is listed with empty `monsterDrops` and `placeDrops` and `unreleasedDrop` true

#### Scenario: A medal has no sell price

- **GIVEN** a public item of category medal
- **WHEN** a client requests `GET /api/public/info/items`
- **THEN** its `sellPrice` is null

#### Scenario: What an item is used for

- **GIVEN** 鐵礦, which is a material of the recipes of 鐵劍 and 鐵盾, both public
- **WHEN** a client requests `GET /api/public/info/items`
- **THEN** the `usedIn` of 鐵礦 holds the ids of 鐵劍 and 鐵盾

#### Scenario: A weapon skill carries its rows

- **GIVEN** a public weapon with a weapon skill at level 2 and rate 10
- **WHEN** a client requests `GET /api/public/info/items`
- **THEN** its `weaponSkill` has that level and rate, the skill's name, and the rows the skill page gives for that skill at level 2






<!-- @trace
source: area-publish-flag
updated: 2026-12-28
code:
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/character/CharacterScreen.tsx
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - tools/content-sheet/src/tables.ts
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - admin/src/content/world/WorldConverter.ts
  - frontend/src/ui/kit/ListRow.tsx
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - frontend/src/game/characterScreen.ts
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Api/InfoGuideEndpointsTests.cs
  - backend/EndlessBattle.Tests/Support/EditedTestContent.cs
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Application/World/InfoWorld.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - frontend/src/game/characterSkills.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Battle/OpponentCriticalDamageTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleGuaranteedStrikeTests.cs
  - backend/EndlessBattle.Tests/Api/InfoMonsterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - frontend/src/ui/character/SkillsPage.tsx
  - admin/src/content/world/AreaListPage.tsx
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/game/infoGuidePage.ts
  - admin/src/content/world/WorldVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - admin/src/content/world/testData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - backend/EndlessBattle.Tests/Api/InfoItemEndpointsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AreaPublishedContentTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminWorldTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
tests:
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/characterSkills.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/ui/character/CharacterSkills.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - admin/src/content/world/WorldPages.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
-->

---

#### Scenario: A recipe that requires a mission

- **GIVEN** a content recipe that requires the mission titled 鐵匠的請託 and another that requires none
- **WHEN** the item data is requested
- **THEN** the first recipe has `requiredMissionTitle` 鐵匠的請託 and the second has null

---
### Requirement: Public rule data for the information page

`GET /api/public/info/guide` SHALL return, without a token, the numbers of the guide section of the information page (capability `info-page`) that come from the game content:

- `areaStars`: one entry per public area in content order (public as defined for the monster data) with `areaId`, `areaName` and `stars`, one entry per star level with `stars`, `levelBonus`, `experienceMultiplier` (the star level's own multiplier, not multiplied by the area's) and `liberationKills` — the total number of kills its liberation mission asks for, null for a star level without one;
- `inn`: `seconds`, how long one stay lasts, and `rooms` in content order, each with `name`, `kind`, `multiplier` and `pricePerLevel` — the inn's price per level times the room's price rate;
- `mercenaries`: every mercenary in content order with `name`, `fights`, `experiencePercent`, `moneyPercent`, `dropPercent` and `deathCost`;
- `proficiencyLevelTotals`: the cumulative proficiency needed for each of the five proficiency levels when every job has the same level costs, and null otherwise.

#### Scenario: Readable without a token

- **WHEN** a client without a token requests `GET /api/public/info/guide`
- **THEN** the response is 200 with `areaStars`, `inn`, `mercenaries` and `proficiencyLevelTotals`

#### Scenario: Star levels of the public areas

- **GIVEN** content with the areas `central` and `hidden`, where `hidden` has `published` false and the star levels of `central` are level bonus 0 with experience multiplier 1 and no liberation, and level bonus 12 with experience multiplier 1.2 and a liberation mission of 30 kills of one monster and 5 of another, and `central` itself has an experience multiplier of 2
- **WHEN** a client requests `GET /api/public/info/guide`
- **THEN** `areaStars` has one entry, for `central`, whose stars are `{ stars: 1, levelBonus: 0, experienceMultiplier: 1, liberationKills: null }` and `{ stars: 2, levelBonus: 12, experienceMultiplier: 1.2, liberationKills: 35 }`

#### Scenario: Inn rooms carry the price per level

- **GIVEN** an inn whose stay lasts 28800 seconds and whose price per level is 50, with a room 學徒閣樓 of kind experience, multiplier 1.1 and price rate 2 and a room 鬥士通鋪 of kind attack, multiplier 1.05 and price rate 1
- **WHEN** a client requests `GET /api/public/info/guide`
- **THEN** `inn.seconds` is 28800 and the rooms carry `pricePerLevel` 100 and 50 in that order

#### Scenario: Mercenaries

- **GIVEN** a mercenary F級傭兵 with 850 fights, experience 65, money 30, drops 30 and a death cost of 5
- **WHEN** a client requests `GET /api/public/info/guide`
- **THEN** `mercenaries` holds F級傭兵 with those six values

#### Scenario: Proficiency totals

- **WHEN** a client requests `GET /api/public/info/guide` for the job contents of the example
- **THEN** `proficiencyLevelTotals` is as in the example

##### Example: totals from level costs

| Level costs of the jobs | proficiencyLevelTotals |
| --- | --- |
| every job 100, 200, 400, 800, 1600 | 100, 300, 700, 1500, 3100 |
| one job 100, 200, 400, 800, 1600 and another 100, 200, 400, 800, 2000 | null |

<!-- @trace
source: area-publish-flag
updated: 2026-12-28
code:
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/character/CharacterScreen.tsx
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - tools/content-sheet/src/tables.ts
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - admin/src/content/world/WorldConverter.ts
  - frontend/src/ui/kit/ListRow.tsx
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - frontend/src/game/characterScreen.ts
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Api/InfoGuideEndpointsTests.cs
  - backend/EndlessBattle.Tests/Support/EditedTestContent.cs
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Application/World/InfoWorld.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - frontend/src/game/characterSkills.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Battle/OpponentCriticalDamageTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleGuaranteedStrikeTests.cs
  - backend/EndlessBattle.Tests/Api/InfoMonsterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - frontend/src/ui/character/SkillsPage.tsx
  - admin/src/content/world/AreaListPage.tsx
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/game/infoGuidePage.ts
  - admin/src/content/world/WorldVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - admin/src/content/world/testData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - backend/EndlessBattle.Tests/Api/InfoItemEndpointsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AreaPublishedContentTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminWorldTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
tests:
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/characterSkills.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/ui/character/CharacterSkills.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - admin/src/content/world/WorldPages.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
-->