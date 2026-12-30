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
- **THEN** the response has no events and an empty summary, `waitSecondsLeft` is 2.5 and nothing but the moment of the last player request is written

#### Scenario: No time elapsed

- **WHEN** two advance requests arrive at the same moment
- **THEN** the second returns no events, an empty summary and writes nothing but the moment of the last player request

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
source: scheduled-idle-settlement
updated: 2026-12-30
code:
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AwayReportRepositoryTests.cs
  - backend/EndlessBattle.Tests/Support/TestInventoryServices.cs
  - frontend/src/ui/bag/ItemCard.tsx
  - backend/EndlessBattle.Domain/Missions/MissionRules.cs
  - backend/EndlessBattle.Tests/Support/SilentSettlementLog.cs
  - backend/db/ddl/V000000047__add_character_last_seen_at.sql
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Support/TestCharacters.cs
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Application/Characters/ICharacterRepository.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionBoardTests.cs
  - backend/EndlessBattle.Tests/Api/CancelledSettlementTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/SynthesisTests.cs
  - backend/EndlessBattle.Tests/Api/SettlementGateTests.cs
  - backend/EndlessBattle.Tests/Support/RecordingLogger.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Application/Adventure/IAwayReportRepository.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Application/Adventure/ISettlementLog.cs
  - scripts/check.sh
  - frontend/src/game/bagTalk.ts
  - frontend/vite.config.ts
  - backend/EndlessBattle.Domain/Progression/LevelUpReport.cs
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/db/ddl/V000000049__add_pet_equipment_locks.sql
  - backend/EndlessBattle.Infrastructure/Persistence/PetRepository.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportJson.cs
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - frontend/src/ui/companions/testing.ts
  - backend/db/ddl/V000000048__create_character_away_reports_table.sql
  - backend/EndlessBattle.Tests/Support/InMemoryUnitOfWork.cs
  - backend/EndlessBattle.Tests/Domain/Economy/ShopTests.cs
  - backend/EndlessBattle.Application/Characters/PlayerPresenceService.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/petFeeding.ts
  - backend/EndlessBattle.Tests/Support/CallbackRandomFactory.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetGrowthTests.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Api/MapOfflineReportTests.cs
  - backend/EndlessBattle.Api/Settlement/SettlementLog.cs
  - frontend/src/game/missions.ts
  - frontend/src/game/titleScreen.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbsorbTests.cs
  - frontend/src/api/schema.ts
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - scripts/compare-test-cases.mjs
  - frontend/src/ui/bag/PickListPanel.tsx
  - backend/EndlessBattle.Tests/Application/BalanceReportRegistrationTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Tests/Api/PendingAwayReportTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryContract.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportRepository.cs
  - frontend/src/game/companions.ts
  - frontend/src/ui/bag/BagTalkLayer.tsx
  - backend/EndlessBattle.Tests/Support/ManualTimerProvider.cs
  - frontend/src/game/batchSale.ts
  - backend/EndlessBattle.Tests/Api/IdleSettlementScheduleTests.cs
  - tools/assets/src/testing/images.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Domain/Forge/Synthesis.cs
  - backend/EndlessBattle.Domain/Pets/PetGrowth.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Application/Balance/JobAbilitiesService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/missions/MissionPage.tsx
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - backend/EndlessBattle.Tests/Support/ReportContent.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AwayReportTests.cs
  - frontend/src/ui/adventure/AdventureScreen.css
  - backend/EndlessBattle.Tests/Api/RebirthEndpointsTests.cs
  - frontend/src/api/companionData.ts
  - frontend/src/ui/bag/BagGrid.tsx
  - admin/src/content/skills/skillFormTest.tsx
  - backend/EndlessBattle.Domain/World/LiberationTracker.cs
  - backend/EndlessBattle.Tests/Support/InMemoryCharacterRepository.cs
  - frontend/src/ui/companions/PetPanel.tsx
  - backend/EndlessBattle.Application/Balance/IBalanceReportBuilder.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterAwayReport.cs
  - backend/EndlessBattle.Tests/Api/ProtectionEndpointsTests.cs
  - backend/EndlessBattle.Tests/Support/MySqlDatabaseFixture.cs
  - backend/EndlessBattle.Tests/Application/LiberateOnceTests.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/LastSeenTests.cs
  - backend/EndlessBattle.Domain/Characters/CharacterFactory.cs
  - frontend/src/game/missionTalk.ts
  - backend/EndlessBattle.Domain/Items/InventoryEntry.cs
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EfUnitOfWorkTests.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Api/Settlement/IdleSettlementSchedule.cs
  - backend/EndlessBattle.Tests/Support/InterruptedCharacterRepository.cs
  - backend/EndlessBattle.Application/Inventory/IInventoryRepository.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Domain/Adventure/AwayReport.cs
  - frontend/src/ui/feedback/useActionFeedback.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/game/forge.ts
  - backend/EndlessBattle.Application/Adventure/IdleSettlementService.cs
  - frontend/src/ui/feedback/useLoad.ts
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/kit/InstanceLock.tsx
  - frontend/src/ui/feedback/ActionWait.css
  - frontend/src/ui/companions/StableScreen.tsx
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/game/forgeTalk.ts
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetRulesTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterInventory.cs
  - backend/EndlessBattle.Api/Program.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Support/InMemoryAwayReportRepository.cs
  - frontend/src/game/pets.ts
  - scripts/check-timings.mjs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/api/missionData.ts
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Application/Rest/InnService.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryReport.cs
  - backend/EndlessBattle.Tests/Api/CompleteLiberationTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Application/Adventure/ICharacterSettlementGate.cs
  - backend/EndlessBattle.Application/Admin/ContentReportService.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Api/appsettings.json
  - backend/EndlessBattle.Infrastructure/Persistence/EfUnitOfWork.cs
  - backend/EndlessBattle.Application/Missions/MissionBoardReader.cs
  - frontend/src/api/client.ts
  - frontend/src/ui/companions/useKeeper.ts
  - backend/EndlessBattle.Infrastructure/Persistence/InventoryRepository.cs
  - backend/EndlessBattle.Tests/Support/SampleBalanceReports.cs
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterPet.cs
  - backend/EndlessBattle.Infrastructure/Concurrency/CharacterSettlementGate.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Domain/Missions/KillCounter.cs
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/api/adventureData.ts
  - frontend/src/game/hiddenTime.ts
  - backend/EndlessBattle.Domain/Missions/MissionBoard.cs
  - backend/EndlessBattle.Tests/Domain/Rest/InnTests.cs
  - frontend/src/ui/adventure/useAwayTalk.tsx
  - frontend/src/ui/bag/BagPage.tsx
  - scripts/check-timings.test.mjs
  - frontend/src/ui/kit/HeadCard.tsx
  - backend/EndlessBattle.Tests/Api/MissionEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/SettlementPassTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/DeliveryTests.cs
  - frontend/src/game/companionsTalk.ts
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - frontend/src/ui/useAdventureLoop.ts
  - scripts/check-timing-test.sh
  - backend/EndlessBattle.Domain/Pets/Pet.cs
  - backend/EndlessBattle.Domain/Progression/LevelUpTotals.cs
  - backend/EndlessBattle.Tests/Support/LoggingCharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/InMemoryInventoryRepository.cs
  - frontend/src/ui/companions/PetSummaryRow.tsx
  - frontend/src/game/awayCatchUp.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - backend/EndlessBattle.Api/Endpoints/PlayerPresenceFilter.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Domain/Pets/PetRules.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/SettlementLogTests.cs
  - frontend/src/ui/companions/PetFeedingPanel.tsx
  - frontend/src/ui/kit/TalkScene.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Domain/Rest/Inn.cs
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - frontend/src/ui/feedback/WaitDots.tsx
  - frontend/src/ui/missions/MissionsScreen.tsx
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - scripts/compare-test-cases.test.mjs
  - frontend/src/ui/App.tsx
  - frontend/src/motion/timings.ts
tests:
  - frontend/src/ui/GameScreen.test.tsx
  - admin/src/content/skills/SkillValues.test.ts
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/api/adventureData.test.ts
  - tools/assets/src/portrait.test.ts
  - frontend/src/ui/App.test.tsx
  - tools/assets/src/design.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/awayCatchUp.test.ts
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - admin/src/content/skills/SkillListPage.test.tsx
  - frontend/src/game/missionTalk.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/title/TitleScreen.test.tsx
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/game/petFeeding.test.ts
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/create/CreateScreen.test.tsx
  - frontend/src/api/companionData.test.ts
  - frontend/src/game/missionPlaque.test.ts
  - frontend/src/ui/bag/BagLock.test.tsx
  - admin/src/content/jobs/JobListPage.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/titleScreen.test.ts
  - frontend/src/game/batchSale.test.ts
  - frontend/src/ui/companions/PetFeeding.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - tools/assets/src/cli.test.ts
  - frontend/src/api/missionData.test.ts
  - frontend/src/game/hiddenTime.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/ui/bag/BagPage.test.tsx
  - frontend/src/game/missions.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/companions/PetPage.test.tsx
  - frontend/src/api/client.test.ts
-->

---
### Requirement: Offline time is capped at 24 hours

The character SHALL keep the moment of its last player request: every request the signed-in player's client makes to the game API SHALL set it to the request time (a stored moment less than 60 seconds old MAY be left as it is), except that a request arriving after the away limit SHALL leave it unchanged until the response that discards the time after the limit, which SHALL set it to that request's time; a settlement the schedule makes SHALL NOT change it. The away limit SHALL be that moment plus 86400 seconds. No settlement SHALL settle idle time after the away limit.

A player request that arrives after the away limit SHALL first settle the idle time up to the away limit, one pass at a time, and SHALL then discard the time from the away limit to the request: the settled time SHALL become the request time, the character SHALL continue as one without a stored wait, and the request SHALL be reported as capped. A character whose row was stored before this rule SHALL take its settled time as its last player request.

#### Scenario: Thirty hours offline

- **GIVEN** a character whose last player request and settled time were 108000 seconds ago, with no settlement since
- **WHEN** it requests `POST /api/adventure/offline` until `caughtUp` is true
- **THEN** only the first 86400 seconds after its last player request are simulated, the last 21600 seconds are discarded, and its settled time is the time of the last request

#### Scenario: The limit does not move while catching up

- **GIVEN** a character whose last player request and settled time were 108000 seconds ago, with no settlement since
- **WHEN** it requests `POST /api/adventure/offline` once and the response has `caughtUp` false
- **THEN** its moment of the last player request is unchanged, so the following requests still stop at 86400 seconds after it

#### Scenario: The schedule stops at the away limit

- **GIVEN** a character whose last player request was 90000 seconds ago and whose idle time has been settled up to the away limit
- **WHEN** the schedule runs
- **THEN** nothing is settled for that character and nothing is written

#### Scenario: A player in town is not away

- **GIVEN** a character whose player has only fed pets and shopped for 30 hours, without opening the adventure screen
- **WHEN** the schedule runs
- **THEN** the character's idle time is still settled, because each of those requests moved the away limit

#### Scenario: A watching player is never capped

- **WHEN** a character requests `POST /api/adventure/advance` every few seconds for 30 hours
- **THEN** no time is discarded, because each request moves the away limit


