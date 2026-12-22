# mercenaries Specification

## Purpose

The mercenary hall lets the character hire one mercenary at a time who fights on its own at an adventure place and shares part of the rewards. These requirements describe the hall that the companions screen shows and acts on; the mercenary's fights are simulated during adventure settlement.

## Requirements

### Requirement: Mercenary catalogue

`GET /api/mercenaries` SHALL return the catalogue from `backend/content/mercenaries.json` with id, name, price (null for mercenaries obtained only at the honour hall), number of fights, money, drop and experience percents and death cost, and the current contract or null. A contract SHALL carry the mercenary id, name, remaining fights, place id and name, and whether it is fighting.

#### Scenario: Catalogue entries

- **WHEN** the catalogue is requested
- **THEN** the five grades are listed with their terms

##### Example: grades

| Grade | Price | Fights | Money | Drop | Experience | Death cost |
| --- | --- | --- | --- | --- | --- | --- |
| F | 500 | 850 | 30% | 30% | 65% | 5 |
| E | 100,000 | 900 | 40% | 40% | 75% | 4 |
| D | 1,000,000 | 950 | 50% | 50% | 85% | 3 |
| C | null | 900 | 70% | 70% | 100% | 2 |
| B | null | 900 | 80% | 80% | 100% | 1 |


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
### Requirement: Hiring a mercenary

Hiring SHALL report, in this order, `HONOUR_ONLY` when the price is null, `MERCENARY_HIRED` when a contract exists, and `NOT_ENOUGH_MONEY` when the price is null or above the money; an unknown mercenary SHALL be rejected with `MERCENARY_UNKNOWN`. A successful hire SHALL deduct the price and start a resting contract with the catalogue's fights.

#### Scenario: Hiring F grade

- **WHEN** a character with 1,000 money and no contract hires `mercenary-1`
- **THEN** the character has 500 money and a resting contract with 850 fights

#### Scenario: Second hire refused

- **WHEN** a character with a contract hires another mercenary
- **THEN** the request fails with reason `MERCENARY_HIRED` and nothing changes

---
### Requirement: Deploying and resting

Deploying SHALL set the contract's place and make it fight, the first fight 100 seconds later; an unknown place SHALL be rejected with `PLACE_UNKNOWN`, and every place of the content SHALL be accepted. Resting SHALL stop fighting. Every contract command without a contract SHALL be rejected with `NO_MERCENARY`.

#### Scenario: Deploying to a place that used to be restricted

- **WHEN** the mercenary is deployed to 廢棄洞窟 (place 17)
- **THEN** the request succeeds and the contract's place is 17

#### Scenario: Deploying to an unknown place

- **WHEN** the mercenary is deployed to a place the content does not have
- **THEN** the request fails with reason `PLACE_UNKNOWN`


