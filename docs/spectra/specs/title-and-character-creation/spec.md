# title-and-character-creation Specification

## Purpose

The title screen lets a visitor sign in or register on an adventurer's registry card, and the character creation screen lets a newly registered player fill in that card at the guild counter with the help of the receptionist 莉瑟. Together they take a player from opening the game to the first adventure, including the waits and failures in between.

## Requirements

### Requirement: Load the character before entering

After signing in or registering, the screen SHALL enter a loading state in which the panel fades out and the town view moves slowly closer, and SHALL show three animated ink dots after 0.45 seconds. When the game opens with a stored access token, the first screen SHALL be the title's town view of the current time of day with three animated ink dots from the start, and SHALL NOT show the title sign, `Touch to Start` or the panel. Loading SHALL request the player's character. When a character exists, loading SHALL then request `POST /api/adventure/catch-up` (see the `adventure-catch-up` capability) and SHALL request it again for as long as the response has `offline.caughtUp` false, showing the line 結算離開期間的冒險 under the ink dots from the first such response; a failure of these requests SHALL be handled as a failure of the load. While the game is opening with a stored access token, every request of the load — the character, each `POST /api/adventure/catch-up` and the requests the character creation screen needs — SHALL be sent again 2 seconds after it fails, up to 3 times in all, the screen staying as it was; a catch-up pass that already answered SHALL NOT be sent again, a 401 SHALL NOT be sent again, and only a request that failed all 3 times is a failure of the load. The report of the response with `offline.caughtUp` true SHALL be handed to the town (see the `town-screen` capability, "The time away is reported on arriving in the town"). When a character exists and the time away is settled the screen SHALL show 歡迎回來 with the character's name over the town view the title was showing, with the sign gone, and SHALL then open the game after 2.4 seconds or at a tap, the town opening as a circle from the middle; this SHALL be the same whether loading started from signing in, registering or a stored access token. When the account has no character the character creation screen SHALL open; when the game opened with a stored access token and a request made on the way to character creation is rejected as unauthorized, this SHALL count as a failed load and the character creation screen SHALL NOT open. When the game opens with a stored access token and loading fails for any reason, including an unauthorized response, a network error or a server error, the stored token SHALL be cleared and the title screen SHALL open as in "Where the title opens after leaving the game". After signing in or registering, when the request is rejected as unauthorized the stored token SHALL be cleared and the title screen SHALL show the sign-in panel; any other failure SHALL set the town view back and show a dialogue box without a name plate, its first line 讀取失敗, reading 公會那邊沒有回音…… with the option 重試, which repeats the load.

#### Scenario: A request fails twice while opening

- **GIVEN** a stored access token whose account has a character
- **WHEN** the game opens and the character request fails twice and then answers
- **THEN** the screen keeps the ink dots throughout, the request was sent 3 times, and the load goes on to 歡迎回來

#### Scenario: A request fails three times while opening

- **WHEN** the game opens with a stored access token and one request of the load fails 3 times
- **THEN** the access token is cleared and the sign-in panel shows

#### Scenario: An expired token is not retried

- **WHEN** the game opens with a stored access token and the character request answers 401
- **THEN** the request was sent once and the sign-in panel shows

#### Scenario: Opening the game while signed in

- **GIVEN** a stored access token whose account has the character `收尾者`
- **WHEN** the game opens
- **THEN** the town view and the ink dots are shown first, without the sign and without `Touch to Start`, and then 歡迎回來 with `收尾者`

#### Scenario: Opening the game while signed in fails

- **GIVEN** a stored access token and a server that answers the character request with HTTP 500
- **WHEN** the game opens
- **THEN** the stored token is cleared and the sign-in panel is shown with an empty account and no error

#### Scenario: Signing in shows the character name

- **WHEN** the player signs in to an account that has the character `收尾者`
- **THEN** 歡迎回來 and `收尾者` are shown over the town view, and the game opens after 2.4 seconds

#### Scenario: A tap enters early

- **GIVEN** 歡迎回來 is shown
- **WHEN** the player taps the stage
- **THEN** the game opens without waiting for the 2.4 seconds

#### Scenario: Load fails and is retried

- **GIVEN** the player signed in and the character request fails with a network error
- **WHEN** the failure arrives
- **THEN** a dialogue box without a name plate shows 讀取失敗 and 公會那邊沒有回音……, and pressing 重試 requests the character again

#### Scenario: The time away is settled before the welcome

- **GIVEN** the character's first catch-up response has `offline.caughtUp` false and the second has it true
- **WHEN** the game opens with a stored access token
- **THEN** the ink dots stay with 結算離開期間的冒險 under them until the second response, and only then 歡迎回來 shows

#### Scenario: Nothing to settle

- **WHEN** the first catch-up response has `offline.caughtUp` true
- **THEN** 結算離開期間的冒險 never shows and 歡迎回來 follows as before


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
### Requirement: Title background follows the time of day

The title screen's town view SHALL use one of four images chosen by the device's local hour: dawn for 05:00–07:59, day for 08:00–16:59, dusk for 17:00–18:59, and night otherwise. The choice SHALL be re-evaluated at least once a minute while the title screen is shown.

#### Scenario: Evening

- **WHEN** the device's local time is 17:30
- **THEN** the title screen shows the dusk town image

##### Example: hour boundaries

| Local hour | Image |
| --- | --- |
| 04 | night |
| 05 | dawn |
| 07 | dawn |
| 08 | day |
| 16 | day |
| 17 | dusk |
| 18 | dusk |
| 19 | night |