<!-- @trace
source: scheduled-idle-settlement
updated: 2026-12-30
code:
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AwayReportRepositoryTests.cs
  - backend/EndlessBattle.Tests/Support/TestInventoryServices.cs
  - frontend/src/ui/bag/ItemCard.tsx
  - backend/EndlessBattle.Domain/Missions/MissionRules.cs
  - backend/EndlessBattle.Tests/Support/SilentSettlementLog.cs
  - backend/db/ddl/V000000047__add_character_last_seen_at.sql
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Support/TestCharacters.cs
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Application/Characters/ICharacterRepository.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionBoardTests.cs
  - backend/EndlessBattle.Tests/Api/CancelledSettlementTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/SynthesisTests.cs
  - backend/EndlessBattle.Tests/Api/SettlementGateTests.cs
  - backend/EndlessBattle.Tests/Support/RecordingLogger.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Application/Adventure/IAwayReportRepository.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Application/Adventure/ISettlementLog.cs
  - scripts/check.sh
  - frontend/src/game/bagTalk.ts
  - frontend/vite.config.ts
  - backend/EndlessBattle.Domain/Progression/LevelUpReport.cs
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/db/ddl/V000000049__add_pet_equipment_locks.sql
  - backend/EndlessBattle.Infrastructure/Persistence/PetRepository.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportJson.cs
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - frontend/src/ui/companions/testing.ts
  - backend/db/ddl/V000000048__create_character_away_reports_table.sql
  - backend/EndlessBattle.Tests/Support/InMemoryUnitOfWork.cs
  - backend/EndlessBattle.Tests/Domain/Economy/ShopTests.cs
  - backend/EndlessBattle.Application/Characters/PlayerPresenceService.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/petFeeding.ts
  - backend/EndlessBattle.Tests/Support/CallbackRandomFactory.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetGrowthTests.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Api/MapOfflineReportTests.cs
  - backend/EndlessBattle.Api/Settlement/SettlementLog.cs
  - frontend/src/game/missions.ts
  - frontend/src/game/titleScreen.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbsorbTests.cs
  - frontend/src/api/schema.ts
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - scripts/compare-test-cases.mjs
  - frontend/src/ui/bag/PickListPanel.tsx
  - backend/EndlessBattle.Tests/Application/BalanceReportRegistrationTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Tests/Api/PendingAwayReportTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryContract.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportRepository.cs
  - frontend/src/game/companions.ts
  - frontend/src/ui/bag/BagTalkLayer.tsx
  - backend/EndlessBattle.Tests/Support/ManualTimerProvider.cs
  - frontend/src/game/batchSale.ts
  - backend/EndlessBattle.Tests/Api/IdleSettlementScheduleTests.cs
  - tools/assets/src/testing/images.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Domain/Forge/Synthesis.cs
  - backend/EndlessBattle.Domain/Pets/PetGrowth.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Application/Balance/JobAbilitiesService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/missions/MissionPage.tsx
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - backend/EndlessBattle.Tests/Support/ReportContent.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AwayReportTests.cs
  - frontend/src/ui/adventure/AdventureScreen.css
  - backend/EndlessBattle.Tests/Api/RebirthEndpointsTests.cs
  - frontend/src/api/companionData.ts
  - frontend/src/ui/bag/BagGrid.tsx
  - admin/src/content/skills/skillFormTest.tsx
  - backend/EndlessBattle.Domain/World/LiberationTracker.cs
  - backend/EndlessBattle.Tests/Support/InMemoryCharacterRepository.cs
  - frontend/src/ui/companions/PetPanel.tsx
  - backend/EndlessBattle.Application/Balance/IBalanceReportBuilder.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterAwayReport.cs
  - backend/EndlessBattle.Tests/Api/ProtectionEndpointsTests.cs
  - backend/EndlessBattle.Tests/Support/MySqlDatabaseFixture.cs
  - backend/EndlessBattle.Tests/Application/LiberateOnceTests.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/LastSeenTests.cs
  - backend/EndlessBattle.Domain/Characters/CharacterFactory.cs
  - frontend/src/game/missionTalk.ts
  - backend/EndlessBattle.Domain/Items/InventoryEntry.cs
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EfUnitOfWorkTests.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Api/Settlement/IdleSettlementSchedule.cs
  - backend/EndlessBattle.Tests/Support/InterruptedCharacterRepository.cs
  - backend/EndlessBattle.Application/Inventory/IInventoryRepository.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Domain/Adventure/AwayReport.cs
  - frontend/src/ui/feedback/useActionFeedback.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/game/forge.ts
  - backend/EndlessBattle.Application/Adventure/IdleSettlementService.cs
  - frontend/src/ui/feedback/useLoad.ts
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/kit/InstanceLock.tsx
  - frontend/src/ui/feedback/ActionWait.css
  - frontend/src/ui/companions/StableScreen.tsx
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/game/forgeTalk.ts
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetRulesTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterInventory.cs
  - backend/EndlessBattle.Api/Program.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Support/InMemoryAwayReportRepository.cs
  - frontend/src/game/pets.ts
  - scripts/check-timings.mjs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/api/missionData.ts
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Application/Rest/InnService.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryReport.cs
  - backend/EndlessBattle.Tests/Api/CompleteLiberationTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Application/Adventure/ICharacterSettlementGate.cs
  - backend/EndlessBattle.Application/Admin/ContentReportService.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Api/appsettings.json
  - backend/EndlessBattle.Infrastructure/Persistence/EfUnitOfWork.cs
  - backend/EndlessBattle.Application/Missions/MissionBoardReader.cs
  - frontend/src/api/client.ts
  - frontend/src/ui/companions/useKeeper.ts
  - backend/EndlessBattle.Infrastructure/Persistence/InventoryRepository.cs
  - backend/EndlessBattle.Tests/Support/SampleBalanceReports.cs
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterPet.cs
  - backend/EndlessBattle.Infrastructure/Concurrency/CharacterSettlementGate.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Domain/Missions/KillCounter.cs
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/api/adventureData.ts
  - frontend/src/game/hiddenTime.ts
  - backend/EndlessBattle.Domain/Missions/MissionBoard.cs
  - backend/EndlessBattle.Tests/Domain/Rest/InnTests.cs
  - frontend/src/ui/adventure/useAwayTalk.tsx
  - frontend/src/ui/bag/BagPage.tsx
  - scripts/check-timings.test.mjs
  - frontend/src/ui/kit/HeadCard.tsx
  - backend/EndlessBattle.Tests/Api/MissionEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/SettlementPassTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/DeliveryTests.cs
  - frontend/src/game/companionsTalk.ts
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - frontend/src/ui/useAdventureLoop.ts
  - scripts/check-timing-test.sh
  - backend/EndlessBattle.Domain/Pets/Pet.cs
  - backend/EndlessBattle.Domain/Progression/LevelUpTotals.cs
  - backend/EndlessBattle.Tests/Support/LoggingCharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/InMemoryInventoryRepository.cs
  - frontend/src/ui/companions/PetSummaryRow.tsx
  - frontend/src/game/awayCatchUp.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - backend/EndlessBattle.Api/Endpoints/PlayerPresenceFilter.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Domain/Pets/PetRules.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/SettlementLogTests.cs
  - frontend/src/ui/companions/PetFeedingPanel.tsx
  - frontend/src/ui/kit/TalkScene.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Domain/Rest/Inn.cs
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - frontend/src/ui/feedback/WaitDots.tsx
  - frontend/src/ui/missions/MissionsScreen.tsx
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - scripts/compare-test-cases.test.mjs
  - frontend/src/ui/App.tsx
  - frontend/src/motion/timings.ts
tests:
  - frontend/src/ui/GameScreen.test.tsx
  - admin/src/content/skills/SkillValues.test.ts
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/api/adventureData.test.ts
  - tools/assets/src/portrait.test.ts
  - frontend/src/ui/App.test.tsx
  - tools/assets/src/design.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/awayCatchUp.test.ts
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - admin/src/content/skills/SkillListPage.test.tsx
  - frontend/src/game/missionTalk.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/title/TitleScreen.test.tsx
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/game/petFeeding.test.ts
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/create/CreateScreen.test.tsx
  - frontend/src/api/companionData.test.ts
  - frontend/src/game/missionPlaque.test.ts
  - frontend/src/ui/bag/BagLock.test.tsx
  - admin/src/content/jobs/JobListPage.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/titleScreen.test.ts
  - frontend/src/game/batchSale.test.ts
  - frontend/src/ui/companions/PetFeeding.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - tools/assets/src/cli.test.ts
  - frontend/src/api/missionData.test.ts
  - frontend/src/game/hiddenTime.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/ui/bag/BagPage.test.tsx
  - frontend/src/game/missions.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/companions/PetPage.test.tsx
  - frontend/src/api/client.test.ts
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

`POST /api/adventure/offline` SHALL settle one pass (see "A settlement advances at most four hours at a time") of the time since the character's settled time at the idle pace (see "Time without a watching request is settled at the idle pace"), with the same away limit, the same handling of a removed place and the same conflict response when the character changed meanwhile as `POST /api/adventure/advance`. It SHALL NOT open an encounter at the request time, so its `events` SHALL always be empty and `eventsCoverAll` SHALL be false whenever its summary counts a fight. It SHALL return every field of the advance response plus an `offline` object describing that settlement together with the pending away report (see "Gains settled between reports are kept for the next report"):

| Field | Meaning |
| --- | --- |
| `awaySeconds` | Whole seconds to the request time, rounded down, counted from the start of the pending away report, or from the last settled time when there is no pending report; 0 when that time is not positive. It is not reduced by the away limit. |
| `capped` | True only when the request came after the away limit, so the time after the limit was discarded. |
| `caughtUp` | True when, after this response, nothing is left to settle before the request time. False when another pass is still due; the client then requests again. |
| `levelBefore` | The character's level at the start of the pending away report, or before this settlement when there is no pending report. |
| `items` | The items the pending away report and this settlement put into the bag, from the character's and the mercenary's battles together, one entry per item with `itemId`, `name` and `quantity`, in the order each item first dropped. |
| `discardedItems` | The number of dropped items thrown away because the bag had no room, in the pending away report and this settlement together. |
| `missions` | One entry for each mission whose kill progress grew during the pending away report or this settlement, with `missionId`, `title`, `progress` (the sum of its targets' progress afterwards), `required` (the sum of its targets' required counts) and `targetsMet` (true when every target is full). |

When the settlement simulates nothing (no time elapsed, or the character was moved out of a removed place), and there is no pending away report, `offline` SHALL report `capped` false, `caughtUp` true, `levelBefore` equal to the current level, and empty `items` and `missions` with `discardedItems` 0. When `caughtUp` is false the summary and the `offline` fields SHALL carry the totals gathered so far and the pending away report SHALL be kept; when it is true they SHALL carry the whole pending away report merged with this settlement, and the pending away report SHALL be cleared in the same transaction. The `offline` object SHALL NOT have a `captured` field, and the summary SHALL NOT have a `petsCaptured` field. The server SHALL NOT decide whether the report is shown; the client compares `awaySeconds` with its own threshold. `POST /api/adventure/advance` SHALL keep its response without `offline`.

#### Scenario: Returning after an hour

- **WHEN** a character last settled 3600 seconds ago requests `POST /api/adventure/offline`
- **THEN** the response has no events, a summary of the battles that began in that hour at the idle pace, `eventsCoverAll` false, the settled character, and `offline.awaySeconds` is 3600 with `offline.capped` false and `offline.caughtUp` true

#### Scenario: Away longer than the cap

- **WHEN** a character whose last player request and settled time were 108000 seconds ago, with no settlement since, requests `POST /api/adventure/offline` until `caughtUp` is true
- **THEN** after the responses with `caughtUp` false, the one with `caughtUp` true reports the first 86400 seconds after the last player request as settled, `offline.awaySeconds` 108000 and `offline.capped` true

#### Scenario: Nothing to settle

- **WHEN** a character requests `POST /api/adventure/offline` twice at the same moment
- **THEN** the second response has no events, an empty summary, `offline.awaySeconds` 0, `offline.capped` false, `offline.caughtUp` true, `offline.levelBefore` equal to the character's level, and empty `items` and `missions`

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
- **THEN** the response has no events, an empty summary and `waitSecondsLeft` 0, and nothing but the moment of the last player request is written

#### Scenario: Advance has no offline report

- **WHEN** a character last settled 3600 seconds ago requests `POST /api/adventure/advance`
- **THEN** the response has no `offline` field

#### Scenario: Ten hours away take three requests

