# adventure-catch-up Specification

## Purpose

The adventure runs on the server whether or not a client is watching: each advance request simulates the time since the character was last settled. This capability defines how much offline time is simulated and how much of it is reported battle by battle, so a client can stop polling (for example while the player stays in the town) without losing progress.

## Requirements

### Requirement: Advance simulates the elapsed time

`POST /api/adventure/advance` is the request of a player who is watching the adventure. It SHALL first settle the idle time (see "Time without a watching request is settled at the idle pace"). Then, when the current time is at or after the character's settled time, it SHALL open exactly one encounter at the request time and settle it in full: a rest alone when the character meets the automatic rest conditions before fighting; otherwise an NPC encounter with the interval after it, or one fight with the rest or interval that follows it. It SHALL save the resulting character, and the settled time SHALL become the request time plus the length of that encounter plus the watched length of the wait that closes it. One request SHALL NOT open more than one encounter. When the settled time is still in the future it SHALL open nothing; when it then also settled no idle encounter, it SHALL change nothing and return no events.

#### Scenario: One request, one battle

- **WHEN** a character whose settled time has just been reached requests an advance, and the fight it opens lasts 1.5 seconds without a rest
- **THEN** the response carries that one fight with its interval, the settled time is 6.5 seconds after the request, and `waitSecondsLeft` is 6.5

#### Scenario: A request before the wait is over

- **WHEN** an advance is requested 2.5 seconds before the settled time
- **THEN** the response has no events and an empty summary, `waitSecondsLeft` is 2.5 and nothing is written

#### Scenario: No time elapsed

- **WHEN** two advance requests arrive at the same moment
- **THEN** the second returns no events, an empty summary and writes nothing

#### Scenario: A request that comes a little late

- **WHEN** an advance is requested 1.5 seconds after a settled time whose stored wait is an interval of 5 seconds
- **THEN** no idle encounter is settled and one fight is opened at the request time

#### Scenario: A request that comes after the idle wait

##### Example: one-hit fights, settled time at second 6.5 after an interval of 5 seconds

| Advance requested at second | Idle fights settled | Encounter opened | `waitSecondsLeft` |
| --- | --- | --- | --- |
| 4 | 0 | none | 2.5 |
| 6.6 | 0 | at 6.6 | 6.5 |
| 8 | 0 | at 8 | 6.5 |
| 12 | 1 (at 9.0) | none | 3.5 |
| 16 | 1 (at 9.0) | at 16 | 6.5 |

- **WHEN** an advance is requested at each of the listed moments, with no other request in between
- **THEN** the idle fights, the opened encounter and `waitSecondsLeft` are as listed

#### Scenario: A character who must rest first

- **WHEN** a defeated character whose settled time has passed requests an advance
- **THEN** the response carries a rest event at second 0 with a wait of 20 seconds and no fight, and the next advance that opens an encounter is one requested at least 20 seconds later

#### Scenario: Switching between requests cannot fight more

- **WHEN** a character sends `POST /api/adventure/offline` and `POST /api/adventure/advance` alternately as fast as it can for 60 seconds
- **THEN** it has fought no more fights than a character that sent an advance each time its wait ended

#### Scenario: Two windows cannot fight more

- **WHEN** two clients for the same character each send `POST /api/adventure/advance` as soon as their own playback ends, and extra advances as fast as they can, for 60 seconds
- **THEN** the character has fought no more fights than a character with one client that sent an advance each time its wait ended, and every fight's rewards are granted once

##### Example: Two advances for the same wait

- **GIVEN** a character whose wait ends at second 6.5 and who defeats every monster in one action
- **WHEN** one advance arrives at second 6.6 and a second advance arrives at second 6.7
- **THEN** the first response carries the events of one encounter, the second response has no events and a `waitSecondsLeft` of about 6.4, and the character has gained the rewards of one fight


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
### Requirement: Offline time is capped at 24 hours

When more than 86400 seconds have elapsed since the last settled time, the advance SHALL simulate only the last 86400 seconds and SHALL discard the time before them.

#### Scenario: Thirty hours offline

- **WHEN** a character last settled 108000 seconds ago requests an advance
- **THEN** only the last 86400 seconds are simulated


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
### Requirement: A character in a removed place returns to the starting place

When the character's place is no longer in the game content, loading the character (`GET /api/characters/me`) and advancing (`POST /api/adventure/advance`, including the advance a move performs first) SHALL move the character to the content's starting place and starting sub place, SHALL set its settled time to the current time without simulating the time spent in the removed place, and SHALL save the character. Neither request SHALL fail because the place is missing. A character whose place still exists SHALL NOT be moved.