<!-- @trace
source: title-and-create-screens
updated: 2026-11-10
code:
  - frontend/src/ui/create/art.ts
  - frontend/src/game/jobBook.ts
  - frontend/src/assets/title/bookmark-thief.webp
  - frontend/src/ui/title/TitleBackdrop.tsx
  - frontend/src/ui/title/TitleScreen.tsx
  - backend/EndlessBattle.Domain/Characters/CharacterFactory.cs
  - backend/EndlessBattle.Api/Errors/ApplicationExceptionHandler.cs
  - backend/EndlessBattle.Infrastructure/Persistence/MySqlErrors.cs
  - frontend/src/assets/title/card-sealed.webp
  - frontend/src/ui/CharacterScreen.css
  - frontend/src/ui/screens.css
  - backend/EndlessBattle.Application/Characters/ICharacterRepository.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - frontend/src/assets/title/element-fire.webp
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/CreateCharacterScreen.tsx
  - frontend/src/assets/title/element-water.webp
  - frontend/src/ui/theme.css
  - frontend/src/ui/title/TitleBackdrop.css
  - backend/content/skills.json
  - frontend/src/assets/title/sky-day.webp
  - frontend/src/assets/title/desk-edge.webp
  - frontend/src/ui/stage/StageFrame.css
  - frontend/src/assets/title/bookmark-bard.webp
  - backend/EndlessBattle.Tests/Api/AccountEndpointsTests.cs
  - docs/art/README.md
  - frontend/src/assets/title/bubble.webp
  - frontend/src/assets/title/sky-dawn.webp
  - frontend/src/ui/CharacterScreen.tsx
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/assets/title/card-blank.webp
  - frontend/src/ui/AdventureScreen.tsx
  - backend/EndlessBattle.Domain/Battle/ElementTable.cs
  - frontend/src/api/publicData.ts
  - frontend/src/assets/title/note.webp
  - frontend/src/game/creationOptions.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - .env.nas.local.example
  - frontend/src/ui/stage/StageFrame.tsx
  - CLAUDE.md
  - frontend/index.html
  - frontend/src/ui/useContentArtUrl.ts
  - frontend/src/assets/title/sign.webp
  - frontend/src/game/creationDraft.ts
  - frontend/src/ui/CreateCharacterScreen.css
  - frontend/src/assets/title/hall.webp
  - frontend/src/assets/title/sky-dusk.webp
  - frontend/src/ui/title/Passage.tsx
  - frontend/src/ui/create/JobBook.css
  - frontend/src/ui/title/Seal.tsx
  - backend/EndlessBattle.Tests/Support/InMemoryCharacterRepository.cs
  - frontend/src/assets/title/bookmark-sorcerer.webp
  - frontend/src/assets/title/desk.webp
  - frontend/src/ui/App.tsx
  - frontend/src/api/schema.ts
  - frontend/src/assets/title/element-earth.webp
  - frontend/src/assets/title/bookmark-warrior.webp
  - frontend/src/api/client.ts
  - frontend/src/assets/title/element-wood.webp
  - backend/EndlessBattle.Api/Endpoints/ContentEndpoints.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - docs/superpowers/specs/2026-10-22-wog-remake-rulings.md
  - frontend/src/ui/create/JobBook.tsx
  - frontend/src/ui/stage/fitStage.ts
  - backend/EndlessBattle.Tests/Support/ApiClientExtensions.cs
  - scripts/deploy-nas.sh
  - backend/EndlessBattle.Application/Common/ApplicationExceptions.cs
  - frontend/src/assets/title/book-page.webp
  - frontend/src/assets/title/element-poison.webp
  - frontend/src/game/timeOfDay.ts
  - frontend/src/assets/title/clerk.webp
  - backend/EndlessBattle.Api/Program.cs
  - frontend/src/assets/title/seal.webp
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - frontend/src/assets/title/sky-night.webp
  - frontend/src/ui/create/CreateScreen.tsx
  - frontend/src/ui/create/flavor.ts
  - frontend/src/ui/title/Passage.css
  - frontend/src/ui/title/useTimeOfDay.ts
  - frontend/src/ui/AuthScreen.tsx
  - frontend/src/ui/title/Seal.css
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/ContentImage.tsx
  - frontend/src/api/parse.ts
  - frontend/src/assets/title/element-wind.webp
  - backend/EndlessBattle.Domain/Characters/CharacterOptions.cs
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/motion/timings.ts
  - frontend/src/ui/title/TitleScreen.css
tests:
  - frontend/src/api/publicData.test.ts
  - frontend/src/ui/stage/StageFrame.test.tsx
  - frontend/src/game/creationDraft.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/timeOfDay.test.ts
  - frontend/src/ui/create/JobBook.test.tsx
  - frontend/src/ui/theme.test.ts
  - frontend/src/ui/create/CreateScreen.test.tsx
  - frontend/src/ui/AuthScreen.test.tsx
  - frontend/src/ui/CreateCharacterScreen.test.tsx
  - frontend/src/ui/CharacterScreen.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/stage/fitStage.test.ts
  - frontend/src/ui/title/TitleBackdrop.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/title/TitleScreen.test.tsx
  - frontend/src/ui/create/CreateSubmit.test.tsx
-->

---
### Requirement: Submit or leave character creation

Pressing 出發 SHALL create the character with the answers. While the request is in flight the confirmation SHALL stay, a further press SHALL do nothing, and three ink dots SHALL appear after 0.45 seconds. On success the screen SHALL play the departure of "Confirm and depart" and then open the game. When the API responds 409 with the reason `ACCOUNT_HAS_CHARACTER`, the account already has a character (for example the first press of 出發 succeeded but its response timed out), so the screen SHALL load that character and continue as on success with the loaded character's name. When the API responds 409 with the reason `CHARACTER_NAME_TAKEN`, the screen SHALL go back to the 名字 step with the name in the input, the input SHALL show 已被使用 and 就這樣 SHALL be disabled until the input is changed, and 莉瑟 SHALL say, under the first line 名字已被使用, 哎呀，已經有人登記了…… and 換一個名字好嗎？. When the API responds with any other reason code, 莉瑟 SHALL say, under the first line 登記失敗, the text for the response's first reason code; a code that begins with `CHARACTER_NAME_` SHALL go back to the 名字 step and any other SHALL stay at the confirmation. Any other failure SHALL stay at the confirmation with every answer kept and 出發 pressable, 莉瑟 saying, under the first line 連線失敗, 咦，登記簿那邊沒有回應…… and 再試一次好嗎？.

The back button SHALL read 標題. At the greeting it SHALL leave at once. After the greeting it SHALL make 莉瑟 ask 登記證還沒辦好呢， and 確定現在就要離開嗎？ with 先離開 and 繼續填寫; 繼續填寫 SHALL return to the step that was shown. Leaving SHALL clear the stored access token and open the title as in "Where the title opens after leaving the game".

#### Scenario: Name taken

- **GIVEN** the confirmation with the name `收尾者`
- **WHEN** the API answers 409 `CHARACTER_NAME_TAKEN`
- **THEN** the 名字 step is shown with `收尾者` in the input and 已被使用 beside it, 就這樣 is disabled, and the other three answers are kept

#### Scenario: Account already has a character

- **WHEN** the API answers 409 `ACCOUNT_HAS_CHARACTER` and the character request returns `收尾者`
- **THEN** the departure plays and its closing line names `收尾者`

#### Scenario: Another conflict speaks its reason

- **WHEN** the API answers 409 `CONCURRENT_UPDATE`
- **THEN** 莉瑟 says 登記失敗 and 資料正被其他請求使用，請重試, and the confirmation stays with 出發 pressable

#### Scenario: Network failure keeps the answers

- **WHEN** the request fails without an API error
- **THEN** 莉瑟 says 連線失敗, the four answers are kept, and 出發 can be pressed again

#### Scenario: Leaving signs out

- **GIVEN** the 性別 step for the account `traveler`
- **WHEN** the player presses 標題 and then 先離開
- **THEN** the stored token is cleared and the title shows the sign-in panel with the account `traveler`

#### Scenario: Leaving at the greeting does not ask

- **GIVEN** the greeting
- **WHEN** the player presses 標題
- **THEN** the title is shown without a question


<!-- @trace
source: title-talk-screen
updated: 2026-12-29
code:
  - frontend/src/ui/create/JobPanel.tsx
  - frontend/src/ui/create/CreationHero.tsx
  - frontend/src/ui/title/TitleScreen.css
  - frontend/src/game/jobBook.ts
  - frontend/src/game/jobIntroduction.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/create/JobBook.tsx
  - frontend/src/ui/title/WarmLight.tsx
  - frontend/src/ui/confirmKey.ts
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/create/art.ts
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/game/titleScreen.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/assets/title/hall.webp
  - frontend/src/ui/title/Passage.css
  - frontend/src/assets/title/bookmark-sorcerer.webp
  - frontend/src/ui/jobs/SkillRow.tsx
  - frontend/src/ui/feedback/ActionWait.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - frontend/src/ui/feedback/WaitDots.tsx
  - frontend/src/api/schema.ts
  - frontend/src/assets/title/card-sealed.webp
  - frontend/src/ui/title/TitleBackdrop.tsx
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - frontend/src/ui/useShortenedMotion.ts
  - frontend/src/ui/title/TitleScene.css
  - frontend/src/assets/title/note.webp
  - frontend/src/ui/create/RegistryCard.tsx
  - frontend/src/ui/temple/JobDetailPanel.tsx
  - frontend/src/ui/title/TitlePanel.tsx
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/assets/title/card-blank.webp
  - frontend/src/assets/title/bookmark-thief.webp
  - frontend/src/ui/title/TitlePanel.css
  - frontend/src/assets/title/bookmark-warrior.webp
  - frontend/src/ui/title/TitleScene.tsx
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - frontend/src/ui/create/useDeparture.ts
  - frontend/src/game/creationTalk.ts
  - frontend/src/assets/title/bookmark-bard.webp
  - frontend/src/ui/title/Passage.tsx
  - frontend/src/ui/create/flavor.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - frontend/src/ui/jobs/JobIntroduction.tsx
  - frontend/src/game/departure.ts
  - frontend/src/ui/create/CreateScreen.tsx
  - frontend/src/ui/create/JobBook.css
  - frontend/src/ui/App.tsx
  - frontend/src/game/creationDraft.ts
  - docs/art/README.md
  - frontend/src/api/publicData.ts
  - frontend/src/ui/create/NameInput.tsx
  - frontend/src/assets/title/desk.webp
  - frontend/src/ui/create/CreationHero.css
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/names.ts
  - frontend/src/ui/title/TitleBackdrop.css
  - frontend/src/ui/title/WarmLight.css
  - frontend/src/ui/GameScreen.tsx