- **GIVEN** a character whose last player request and settled time were 36000 seconds ago, with no settlement since
- **WHEN** the client requests `POST /api/adventure/offline` three times in a row
- **THEN** the first two responses have `offline.caughtUp` false and the third has `offline.caughtUp` true, `offline.awaySeconds` at least 36000, and a summary that counts the battles of all three passes

#### Scenario: What the schedule settled is reported on return

- **GIVEN** a character away for 3600 seconds whose idle time the schedule has already settled, winning fights that dropped two of one item
- **WHEN** it requests `POST /api/adventure/offline`
- **THEN** `offline.awaySeconds` is at least 3600, the summary counts those fights, `offline.items` lists that item with quantity 2, and a second request at once reports an empty summary


<!-- @trace
source: scheduled-idle-settlement
updated: 2026-12-30
code:
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AwayReportRepositoryTests.cs
  - backend/EndlessBattle.Tests/Support/TestInventoryServices.cs
  - frontend/src/ui/bag/ItemCard.tsx
  - backend/EndlessBattle.Domain/Missions/MissionRules.cs
  - backend/EndlessBattle.Tests/Support/SilentSettlementLog.cs
  - backend/db/ddl/V000000047__add_character_last_seen_at.sql
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Support/TestCharacters.cs
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Application/Characters/ICharacterRepository.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionBoardTests.cs
  - backend/EndlessBattle.Tests/Api/CancelledSettlementTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/SynthesisTests.cs
  - backend/EndlessBattle.Tests/Api/SettlementGateTests.cs
  - backend/EndlessBattle.Tests/Support/RecordingLogger.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Application/Adventure/IAwayReportRepository.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Application/Adventure/ISettlementLog.cs
  - scripts/check.sh
  - frontend/src/game/bagTalk.ts
  - frontend/vite.config.ts
  - backend/EndlessBattle.Domain/Progression/LevelUpReport.cs
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/db/ddl/V000000049__add_pet_equipment_locks.sql
  - backend/EndlessBattle.Infrastructure/Persistence/PetRepository.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportJson.cs
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - frontend/src/ui/companions/testing.ts
  - backend/db/ddl/V000000048__create_character_away_reports_table.sql
  - backend/EndlessBattle.Tests/Support/InMemoryUnitOfWork.cs
  - backend/EndlessBattle.Tests/Domain/Economy/ShopTests.cs
  - backend/EndlessBattle.Application/Characters/PlayerPresenceService.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/petFeeding.ts
  - backend/EndlessBattle.Tests/Support/CallbackRandomFactory.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetGrowthTests.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Api/MapOfflineReportTests.cs
  - backend/EndlessBattle.Api/Settlement/SettlementLog.cs
  - frontend/src/game/missions.ts
  - frontend/src/game/titleScreen.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbsorbTests.cs
  - frontend/src/api/schema.ts
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - scripts/compare-test-cases.mjs
  - frontend/src/ui/bag/PickListPanel.tsx
  - backend/EndlessBattle.Tests/Application/BalanceReportRegistrationTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Tests/Api/PendingAwayReportTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryContract.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportRepository.cs
  - frontend/src/game/companions.ts
  - frontend/src/ui/bag/BagTalkLayer.tsx
  - backend/EndlessBattle.Tests/Support/ManualTimerProvider.cs
  - frontend/src/game/batchSale.ts
  - backend/EndlessBattle.Tests/Api/IdleSettlementScheduleTests.cs
  - tools/assets/src/testing/images.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Domain/Forge/Synthesis.cs
  - backend/EndlessBattle.Domain/Pets/PetGrowth.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Application/Balance/JobAbilitiesService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/missions/MissionPage.tsx
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - backend/EndlessBattle.Tests/Support/ReportContent.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AwayReportTests.cs
  - frontend/src/ui/adventure/AdventureScreen.css
  - backend/EndlessBattle.Tests/Api/RebirthEndpointsTests.cs
  - frontend/src/api/companionData.ts
  - frontend/src/ui/bag/BagGrid.tsx
  - admin/src/content/skills/skillFormTest.tsx
  - backend/EndlessBattle.Domain/World/LiberationTracker.cs
  - backend/EndlessBattle.Tests/Support/InMemoryCharacterRepository.cs
  - frontend/src/ui/companions/PetPanel.tsx
  - backend/EndlessBattle.Application/Balance/IBalanceReportBuilder.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterAwayReport.cs
  - backend/EndlessBattle.Tests/Api/ProtectionEndpointsTests.cs
  - backend/EndlessBattle.Tests/Support/MySqlDatabaseFixture.cs
  - backend/EndlessBattle.Tests/Application/LiberateOnceTests.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/LastSeenTests.cs
  - backend/EndlessBattle.Domain/Characters/CharacterFactory.cs
  - frontend/src/game/missionTalk.ts
  - backend/EndlessBattle.Domain/Items/InventoryEntry.cs
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EfUnitOfWorkTests.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Api/Settlement/IdleSettlementSchedule.cs
  - backend/EndlessBattle.Tests/Support/InterruptedCharacterRepository.cs
  - backend/EndlessBattle.Application/Inventory/IInventoryRepository.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Domain/Adventure/AwayReport.cs
  - frontend/src/ui/feedback/useActionFeedback.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/game/forge.ts
  - backend/EndlessBattle.Application/Adventure/IdleSettlementService.cs
  - frontend/src/ui/feedback/useLoad.ts
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/kit/InstanceLock.tsx
  - frontend/src/ui/feedback/ActionWait.css
  - frontend/src/ui/companions/StableScreen.tsx
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/game/forgeTalk.ts
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetRulesTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterInventory.cs
  - backend/EndlessBattle.Api/Program.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Support/InMemoryAwayReportRepository.cs
  - frontend/src/game/pets.ts
  - scripts/check-timings.mjs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/api/missionData.ts
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Application/Rest/InnService.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryReport.cs
  - backend/EndlessBattle.Tests/Api/CompleteLiberationTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Application/Adventure/ICharacterSettlementGate.cs
  - backend/EndlessBattle.Application/Admin/ContentReportService.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Api/appsettings.json
  - backend/EndlessBattle.Infrastructure/Persistence/EfUnitOfWork.cs
  - backend/EndlessBattle.Application/Missions/MissionBoardReader.cs
  - frontend/src/api/client.ts
  - frontend/src/ui/companions/useKeeper.ts
  - backend/EndlessBattle.Infrastructure/Persistence/InventoryRepository.cs
  - backend/EndlessBattle.Tests/Support/SampleBalanceReports.cs
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterPet.cs
  - backend/EndlessBattle.Infrastructure/Concurrency/CharacterSettlementGate.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Domain/Missions/KillCounter.cs
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/api/adventureData.ts
  - frontend/src/game/hiddenTime.ts
  - backend/EndlessBattle.Domain/Missions/MissionBoard.cs
  - backend/EndlessBattle.Tests/Domain/Rest/InnTests.cs
  - frontend/src/ui/adventure/useAwayTalk.tsx
  - frontend/src/ui/bag/BagPage.tsx
  - scripts/check-timings.test.mjs
  - frontend/src/ui/kit/HeadCard.tsx
  - backend/EndlessBattle.Tests/Api/MissionEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/SettlementPassTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/DeliveryTests.cs
  - frontend/src/game/companionsTalk.ts
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - frontend/src/ui/useAdventureLoop.ts
  - scripts/check-timing-test.sh
  - backend/EndlessBattle.Domain/Pets/Pet.cs
  - backend/EndlessBattle.Domain/Progression/LevelUpTotals.cs
  - backend/EndlessBattle.Tests/Support/LoggingCharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/InMemoryInventoryRepository.cs
  - frontend/src/ui/companions/PetSummaryRow.tsx
  - frontend/src/game/awayCatchUp.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - backend/EndlessBattle.Api/Endpoints/PlayerPresenceFilter.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Domain/Pets/PetRules.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/SettlementLogTests.cs
  - frontend/src/ui/companions/PetFeedingPanel.tsx
  - frontend/src/ui/kit/TalkScene.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Domain/Rest/Inn.cs
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - frontend/src/ui/feedback/WaitDots.tsx
  - frontend/src/ui/missions/MissionsScreen.tsx
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - scripts/compare-test-cases.test.mjs
  - frontend/src/ui/App.tsx
  - frontend/src/motion/timings.ts
tests:
  - frontend/src/ui/GameScreen.test.tsx
  - admin/src/content/skills/SkillValues.test.ts
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/api/adventureData.test.ts
  - tools/assets/src/portrait.test.ts
  - frontend/src/ui/App.test.tsx
  - tools/assets/src/design.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/awayCatchUp.test.ts
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - admin/src/content/skills/SkillListPage.test.tsx
  - frontend/src/game/missionTalk.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/title/TitleScreen.test.tsx
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/game/petFeeding.test.ts
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/create/CreateScreen.test.tsx
  - frontend/src/api/companionData.test.ts
  - frontend/src/game/missionPlaque.test.ts
  - frontend/src/ui/bag/BagLock.test.tsx
  - admin/src/content/jobs/JobListPage.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/titleScreen.test.ts
  - frontend/src/game/batchSale.test.ts
  - frontend/src/ui/companions/PetFeeding.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - tools/assets/src/cli.test.ts
  - frontend/src/api/missionData.test.ts
  - frontend/src/game/hiddenTime.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/ui/bag/BagPage.test.tsx
  - frontend/src/game/missions.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/companions/PetPage.test.tsx
  - frontend/src/api/client.test.ts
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

Every settlement of the adventure (the two adventure requests, and the settlements made before a move, a settings change, the use of an item that settles first and a skill slot change) and every settlement the schedule makes (see the `scheduled-settlement` capability) SHALL first settle the idle time: the time from the character's settled time to the current time, in every place alike, bounded by the away limit (see "Offline time is capped at 24 hours") and settled one pass at a time (see "A settlement advances at most four hours at a time"). Idle encounters SHALL be placed by the server's clock at the idle pace of `battle-pacing` "Idle waits are one and a half times as long": the first begins when the idle length of the wait the character is in has passed, and each following one begins when the idle length of the wait before it has passed. An idle encounter that begins before the end of the idle time SHALL be settled in full, with the rest or interval that follows it, even when it ends later; one that would begin at or after that end SHALL NOT be settled. Idle encounters SHALL be settled without events.

After a settlement that settled at least one idle encounter, the character's settled time SHALL be the moment the last wait began plus that wait's watched length (5, 10 or 20 seconds), and the stored wait SHALL be that wait with its watched length. A settlement that finds no idle encounter to settle and opens none SHALL write nothing, except that one made for a player request SHALL still store the moment of the last player request; storing that moment alone SHALL NOT count as a change of the character for the conflict response.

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
- **THEN** no encounter is settled and nothing but the moment of the last player request is written

#### Scenario: An idle battle under way is settled in full

- **WHEN** an idle encounter begins 1 second before the settlement and its fight lasts 4 seconds
- **THEN** the whole fight and the wait after it are settled, the summary counts it, and the settled time is in the future

#### Scenario: A character without a stored wait

- **WHEN** a character with no stored wait is settled 10 seconds after its settled time
- **THEN** the first idle encounter begins at the settled time itself