<!-- @trace
source: region-liberation
updated: 2026-12-23
code:
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Domain/Missions/ActiveMission.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenaryRulesTests.cs
  - backend/EndlessBattle.Application/World/IAreaPassRepository.cs
  - admin/src/content/world/PlaceListPage.tsx
  - frontend/src/api/worldData.ts
  - backend/EndlessBattle.Tests/Support/InMemoryAreaStarsRepository.cs
  - backend/EndlessBattle.Tests/Content/ItemTableTests.cs
  - frontend/src/api/adventureData.ts
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Infrastructure/RemovedPlaceAndItemFieldsTests.cs
  - backend/EndlessBattle.Domain/Adventure/DropRoller.cs
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - backend/EndlessBattle.Tests/Api/CompleteLiberationTests.cs
  - backend/EndlessBattle.Domain/World/AreaStar.cs
  - backend/EndlessBattle.Domain/World/AreaStars.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/World/PlaceRecommendationStarsTests.cs
  - admin/src/content/shared/DropList.tsx
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - admin/src/content/world/AreaStarFields.tsx
  - backend/EndlessBattle.Tests/Api/HonourResponseTests.cs
  - backend/EndlessBattle.Application/Admin/Content/LiberationChecks.cs
  - admin/src/report/compare.ts
  - backend/EndlessBattle.Domain/World/PlaceConditions.cs
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - admin/src/content/world/testData.ts
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Domain/World/AreaKeysTests.cs
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/EncounterCodecTests.cs
  - backend/EndlessBattle.Domain/World/EncounterStarRules.cs
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - backend/EndlessBattle.Domain/Missions/KillCounter.cs
  - backend/EndlessBattle.Tests/Infrastructure/AreaStarsContentTests.cs
  - backend/EndlessBattle.Tests/Application/MercenaryDeployAnywhereTests.cs
  - admin/src/content/monsters/testData.ts
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterStarsContentTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterAreaStar.cs
  - admin/src/content/shared/drops.ts
  - frontend/src/game/offlineSummary.ts
  - backend/EndlessBattle.Tests/Application/LiberateOnceTests.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Tests/Support/EditedTestContent.cs
  - frontend/src/assets/adventure/star-lock.webp
  - admin/src/content/world/WorldVo.ts
  - backend/EndlessBattle.Tests/Api/LiberationProgressTests.cs
  - backend/EndlessBattle.Domain/Items/ItemCategory.cs
  - frontend/src/assets/adventure/star-off.webp
  - backend/EndlessBattle.Tests/Content/CompanionTableTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - backend/EndlessBattle.Domain/World/AreaStarRules.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Domain/World/Recommendation.cs
  - backend/EndlessBattle.Tests/TestContent/world.json
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/World/AreaStarsTests.cs
  - backend/EndlessBattle.Tests/Support/InMemoryAreaPassRepository.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceRecommendationTests.cs
  - CLAUDE.md
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/Persistence/AreaPassRepository.cs
  - backend/EndlessBattle.Tests/Infrastructure/LiberationDefinitionTests.cs
  - backend/EndlessBattle.Domain/World/EncounterRow.cs
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - docs/art/prompts/demo/MonsterCentral.md
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Tests/Api/AdventureStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterMinimumLevelTests.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Api/WorldLiberationTests.cs
  - frontend/src/game/world.ts
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AreaStarsRepositoryTests.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/db/ddl/V000000042__drop_character_area_passes.sql
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Domain/World/StarExperienceTests.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Domain/World/LiberationMission.cs
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - backend/EndlessBattle.Tests/Domain/World/LiberationPlaceTests.cs
  - frontend/src/assets/adventure/star-on.webp
  - frontend/src/ui/adventure/AdventureStage.tsx
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - backend/EndlessBattle.Application/World/IAreaStarsRepository.cs
  - backend/EndlessBattle.Tests/Application/MercenaryServiceTests.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Api/Endpoints/HonourEndpoints.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - admin/src/content/items/ItemVo.ts
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Tests/Infrastructure/AreaPassRepositoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/DropRollerTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterTests.cs
  - admin/src/content/encounters/EncounterConverter.ts
  - backend/EndlessBattle.Tests/Infrastructure/WorldCodecTests.cs
  - backend/content/world.json
  - frontend/src/api/companionData.ts
  - backend/EndlessBattle.Tests/Api/ChangeAreaStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/DropLevelBoundsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/game/honour.ts
  - frontend/src/ui/adventure/AdventureMap.tsx
  - admin/src/content/encounters/EncounterVo.ts
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryRules.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Tests/Support/CallbackRandomFactory.cs
  - admin/src/content/items/ItemFormModal.tsx
  - backend/EndlessBattle.Domain/World/LiberationTracker.cs
  - frontend/src/ui/adventure/testing.ts
  - admin/src/content/items/itemFormValues.ts
  - admin/src/content/items/ItemConverter.ts
  - backend/EndlessBattle.Domain/World/PlaceMove.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Tests/Content/OfficialLiberationContentTests.cs
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceMoveTests.cs
  - frontend/src/assets/adventure/star-next.webp
  - frontend/src/ui/adventure/renderAdventure.tsx
  - backend/EndlessBattle.Application/World/CurrentAreaStarsReader.cs
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - admin/src/content/world/WorldConverter.ts
  - frontend/src/game/companions.ts
  - backend/EndlessBattle.Infrastructure/Content/DropFileEntry.cs
  - backend/EndlessBattle.Tests/Api/AreaStarsResponseTests.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/content/items.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminWorldTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReport.cs
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - frontend/src/ui/adventure/AdventureScreen.css
  - backend/EndlessBattle.Infrastructure/Persistence/AreaStarsRepository.cs
  - docs/art/prompts/demo/MonsterRest.md
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Domain/World/PlaceMonsters.cs
  - admin/src/content/encounters/EncounterListPage.tsx
  - admin/src/content/monsters/MonsterVo.ts
  - tools/content-sheet/src/tables.ts
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - frontend/src/ui/honour/testing.ts
  - backend/EndlessBattle.Tests/Support/TestInventoryServices.cs
  - backend/EndlessBattle.Domain/World/MonsterPool.cs
  - backend/EndlessBattle.Tests/Domain/World/LiberationTrackingTests.cs
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Domain/World/AreaKeys.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Tests/Infrastructure/LiberationTargetsContentTests.cs
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterAreaPass.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - docs/art/prompts/demo/AssetsJ.md
  - backend/EndlessBattle.Tests/Api/WorldStarsTests.cs
  - backend/EndlessBattle.Domain/World/LiberationPlace.cs
  - frontend/src/game/battleEvents.ts
  - admin/src/content/world/AreaListPage.tsx
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - admin/src/content/encounters/testData.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/db/ddl/V000000043__add_character_area_stars.sql
  - backend/EndlessBattle.Tests/Api/Admin/LiberationRecordTests.cs
  - frontend/src/ui/theme.css
  - frontend/src/ui/useAdventureLoop.ts
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Domain/World/PlaceDefinition.cs
  - frontend/src/ui/adventure/LiberationSlip.css
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
tests:
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/api/worldData.test.ts
  - admin/src/content/world/WorldPages.test.tsx
  - frontend/src/game/world.test.ts
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/game/companions.test.ts
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/bagText.test.ts
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/ui/companions/HallPage.test.tsx
  - admin/src/report/compare.test.ts
  - admin/src/content/encounters/EncounterPages.test.tsx
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/api/companionData.test.ts
  - frontend/src/ui/adventure/LocationStars.test.tsx
-->

---
### Requirement: Renaming and dismissing

Renaming the mercenary SHALL trim surrounding spaces and accept 1 to 8 characters counted as Unicode code points, otherwise reject with `NAME_INVALID`. Dismissing SHALL remove the contract.

#### Scenario: Name of nine characters

- **WHEN** the mercenary is renamed to a nine-character name
- **THEN** the request fails with reason `NAME_INVALID`

---
### Requirement: Contract ends when fights run out

When the remaining fights reach zero during settlement the contract SHALL be removed; a lost fight SHALL use the grade's death cost instead of one fight.

#### Scenario: Last fight

- **WHEN** a contract with one fight left fights and wins
- **THEN** the contract no longer exists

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