tests:
  - frontend/src/game/creationTalk.test.ts
  - frontend/src/api/publicData.test.ts
  - frontend/src/game/names.test.ts
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/create/CreateSubmit.test.tsx
  - frontend/src/ui/create/CreateScreen.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/create/JobBook.test.tsx
  - frontend/src/game/departure.test.ts
  - frontend/src/ui/title/TitleBackdrop.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/motion/timings.test.ts
  - frontend/src/game/jobIntroduction.test.ts
  - frontend/src/ui/title/TitleScene.test.tsx
  - frontend/src/ui/title/TitleScreen.test.tsx
  - frontend/src/game/creationDraft.test.ts
  - frontend/src/game/titleScreen.test.ts
-->

---
### Requirement: The title starts with Touch to Start

When the game opens without a stored access token, the title screen SHALL show the town view of the current time of day, the title sign and the words `Touch to Start`, and SHALL show no field and no button. Tapping anywhere on the stage SHALL open the sign-in panel. The desk, the registry cards, the seals and the note of the former title screen SHALL NOT be shown.

#### Scenario: First visit

- **GIVEN** no stored access token
- **WHEN** the game opens
- **THEN** the sign and `Touch to Start` are shown and no account field is shown

#### Scenario: Tapping opens the panel

- **GIVEN** the title shows `Touch to Start`
- **WHEN** the player taps the stage
- **THEN** the sign-in panel is shown with an empty account and an empty password


<!-- @trace
source: title-talk-screen
updated: 2026-12-29
code:
  - frontend/src/ui/create/JobPanel.tsx
  - frontend/src/ui/create/CreationHero.tsx
  - frontend/src/ui/title/TitleScreen.css
  - frontend/src/game/jobBook.ts
  - frontend/src/game/jobIntroduction.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/create/JobBook.tsx
  - frontend/src/ui/title/WarmLight.tsx
  - frontend/src/ui/confirmKey.ts
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/create/art.ts
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/game/titleScreen.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/assets/title/hall.webp
  - frontend/src/ui/title/Passage.css
  - frontend/src/assets/title/bookmark-sorcerer.webp
  - frontend/src/ui/jobs/SkillRow.tsx
  - frontend/src/ui/feedback/ActionWait.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - frontend/src/ui/feedback/WaitDots.tsx
  - frontend/src/api/schema.ts
  - frontend/src/assets/title/card-sealed.webp
  - frontend/src/ui/title/TitleBackdrop.tsx
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - frontend/src/ui/useShortenedMotion.ts
  - frontend/src/ui/title/TitleScene.css
  - frontend/src/assets/title/note.webp
  - frontend/src/ui/create/RegistryCard.tsx
  - frontend/src/ui/temple/JobDetailPanel.tsx
  - frontend/src/ui/title/TitlePanel.tsx
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/assets/title/card-blank.webp
  - frontend/src/assets/title/bookmark-thief.webp
  - frontend/src/ui/title/TitlePanel.css
  - frontend/src/assets/title/bookmark-warrior.webp
  - frontend/src/ui/title/TitleScene.tsx
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - frontend/src/ui/create/useDeparture.ts
  - frontend/src/game/creationTalk.ts
  - frontend/src/assets/title/bookmark-bard.webp
  - frontend/src/ui/title/Passage.tsx
  - frontend/src/ui/create/flavor.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - frontend/src/ui/jobs/JobIntroduction.tsx
  - frontend/src/game/departure.ts
  - frontend/src/ui/create/CreateScreen.tsx
  - frontend/src/ui/create/JobBook.css
  - frontend/src/ui/App.tsx
  - frontend/src/game/creationDraft.ts
  - docs/art/README.md
  - frontend/src/api/publicData.ts
  - frontend/src/ui/create/NameInput.tsx
  - frontend/src/assets/title/desk.webp
  - frontend/src/ui/create/CreationHero.css
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/names.ts
  - frontend/src/ui/title/TitleBackdrop.css
  - frontend/src/ui/title/WarmLight.css
  - frontend/src/ui/GameScreen.tsx
tests:
  - frontend/src/game/creationTalk.test.ts
  - frontend/src/api/publicData.test.ts
  - frontend/src/game/names.test.ts
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/create/CreateSubmit.test.tsx
  - frontend/src/ui/create/CreateScreen.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/create/JobBook.test.tsx
  - frontend/src/game/departure.test.ts
  - frontend/src/ui/title/TitleBackdrop.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/motion/timings.test.ts
  - frontend/src/game/jobIntroduction.test.ts
  - frontend/src/ui/title/TitleScene.test.tsx
  - frontend/src/ui/title/TitleScreen.test.tsx
  - frontend/src/game/creationDraft.test.ts
  - frontend/src/game/titleScreen.test.ts
-->

---
### Requirement: Sign in on the title panel

The sign-in panel SHALL show the fields 帳號 and 密碼, the button 登入, and the line 還沒有帳號嗎？ followed by 我要註冊, of which only 我要註冊 SHALL be pressable. 登入 SHALL be enabled only when both fields are non-empty. Pressing 登入, or pressing Enter in either field while no text is being composed by an input method, SHALL sign in. While the request is in flight the panel SHALL stay, a further press SHALL do nothing, the button SHALL keep its look, and three ink dots SHALL appear after 0.45 seconds. On success the screen SHALL load the character. On failure the panel SHALL show, between the fields and the button, the text for the response's first reason code (`AUTHENTICATION_FAILED` reads 帳號或密碼錯誤; see the `game-api-contract` capability for unknown codes), or 發生錯誤，請稍後再試 when the request fails without an API error; the fields SHALL keep their content and the error SHALL disappear when a field is changed. The fields SHALL keep the `autocomplete` values that let a browser remember the account and the password.

#### Scenario: Wrong password

- **WHEN** the API answers the sign-in with `AUTHENTICATION_FAILED`
- **THEN** the panel shows 帳號或密碼錯誤, the account and the password stay filled, and the error disappears when the password is changed

#### Scenario: The button waits for both fields

- **GIVEN** the account is filled and the password is empty
- **WHEN** the player looks at the panel
- **THEN** 登入 is disabled, and pressing Enter sends nothing

#### Scenario: Enter while composing does not send

- **GIVEN** both fields are filled and an input method is composing text in the account field
- **WHEN** Enter confirms the composition
- **THEN** no sign-in request is sent