#### Scenario: Loading a character in a removed place

- **WHEN** a character last settled 600 seconds ago in a place that the content no longer has, and the player requests `GET /api/characters/me`
- **THEN** the response is 200 with the starting place, and the saved character's settled time is the current time

#### Scenario: Advancing in a removed place

- **WHEN** a character last settled 600 seconds ago in a removed place requests an advance
- **THEN** the response is 200 with no battle events and an empty summary, and the character is in the starting place with its experience and money unchanged

#### Scenario: Moving out of a removed place

- **WHEN** a character in a removed place moves to an existing place
- **THEN** the move succeeds and the character is in the target place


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
### Requirement: Entering the adventure settles and reports the time away

`POST /api/adventure/offline` SHALL settle the time since the character's settled time at the idle pace (see "Time without a watching request is settled at the idle pace"), with the same 24-hour cap, the same handling of a removed place and the same conflict response when the character changed meanwhile as `POST /api/adventure/advance`. It SHALL NOT open an encounter at the request time, so its `events` SHALL always be empty and `eventsCoverAll` SHALL be false whenever its summary counts a fight. It SHALL return every field of the advance response plus an `offline` object describing that settlement:

| Field | Meaning |
| --- | --- |
| `awaySeconds` | Whole seconds from the last settled time to the request time, rounded down; 0 when that time is not positive. It is not reduced by the 24-hour cap. |
| `capped` | True only when more than 86400 seconds had elapsed, so the oldest time was discarded. |
| `levelBefore` | The character's level before this settlement. |
| `items` | The items this settlement put into the bag, from the character's and the mercenary's battles together, one entry per item with `itemId`, `name` and `quantity`, in the order each item first dropped. |
| `discardedItems` | The number of dropped items thrown away because the bag had no room. |
| `missions` | One entry for each mission whose kill progress grew during this settlement, with `missionId`, `title`, `progress` (the sum of its targets' progress afterwards), `required` (the sum of its targets' required counts) and `targetsMet` (true when every target is full). |

When the settlement simulates nothing (no time elapsed, or the character was moved out of a removed place), `offline` SHALL report `capped` false, `levelBefore` equal to the current level, and empty `items` and `missions` with `discardedItems` 0. The `offline` object SHALL NOT have a `captured` field, and the summary SHALL NOT have a `petsCaptured` field. The server SHALL NOT decide whether the report is shown; the client compares `awaySeconds` with its own threshold. `POST /api/adventure/advance` SHALL keep its response without `offline`.

#### Scenario: Returning after an hour

- **WHEN** a character last settled 3600 seconds ago requests `POST /api/adventure/offline`
- **THEN** the response has no events, a summary of the battles that began in that hour at the idle pace, `eventsCoverAll` false, the settled character, and `offline.awaySeconds` is 3600 with `offline.capped` false

#### Scenario: Away longer than the cap

- **WHEN** a character last settled 108000 seconds ago requests `POST /api/adventure/offline`
- **THEN** only the last 86400 seconds are simulated, `offline.awaySeconds` is 108000 and `offline.capped` is true

#### Scenario: Nothing to settle

- **WHEN** a character requests `POST /api/adventure/offline` twice at the same moment
- **THEN** the second response has no events, an empty summary, `offline.awaySeconds` 0, `offline.capped` false, `offline.levelBefore` equal to the character's level, and empty `items` and `missions`

#### Scenario: Level before the settlement

- **WHEN** a level 9 character gains three levels during the settlement of an offline request
- **THEN** `offline.levelBefore` is 9 and the returned character is level 12

#### Scenario: Items are grouped and discards are counted

- **WHEN** an offline request settles battles that drop the items listed in the example into a bag with room for the first three drops only
- **THEN** `offline.items` and `offline.discardedItems` match the example

##### Example: five drops, three fit

- **GIVEN** the settlement drops, in order, 鐵礦石, 香菇, 鐵礦石, 香菇, 毒蜂的針, and the bag accepts the first three and discards the last two
- **WHEN** the player requests `POST /api/adventure/offline`
- **THEN** `offline.items` is 鐵礦石 ×2 then 香菇 ×1, and `offline.discardedItems` is 2

#### Scenario: Missions that advanced are listed