<!-- @trace
source: scheduled-idle-settlement
updated: 2026-12-30
code:
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AwayReportRepositoryTests.cs
  - backend/EndlessBattle.Tests/Support/TestInventoryServices.cs
  - frontend/src/ui/bag/ItemCard.tsx
  - backend/EndlessBattle.Domain/Missions/MissionRules.cs
  - backend/EndlessBattle.Tests/Support/SilentSettlementLog.cs
  - backend/db/ddl/V000000047__add_character_last_seen_at.sql
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Support/TestCharacters.cs
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Application/Characters/ICharacterRepository.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionBoardTests.cs
  - backend/EndlessBattle.Tests/Api/CancelledSettlementTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/SynthesisTests.cs
  - backend/EndlessBattle.Tests/Api/SettlementGateTests.cs
  - backend/EndlessBattle.Tests/Support/RecordingLogger.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Application/Adventure/IAwayReportRepository.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Application/Adventure/ISettlementLog.cs
  - scripts/check.sh
  - frontend/src/game/bagTalk.ts
  - frontend/vite.config.ts
  - backend/EndlessBattle.Domain/Progression/LevelUpReport.cs
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/db/ddl/V000000049__add_pet_equipment_locks.sql
  - backend/EndlessBattle.Infrastructure/Persistence/PetRepository.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportJson.cs
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - frontend/src/ui/companions/testing.ts
  - backend/db/ddl/V000000048__create_character_away_reports_table.sql
  - backend/EndlessBattle.Tests/Support/InMemoryUnitOfWork.cs
  - backend/EndlessBattle.Tests/Domain/Economy/ShopTests.cs
  - backend/EndlessBattle.Application/Characters/PlayerPresenceService.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/petFeeding.ts
  - backend/EndlessBattle.Tests/Support/CallbackRandomFactory.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetGrowthTests.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Api/MapOfflineReportTests.cs
  - backend/EndlessBattle.Api/Settlement/SettlementLog.cs
  - frontend/src/game/missions.ts
  - frontend/src/game/titleScreen.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbsorbTests.cs
  - frontend/src/api/schema.ts
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - scripts/compare-test-cases.mjs
  - frontend/src/ui/bag/PickListPanel.tsx
  - backend/EndlessBattle.Tests/Application/BalanceReportRegistrationTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Tests/Api/PendingAwayReportTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryContract.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportRepository.cs
  - frontend/src/game/companions.ts
  - frontend/src/ui/bag/BagTalkLayer.tsx
  - backend/EndlessBattle.Tests/Support/ManualTimerProvider.cs
  - frontend/src/game/batchSale.ts
  - backend/EndlessBattle.Tests/Api/IdleSettlementScheduleTests.cs
  - tools/assets/src/testing/images.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Domain/Forge/Synthesis.cs
  - backend/EndlessBattle.Domain/Pets/PetGrowth.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Application/Balance/JobAbilitiesService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/missions/MissionPage.tsx
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - backend/EndlessBattle.Tests/Support/ReportContent.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AwayReportTests.cs
  - frontend/src/ui/adventure/AdventureScreen.css
  - backend/EndlessBattle.Tests/Api/RebirthEndpointsTests.cs
  - frontend/src/api/companionData.ts
  - frontend/src/ui/bag/BagGrid.tsx
  - admin/src/content/skills/skillFormTest.tsx
  - backend/EndlessBattle.Domain/World/LiberationTracker.cs
  - backend/EndlessBattle.Tests/Support/InMemoryCharacterRepository.cs
  - frontend/src/ui/companions/PetPanel.tsx
  - backend/EndlessBattle.Application/Balance/IBalanceReportBuilder.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterAwayReport.cs
  - backend/EndlessBattle.Tests/Api/ProtectionEndpointsTests.cs
  - backend/EndlessBattle.Tests/Support/MySqlDatabaseFixture.cs
  - backend/EndlessBattle.Tests/Application/LiberateOnceTests.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/LastSeenTests.cs
  - backend/EndlessBattle.Domain/Characters/CharacterFactory.cs
  - frontend/src/game/missionTalk.ts
  - backend/EndlessBattle.Domain/Items/InventoryEntry.cs
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EfUnitOfWorkTests.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Api/Settlement/IdleSettlementSchedule.cs
  - backend/EndlessBattle.Tests/Support/InterruptedCharacterRepository.cs
  - backend/EndlessBattle.Application/Inventory/IInventoryRepository.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Domain/Adventure/AwayReport.cs
  - frontend/src/ui/feedback/useActionFeedback.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/game/forge.ts
  - backend/EndlessBattle.Application/Adventure/IdleSettlementService.cs
  - frontend/src/ui/feedback/useLoad.ts
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/kit/InstanceLock.tsx
  - frontend/src/ui/feedback/ActionWait.css
  - frontend/src/ui/companions/StableScreen.tsx
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/game/forgeTalk.ts
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetRulesTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterInventory.cs
  - backend/EndlessBattle.Api/Program.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Support/InMemoryAwayReportRepository.cs
  - frontend/src/game/pets.ts
  - scripts/check-timings.mjs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/api/missionData.ts
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Application/Rest/InnService.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryReport.cs
  - backend/EndlessBattle.Tests/Api/CompleteLiberationTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Application/Adventure/ICharacterSettlementGate.cs
  - backend/EndlessBattle.Application/Admin/ContentReportService.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Api/appsettings.json
  - backend/EndlessBattle.Infrastructure/Persistence/EfUnitOfWork.cs
  - backend/EndlessBattle.Application/Missions/MissionBoardReader.cs
  - frontend/src/api/client.ts
  - frontend/src/ui/companions/useKeeper.ts
  - backend/EndlessBattle.Infrastructure/Persistence/InventoryRepository.cs
  - backend/EndlessBattle.Tests/Support/SampleBalanceReports.cs
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterPet.cs
  - backend/EndlessBattle.Infrastructure/Concurrency/CharacterSettlementGate.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Domain/Missions/KillCounter.cs
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/api/adventureData.ts
  - frontend/src/game/hiddenTime.ts
  - backend/EndlessBattle.Domain/Missions/MissionBoard.cs
  - backend/EndlessBattle.Tests/Domain/Rest/InnTests.cs
  - frontend/src/ui/adventure/useAwayTalk.tsx
  - frontend/src/ui/bag/BagPage.tsx
  - scripts/check-timings.test.mjs
  - frontend/src/ui/kit/HeadCard.tsx
  - backend/EndlessBattle.Tests/Api/MissionEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/SettlementPassTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/DeliveryTests.cs
  - frontend/src/game/companionsTalk.ts
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - frontend/src/ui/useAdventureLoop.ts
  - scripts/check-timing-test.sh
  - backend/EndlessBattle.Domain/Pets/Pet.cs
  - backend/EndlessBattle.Domain/Progression/LevelUpTotals.cs
  - backend/EndlessBattle.Tests/Support/LoggingCharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/InMemoryInventoryRepository.cs
  - frontend/src/ui/companions/PetSummaryRow.tsx
  - frontend/src/game/awayCatchUp.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - backend/EndlessBattle.Api/Endpoints/PlayerPresenceFilter.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Domain/Pets/PetRules.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/SettlementLogTests.cs
  - frontend/src/ui/companions/PetFeedingPanel.tsx
  - frontend/src/ui/kit/TalkScene.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Domain/Rest/Inn.cs
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - frontend/src/ui/feedback/WaitDots.tsx
  - frontend/src/ui/missions/MissionsScreen.tsx
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - scripts/compare-test-cases.test.mjs
  - frontend/src/ui/App.tsx
  - frontend/src/motion/timings.ts
tests:
  - frontend/src/ui/GameScreen.test.tsx
  - admin/src/content/skills/SkillValues.test.ts
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/api/adventureData.test.ts
  - tools/assets/src/portrait.test.ts
  - frontend/src/ui/App.test.tsx
  - tools/assets/src/design.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/awayCatchUp.test.ts
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - admin/src/content/skills/SkillListPage.test.tsx
  - frontend/src/game/missionTalk.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/title/TitleScreen.test.tsx
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/game/petFeeding.test.ts
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/create/CreateScreen.test.tsx
  - frontend/src/api/companionData.test.ts
  - frontend/src/game/missionPlaque.test.ts
  - frontend/src/ui/bag/BagLock.test.tsx
  - admin/src/content/jobs/JobListPage.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/titleScreen.test.ts
  - frontend/src/game/batchSale.test.ts
  - frontend/src/ui/companions/PetFeeding.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - tools/assets/src/cli.test.ts
  - frontend/src/api/missionData.test.ts
  - frontend/src/game/hiddenTime.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/ui/bag/BagPage.test.tsx
  - frontend/src/game/missions.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/companions/PetPage.test.tsx
  - frontend/src/api/client.test.ts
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

---
### Requirement: A settlement advances at most four hours at a time

One pass of a settlement SHALL settle the idle time from the character's settled time up to the earliest of: 14400 seconds after that settled time, the away limit, and the current time. An idle encounter that begins before that end SHALL be settled in full as before. Each pass SHALL be stored in its own transaction, with the mercenary's timeline settled to the same end.

`POST /api/adventure/offline`, `POST /api/adventure/catch-up` and a settlement the schedule makes SHALL run one pass. `POST /api/adventure/advance` and every request that settles first (changing equipment does not settle) SHALL run passes one after another until nothing is left to settle before the request time, and only then open the encounter or apply the change.

#### Scenario: A pass stops after four hours

- **GIVEN** a character whose settled time and last player request were 36000 seconds ago
- **WHEN** one pass is settled
- **THEN** only idle encounters that begin in the first 14400 seconds are settled and the settled time is stored about 14400 seconds later than before

#### Scenario: A move after ten hours settles everything first

- **GIVEN** a character whose settled time and last player request were 36000 seconds ago, with no settlement since
- **WHEN** it moves to another place
- **THEN** three passes are stored, each in its own transaction, and the move is applied only after the third

#### Scenario: A short absence is one pass

- **WHEN** a character last settled 3600 seconds ago requests `POST /api/adventure/offline`
- **THEN** one pass settles the whole hour and `offline.caughtUp` is true