<!-- @trace
source: title-talk-screen
updated: 2026-12-29
code:
  - frontend/src/ui/create/JobPanel.tsx
  - frontend/src/ui/create/CreationHero.tsx
  - frontend/src/ui/title/TitleScreen.css
  - frontend/src/game/jobBook.ts
  - frontend/src/game/jobIntroduction.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/create/JobBook.tsx
  - frontend/src/ui/title/WarmLight.tsx
  - frontend/src/ui/confirmKey.ts
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/create/art.ts
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/game/titleScreen.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/assets/title/hall.webp
  - frontend/src/ui/title/Passage.css
  - frontend/src/assets/title/bookmark-sorcerer.webp
  - frontend/src/ui/jobs/SkillRow.tsx
  - frontend/src/ui/feedback/ActionWait.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - frontend/src/ui/feedback/WaitDots.tsx
  - frontend/src/api/schema.ts
  - frontend/src/assets/title/card-sealed.webp
  - frontend/src/ui/title/TitleBackdrop.tsx
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - frontend/src/ui/useShortenedMotion.ts
  - frontend/src/ui/title/TitleScene.css
  - frontend/src/assets/title/note.webp
  - frontend/src/ui/create/RegistryCard.tsx
  - frontend/src/ui/temple/JobDetailPanel.tsx
  - frontend/src/ui/title/TitlePanel.tsx
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/assets/title/card-blank.webp
  - frontend/src/assets/title/bookmark-thief.webp
  - frontend/src/ui/title/TitlePanel.css
  - frontend/src/assets/title/bookmark-warrior.webp
  - frontend/src/ui/title/TitleScene.tsx
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - frontend/src/ui/create/useDeparture.ts
  - frontend/src/game/creationTalk.ts
  - frontend/src/assets/title/bookmark-bard.webp
  - frontend/src/ui/title/Passage.tsx
  - frontend/src/ui/create/flavor.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - frontend/src/ui/jobs/JobIntroduction.tsx
  - frontend/src/game/departure.ts
  - frontend/src/ui/create/CreateScreen.tsx
  - frontend/src/ui/create/JobBook.css
  - frontend/src/ui/App.tsx
  - frontend/src/game/creationDraft.ts
  - docs/art/README.md
  - frontend/src/api/publicData.ts
  - frontend/src/ui/create/NameInput.tsx
  - frontend/src/assets/title/desk.webp
  - frontend/src/ui/create/CreationHero.css
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/names.ts
  - frontend/src/ui/title/TitleBackdrop.css
  - frontend/src/ui/title/WarmLight.css
  - frontend/src/ui/GameScreen.tsx
tests:
  - frontend/src/game/creationTalk.test.ts
  - frontend/src/api/publicData.test.ts
  - frontend/src/game/names.test.ts
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/create/CreateSubmit.test.tsx
  - frontend/src/ui/create/CreateScreen.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/create/JobBook.test.tsx
  - frontend/src/game/departure.test.ts
  - frontend/src/ui/title/TitleBackdrop.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/motion/timings.test.ts
  - frontend/src/game/jobIntroduction.test.ts
  - frontend/src/ui/title/TitleScene.test.tsx
  - frontend/src/ui/title/TitleScreen.test.tsx
  - frontend/src/game/creationDraft.test.ts
  - frontend/src/game/titleScreen.test.ts
-->

---
### Requirement: Register on the title panel

Pressing 我要註冊 SHALL change the panel to registering: the fields 帳號, 密碼 and 確認密碼, the button 註冊, and 返回登入, which SHALL change it back. Signing in and registering SHALL each keep what was typed in them when the panel changes, the error SHALL be cleared by the change, and the panel SHALL NOT change while a request is in flight. 註冊 SHALL be enabled only when the three fields are non-empty. When the two passwords differ, pressing 註冊 SHALL show 兩次密碼不一樣 and SHALL NOT call the API. Otherwise it SHALL register the account and then sign in with the same account and password, waiting as "Sign in on the title panel" waits, and on success SHALL load the character at once, without a seal or a pause. When registration fails the panel SHALL show the text for the response's first reason code (`USERNAME_INVALID` reads 帳號必須是 3～32 個英數字或底線, `PASSWORD_TOO_SHORT` reads 密碼至少要 8 個字元, `USERNAME_TAKEN` reads 帳號已被使用). When registration succeeds but the sign-in fails, the panel SHALL change to signing in with the new account filled in, an empty password and that failure's error text, and the three registering fields SHALL be cleared, because registering the same account again can only fail.

#### Scenario: Account already taken

- **WHEN** the API answers the registration with `USERNAME_TAKEN`
- **THEN** the panel shows 帳號已被使用 and keeps the three fields

#### Scenario: Passwords do not match

- **GIVEN** the password is `abcdefgh` and the confirmation is `abcdefgx`
- **WHEN** the player presses 註冊
- **THEN** the panel shows 兩次密碼不一樣 and no request is sent

#### Scenario: Sign-in fails after registering

- **GIVEN** the registration of `traveler` succeeds and the sign-in that follows fails without an API error
- **WHEN** the failure arrives
- **THEN** the panel shows signing in with the account `traveler`, an empty password and 發生錯誤，請稍後再試, and the registering fields are empty

#### Scenario: Each side keeps what was typed

- **GIVEN** the account `abc` typed in signing in
- **WHEN** the player presses 我要註冊, types the account `xyz`, and presses 返回登入
- **THEN** signing in shows the account `abc`, and registering still holds `xyz`

#### Scenario: Successful registration leads to character creation

- **WHEN** the registration and the sign-in succeed and the account has no character
- **THEN** the character creation screen opens


<!-- @trace
source: title-talk-screen
updated: 2026-12-29
code:
  - frontend/src/ui/create/JobPanel.tsx
  - frontend/src/ui/create/CreationHero.tsx
  - frontend/src/ui/title/TitleScreen.css
  - frontend/src/game/jobBook.ts
  - frontend/src/game/jobIntroduction.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/create/JobBook.tsx
  - frontend/src/ui/title/WarmLight.tsx
  - frontend/src/ui/confirmKey.ts
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/create/art.ts
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/game/titleScreen.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/assets/title/hall.webp
  - frontend/src/ui/title/Passage.css
  - frontend/src/assets/title/bookmark-sorcerer.webp
  - frontend/src/ui/jobs/SkillRow.tsx
  - frontend/src/ui/feedback/ActionWait.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - frontend/src/ui/feedback/WaitDots.tsx
  - frontend/src/api/schema.ts
  - frontend/src/assets/title/card-sealed.webp
  - frontend/src/ui/title/TitleBackdrop.tsx
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - frontend/src/ui/useShortenedMotion.ts
  - frontend/src/ui/title/TitleScene.css
  - frontend/src/assets/title/note.webp
  - frontend/src/ui/create/RegistryCard.tsx
  - frontend/src/ui/temple/JobDetailPanel.tsx
  - frontend/src/ui/title/TitlePanel.tsx
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/assets/title/card-blank.webp
  - frontend/src/assets/title/bookmark-thief.webp
  - frontend/src/ui/title/TitlePanel.css
  - frontend/src/assets/title/bookmark-warrior.webp
  - frontend/src/ui/title/TitleScene.tsx
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - frontend/src/ui/create/useDeparture.ts
  - frontend/src/game/creationTalk.ts
  - frontend/src/assets/title/bookmark-bard.webp
  - frontend/src/ui/title/Passage.tsx
  - frontend/src/ui/create/flavor.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - frontend/src/ui/jobs/JobIntroduction.tsx
  - frontend/src/game/departure.ts
  - frontend/src/ui/create/CreateScreen.tsx
  - frontend/src/ui/create/JobBook.css
  - frontend/src/ui/App.tsx
  - frontend/src/game/creationDraft.ts
  - docs/art/README.md
  - frontend/src/api/publicData.ts
  - frontend/src/ui/create/NameInput.tsx
  - frontend/src/assets/title/desk.webp
  - frontend/src/ui/create/CreationHero.css
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/names.ts
  - frontend/src/ui/title/TitleBackdrop.css
  - frontend/src/ui/title/WarmLight.css
  - frontend/src/ui/GameScreen.tsx