- **WHEN** an offline request settles kills that raise one active mission from 15 to 17 of 30 and another from 8 to 10 of 10, while a third active mission gains nothing
- **THEN** `offline.missions` has two entries: the first mission with `progress` 17, `required` 30 and `targetsMet` false, and the second with `progress` 10, `required` 10 and `targetsMet` true

#### Scenario: Nothing is captured while away

- **WHEN** an offline request settles 200 won battles for a character who has a chosen potion in the bag and who carries no pet
- **THEN** the response has no `offline.captured` field and no `summary.petsCaptured` field, and the character's pet count is unchanged

#### Scenario: Entering opens no encounter

- **WHEN** a character whose wait ended 1 second ago requests `POST /api/adventure/offline`
- **THEN** the response has no events, an empty summary and `waitSecondsLeft` 0, and nothing is written

#### Scenario: Advance has no offline report

- **WHEN** a character last settled 3600 seconds ago requests `POST /api/adventure/advance`
- **THEN** the response has no `offline` field


<!-- @trace
source: potions-by-kind
updated: 2026-12-29
code:
  - frontend/src/ui/adventure/LocationBar.tsx
  - frontend/src/ui/adventure/HeroTalk.tsx
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleOutcome.cs
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/assets/adventure/sub-place-card-selected.webp
  - frontend/src/ui/adventure/AdventureScreen.css
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/ui/adventure/AdventureLog.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - backend/EndlessBattle.Domain/Items/InventoryRules.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - frontend/src/ui/town/useBonuses.ts
  - frontend/src/ui/kit/ProgressBar.tsx
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/kit/SegmentedControl.stories.tsx
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/game/bag.ts
  - frontend/src/game/world.ts
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - frontend/src/game/adventureTalk.ts
  - frontend/src/game/inn.ts
  - backend/EndlessBattle.Domain/Characters/AdventureSettings.cs
  - frontend/src/ui/adventure/AdventureBonuses.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleSnapshotTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - frontend/src/ui/adventure/LiberationSlip.css
  - frontend/src/ui/kit/classes.ts
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Application/Adventure/PotionListService.cs
  - frontend/src/game/bagCard.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/AdventurePotionsTests.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Api/Errors/RequestErrors.cs
  - frontend/src/ui/adventure/AdventureSheet.css
  - frontend/src/api/characterData.ts
  - frontend/src/game/skills.ts
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - frontend/src/assets/adventure/sub-place-card.webp
  - frontend/src/ui/adventure/AdventureSettings.css
  - frontend/src/ui/adventure/MapPin.tsx
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/town/TownScreen.tsx
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureFight.cs
  - backend/EndlessBattle.Tests/Api/BattleSimulationEndpointsTests.cs
  - frontend/src/game/infoGuidePage.ts
  - frontend/src/game/bagTalk.ts
  - frontend/src/ui/adventure/AwayLevelUpCard.tsx
  - frontend/src/ui/adventure/useFailureTalk.ts
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/assets/adventure/ribbon.webp
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - frontend/src/assets/adventure/map-table.webp
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterMagicDrainTests.cs
  - frontend/src/ui/bag/PickListPanel.tsx
  - frontend/src/ui/adventure/AdventureLog.css
  - backend/EndlessBattle.Domain/Battle/PotionRules.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterSkillPartsTests.cs
  - frontend/src/ui/adventure/TopLists.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleTimingTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - frontend/src/assets/adventure/map-tab.webp
  - backend/EndlessBattle.Tests/Support/TestPotions.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentSlot.cs
  - backend/EndlessBattle.Application/Adventure/SupplySlot.cs
  - frontend/src/ui/kit/Tabs.tsx
  - frontend/src/ui/adventure/useCapsule.ts
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/game/adventureSettings.ts
  - frontend/src/ui/kit/BottomPanel.tsx
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StunnedCombatantTests.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventurePotionsContracts.cs
  - backend/db/ddl/V000000046__add_character_potions.sql
  - frontend/src/ui/simulation/SimulationScreen.css
  - backend/EndlessBattle.Infrastructure/Persistence/EquipmentRepository.cs
  - backend/EndlessBattle.Application/Adventure/BagPotions.cs
  - backend/EndlessBattle.Domain/Equipment/Loadout.cs
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - frontend/src/game/worldMap.ts
  - frontend/src/ui/adventure/AdventureSettings.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/ui/adventure/MissionPlaque.css
  - frontend/src/assets/adventure/map-tab-selected.webp
  - backend/EndlessBattle.Tests/Support/InMemoryEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/AdventureSettingsTests.cs
  - frontend/src/game/inventory.ts
  - frontend/src/ui/adventure/MapStars.tsx
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Api/RequestErrorsTests.cs
  - frontend/src/ui/adventure/PlacePanel.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterPhysicalStrikeTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Application/Adventure/BattleSimulationService.cs
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - frontend/src/ui/kit/BottomPanel.stories.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - frontend/src/assets/adventure/gear-base.webp
  - frontend/src/ui/shop/testing.ts
  - frontend/src/game/skillPage.ts
  - frontend/src/api/client.ts
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - frontend/src/ui/adventure/AdventureSkillRail.css
  - frontend/src/assets/adventure/gear.webp
  - frontend/src/ui/kit/SegmentedControl.tsx
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - frontend/src/ui/adventure/LiberationPanel.tsx
  - backend/EndlessBattle.Application/Inventory/IEquipmentRepository.cs
  - frontend/src/ui/adventure/AdventureSkillPage.tsx
  - frontend/src/ui/kit/PanelButton.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.css
  - frontend/src/ui/adventure/AwayCard.tsx
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - frontend/src/game/adventureScreen.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureStatus.tsx
  - frontend/src/game/inactiveConfirm.ts
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - frontend/src/ui/adventure/AdventureStatus.css
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - frontend/src/ui/adventure/Capsule.tsx
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - frontend/src/ui/town/TownBonuses.tsx
  - backend/EndlessBattle.Application/Inventory/BagReader.cs
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureMap.tsx
  - frontend/src/ui/bag/testing.ts
  - frontend/src/game/settings.ts
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/adventure/AdventureSheet.tsx
  - frontend/src/ui/kit/Panel.tsx