<!-- @trace
source: scheduled-idle-settlement
updated: 2026-12-30
code:
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AwayReportRepositoryTests.cs
  - backend/EndlessBattle.Tests/Support/TestInventoryServices.cs
  - frontend/src/ui/bag/ItemCard.tsx
  - backend/EndlessBattle.Domain/Missions/MissionRules.cs
  - backend/EndlessBattle.Tests/Support/SilentSettlementLog.cs
  - backend/db/ddl/V000000047__add_character_last_seen_at.sql
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Support/TestCharacters.cs
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Application/Characters/ICharacterRepository.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionBoardTests.cs
  - backend/EndlessBattle.Tests/Api/CancelledSettlementTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/SynthesisTests.cs
  - backend/EndlessBattle.Tests/Api/SettlementGateTests.cs
  - backend/EndlessBattle.Tests/Support/RecordingLogger.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Application/Adventure/IAwayReportRepository.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Application/Adventure/ISettlementLog.cs
  - scripts/check.sh
  - frontend/src/game/bagTalk.ts
  - frontend/vite.config.ts
  - backend/EndlessBattle.Domain/Progression/LevelUpReport.cs
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/db/ddl/V000000049__add_pet_equipment_locks.sql
  - backend/EndlessBattle.Infrastructure/Persistence/PetRepository.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportJson.cs
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - frontend/src/ui/companions/testing.ts
  - backend/db/ddl/V000000048__create_character_away_reports_table.sql
  - backend/EndlessBattle.Tests/Support/InMemoryUnitOfWork.cs
  - backend/EndlessBattle.Tests/Domain/Economy/ShopTests.cs
  - backend/EndlessBattle.Application/Characters/PlayerPresenceService.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/petFeeding.ts
  - backend/EndlessBattle.Tests/Support/CallbackRandomFactory.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetGrowthTests.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Api/MapOfflineReportTests.cs
  - backend/EndlessBattle.Api/Settlement/SettlementLog.cs
  - frontend/src/game/missions.ts
  - frontend/src/game/titleScreen.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbsorbTests.cs
  - frontend/src/api/schema.ts
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - scripts/compare-test-cases.mjs
  - frontend/src/ui/bag/PickListPanel.tsx
  - backend/EndlessBattle.Tests/Application/BalanceReportRegistrationTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Tests/Api/PendingAwayReportTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryContract.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportRepository.cs
  - frontend/src/game/companions.ts
  - frontend/src/ui/bag/BagTalkLayer.tsx
  - backend/EndlessBattle.Tests/Support/ManualTimerProvider.cs
  - frontend/src/game/batchSale.ts
  - backend/EndlessBattle.Tests/Api/IdleSettlementScheduleTests.cs
  - tools/assets/src/testing/images.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Domain/Forge/Synthesis.cs
  - backend/EndlessBattle.Domain/Pets/PetGrowth.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Application/Balance/JobAbilitiesService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/missions/MissionPage.tsx
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - backend/EndlessBattle.Tests/Support/ReportContent.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AwayReportTests.cs
  - frontend/src/ui/adventure/AdventureScreen.css
  - backend/EndlessBattle.Tests/Api/RebirthEndpointsTests.cs
  - frontend/src/api/companionData.ts
  - frontend/src/ui/bag/BagGrid.tsx
  - admin/src/content/skills/skillFormTest.tsx
  - backend/EndlessBattle.Domain/World/LiberationTracker.cs
  - backend/EndlessBattle.Tests/Support/InMemoryCharacterRepository.cs
  - frontend/src/ui/companions/PetPanel.tsx
  - backend/EndlessBattle.Application/Balance/IBalanceReportBuilder.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterAwayReport.cs
  - backend/EndlessBattle.Tests/Api/ProtectionEndpointsTests.cs
  - backend/EndlessBattle.Tests/Support/MySqlDatabaseFixture.cs
  - backend/EndlessBattle.Tests/Application/LiberateOnceTests.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/LastSeenTests.cs
  - backend/EndlessBattle.Domain/Characters/CharacterFactory.cs
  - frontend/src/game/missionTalk.ts
  - backend/EndlessBattle.Domain/Items/InventoryEntry.cs
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EfUnitOfWorkTests.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Api/Settlement/IdleSettlementSchedule.cs
  - backend/EndlessBattle.Tests/Support/InterruptedCharacterRepository.cs
  - backend/EndlessBattle.Application/Inventory/IInventoryRepository.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Domain/Adventure/AwayReport.cs
  - frontend/src/ui/feedback/useActionFeedback.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/game/forge.ts
  - backend/EndlessBattle.Application/Adventure/IdleSettlementService.cs
  - frontend/src/ui/feedback/useLoad.ts
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/kit/InstanceLock.tsx
  - frontend/src/ui/feedback/ActionWait.css
  - frontend/src/ui/companions/StableScreen.tsx
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/game/forgeTalk.ts
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetRulesTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterInventory.cs
  - backend/EndlessBattle.Api/Program.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Support/InMemoryAwayReportRepository.cs
  - frontend/src/game/pets.ts
  - scripts/check-timings.mjs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/api/missionData.ts
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Application/Rest/InnService.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryReport.cs
  - backend/EndlessBattle.Tests/Api/CompleteLiberationTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Application/Adventure/ICharacterSettlementGate.cs
  - backend/EndlessBattle.Application/Admin/ContentReportService.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Api/appsettings.json
  - backend/EndlessBattle.Infrastructure/Persistence/EfUnitOfWork.cs
  - backend/EndlessBattle.Application/Missions/MissionBoardReader.cs
  - frontend/src/api/client.ts
  - frontend/src/ui/companions/useKeeper.ts
  - backend/EndlessBattle.Infrastructure/Persistence/InventoryRepository.cs
  - backend/EndlessBattle.Tests/Support/SampleBalanceReports.cs
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterPet.cs
  - backend/EndlessBattle.Infrastructure/Concurrency/CharacterSettlementGate.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Domain/Missions/KillCounter.cs
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/api/adventureData.ts
  - frontend/src/game/hiddenTime.ts
  - backend/EndlessBattle.Domain/Missions/MissionBoard.cs
  - backend/EndlessBattle.Tests/Domain/Rest/InnTests.cs
  - frontend/src/ui/adventure/useAwayTalk.tsx
  - frontend/src/ui/bag/BagPage.tsx
  - scripts/check-timings.test.mjs
  - frontend/src/ui/kit/HeadCard.tsx
  - backend/EndlessBattle.Tests/Api/MissionEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/SettlementPassTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/DeliveryTests.cs
  - frontend/src/game/companionsTalk.ts
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - frontend/src/ui/useAdventureLoop.ts
  - scripts/check-timing-test.sh
  - backend/EndlessBattle.Domain/Pets/Pet.cs
  - backend/EndlessBattle.Domain/Progression/LevelUpTotals.cs
  - backend/EndlessBattle.Tests/Support/LoggingCharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/InMemoryInventoryRepository.cs
  - frontend/src/ui/companions/PetSummaryRow.tsx
  - frontend/src/game/awayCatchUp.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - backend/EndlessBattle.Api/Endpoints/PlayerPresenceFilter.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Domain/Pets/PetRules.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/SettlementLogTests.cs
  - frontend/src/ui/companions/PetFeedingPanel.tsx
  - frontend/src/ui/kit/TalkScene.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Domain/Rest/Inn.cs
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - frontend/src/ui/feedback/WaitDots.tsx
  - frontend/src/ui/missions/MissionsScreen.tsx
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - scripts/compare-test-cases.test.mjs
  - frontend/src/ui/App.tsx
  - frontend/src/motion/timings.ts
tests:
  - frontend/src/ui/GameScreen.test.tsx
  - admin/src/content/skills/SkillValues.test.ts
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/api/adventureData.test.ts
  - tools/assets/src/portrait.test.ts
  - frontend/src/ui/App.test.tsx
  - tools/assets/src/design.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/awayCatchUp.test.ts
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - admin/src/content/skills/SkillListPage.test.tsx
  - frontend/src/game/missionTalk.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/title/TitleScreen.test.tsx
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/game/petFeeding.test.ts
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/create/CreateScreen.test.tsx
  - frontend/src/api/companionData.test.ts
  - frontend/src/game/missionPlaque.test.ts
  - frontend/src/ui/bag/BagLock.test.tsx
  - admin/src/content/jobs/JobListPage.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/titleScreen.test.ts
  - frontend/src/game/batchSale.test.ts
  - frontend/src/ui/companions/PetFeeding.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - tools/assets/src/cli.test.ts
  - frontend/src/api/missionData.test.ts
  - frontend/src/game/hiddenTime.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/ui/bag/BagPage.test.tsx
  - frontend/src/game/missions.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/companions/PetPage.test.tsx
  - frontend/src/api/client.test.ts
-->

---
### Requirement: Gains settled between reports are kept for the next report

The server SHALL keep at most one pending away report for each character. Every settlement pass SHALL add its results to the pending away report in the transaction that stores the pass: the summary counts added together, the items put into the bag in the order each first dropped with their quantities added, the discarded items counted, the missions whose kill progress grew, the levels gained with their growth, the proficiency gained, and the mercenary's battle report (fights, wins, experience, money and levels added together; battles left and whether the mercenary was dismissed taken from the latest pass; the latest five fights). The pending away report SHALL remember the settled time and the level the character had when the report began. The pending away report SHALL also remember whether any of its passes discarded the time after the away limit, and the delivered `capped` SHALL be true when any of them did. A pass that settles nothing and discards nothing SHALL NOT create a pending away report; a pass that only discards the time after the away limit SHALL create or update the report so that the mark is kept.

A response that delivers the report SHALL report the whole pending away report — in its summary, its level-up report, its mercenary report and, where the response has one, its `offline` object — and SHALL clear it in the transaction that applies the request's own change: the report SHALL be taken out and cleared inside that transaction and the response built from what was taken, so that two requests answered at the same moment never both report the same gains — the one that finds the report already taken SHALL report nothing for it. A pending away report that the server cannot read SHALL be dropped with a warning in the server's log and SHALL NOT fail the request; the gains it described are already stored on the character. These responses deliver: `POST /api/adventure/offline` and `POST /api/adventure/catch-up` with `caughtUp` true, `POST /api/adventure/advance` (which keeps its response without `offline`), and the responses of using an item, a move, a star change, a liberation and a rebirth. Every other settlement — one the schedule makes, a `POST /api/adventure/offline` or `POST /api/adventure/catch-up` response with `caughtUp` false, a request that settles first without reporting the settlement, and a request refused after it had settled — SHALL leave the pending away report in place for the next delivery.

When the character changed job while the report was pending, the levels and growth SHALL be reported in full and the proficiency SHALL be reported for the later job only. When the mercenary under contract changed while the report was pending, only the later mercenary's battle report SHALL be kept. An item that has since been removed from the content SHALL be reported by its id in place of its name.

#### Scenario: Two scheduled passes then a return

- **GIVEN** a character at level 10 for whom the schedule settled two passes, gaining a level in the first and 3 of one item across the two
- **WHEN** it requests `POST /api/adventure/offline` and the response has `caughtUp` true
- **THEN** `offline.levelBefore` is 10, `offline.items` lists that item with quantity 3, the level-up report covers the level gained, and the pending away report is gone

#### Scenario: Using an item delivers the pending report

- **GIVEN** a character with a pending away report from the schedule
- **WHEN** it uses an item that settles first
- **THEN** the `offline` object of that response includes the pending report's gains and the pending away report is gone

#### Scenario: An advance that settles a missed fight leaves nothing pending

- **GIVEN** a watching character whose request came late, so one idle encounter is settled before the encounter the request opens
- **WHEN** it requests `POST /api/adventure/advance` and later `POST /api/adventure/offline`
- **THEN** the advance summary counts both fights, and the later offline response reports neither of them

#### Scenario: The mercenary's fights from several passes

- **GIVEN** a character whose mercenary won 4 fights in one scheduled pass and 3 in the next
- **WHEN** the character requests `POST /api/adventure/offline` and the response has `caughtUp` true
- **THEN** the mercenary report counts 7 fights and lists the latest five

#### Scenario: A rebirth delivers the pending report

- **GIVEN** a character with a pending away report from the schedule
- **WHEN** it is reborn
- **THEN** the `offline` object of the rebirth response includes the pending report's gains, with `caughtUp` true, and the pending away report is gone

#### Scenario: Changing a skill slot keeps the gains for later

- **GIVEN** a character away for 3600 seconds with no settlement since
- **WHEN** it changes a skill slot and then requests `POST /api/adventure/offline`
- **THEN** the `offline` object reports the gains of the hour the skill slot change settled