tests:
  - frontend/src/game/creationTalk.test.ts
  - frontend/src/api/publicData.test.ts
  - frontend/src/game/names.test.ts
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/create/CreateSubmit.test.tsx
  - frontend/src/ui/create/CreateScreen.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/create/JobBook.test.tsx
  - frontend/src/game/departure.test.ts
  - frontend/src/ui/title/TitleBackdrop.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/motion/timings.test.ts
  - frontend/src/game/jobIntroduction.test.ts
  - frontend/src/ui/title/TitleScene.test.tsx
  - frontend/src/ui/title/TitleScreen.test.tsx
  - frontend/src/game/creationDraft.test.ts
  - frontend/src/game/titleScreen.test.ts
-->

---
### Requirement: Where the title opens after leaving the game

When the player signs out, when a request in the game is rejected as unauthorized, when the player leaves character creation, and when the game opens with a stored access token whose character cannot be loaded, the title screen SHALL show the sign-in panel at once, without `Touch to Start`. The account SHALL be filled in after leaving character creation and SHALL be empty otherwise; the password SHALL be empty and no error SHALL be shown.

#### Scenario: Signing out

- **WHEN** the player signs out from the character screen
- **THEN** the title shows the sign-in panel with an empty account, and `Touch to Start` is not shown

#### Scenario: Leaving character creation

- **GIVEN** the account `traveler` is creating a character
- **WHEN** the player leaves
- **THEN** the title shows the sign-in panel with the account `traveler` and an empty password


<!-- @trace
source: title-talk-screen
updated: 2026-12-29
code:
  - frontend/src/ui/create/JobPanel.tsx
  - frontend/src/ui/create/CreationHero.tsx
  - frontend/src/ui/title/TitleScreen.css
  - frontend/src/game/jobBook.ts
  - frontend/src/game/jobIntroduction.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/create/JobBook.tsx
  - frontend/src/ui/title/WarmLight.tsx
  - frontend/src/ui/confirmKey.ts
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/create/art.ts
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/game/titleScreen.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/assets/title/hall.webp
  - frontend/src/ui/title/Passage.css
  - frontend/src/assets/title/bookmark-sorcerer.webp
  - frontend/src/ui/jobs/SkillRow.tsx
  - frontend/src/ui/feedback/ActionWait.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - frontend/src/ui/feedback/WaitDots.tsx
  - frontend/src/api/schema.ts
  - frontend/src/assets/title/card-sealed.webp
  - frontend/src/ui/title/TitleBackdrop.tsx
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - frontend/src/ui/useShortenedMotion.ts
  - frontend/src/ui/title/TitleScene.css
  - frontend/src/assets/title/note.webp
  - frontend/src/ui/create/RegistryCard.tsx
  - frontend/src/ui/temple/JobDetailPanel.tsx
  - frontend/src/ui/title/TitlePanel.tsx
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/assets/title/card-blank.webp
  - frontend/src/assets/title/bookmark-thief.webp
  - frontend/src/ui/title/TitlePanel.css
  - frontend/src/assets/title/bookmark-warrior.webp
  - frontend/src/ui/title/TitleScene.tsx
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - frontend/src/ui/create/useDeparture.ts
  - frontend/src/game/creationTalk.ts
  - frontend/src/assets/title/bookmark-bard.webp
  - frontend/src/ui/title/Passage.tsx
  - frontend/src/ui/create/flavor.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - frontend/src/ui/jobs/JobIntroduction.tsx
  - frontend/src/game/departure.ts
  - frontend/src/ui/create/CreateScreen.tsx
  - frontend/src/ui/create/JobBook.css
  - frontend/src/ui/App.tsx
  - frontend/src/game/creationDraft.ts
  - docs/art/README.md
  - frontend/src/api/publicData.ts
  - frontend/src/ui/create/NameInput.tsx
  - frontend/src/assets/title/desk.webp
  - frontend/src/ui/create/CreationHero.css
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/names.ts
  - frontend/src/ui/title/TitleBackdrop.css
  - frontend/src/ui/title/WarmLight.css
  - frontend/src/ui/GameScreen.tsx
tests:
  - frontend/src/game/creationTalk.test.ts
  - frontend/src/api/publicData.test.ts
  - frontend/src/game/names.test.ts
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/create/CreateSubmit.test.tsx
  - frontend/src/ui/create/CreateScreen.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/create/JobBook.test.tsx
  - frontend/src/game/departure.test.ts
  - frontend/src/ui/title/TitleBackdrop.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/motion/timings.test.ts
  - frontend/src/game/jobIntroduction.test.ts
  - frontend/src/ui/title/TitleScene.test.tsx
  - frontend/src/ui/title/TitleScreen.test.tsx
  - frontend/src/game/creationDraft.test.ts
  - frontend/src/game/titleScreen.test.ts
-->

---
### Requirement: Character creation asks one question at a time

The character creation screen SHALL show the guild hall, the receptionist 莉瑟 on the left speaking through the dialogue box, and the registry card of "The registry card follows the answers". It SHALL go through these steps in order, with the lines of the Design Source of this change's design:

1. A greeting, left by tapping the dialogue box or the background.
2. 名字: an input with the count of characters out of 12 and the button 就這樣. 就這樣 SHALL be disabled while the input is empty. A name that is not 2 to 12 characters after trimming, counted as the player sees them, SHALL NOT be accepted: the input SHALL show 2～12 個字 and 就這樣 SHALL stay disabled until the input is changed. Enter SHALL send the name unless an input method is composing.
3. 性別: the options from `GET /api/public/settings`, shown as 先生 and 小姐 and written on the card as 男 and 女; choosing one SHALL go on.
4. 出身: the options from `GET /api/public/settings`; choosing one SHALL go on.
5. 職業: one line without options; tapping SHALL open the job introduction panel.
6. Confirmation, of "Confirm and depart".

After an answer the screen SHALL go to the first step that has no answer, or to the confirmation when all four have one. There SHALL be no step for an element and none for allocating points.

#### Scenario: A short name is not accepted

- **GIVEN** the 名字 step
- **WHEN** the player types `A` and presses 就這樣
- **THEN** the input shows 2～12 個字, the card's 名字 stays empty, and 就這樣 is disabled until the input changes

#### Scenario: Answers go on to the next question

- **GIVEN** the 名字 step with nothing answered yet
- **WHEN** the player enters `收尾者`
- **THEN** 莉瑟 says a line that has `收尾者` in it and asks 先生 or 小姐, and the card shows 名字 `收尾者`

##### Example: where an answer leads

| Answered before | Step answered now | Next |
| --- | --- | --- |
| nothing | 名字 | 性別 |
| 名字, 性別 | 出身 | 職業 |
| 名字, 性別, 出身, 職業 | 名字 (changed) | confirmation |
| 名字, 出身, 職業 | 名字 (changed) | 性別 |


