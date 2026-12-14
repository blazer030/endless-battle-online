# pets Specification

## Purpose

Pets are monsters the character has hatched from region eggs or received as mission rewards. The character keeps at most three, carries at most one into adventure, and raises them by feeding fruits. These requirements describe the stable that the companions screen shows and acts on; hatching (`region-eggs`) and the pets' part in battle are described elsewhere.

## Requirements

### Requirement: Pet listing

`GET /api/pets` SHALL return the character's pets with id, monster id, species name, name, personality, attack, magic, defense, spirit, satiety, intimacy, whether carried, age, the time from which the pet can be fed again, and the estimated activation percent against a monster whose spirit equals the owner's spirit (at most 35); it SHALL also return the maximum of 3 pets and the fruit menu. A pet's age SHALL be the time since it was born divided by 864,000 seconds (ten days per year), rounded like PHP.

#### Scenario: Listing a pet

- **WHEN** a character with one pet born 20 days ago requests its pets
- **THEN** the response lists that pet with age 2, the maximum 3 and eight fruits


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
### Requirement: Fruit menu

The fruit menu SHALL be eight fruits: small vigor, aroma, sweet and wild fruits raising attack, magic, defense and spirit by 2 for 20 money, and medium ones raising the same stats by 4 for 50 money.

#### Scenario: Menu entries

- **WHEN** the fruit menu is listed
- **THEN** it holds the eight fruits with their stat, amount and cost

##### Example: fruits

| Fruit | Stat | Amount | Cost |
| --- | --- | --- | --- |
| 初級活力果實 | attack | 2 | 20 |
| 初級香氣果實 | magic | 2 | 20 |
| 初級甜味果實 | defense | 2 | 20 |
| 初級野性果實 | spirit | 2 | 20 |
| 中級活力果實 | attack | 4 | 50 |
| 中級野性果實 | spirit | 4 | 50 |


<!-- @trace
source: companions-screen
updated: 2026-11-14
code:
  - frontend/src/ui/companions/useKeeperPage.ts
  - frontend/src/game/names.ts
  - frontend/src/ui/companions/RenameField.tsx
  - frontend/src/game/companions.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/companions/HallPage.tsx
  - backend/EndlessBattle.Tests/Application/PetServiceTests.cs
  - frontend/src/render/contentAssets.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - frontend/src/ui/companions/CompanionsScreen.css
  - frontend/src/ui/companions/StablePage.tsx
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - backend/EndlessBattle.Tests/Application/MercenaryServiceTests.cs
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/stage/preloadImages.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetCareTests.cs
  - frontend/src/ui/App.tsx
tests:
  - frontend/src/ui/companions/RenameField.test.tsx
  - frontend/src/ui/companions/HallPage.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/companions/CompanionsScreen.test.tsx
  - frontend/src/ui/companions/StablePage.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
-->

---
### Requirement: Feeding a pet

Feeding SHALL be rejected, checking in this order and reporting only the first reason: `TOO_SOON` before the pet's next feed time (10 seconds after it was last fed), `FULL` when satiety is 100 or more, `OVER_OWNER` when the raised stat would exceed the owner's effective stat including equipment (attack against physical attack, magic against magic attack, defense against the higher of physical and magic defense; spirit has no cap), and `NOT_ENOUGH_MONEY` when the money is below the fruit's cost. An unknown fruit SHALL be rejected with `FOOD_UNKNOWN`. Otherwise feeding SHALL deduct the cost, raise the stat by the fruit's amount, add a random satiety in the fruit's range (small 10–20, medium 18–28; satiety above 100 is kept), add a random intimacy of 2–6 (no upper limit), restart the 10-second wait, and return the updated pets and character.

#### Scenario: Feeding raises the pet

- **WHEN** a pet with attack 30 and satiety 40 is fed a small vigor fruit by a character with 100 money
- **THEN** the character has 80 money, the pet's attack is 32, its satiety rises by 10–20 and its intimacy by 2–6

#### Scenario: Feeding is refused

- **WHEN** feeding is attempted in each refused state
- **THEN** the first applicable reason is reported and nothing changes

##### Example: refusals

| State | Reason |
| --- | --- |
| fed 5 seconds ago | TOO_SOON |
| satiety 100 | FULL |
| pet attack 30, owner attack 31, medium vigor fruit | OVER_OWNER |
| 10 money, small fruit | NOT_ENOUGH_MONEY |

---
### Requirement: Carrying and storing pets

Carrying a pet SHALL make it the only carried pet and put every other pet in the stable; storing a pet SHALL put it in the stable. An unknown pet SHALL be rejected with `PET_UNKNOWN`.

#### Scenario: Switching the carried pet

- **WHEN** pet A is carried and the character carries pet B
- **THEN** B is carried and A is in the stable

---
### Requirement: Renaming and releasing pets

Renaming a pet SHALL trim surrounding spaces and accept 1 to 12 characters counted as Unicode code points, otherwise reject with `NAME_INVALID`. Releasing a pet SHALL remove it.

#### Scenario: Name length

- **WHEN** a pet is renamed
- **THEN** the trimmed name is accepted only when it has 1 to 12 characters

##### Example: names

| Name | Result |
| --- | --- |
| `  小風  ` | 小風 |
| (empty) | NAME_INVALID |
| 13 characters | NAME_INVALID |

#### Scenario: Releasing

- **WHEN** a pet is released
- **THEN** it is no longer listed

---
### Requirement: Encounter events carry the pet's guard for the fight

When the character carries a pet, every encounter event SHALL include `petGuard`, the amount of damage the pet can take for the character in that fight before any guard happens. The first pet guard event of that fight SHALL therefore have `guardAfter` equal to `petGuard` minus its `damage`, or 0 when the pet retires. When the character carries no pet, `petGuard` SHALL be null.

#### Scenario: A carried pet starts the fight with its guard

- **WHEN** a character carrying a pet whose guard for the fight is 42 meets a monster, and the monster's first blow of 12 is taken by the pet
- **THEN** the encounter event has `petGuard` 42 and the pet guard event has `guardAfter` 30

#### Scenario: No pet carried

- **WHEN** a character without a carried pet meets a monster
- **THEN** the encounter event has `petGuard` null

<!-- @trace
source: adventure-screen-api
updated: 2026-12-05
code:
  - docs/art/prompts/demo/AssetsJArt.md
-->