<!-- @trace
source: scheduled-idle-settlement
updated: 2026-12-30
code:
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AwayReportRepositoryTests.cs
  - backend/EndlessBattle.Tests/Support/TestInventoryServices.cs
  - frontend/src/ui/bag/ItemCard.tsx
  - backend/EndlessBattle.Domain/Missions/MissionRules.cs
  - backend/EndlessBattle.Tests/Support/SilentSettlementLog.cs
  - backend/db/ddl/V000000047__add_character_last_seen_at.sql
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Support/TestCharacters.cs
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Application/Characters/ICharacterRepository.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionBoardTests.cs
  - backend/EndlessBattle.Tests/Api/CancelledSettlementTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/SynthesisTests.cs
  - backend/EndlessBattle.Tests/Api/SettlementGateTests.cs
  - backend/EndlessBattle.Tests/Support/RecordingLogger.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Application/Adventure/IAwayReportRepository.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Application/Adventure/ISettlementLog.cs
  - scripts/check.sh
  - frontend/src/game/bagTalk.ts
  - frontend/vite.config.ts
  - backend/EndlessBattle.Domain/Progression/LevelUpReport.cs
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/db/ddl/V000000049__add_pet_equipment_locks.sql
  - backend/EndlessBattle.Infrastructure/Persistence/PetRepository.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportJson.cs
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - frontend/src/ui/companions/testing.ts
  - backend/db/ddl/V000000048__create_character_away_reports_table.sql
  - backend/EndlessBattle.Tests/Support/InMemoryUnitOfWork.cs
  - backend/EndlessBattle.Tests/Domain/Economy/ShopTests.cs
  - backend/EndlessBattle.Application/Characters/PlayerPresenceService.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/petFeeding.ts
  - backend/EndlessBattle.Tests/Support/CallbackRandomFactory.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetGrowthTests.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Api/MapOfflineReportTests.cs
  - backend/EndlessBattle.Api/Settlement/SettlementLog.cs
  - frontend/src/game/missions.ts
  - frontend/src/game/titleScreen.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbsorbTests.cs
  - frontend/src/api/schema.ts
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - scripts/compare-test-cases.mjs
  - frontend/src/ui/bag/PickListPanel.tsx
  - backend/EndlessBattle.Tests/Application/BalanceReportRegistrationTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Tests/Api/PendingAwayReportTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryContract.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportRepository.cs
  - frontend/src/game/companions.ts
  - frontend/src/ui/bag/BagTalkLayer.tsx
  - backend/EndlessBattle.Tests/Support/ManualTimerProvider.cs
  - frontend/src/game/batchSale.ts
  - backend/EndlessBattle.Tests/Api/IdleSettlementScheduleTests.cs
  - tools/assets/src/testing/images.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Domain/Forge/Synthesis.cs
  - backend/EndlessBattle.Domain/Pets/PetGrowth.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Application/Balance/JobAbilitiesService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/missions/MissionPage.tsx
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - backend/EndlessBattle.Tests/Support/ReportContent.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AwayReportTests.cs
  - frontend/src/ui/adventure/AdventureScreen.css
  - backend/EndlessBattle.Tests/Api/RebirthEndpointsTests.cs
  - frontend/src/api/companionData.ts
  - frontend/src/ui/bag/BagGrid.tsx
  - admin/src/content/skills/skillFormTest.tsx
  - backend/EndlessBattle.Domain/World/LiberationTracker.cs
  - backend/EndlessBattle.Tests/Support/InMemoryCharacterRepository.cs
  - frontend/src/ui/companions/PetPanel.tsx
  - backend/EndlessBattle.Application/Balance/IBalanceReportBuilder.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterAwayReport.cs
  - backend/EndlessBattle.Tests/Api/ProtectionEndpointsTests.cs
  - backend/EndlessBattle.Tests/Support/MySqlDatabaseFixture.cs
  - backend/EndlessBattle.Tests/Application/LiberateOnceTests.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/LastSeenTests.cs
  - backend/EndlessBattle.Domain/Characters/CharacterFactory.cs
  - frontend/src/game/missionTalk.ts
  - backend/EndlessBattle.Domain/Items/InventoryEntry.cs
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EfUnitOfWorkTests.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Api/Settlement/IdleSettlementSchedule.cs
  - backend/EndlessBattle.Tests/Support/InterruptedCharacterRepository.cs
  - backend/EndlessBattle.Application/Inventory/IInventoryRepository.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Domain/Adventure/AwayReport.cs
  - frontend/src/ui/feedback/useActionFeedback.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/game/forge.ts
  - backend/EndlessBattle.Application/Adventure/IdleSettlementService.cs
  - frontend/src/ui/feedback/useLoad.ts
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/kit/InstanceLock.tsx
  - frontend/src/ui/feedback/ActionWait.css
  - frontend/src/ui/companions/StableScreen.tsx
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/game/forgeTalk.ts
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetRulesTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterInventory.cs
  - backend/EndlessBattle.Api/Program.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Support/InMemoryAwayReportRepository.cs
  - frontend/src/game/pets.ts
  - scripts/check-timings.mjs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/api/missionData.ts
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Application/Rest/InnService.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryReport.cs
  - backend/EndlessBattle.Tests/Api/CompleteLiberationTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Application/Adventure/ICharacterSettlementGate.cs
  - backend/EndlessBattle.Application/Admin/ContentReportService.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Api/appsettings.json
  - backend/EndlessBattle.Infrastructure/Persistence/EfUnitOfWork.cs
  - backend/EndlessBattle.Application/Missions/MissionBoardReader.cs
  - frontend/src/api/client.ts
  - frontend/src/ui/companions/useKeeper.ts
  - backend/EndlessBattle.Infrastructure/Persistence/InventoryRepository.cs
  - backend/EndlessBattle.Tests/Support/SampleBalanceReports.cs
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterPet.cs
  - backend/EndlessBattle.Infrastructure/Concurrency/CharacterSettlementGate.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Domain/Missions/KillCounter.cs
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/api/adventureData.ts
  - frontend/src/game/hiddenTime.ts
  - backend/EndlessBattle.Domain/Missions/MissionBoard.cs
  - backend/EndlessBattle.Tests/Domain/Rest/InnTests.cs
  - frontend/src/ui/adventure/useAwayTalk.tsx
  - frontend/src/ui/bag/BagPage.tsx
  - scripts/check-timings.test.mjs
  - frontend/src/ui/kit/HeadCard.tsx
  - backend/EndlessBattle.Tests/Api/MissionEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/SettlementPassTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/DeliveryTests.cs
  - frontend/src/game/companionsTalk.ts
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - frontend/src/ui/useAdventureLoop.ts
  - scripts/check-timing-test.sh
  - backend/EndlessBattle.Domain/Pets/Pet.cs
  - backend/EndlessBattle.Domain/Progression/LevelUpTotals.cs
  - backend/EndlessBattle.Tests/Support/LoggingCharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/InMemoryInventoryRepository.cs
  - frontend/src/ui/companions/PetSummaryRow.tsx
  - frontend/src/game/awayCatchUp.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - backend/EndlessBattle.Api/Endpoints/PlayerPresenceFilter.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Domain/Pets/PetRules.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/SettlementLogTests.cs
  - frontend/src/ui/companions/PetFeedingPanel.tsx
  - frontend/src/ui/kit/TalkScene.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Domain/Rest/Inn.cs
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - frontend/src/ui/feedback/WaitDots.tsx
  - frontend/src/ui/missions/MissionsScreen.tsx
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - scripts/compare-test-cases.test.mjs
  - frontend/src/ui/App.tsx
  - frontend/src/motion/timings.ts
tests:
  - frontend/src/ui/GameScreen.test.tsx
  - admin/src/content/skills/SkillValues.test.ts
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/api/adventureData.test.ts
  - tools/assets/src/portrait.test.ts
  - frontend/src/ui/App.test.tsx
  - tools/assets/src/design.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/awayCatchUp.test.ts
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - admin/src/content/skills/SkillListPage.test.tsx
  - frontend/src/game/missionTalk.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/title/TitleScreen.test.tsx
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/game/petFeeding.test.ts
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/create/CreateScreen.test.tsx
  - frontend/src/api/companionData.test.ts
  - frontend/src/game/missionPlaque.test.ts
  - frontend/src/ui/bag/BagLock.test.tsx
  - admin/src/content/jobs/JobListPage.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/titleScreen.test.ts
  - frontend/src/game/batchSale.test.ts
  - frontend/src/ui/companions/PetFeeding.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - tools/assets/src/cli.test.ts
  - frontend/src/api/missionData.test.ts
  - frontend/src/game/hiddenTime.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/ui/bag/BagPage.test.tsx
  - frontend/src/game/missions.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/companions/PetPage.test.tsx
  - frontend/src/api/client.test.ts
-->

---
### Requirement: A finished pass is stored even when its request was cancelled

When the request that started a settlement is cancelled after a pass has begun to simulate, that pass SHALL be finished and stored, and no further pass SHALL be started for that request. A request cancelled before any pass began to simulate SHALL store nothing.

#### Scenario: The client gives up while the pass is simulated

- **GIVEN** a character with 7200 seconds of idle time to settle
- **WHEN** it requests `POST /api/adventure/offline` and the request is cancelled while the pass is being simulated
- **THEN** the pass is stored, and the next `POST /api/adventure/offline` finds nothing of those 7200 seconds left to settle


<!-- @trace
source: scheduled-idle-settlement
updated: 2026-12-30
code:
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AwayReportRepositoryTests.cs
  - backend/EndlessBattle.Tests/Support/TestInventoryServices.cs
  - frontend/src/ui/bag/ItemCard.tsx
  - backend/EndlessBattle.Domain/Missions/MissionRules.cs
  - backend/EndlessBattle.Tests/Support/SilentSettlementLog.cs
  - backend/db/ddl/V000000047__add_character_last_seen_at.sql
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Support/TestCharacters.cs
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Application/Characters/ICharacterRepository.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionBoardTests.cs
  - backend/EndlessBattle.Tests/Api/CancelledSettlementTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/SynthesisTests.cs
  - backend/EndlessBattle.Tests/Api/SettlementGateTests.cs
  - backend/EndlessBattle.Tests/Support/RecordingLogger.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Application/Adventure/IAwayReportRepository.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Application/Adventure/ISettlementLog.cs
  - scripts/check.sh
  - frontend/src/game/bagTalk.ts
  - frontend/vite.config.ts
  - backend/EndlessBattle.Domain/Progression/LevelUpReport.cs
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/db/ddl/V000000049__add_pet_equipment_locks.sql
  - backend/EndlessBattle.Infrastructure/Persistence/PetRepository.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportJson.cs
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - frontend/src/ui/companions/testing.ts
  - backend/db/ddl/V000000048__create_character_away_reports_table.sql
  - backend/EndlessBattle.Tests/Support/InMemoryUnitOfWork.cs
  - backend/EndlessBattle.Tests/Domain/Economy/ShopTests.cs
  - backend/EndlessBattle.Application/Characters/PlayerPresenceService.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/petFeeding.ts
  - backend/EndlessBattle.Tests/Support/CallbackRandomFactory.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetGrowthTests.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Api/MapOfflineReportTests.cs
  - backend/EndlessBattle.Api/Settlement/SettlementLog.cs
  - frontend/src/game/missions.ts
  - frontend/src/game/titleScreen.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbsorbTests.cs
  - frontend/src/api/schema.ts
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - scripts/compare-test-cases.mjs
  - frontend/src/ui/bag/PickListPanel.tsx
  - backend/EndlessBattle.Tests/Application/BalanceReportRegistrationTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Tests/Api/PendingAwayReportTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryContract.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportRepository.cs
  - frontend/src/game/companions.ts
  - frontend/src/ui/bag/BagTalkLayer.tsx
  - backend/EndlessBattle.Tests/Support/ManualTimerProvider.cs
  - frontend/src/game/batchSale.ts
  - backend/EndlessBattle.Tests/Api/IdleSettlementScheduleTests.cs
  - tools/assets/src/testing/images.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Domain/Forge/Synthesis.cs
  - backend/EndlessBattle.Domain/Pets/PetGrowth.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Application/Balance/JobAbilitiesService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/missions/MissionPage.tsx
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - backend/EndlessBattle.Tests/Support/ReportContent.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AwayReportTests.cs
  - frontend/src/ui/adventure/AdventureScreen.css
  - backend/EndlessBattle.Tests/Api/RebirthEndpointsTests.cs
  - frontend/src/api/companionData.ts
  - frontend/src/ui/bag/BagGrid.tsx
  - admin/src/content/skills/skillFormTest.tsx
  - backend/EndlessBattle.Domain/World/LiberationTracker.cs
  - backend/EndlessBattle.Tests/Support/InMemoryCharacterRepository.cs
  - frontend/src/ui/companions/PetPanel.tsx
  - backend/EndlessBattle.Application/Balance/IBalanceReportBuilder.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterAwayReport.cs
  - backend/EndlessBattle.Tests/Api/ProtectionEndpointsTests.cs
  - backend/EndlessBattle.Tests/Support/MySqlDatabaseFixture.cs
  - backend/EndlessBattle.Tests/Application/LiberateOnceTests.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/LastSeenTests.cs
  - backend/EndlessBattle.Domain/Characters/CharacterFactory.cs
  - frontend/src/game/missionTalk.ts
  - backend/EndlessBattle.Domain/Items/InventoryEntry.cs
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EfUnitOfWorkTests.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Api/Settlement/IdleSettlementSchedule.cs
  - backend/EndlessBattle.Tests/Support/InterruptedCharacterRepository.cs
  - backend/EndlessBattle.Application/Inventory/IInventoryRepository.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Domain/Adventure/AwayReport.cs
  - frontend/src/ui/feedback/useActionFeedback.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/game/forge.ts
  - backend/EndlessBattle.Application/Adventure/IdleSettlementService.cs
  - frontend/src/ui/feedback/useLoad.ts
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/kit/InstanceLock.tsx
  - frontend/src/ui/feedback/ActionWait.css
  - frontend/src/ui/companions/StableScreen.tsx
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/game/forgeTalk.ts
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetRulesTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterInventory.cs
  - backend/EndlessBattle.Api/Program.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Support/InMemoryAwayReportRepository.cs
  - frontend/src/game/pets.ts
  - scripts/check-timings.mjs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/api/missionData.ts
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Application/Rest/InnService.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryReport.cs
  - backend/EndlessBattle.Tests/Api/CompleteLiberationTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Application/Adventure/ICharacterSettlementGate.cs
  - backend/EndlessBattle.Application/Admin/ContentReportService.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Api/appsettings.json
  - backend/EndlessBattle.Infrastructure/Persistence/EfUnitOfWork.cs
  - backend/EndlessBattle.Application/Missions/MissionBoardReader.cs
  - frontend/src/api/client.ts
  - frontend/src/ui/companions/useKeeper.ts
  - backend/EndlessBattle.Infrastructure/Persistence/InventoryRepository.cs
  - backend/EndlessBattle.Tests/Support/SampleBalanceReports.cs
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterPet.cs
  - backend/EndlessBattle.Infrastructure/Concurrency/CharacterSettlementGate.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Domain/Missions/KillCounter.cs
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/api/adventureData.ts
  - frontend/src/game/hiddenTime.ts
  - backend/EndlessBattle.Domain/Missions/MissionBoard.cs
  - backend/EndlessBattle.Tests/Domain/Rest/InnTests.cs
  - frontend/src/ui/adventure/useAwayTalk.tsx
  - frontend/src/ui/bag/BagPage.tsx
  - scripts/check-timings.test.mjs
  - frontend/src/ui/kit/HeadCard.tsx
  - backend/EndlessBattle.Tests/Api/MissionEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/SettlementPassTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/DeliveryTests.cs
  - frontend/src/game/companionsTalk.ts
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - frontend/src/ui/useAdventureLoop.ts
  - scripts/check-timing-test.sh
  - backend/EndlessBattle.Domain/Pets/Pet.cs
  - backend/EndlessBattle.Domain/Progression/LevelUpTotals.cs
  - backend/EndlessBattle.Tests/Support/LoggingCharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/InMemoryInventoryRepository.cs
  - frontend/src/ui/companions/PetSummaryRow.tsx
  - frontend/src/game/awayCatchUp.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - backend/EndlessBattle.Api/Endpoints/PlayerPresenceFilter.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Domain/Pets/PetRules.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/SettlementLogTests.cs
  - frontend/src/ui/companions/PetFeedingPanel.tsx
  - frontend/src/ui/kit/TalkScene.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Domain/Rest/Inn.cs
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - frontend/src/ui/feedback/WaitDots.tsx
  - frontend/src/ui/missions/MissionsScreen.tsx
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - scripts/compare-test-cases.test.mjs
  - frontend/src/ui/App.tsx
  - frontend/src/motion/timings.ts