<!-- @trace
source: title-talk-screen
updated: 2026-12-29
code:
  - frontend/src/ui/create/JobPanel.tsx
  - frontend/src/ui/create/CreationHero.tsx
  - frontend/src/ui/title/TitleScreen.css
  - frontend/src/game/jobBook.ts
  - frontend/src/game/jobIntroduction.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/create/JobBook.tsx
  - frontend/src/ui/title/WarmLight.tsx
  - frontend/src/ui/confirmKey.ts
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/create/art.ts
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/game/titleScreen.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/assets/title/hall.webp
  - frontend/src/ui/title/Passage.css
  - frontend/src/assets/title/bookmark-sorcerer.webp
  - frontend/src/ui/jobs/SkillRow.tsx
  - frontend/src/ui/feedback/ActionWait.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - frontend/src/ui/feedback/WaitDots.tsx
  - frontend/src/api/schema.ts
  - frontend/src/assets/title/card-sealed.webp
  - frontend/src/ui/title/TitleBackdrop.tsx
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - frontend/src/ui/useShortenedMotion.ts
  - frontend/src/ui/title/TitleScene.css
  - frontend/src/assets/title/note.webp
  - frontend/src/ui/create/RegistryCard.tsx
  - frontend/src/ui/temple/JobDetailPanel.tsx
  - frontend/src/ui/title/TitlePanel.tsx
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/assets/title/card-blank.webp
  - frontend/src/assets/title/bookmark-thief.webp
  - frontend/src/ui/title/TitlePanel.css
  - frontend/src/assets/title/bookmark-warrior.webp
  - frontend/src/ui/title/TitleScene.tsx
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - frontend/src/ui/create/useDeparture.ts
  - frontend/src/game/creationTalk.ts
  - frontend/src/assets/title/bookmark-bard.webp
  - frontend/src/ui/title/Passage.tsx
  - frontend/src/ui/create/flavor.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - frontend/src/ui/jobs/JobIntroduction.tsx
  - frontend/src/game/departure.ts
  - frontend/src/ui/create/CreateScreen.tsx
  - frontend/src/ui/create/JobBook.css
  - frontend/src/ui/App.tsx
  - frontend/src/game/creationDraft.ts
  - docs/art/README.md
  - frontend/src/api/publicData.ts
  - frontend/src/ui/create/NameInput.tsx
  - frontend/src/assets/title/desk.webp
  - frontend/src/ui/create/CreationHero.css
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/names.ts
  - frontend/src/ui/title/TitleBackdrop.css
  - frontend/src/ui/title/WarmLight.css
  - frontend/src/ui/GameScreen.tsx
tests:
  - frontend/src/game/creationTalk.test.ts
  - frontend/src/api/publicData.test.ts
  - frontend/src/game/names.test.ts
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/create/CreateSubmit.test.tsx
  - frontend/src/ui/create/CreateScreen.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/create/JobBook.test.tsx
  - frontend/src/game/departure.test.ts
  - frontend/src/ui/title/TitleBackdrop.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/motion/timings.test.ts
  - frontend/src/game/jobIntroduction.test.ts
  - frontend/src/ui/title/TitleScene.test.tsx
  - frontend/src/ui/title/TitleScreen.test.tsx
  - frontend/src/game/creationDraft.test.ts
  - frontend/src/game/titleScreen.test.ts
-->

---
### Requirement: The registry card follows the answers

The registry card SHALL list 名字, 性別, 出身 and 職業 with the answers given so far, and SHALL mark the row of the step being asked. Tapping a row that has an answer SHALL go back to that step with its answer in place; tapping 職業 with an answer SHALL open the job introduction panel directly. A row without an answer SHALL NOT be tappable. At the confirmation the card SHALL also show HP, SP, 力量, 智力, 敏捷 and 精神 for the chosen job: each of the four stats 10, the job's main stat 15 and highlighted, and HP and SP as the job's starting values from `GET /api/public/jobs`.

#### Scenario: Going back to change the origin

- **GIVEN** the confirmation with 出身 中央大陸
- **WHEN** the player taps the 出身 row and chooses 魔法王國
- **THEN** the card shows 出身 魔法王國 and the screen is at the confirmation again

#### Scenario: Stats of 戰士 at the confirmation

- **GIVEN** 戰士, whose main stat is 力量 and whose starting HP and SP are 350 and 60
- **WHEN** the confirmation is shown
- **THEN** the card shows HP 350, SP 60, 力量 15 highlighted, and 智力, 敏捷, 精神 10


<!-- @trace
source: title-talk-screen
updated: 2026-12-29
code:
  - frontend/src/ui/create/JobPanel.tsx
  - frontend/src/ui/create/CreationHero.tsx
  - frontend/src/ui/title/TitleScreen.css
  - frontend/src/game/jobBook.ts
  - frontend/src/game/jobIntroduction.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/create/JobBook.tsx
  - frontend/src/ui/title/WarmLight.tsx
  - frontend/src/ui/confirmKey.ts
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/create/art.ts
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/game/titleScreen.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/assets/title/hall.webp
  - frontend/src/ui/title/Passage.css
  - frontend/src/assets/title/bookmark-sorcerer.webp
  - frontend/src/ui/jobs/SkillRow.tsx
  - frontend/src/ui/feedback/ActionWait.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - frontend/src/ui/feedback/WaitDots.tsx
  - frontend/src/api/schema.ts
  - frontend/src/assets/title/card-sealed.webp
  - frontend/src/ui/title/TitleBackdrop.tsx
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - frontend/src/ui/useShortenedMotion.ts
  - frontend/src/ui/title/TitleScene.css
  - frontend/src/assets/title/note.webp
  - frontend/src/ui/create/RegistryCard.tsx
  - frontend/src/ui/temple/JobDetailPanel.tsx
  - frontend/src/ui/title/TitlePanel.tsx
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/assets/title/card-blank.webp
  - frontend/src/assets/title/bookmark-thief.webp
  - frontend/src/ui/title/TitlePanel.css
  - frontend/src/assets/title/bookmark-warrior.webp
  - frontend/src/ui/title/TitleScene.tsx
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - frontend/src/ui/create/useDeparture.ts
  - frontend/src/game/creationTalk.ts
  - frontend/src/assets/title/bookmark-bard.webp
  - frontend/src/ui/title/Passage.tsx
  - frontend/src/ui/create/flavor.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - frontend/src/ui/jobs/JobIntroduction.tsx
  - frontend/src/game/departure.ts
  - frontend/src/ui/create/CreateScreen.tsx
  - frontend/src/ui/create/JobBook.css
  - frontend/src/ui/App.tsx
  - frontend/src/game/creationDraft.ts
  - docs/art/README.md
  - frontend/src/api/publicData.ts
  - frontend/src/ui/create/NameInput.tsx
  - frontend/src/assets/title/desk.webp
  - frontend/src/ui/create/CreationHero.css
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/names.ts
  - frontend/src/ui/title/TitleBackdrop.css
  - frontend/src/ui/title/WarmLight.css
  - frontend/src/ui/GameScreen.tsx
tests:
  - frontend/src/game/creationTalk.test.ts
  - frontend/src/api/publicData.test.ts
  - frontend/src/game/names.test.ts
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/create/CreateSubmit.test.tsx
  - frontend/src/ui/create/CreateScreen.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/create/JobBook.test.tsx
  - frontend/src/game/departure.test.ts
  - frontend/src/ui/title/TitleBackdrop.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/motion/timings.test.ts
  - frontend/src/game/jobIntroduction.test.ts
  - frontend/src/ui/title/TitleScene.test.tsx
  - frontend/src/ui/title/TitleScreen.test.tsx
  - frontend/src/game/creationDraft.test.ts
  - frontend/src/game/titleScreen.test.ts
-->

---
### Requirement: Job introduction panel