tests:
  - frontend/src/game/bagCard.test.ts
  - frontend/src/game/world.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/game/adventureSettings.test.ts
  - frontend/src/game/inn.test.ts
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/kit/BottomPanel.test.tsx
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/game/adventureScreen.test.ts
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/ui/adventure/AdventureSkillPage.test.tsx
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/game/worldMap.test.ts
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/ui/temple/ChangingJob.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/adventure/Liberation.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/game/settings.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/skillPage.test.ts
  - frontend/src/ui/kit/SegmentedControl.test.tsx
-->

---
### Requirement: The summary counts automatic rests

The summary returned by `POST /api/adventure/advance` and `POST /api/adventure/offline` SHALL include `rests` (the number of automatic rests in the simulated time), `restCost` (the money those rests charged in total) and `restPenalties` (the number of those rests the character could not pay for and paid with experience instead). These numbers SHALL cover every simulated rest, including rests that are not among the reported events.

#### Scenario: Rests outside the reported events are counted

- **WHEN** a settlement of 3600 seconds contains four automatic rests that each charge 1200 money, all during idle time
- **THEN** the summary has `rests` 4, `restCost` 4800 and `restPenalties` 0, and the events contain no rest event

#### Scenario: A rest paid with experience

- **WHEN** a settlement contains one automatic rest that the character cannot pay for
- **THEN** the summary has `rests` 1, `restCost` 0 and `restPenalties` 1

#### Scenario: Free rests below the charging level

- **WHEN** a level 50 character rests twice during a settlement
- **THEN** the summary has `rests` 2, `restCost` 0 and `restPenalties` 0


<!-- @trace
source: adventure-entry-without-replay
updated: 2026-12-10
code:
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureWait.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/battlePlayback.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Domain/Characters/CharacterFactory.cs
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - backend/db/ddl/V000000032__add_character_awaiting_first_entry.sql
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Support/ApiClientExtensions.cs
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - backend/EndlessBattle.Tests/Support/SequentialSeedRandomFactory.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Domain/Battle/BattleTiming.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Domain/Adventure/SavedWait.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Tests/Support/WatchedAdventure.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Application/Skills/SkillService.cs
  - frontend/src/ui/useAdventureLoop.ts
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - README.md
tests:
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
-->

---
### Requirement: Time without a watching request is settled at the idle pace

Every settlement of the adventure (the two adventure requests, and the settlements made before a move, a settings change, the use of an item that settles first and a skill slot change) SHALL first settle the idle time: the time from the character's settled time to the current time, in every place alike. Idle encounters SHALL be placed by the server's clock at the idle pace of `battle-pacing` "Idle waits are one and a half times as long": the first begins when the idle length of the wait the character is in has passed, and each following one begins when the idle length of the wait before it has passed. An idle encounter that begins before the end of the idle time SHALL be settled in full, with the rest or interval that follows it, even when it ends later; one that would begin at or after that end SHALL NOT be settled. Idle encounters SHALL be settled without events.