tests:
  - frontend/src/ui/GameScreen.test.tsx
  - admin/src/content/skills/SkillValues.test.ts
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/api/adventureData.test.ts
  - tools/assets/src/portrait.test.ts
  - frontend/src/ui/App.test.tsx
  - tools/assets/src/design.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/awayCatchUp.test.ts
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - admin/src/content/skills/SkillListPage.test.tsx
  - frontend/src/game/missionTalk.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/title/TitleScreen.test.tsx
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/game/petFeeding.test.ts
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/create/CreateScreen.test.tsx
  - frontend/src/api/companionData.test.ts
  - frontend/src/game/missionPlaque.test.ts
  - frontend/src/ui/bag/BagLock.test.tsx
  - admin/src/content/jobs/JobListPage.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/titleScreen.test.ts
  - frontend/src/game/batchSale.test.ts
  - frontend/src/ui/companions/PetFeeding.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - tools/assets/src/cli.test.ts
  - frontend/src/api/missionData.test.ts
  - frontend/src/game/hiddenTime.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/ui/bag/BagPage.test.tsx
  - frontend/src/game/missions.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/companions/PetPage.test.tsx
  - frontend/src/api/client.test.ts
-->

---
### Requirement: One settlement at a time for a character

Within one server process, at most one settlement SHALL be simulated for a character at a time. A player request that finds another settlement of the same character under way SHALL wait for it, then read the character again and settle only what is left. A settlement the schedule would make for a character whose settlement is under way SHALL be skipped for that round. Settlements of different characters SHALL NOT wait for each other.

#### Scenario: A retry does not simulate the same time twice

- **GIVEN** a character with 7200 seconds of idle time to settle
- **WHEN** two `POST /api/adventure/offline` requests arrive while the first is still being simulated
- **THEN** the idle encounters of those 7200 seconds are simulated once, the second request answers after the first with nothing left to settle, and neither answers with a conflict

#### Scenario: The schedule skips a character being settled

- **WHEN** the schedule runs while a player request is settling a character
- **THEN** the schedule settles nothing for that character in that round and settles the other characters


<!-- @trace
source: scheduled-idle-settlement
updated: 2026-12-30
code:
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AwayReportRepositoryTests.cs
  - backend/EndlessBattle.Tests/Support/TestInventoryServices.cs
  - frontend/src/ui/bag/ItemCard.tsx
  - backend/EndlessBattle.Domain/Missions/MissionRules.cs
  - backend/EndlessBattle.Tests/Support/SilentSettlementLog.cs
  - backend/db/ddl/V000000047__add_character_last_seen_at.sql
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Support/TestCharacters.cs
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Application/Characters/ICharacterRepository.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionBoardTests.cs
  - backend/EndlessBattle.Tests/Api/CancelledSettlementTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/SynthesisTests.cs
  - backend/EndlessBattle.Tests/Api/SettlementGateTests.cs
  - backend/EndlessBattle.Tests/Support/RecordingLogger.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Application/Adventure/IAwayReportRepository.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Application/Adventure/ISettlementLog.cs
  - scripts/check.sh
  - frontend/src/game/bagTalk.ts
  - frontend/vite.config.ts
  - backend/EndlessBattle.Domain/Progression/LevelUpReport.cs
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/db/ddl/V000000049__add_pet_equipment_locks.sql
  - backend/EndlessBattle.Infrastructure/Persistence/PetRepository.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportJson.cs
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - frontend/src/ui/companions/testing.ts
  - backend/db/ddl/V000000048__create_character_away_reports_table.sql
  - backend/EndlessBattle.Tests/Support/InMemoryUnitOfWork.cs
  - backend/EndlessBattle.Tests/Domain/Economy/ShopTests.cs
  - backend/EndlessBattle.Application/Characters/PlayerPresenceService.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/petFeeding.ts
  - backend/EndlessBattle.Tests/Support/CallbackRandomFactory.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetGrowthTests.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Api/MapOfflineReportTests.cs
  - backend/EndlessBattle.Api/Settlement/SettlementLog.cs
  - frontend/src/game/missions.ts
  - frontend/src/game/titleScreen.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbsorbTests.cs
  - frontend/src/api/schema.ts
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - scripts/compare-test-cases.mjs
  - frontend/src/ui/bag/PickListPanel.tsx
  - backend/EndlessBattle.Tests/Application/BalanceReportRegistrationTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Tests/Api/PendingAwayReportTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryContract.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportRepository.cs
  - frontend/src/game/companions.ts
  - frontend/src/ui/bag/BagTalkLayer.tsx
  - backend/EndlessBattle.Tests/Support/ManualTimerProvider.cs
  - frontend/src/game/batchSale.ts
  - backend/EndlessBattle.Tests/Api/IdleSettlementScheduleTests.cs
  - tools/assets/src/testing/images.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Domain/Forge/Synthesis.cs
  - backend/EndlessBattle.Domain/Pets/PetGrowth.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Application/Balance/JobAbilitiesService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/missions/MissionPage.tsx
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - backend/EndlessBattle.Tests/Support/ReportContent.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AwayReportTests.cs
  - frontend/src/ui/adventure/AdventureScreen.css
  - backend/EndlessBattle.Tests/Api/RebirthEndpointsTests.cs
  - frontend/src/api/companionData.ts
  - frontend/src/ui/bag/BagGrid.tsx
  - admin/src/content/skills/skillFormTest.tsx
  - backend/EndlessBattle.Domain/World/LiberationTracker.cs
  - backend/EndlessBattle.Tests/Support/InMemoryCharacterRepository.cs
  - frontend/src/ui/companions/PetPanel.tsx
  - backend/EndlessBattle.Application/Balance/IBalanceReportBuilder.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterAwayReport.cs
  - backend/EndlessBattle.Tests/Api/ProtectionEndpointsTests.cs
  - backend/EndlessBattle.Tests/Support/MySqlDatabaseFixture.cs
  - backend/EndlessBattle.Tests/Application/LiberateOnceTests.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/LastSeenTests.cs
  - backend/EndlessBattle.Domain/Characters/CharacterFactory.cs
  - frontend/src/game/missionTalk.ts
  - backend/EndlessBattle.Domain/Items/InventoryEntry.cs
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EfUnitOfWorkTests.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Api/Settlement/IdleSettlementSchedule.cs
  - backend/EndlessBattle.Tests/Support/InterruptedCharacterRepository.cs
  - backend/EndlessBattle.Application/Inventory/IInventoryRepository.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Domain/Adventure/AwayReport.cs
  - frontend/src/ui/feedback/useActionFeedback.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/game/forge.ts
  - backend/EndlessBattle.Application/Adventure/IdleSettlementService.cs
  - frontend/src/ui/feedback/useLoad.ts
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/kit/InstanceLock.tsx
  - frontend/src/ui/feedback/ActionWait.css
  - frontend/src/ui/companions/StableScreen.tsx
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/game/forgeTalk.ts
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetRulesTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterInventory.cs
  - backend/EndlessBattle.Api/Program.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Support/InMemoryAwayReportRepository.cs
  - frontend/src/game/pets.ts
  - scripts/check-timings.mjs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/api/missionData.ts
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Application/Rest/InnService.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryReport.cs
  - backend/EndlessBattle.Tests/Api/CompleteLiberationTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Application/Adventure/ICharacterSettlementGate.cs
  - backend/EndlessBattle.Application/Admin/ContentReportService.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Api/appsettings.json
  - backend/EndlessBattle.Infrastructure/Persistence/EfUnitOfWork.cs
  - backend/EndlessBattle.Application/Missions/MissionBoardReader.cs
  - frontend/src/api/client.ts
  - frontend/src/ui/companions/useKeeper.ts
  - backend/EndlessBattle.Infrastructure/Persistence/InventoryRepository.cs
  - backend/EndlessBattle.Tests/Support/SampleBalanceReports.cs
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterPet.cs
  - backend/EndlessBattle.Infrastructure/Concurrency/CharacterSettlementGate.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Domain/Missions/KillCounter.cs
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/api/adventureData.ts
  - frontend/src/game/hiddenTime.ts
  - backend/EndlessBattle.Domain/Missions/MissionBoard.cs
  - backend/EndlessBattle.Tests/Domain/Rest/InnTests.cs
  - frontend/src/ui/adventure/useAwayTalk.tsx
  - frontend/src/ui/bag/BagPage.tsx
  - scripts/check-timings.test.mjs
  - frontend/src/ui/kit/HeadCard.tsx
  - backend/EndlessBattle.Tests/Api/MissionEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/SettlementPassTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/DeliveryTests.cs
  - frontend/src/game/companionsTalk.ts
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - frontend/src/ui/useAdventureLoop.ts
  - scripts/check-timing-test.sh
  - backend/EndlessBattle.Domain/Pets/Pet.cs
  - backend/EndlessBattle.Domain/Progression/LevelUpTotals.cs
  - backend/EndlessBattle.Tests/Support/LoggingCharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/InMemoryInventoryRepository.cs
  - frontend/src/ui/companions/PetSummaryRow.tsx
  - frontend/src/game/awayCatchUp.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - backend/EndlessBattle.Api/Endpoints/PlayerPresenceFilter.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Domain/Pets/PetRules.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/SettlementLogTests.cs
  - frontend/src/ui/companions/PetFeedingPanel.tsx
  - frontend/src/ui/kit/TalkScene.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Domain/Rest/Inn.cs
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - frontend/src/ui/feedback/WaitDots.tsx
  - frontend/src/ui/missions/MissionsScreen.tsx
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - scripts/compare-test-cases.test.mjs
  - frontend/src/ui/App.tsx
  - frontend/src/motion/timings.ts