The job introduction panel SHALL show the first-tier jobs from `GET /api/public/jobs`, one tab per job carrying the job's name and no icon. A tab SHALL show the job's banner — its scene, its portrait, its role and its description —, its starting stats, its growth per level as six values in the order HP, SP, 力量, 智力, 敏捷, 精神 (each as `+minimum～maximum`, or `+N` when both ends are equal) with the main stat highlighted, its bonuses, and every skill the job teaches with its picture, whether it is active or passive, its prerequisite as 需要 followed by the skill's name and level (nothing when it has none), and its one-line description from the skill content. The panel SHALL NOT show a skill's maximum level or per-level effect summaries. The portrait SHALL be the content image `portraits/<job id>-female` when 性別 is 女 and `portraits/<job id>-male` otherwise, falling back to the portrait placeholder when missing. Changing the tab SHALL scroll the panel back to its top. The bonuses SHALL be the job's `bonuses`, in the fixed order 力量, 智力, 敏捷, 精神, 命中, 迴避, 物理暴擊, 魔法暴擊, 物理暴擊抵抗, 魔法暴擊抵抗, 魔法抵抗, 異常狀態抵抗, 物理護甲, 魔法護甲, each as its name with its value — `+N%` or `−N%` for a percent bonus and `+N` or `−N` for a flat bonus, the minus sign being U+2212 — positive values in the positive colour and negative values in the negative colour, or `無` when the job has no bonus.

Pressing 就職 SHALL write the shown job's name on the card, close the panel and go on as an answer does. When the shown job is the one already chosen, the panel SHALL say 目前選的職業. The panel's back button SHALL read 登記證 and SHALL close the panel without changing the card: to the 職業 line when no job has been chosen, to the confirmation otherwise.

#### Scenario: Female portrait

- **GIVEN** 性別 女
- **WHEN** the panel shows 術士
- **THEN** the banner uses the female portrait of 術士

#### Scenario: A skill with and without a prerequisite

- **GIVEN** a job whose first skill has no prerequisite and whose second skill needs the first at level 3
- **WHEN** the panel shows that job
- **THEN** the first skill shows no prerequisite text and the second shows 需要 followed by the first skill's name and `Lv3`

#### Scenario: Bonuses of a job without any

- **WHEN** the panel shows a job whose `bonuses` is empty
- **THEN** the bonuses read 無

#### Scenario: Taking the job

- **GIVEN** 名字, 性別 and 出身 answered
- **WHEN** the player presses 就職 on 戰士
- **THEN** the panel closes, the card shows 職業 戰士 without an icon, and the confirmation is shown


<!-- @trace
source: title-talk-screen
updated: 2026-12-29
code:
  - frontend/src/ui/create/JobPanel.tsx
  - frontend/src/ui/create/CreationHero.tsx
  - frontend/src/ui/title/TitleScreen.css
  - frontend/src/game/jobBook.ts
  - frontend/src/game/jobIntroduction.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/create/JobBook.tsx
  - frontend/src/ui/title/WarmLight.tsx
  - frontend/src/ui/confirmKey.ts
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/create/art.ts
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/game/titleScreen.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/assets/title/hall.webp
  - frontend/src/ui/title/Passage.css
  - frontend/src/assets/title/bookmark-sorcerer.webp
  - frontend/src/ui/jobs/SkillRow.tsx
  - frontend/src/ui/feedback/ActionWait.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - frontend/src/ui/feedback/WaitDots.tsx
  - frontend/src/api/schema.ts
  - frontend/src/assets/title/card-sealed.webp
  - frontend/src/ui/title/TitleBackdrop.tsx
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - frontend/src/ui/useShortenedMotion.ts
  - frontend/src/ui/title/TitleScene.css
  - frontend/src/assets/title/note.webp
  - frontend/src/ui/create/RegistryCard.tsx
  - frontend/src/ui/temple/JobDetailPanel.tsx
  - frontend/src/ui/title/TitlePanel.tsx
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/assets/title/card-blank.webp
  - frontend/src/assets/title/bookmark-thief.webp
  - frontend/src/ui/title/TitlePanel.css
  - frontend/src/assets/title/bookmark-warrior.webp
  - frontend/src/ui/title/TitleScene.tsx
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - frontend/src/ui/create/useDeparture.ts
  - frontend/src/game/creationTalk.ts
  - frontend/src/assets/title/bookmark-bard.webp
  - frontend/src/ui/title/Passage.tsx
  - frontend/src/ui/create/flavor.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - frontend/src/ui/jobs/JobIntroduction.tsx
  - frontend/src/game/departure.ts
  - frontend/src/ui/create/CreateScreen.tsx
  - frontend/src/ui/create/JobBook.css
  - frontend/src/ui/App.tsx
  - frontend/src/game/creationDraft.ts
  - docs/art/README.md
  - frontend/src/api/publicData.ts
  - frontend/src/ui/create/NameInput.tsx
  - frontend/src/assets/title/desk.webp
  - frontend/src/ui/create/CreationHero.css
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/names.ts
  - frontend/src/ui/title/TitleBackdrop.css
  - frontend/src/ui/title/WarmLight.css
  - frontend/src/ui/GameScreen.tsx
tests:
  - frontend/src/game/creationTalk.test.ts
  - frontend/src/api/publicData.test.ts
  - frontend/src/game/names.test.ts
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/create/CreateSubmit.test.tsx
  - frontend/src/ui/create/CreateScreen.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/create/JobBook.test.tsx
  - frontend/src/game/departure.test.ts
  - frontend/src/ui/title/TitleBackdrop.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/motion/timings.test.ts
  - frontend/src/game/jobIntroduction.test.ts
  - frontend/src/ui/title/TitleScene.test.tsx
  - frontend/src/ui/title/TitleScreen.test.tsx
  - frontend/src/game/creationDraft.test.ts
  - frontend/src/game/titleScreen.test.ts
-->

---
### Requirement: Confirm and depart

At the confirmation 莉瑟 SHALL leave the picture, the character's own portrait for the chosen job and sex SHALL stand on the left before that job's scene, the registry card SHALL show the stats of "The registry card follows the answers", and the button 出發 SHALL be shown. After the character is created ("Submit or leave character creation") the screen SHALL play the departure: the card, the button and the dialogue box leave, a warm light covers the stage while the character walks to the middle, the background becomes the town view of the current time of day, the light fades, and the dialogue box, without 莉瑟 in the picture, says the closing line with 登記完成 and the character's name. A tap during the departure SHALL jump to its end; the first tap within 1.5 seconds of the end SHALL only skip the animation, the end being the moment the background becomes the town view or, after a tap that jumped there, that tap; a tap after that SHALL cover the stage with the warm light and open the town as the light fades. The pictures of the town SHALL be loaded during the departure. The lengths of the steps SHALL follow the Design Source of this change's design.

#### Scenario: The departure ends on the closing line

- **GIVEN** the character `收尾者` was created
- **WHEN** the departure has played
- **THEN** the character stands in the middle before the town view, the dialogue box shows 登記完成 and a line with `收尾者`, and 莉瑟 is not in the picture

#### Scenario: An early tap does not enter the town

- **GIVEN** the departure is playing
- **WHEN** the player taps once, and taps again 0.5 seconds later
- **THEN** the first tap jumps to the end, the second only finishes the animation, and the town is not open yet