After a settlement that settled at least one idle encounter, the character's settled time SHALL be the moment the last wait began plus that wait's watched length (5, 10 or 20 seconds), and the stored wait SHALL be that wait with its watched length. A settlement that finds no idle encounter to settle and opens none SHALL write nothing.

A character's adventure time SHALL begin with its first adventure request (`POST /api/adventure/offline` or `POST /api/adventure/advance`): that request SHALL treat its own moment as the settled time, with no stored wait, and SHALL settle no idle encounter. Until that request, every other caller that settles first SHALL settle nothing for the character.

#### Scenario: A new character's first entry settles nothing

- **GIVEN** a character created 60 seconds ago that has never sent an adventure request
- **WHEN** it enters the adventure for the first time
- **THEN** the response has no summary line and no offline report, no encounter was settled for the 60 seconds, and the advance that follows opens the character's first encounter with its events

#### Scenario: Time before the first entry is never made up

- **GIVEN** a character created an hour ago that has never sent an adventure request
- **WHEN** it changes a setting or moves, and then enters the adventure
- **THEN** no encounter is settled by any of the three requests

#### Scenario: Idle encounters in a period away

- **WHEN** a character who defeats every monster with the first hit and never rests, whose settled time is second 0 with a stored interval of 5 seconds, is settled at second 65 without having sent any request
- **THEN** the idle encounters are at seconds 2.5, 11.5, 20.5, 29.5, 38.5, 47.5 and 56.5, the summary counts 7 fights, and the settled time becomes second 63

#### Scenario: A little late is not idle time

- **WHEN** that character is settled at second 2 instead
- **THEN** no encounter is settled and nothing is written

#### Scenario: An idle battle under way is settled in full

- **WHEN** an idle encounter begins 1 second before the settlement and its fight lasts 4 seconds
- **THEN** the whole fight and the wait after it are settled, the summary counts it, and the settled time is in the future

#### Scenario: A character without a stored wait

- **WHEN** a character with no stored wait is settled 10 seconds after its settled time
- **THEN** the first idle encounter begins at the settled time itself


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
### Requirement: Only the encounter a request opens is reported as events

The response of `POST /api/adventure/advance` SHALL contain events only for the encounter that request opened, from its first event to the interval or rest that closes it, with event times counted from the request time (the encounter is at second 0). Every idle encounter SHALL be settled without events. The summary SHALL cover every encounter of the settlement, idle ones and the opened one together (fights, wins, losses, timeouts, escapes, experience, money, proficiency, levels gained, skills cast, drops, potions used, mission kills, pets captured). The summary's `proficiency` SHALL be the proficiency points the settlement added to the current job through level-ups after the limit, including level-ups caused by mercenary fights, and `eventsCoverAll` SHALL be true only when no fight of the settlement was left out of the events.

#### Scenario: Watching reports every battle

- **WHEN** an advance settles no idle encounter and opens a fight
- **THEN** the events are that whole fight with its closing interval or rest, the summary counts 1 fight, and `eventsCoverAll` is true

#### Scenario: Idle battles are reported only in the summary

- **WHEN** an advance settles three idle fights and then opens a fight
- **THEN** the events are the opened fight only, starting at second 0, the summary counts 4 fights, and `eventsCoverAll` is false

#### Scenario: Summary proficiency counts level-ups outside the events

- **WHEN** a settlement of 3600 seconds of idle time gives the character two levels, with no active bonus and the current job far below its total
- **THEN** the summary's `proficiency` is 800 and its `levelsGained` is 2

<!-- @trace
source: adventure-entry-without-replay
updated: 2026-12-10
code:
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureWait.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/battlePlayback.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Domain/Characters/CharacterFactory.cs
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - backend/db/ddl/V000000032__add_character_awaiting_first_entry.sql
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Support/ApiClientExtensions.cs
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - backend/EndlessBattle.Tests/Support/SequentialSeedRandomFactory.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Domain/Battle/BattleTiming.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Domain/Adventure/SavedWait.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Tests/Support/WatchedAdventure.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Application/Skills/SkillService.cs
  - frontend/src/ui/useAdventureLoop.ts
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - README.md
tests:
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
-->