tests:
  - frontend/src/ui/GameScreen.test.tsx
  - admin/src/content/skills/SkillValues.test.ts
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/api/adventureData.test.ts
  - tools/assets/src/portrait.test.ts
  - frontend/src/ui/App.test.tsx
  - tools/assets/src/design.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/awayCatchUp.test.ts
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - admin/src/content/skills/SkillListPage.test.tsx
  - frontend/src/game/missionTalk.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/title/TitleScreen.test.tsx
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/game/petFeeding.test.ts
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/create/CreateScreen.test.tsx
  - frontend/src/api/companionData.test.ts
  - frontend/src/game/missionPlaque.test.ts
  - frontend/src/ui/bag/BagLock.test.tsx
  - admin/src/content/jobs/JobListPage.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/titleScreen.test.ts
  - frontend/src/game/batchSale.test.ts
  - frontend/src/ui/companions/PetFeeding.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - tools/assets/src/cli.test.ts
  - frontend/src/api/missionData.test.ts
  - frontend/src/game/hiddenTime.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/ui/bag/BagPage.test.tsx
  - frontend/src/game/missions.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/companions/PetPage.test.tsx
  - frontend/src/api/client.test.ts
-->

---
### Requirement: Returning to the game settles the time away

`POST /api/adventure/catch-up` SHALL settle one pass of the character's idle time and SHALL answer with the same fields as `POST /api/adventure/offline`, including the `offline` object and its `caughtUp`, under the same rules for the away limit and for the pending away report. Unlike `POST /api/adventure/offline` it SHALL NOT begin the adventure: for a character that has not made its first adventure request it SHALL settle nothing, write nothing but the moment of the last player request, and answer with an empty summary and `offline.caughtUp` true. The endpoint SHALL require authorization and SHALL appear in the game OpenAPI document `v1`.

#### Scenario: Ten hours away are settled on returning

- **GIVEN** a character whose last player request and settled time were 36000 seconds ago, with no settlement since
- **WHEN** the client requests `POST /api/adventure/catch-up` three times in a row
- **THEN** the first two responses have `offline.caughtUp` false and the third has it true with `offline.awaySeconds` at least 36000 and a summary that counts the battles of all three passes

#### Scenario: A character that never departed

- **WHEN** a character that has not made its first adventure request requests `POST /api/adventure/catch-up`
- **THEN** the response has an empty summary and `offline.caughtUp` true, and a later first `POST /api/adventure/offline` begins the adventure as before

<!-- @trace
source: scheduled-idle-settlement
updated: 2026-12-30
code:
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AwayReportRepositoryTests.cs
  - backend/EndlessBattle.Tests/Support/TestInventoryServices.cs
  - frontend/src/ui/bag/ItemCard.tsx
  - backend/EndlessBattle.Domain/Missions/MissionRules.cs
  - backend/EndlessBattle.Tests/Support/SilentSettlementLog.cs
  - backend/db/ddl/V000000047__add_character_last_seen_at.sql
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Support/TestCharacters.cs
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Application/Characters/ICharacterRepository.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionBoardTests.cs
  - backend/EndlessBattle.Tests/Api/CancelledSettlementTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/SynthesisTests.cs
  - backend/EndlessBattle.Tests/Api/SettlementGateTests.cs
  - backend/EndlessBattle.Tests/Support/RecordingLogger.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Application/Adventure/IAwayReportRepository.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Application/Adventure/ISettlementLog.cs
  - scripts/check.sh
  - frontend/src/game/bagTalk.ts
  - frontend/vite.config.ts
  - backend/EndlessBattle.Domain/Progression/LevelUpReport.cs
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/db/ddl/V000000049__add_pet_equipment_locks.sql
  - backend/EndlessBattle.Infrastructure/Persistence/PetRepository.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportJson.cs
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - frontend/src/ui/companions/testing.ts
  - backend/db/ddl/V000000048__create_character_away_reports_table.sql
  - backend/EndlessBattle.Tests/Support/InMemoryUnitOfWork.cs
  - backend/EndlessBattle.Tests/Domain/Economy/ShopTests.cs
  - backend/EndlessBattle.Application/Characters/PlayerPresenceService.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/petFeeding.ts
  - backend/EndlessBattle.Tests/Support/CallbackRandomFactory.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetGrowthTests.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Api/MapOfflineReportTests.cs
  - backend/EndlessBattle.Api/Settlement/SettlementLog.cs
  - frontend/src/game/missions.ts
  - frontend/src/game/titleScreen.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbsorbTests.cs
  - frontend/src/api/schema.ts
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - scripts/compare-test-cases.mjs
  - frontend/src/ui/bag/PickListPanel.tsx
  - backend/EndlessBattle.Tests/Application/BalanceReportRegistrationTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Tests/Api/PendingAwayReportTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryContract.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportRepository.cs
  - frontend/src/game/companions.ts
  - frontend/src/ui/bag/BagTalkLayer.tsx
  - backend/EndlessBattle.Tests/Support/ManualTimerProvider.cs
  - frontend/src/game/batchSale.ts
  - backend/EndlessBattle.Tests/Api/IdleSettlementScheduleTests.cs
  - tools/assets/src/testing/images.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Domain/Forge/Synthesis.cs
  - backend/EndlessBattle.Domain/Pets/PetGrowth.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Application/Balance/JobAbilitiesService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/missions/MissionPage.tsx
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - backend/EndlessBattle.Tests/Support/ReportContent.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AwayReportTests.cs
  - frontend/src/ui/adventure/AdventureScreen.css
  - backend/EndlessBattle.Tests/Api/RebirthEndpointsTests.cs
  - frontend/src/api/companionData.ts
  - frontend/src/ui/bag/BagGrid.tsx
  - admin/src/content/skills/skillFormTest.tsx
  - backend/EndlessBattle.Domain/World/LiberationTracker.cs
  - backend/EndlessBattle.Tests/Support/InMemoryCharacterRepository.cs
  - frontend/src/ui/companions/PetPanel.tsx
  - backend/EndlessBattle.Application/Balance/IBalanceReportBuilder.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterAwayReport.cs
  - backend/EndlessBattle.Tests/Api/ProtectionEndpointsTests.cs
  - backend/EndlessBattle.Tests/Support/MySqlDatabaseFixture.cs
  - backend/EndlessBattle.Tests/Application/LiberateOnceTests.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/LastSeenTests.cs
  - backend/EndlessBattle.Domain/Characters/CharacterFactory.cs
  - frontend/src/game/missionTalk.ts
  - backend/EndlessBattle.Domain/Items/InventoryEntry.cs
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EfUnitOfWorkTests.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Api/Settlement/IdleSettlementSchedule.cs
  - backend/EndlessBattle.Tests/Support/InterruptedCharacterRepository.cs
  - backend/EndlessBattle.Application/Inventory/IInventoryRepository.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Domain/Adventure/AwayReport.cs
  - frontend/src/ui/feedback/useActionFeedback.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/game/forge.ts
  - backend/EndlessBattle.Application/Adventure/IdleSettlementService.cs
  - frontend/src/ui/feedback/useLoad.ts
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/kit/InstanceLock.tsx
  - frontend/src/ui/feedback/ActionWait.css
  - frontend/src/ui/companions/StableScreen.tsx
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/game/forgeTalk.ts
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetRulesTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterInventory.cs
  - backend/EndlessBattle.Api/Program.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Support/InMemoryAwayReportRepository.cs
  - frontend/src/game/pets.ts
  - scripts/check-timings.mjs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/api/missionData.ts
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Application/Rest/InnService.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryReport.cs
  - backend/EndlessBattle.Tests/Api/CompleteLiberationTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Application/Adventure/ICharacterSettlementGate.cs
  - backend/EndlessBattle.Application/Admin/ContentReportService.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Api/appsettings.json
  - backend/EndlessBattle.Infrastructure/Persistence/EfUnitOfWork.cs
  - backend/EndlessBattle.Application/Missions/MissionBoardReader.cs
  - frontend/src/api/client.ts
  - frontend/src/ui/companions/useKeeper.ts
  - backend/EndlessBattle.Infrastructure/Persistence/InventoryRepository.cs
  - backend/EndlessBattle.Tests/Support/SampleBalanceReports.cs
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterPet.cs
  - backend/EndlessBattle.Infrastructure/Concurrency/CharacterSettlementGate.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Domain/Missions/KillCounter.cs
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/api/adventureData.ts
  - frontend/src/game/hiddenTime.ts
  - backend/EndlessBattle.Domain/Missions/MissionBoard.cs
  - backend/EndlessBattle.Tests/Domain/Rest/InnTests.cs
  - frontend/src/ui/adventure/useAwayTalk.tsx
  - frontend/src/ui/bag/BagPage.tsx
  - scripts/check-timings.test.mjs
  - frontend/src/ui/kit/HeadCard.tsx
  - backend/EndlessBattle.Tests/Api/MissionEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/SettlementPassTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/DeliveryTests.cs
  - frontend/src/game/companionsTalk.ts
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - frontend/src/ui/useAdventureLoop.ts
  - scripts/check-timing-test.sh
  - backend/EndlessBattle.Domain/Pets/Pet.cs
  - backend/EndlessBattle.Domain/Progression/LevelUpTotals.cs
  - backend/EndlessBattle.Tests/Support/LoggingCharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/InMemoryInventoryRepository.cs
  - frontend/src/ui/companions/PetSummaryRow.tsx
  - frontend/src/game/awayCatchUp.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - backend/EndlessBattle.Api/Endpoints/PlayerPresenceFilter.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Domain/Pets/PetRules.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/SettlementLogTests.cs
  - frontend/src/ui/companions/PetFeedingPanel.tsx
  - frontend/src/ui/kit/TalkScene.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Domain/Rest/Inn.cs
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - frontend/src/ui/feedback/WaitDots.tsx
  - frontend/src/ui/missions/MissionsScreen.tsx
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - scripts/compare-test-cases.test.mjs
  - frontend/src/ui/App.tsx
  - frontend/src/motion/timings.ts
tests:
  - frontend/src/ui/GameScreen.test.tsx
  - admin/src/content/skills/SkillValues.test.ts
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/api/adventureData.test.ts
  - tools/assets/src/portrait.test.ts
  - frontend/src/ui/App.test.tsx
  - tools/assets/src/design.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/awayCatchUp.test.ts
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - admin/src/content/skills/SkillListPage.test.tsx
  - frontend/src/game/missionTalk.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/title/TitleScreen.test.tsx
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/game/petFeeding.test.ts
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/create/CreateScreen.test.tsx
  - frontend/src/api/companionData.test.ts
  - frontend/src/game/missionPlaque.test.ts
  - frontend/src/ui/bag/BagLock.test.tsx
  - admin/src/content/jobs/JobListPage.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/titleScreen.test.ts
  - frontend/src/game/batchSale.test.ts
  - frontend/src/ui/companions/PetFeeding.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - tools/assets/src/cli.test.ts
  - frontend/src/api/missionData.test.ts
  - frontend/src/game/hiddenTime.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/ui/bag/BagPage.test.tsx
  - frontend/src/game/missions.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/companions/PetPage.test.tsx
  - frontend/src/api/client.test.ts
-->