<!-- @trace
source: title-talk-screen
updated: 2026-12-29
code:
  - frontend/src/ui/create/JobPanel.tsx
  - frontend/src/ui/create/CreationHero.tsx
  - frontend/src/ui/title/TitleScreen.css
  - frontend/src/game/jobBook.ts
  - frontend/src/game/jobIntroduction.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/create/JobBook.tsx
  - frontend/src/ui/title/WarmLight.tsx
  - frontend/src/ui/confirmKey.ts
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/create/art.ts
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/game/titleScreen.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/assets/title/hall.webp
  - frontend/src/ui/title/Passage.css
  - frontend/src/assets/title/bookmark-sorcerer.webp
  - frontend/src/ui/jobs/SkillRow.tsx
  - frontend/src/ui/feedback/ActionWait.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - frontend/src/ui/feedback/WaitDots.tsx
  - frontend/src/api/schema.ts
  - frontend/src/assets/title/card-sealed.webp
  - frontend/src/ui/title/TitleBackdrop.tsx
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - frontend/src/ui/useShortenedMotion.ts
  - frontend/src/ui/title/TitleScene.css
  - frontend/src/assets/title/note.webp
  - frontend/src/ui/create/RegistryCard.tsx
  - frontend/src/ui/temple/JobDetailPanel.tsx
  - frontend/src/ui/title/TitlePanel.tsx
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/assets/title/card-blank.webp
  - frontend/src/assets/title/bookmark-thief.webp
  - frontend/src/ui/title/TitlePanel.css
  - frontend/src/assets/title/bookmark-warrior.webp
  - frontend/src/ui/title/TitleScene.tsx
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - frontend/src/ui/create/useDeparture.ts
  - frontend/src/game/creationTalk.ts
  - frontend/src/assets/title/bookmark-bard.webp
  - frontend/src/ui/title/Passage.tsx
  - frontend/src/ui/create/flavor.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - frontend/src/ui/jobs/JobIntroduction.tsx
  - frontend/src/game/departure.ts
  - frontend/src/ui/create/CreateScreen.tsx
  - frontend/src/ui/create/JobBook.css
  - frontend/src/ui/App.tsx
  - frontend/src/game/creationDraft.ts
  - docs/art/README.md
  - frontend/src/api/publicData.ts
  - frontend/src/ui/create/NameInput.tsx
  - frontend/src/assets/title/desk.webp
  - frontend/src/ui/create/CreationHero.css
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/names.ts
  - frontend/src/ui/title/TitleBackdrop.css
  - frontend/src/ui/title/WarmLight.css
  - frontend/src/ui/GameScreen.tsx
tests:
  - frontend/src/game/creationTalk.test.ts
  - frontend/src/api/publicData.test.ts
  - frontend/src/game/names.test.ts
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/create/CreateSubmit.test.tsx
  - frontend/src/ui/create/CreateScreen.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/create/JobBook.test.tsx
  - frontend/src/game/departure.test.ts
  - frontend/src/ui/title/TitleBackdrop.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/motion/timings.test.ts
  - frontend/src/game/jobIntroduction.test.ts
  - frontend/src/ui/title/TitleScene.test.tsx
  - frontend/src/ui/title/TitleScreen.test.tsx
  - frontend/src/game/creationDraft.test.ts
  - frontend/src/game/titleScreen.test.ts
-->

---
### Requirement: Device back key on the title and in character creation

The device's back key SHALL change the sign-in panel from registering to signing in; SHALL close the job introduction panel as its back button does; SHALL, in character creation outside that panel, do what the back button 標題 does — leave at once at the greeting, and ask before leaving afterwards; and SHALL close that question as 繼續填寫 does. It SHALL do nothing while a sign-in, a registration or the creation of the character is in flight.

#### Scenario: Back from registering

- **GIVEN** the panel shows registering
- **WHEN** the back key is pressed
- **THEN** the panel shows signing in

#### Scenario: Back while the character is being created

- **GIVEN** 出發 was pressed and the answer has not arrived
- **WHEN** the back key is pressed
- **THEN** nothing changes

<!-- @trace
source: title-talk-screen
updated: 2026-12-29
code:
  - frontend/src/ui/create/JobPanel.tsx
  - frontend/src/ui/create/CreationHero.tsx
  - frontend/src/ui/title/TitleScreen.css
  - frontend/src/game/jobBook.ts
  - frontend/src/game/jobIntroduction.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/create/JobBook.tsx
  - frontend/src/ui/title/WarmLight.tsx
  - frontend/src/ui/confirmKey.ts
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/create/art.ts
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/game/titleScreen.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/assets/title/hall.webp
  - frontend/src/ui/title/Passage.css
  - frontend/src/assets/title/bookmark-sorcerer.webp
  - frontend/src/ui/jobs/SkillRow.tsx
  - frontend/src/ui/feedback/ActionWait.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - frontend/src/ui/feedback/WaitDots.tsx
  - frontend/src/api/schema.ts
  - frontend/src/assets/title/card-sealed.webp
  - frontend/src/ui/title/TitleBackdrop.tsx
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - frontend/src/ui/useShortenedMotion.ts
  - frontend/src/ui/title/TitleScene.css
  - frontend/src/assets/title/note.webp
  - frontend/src/ui/create/RegistryCard.tsx
  - frontend/src/ui/temple/JobDetailPanel.tsx
  - frontend/src/ui/title/TitlePanel.tsx
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/assets/title/card-blank.webp
  - frontend/src/assets/title/bookmark-thief.webp
  - frontend/src/ui/title/TitlePanel.css
  - frontend/src/assets/title/bookmark-warrior.webp
  - frontend/src/ui/title/TitleScene.tsx
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - frontend/src/ui/create/useDeparture.ts
  - frontend/src/game/creationTalk.ts
  - frontend/src/assets/title/bookmark-bard.webp
  - frontend/src/ui/title/Passage.tsx
  - frontend/src/ui/create/flavor.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - frontend/src/ui/jobs/JobIntroduction.tsx
  - frontend/src/game/departure.ts
  - frontend/src/ui/create/CreateScreen.tsx
  - frontend/src/ui/create/JobBook.css
  - frontend/src/ui/App.tsx
  - frontend/src/game/creationDraft.ts
  - docs/art/README.md
  - frontend/src/api/publicData.ts
  - frontend/src/ui/create/NameInput.tsx
  - frontend/src/assets/title/desk.webp
  - frontend/src/ui/create/CreationHero.css
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/names.ts
  - frontend/src/ui/title/TitleBackdrop.css
  - frontend/src/ui/title/WarmLight.css
  - frontend/src/ui/GameScreen.tsx
tests:
  - frontend/src/game/creationTalk.test.ts
  - frontend/src/api/publicData.test.ts
  - frontend/src/game/names.test.ts
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/create/CreateSubmit.test.tsx
  - frontend/src/ui/create/CreateScreen.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/create/JobBook.test.tsx
  - frontend/src/game/departure.test.ts
  - frontend/src/ui/title/TitleBackdrop.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/motion/timings.test.ts
  - frontend/src/game/jobIntroduction.test.ts
  - frontend/src/ui/title/TitleScene.test.tsx
  - frontend/src/ui/title/TitleScreen.test.tsx
  - frontend/src/game/creationDraft.test.ts
  - frontend/src/game/titleScreen.test.ts
-->

---
### Requirement: A long time hidden returns to the welcome

When the page becomes visible again after being hidden for 600 seconds or more while the game is open on any screen behind the welcome (the town, a facility screen, the adventure screen or its map), the client SHALL leave that screen and SHALL start the load again exactly as when the game opens with a stored access token: the town view with ink dots, the character request, the catch-up requests, 歡迎回來, and the town. A shorter time hidden SHALL change nothing here. The title, sign-in and character creation screens SHALL NOT be affected.

#### Scenario: Back after twenty minutes

- **WHEN** the page is hidden for 20 minutes while the forge is open and becomes visible
- **THEN** the forge closes, the load runs with its catch-up requests, 歡迎回來 shows, and the town opens at its gate

#### Scenario: Back after two minutes

- **WHEN** the page is hidden for 2 minutes while the forge is open and becomes visible
- **THEN** the forge stays open and no load runs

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