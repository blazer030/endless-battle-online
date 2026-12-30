# inn Specification

## Purpose

The inn sells timed room bonuses and defines automatic rest during adventure. Each booking is kept as its own stay so that adventure time settled later still gives every fight the bonus of the stay it started in, without settling at booking time.

## Requirements

### Requirement: Room price

The inn SHALL price a room as the character's level × `pricePerLevel` × the room's `priceRate`, where `pricePerLevel` and each room's `priceRate` come from `backend/content/inn.json`.

#### Scenario: Prices for the character's level

- **WHEN** the inn prices rooms with `pricePerLevel` 50
- **THEN** each price is level × 50 × the room's rate

##### Example: room prices

| Level | Room | Rate | Price |
| --- | --- | --- | --- |
| 6 | apprentice-loft | 2 | 600 |
| 6 | fighters-bunk | 1 | 300 |
| 120 | apprentice-loft | 2 | 12000 |

---
### Requirement: Booking a room buys a timed bonus

Booking a room SHALL deduct its price from the character's money and SHALL start a stay from now until now + the inn's `seconds`. Booking SHALL NOT change the character's health or mana points and SHALL NOT settle adventure time. The price SHALL be computed from the stored character's level. When the money is less than the price the booking SHALL be rejected with reason `NOT_ENOUGH_MONEY`; an unknown room SHALL be rejected with reason `UNKNOWN_ROOM`; a rejected booking SHALL write nothing.

#### Scenario: Booking deducts money and starts the stay

- **WHEN** a level 6 character with 1,000 money and 20 of 53 HP books `apprentice-loft` at 08:00 with `seconds` 28800
- **THEN** the character has 400 money and 20 HP, and a stay in `apprentice-loft` runs from 08:00 to 16:00

#### Scenario: Booking does not settle adventure time

- **WHEN** a character last settled at 07:00 books a room at 08:00
- **THEN** the character's last settled time stays 07:00 and no fight is simulated

#### Scenario: Not enough money

- **WHEN** a level 6 character with 599 money books `apprentice-loft`
- **THEN** the request fails with HTTP 400 and reasons `["NOT_ENOUGH_MONEY"]`, and the money and stays are unchanged

#### Scenario: Unknown room

- **WHEN** a character books room `penthouse`, which the inn does not define
- **THEN** the request fails with HTTP 400 and reasons `["UNKNOWN_ROOM"]`, and nothing is written

---
### Requirement: Booking ends the active stay

A character SHALL keep one record per booking. When a booking is made while a stay has not yet ended, that stay's end SHALL be set to the booking time and no money SHALL be refunded; the new stay SHALL start at the booking time. At any moment at most one stay SHALL be in effect.

#### Scenario: Switching rooms

- **WHEN** a stay in `fighters-bunk` runs from 06:00 to 14:00 and the character books `apprentice-loft` at 10:00
- **THEN** the records are `fighters-bunk` 06:00–10:00 and `apprentice-loft` 10:00–18:00

#### Scenario: Booking the same room again restarts it

- **WHEN** a stay in `fighters-bunk` runs from 06:00 to 14:00 and the character books `fighters-bunk` at 10:00
- **THEN** the records are `fighters-bunk` 06:00–10:00 and `fighters-bunk` 10:00–18:00

---
### Requirement: Stays apply by fight start time

When adventure time is settled, each fight SHALL use the multiplier of the stay whose start is at or before the fight's start and whose end is after it; a fight inside no stay SHALL get no lodging bonus. A stay whose room no longer exists in the content SHALL give no bonus. The lodging multiplier SHALL multiply with an elixir of the same kind as described in `elixir-buffs`.

#### Scenario: Settling after switching rooms

- **WHEN** the records are `fighters-bunk` (Attack ×1.05) 06:00–10:00 and `apprentice-loft` (Experience ×1.10) 10:00–18:00, and adventure time from 05:00 to 12:00 is settled at 12:00
- **THEN** fights are boosted by the stay containing their start

##### Example: fight start times

| Fight starts | Bonus |
| --- | --- |
| 05:30 | none |
| 09:00 | Attack ×1.05 |
| 10:00 | Experience ×1.10 |
| 11:00 | Experience ×1.10 |

#### Scenario: Room removed from the content

- **WHEN** a record's room id is not in `backend/content/inn.json`
- **THEN** fights inside that record get no lodging bonus

---
### Requirement: Old stays are removed when booking

When a booking is made, records whose end is earlier than both the booking time minus 86,400 seconds and the character's settled time SHALL be deleted, so a stay that idle time not yet settled may still fall in is kept.

#### Scenario: Pruning at booking time

- **WHEN** a character books a room on day 2 at 10:00 and has records ending on day 1 at 09:59 and on day 1 at 10:30
- **THEN** the record ending on day 1 at 09:59 is deleted and the one ending on day 1 at 10:30 is kept

#### Scenario: A stay that unsettled time still needs is kept

- **GIVEN** a character whose settled time is 30 hours before the booking and who has a record ending 26 hours before the booking
- **WHEN** it books a room
- **THEN** that record is kept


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
### Requirement: Inn listing

`GET /api/inn` SHALL return every room in content order with `id`, `name`, `kind`, `multiplier`, `seconds` and `price` for the character's level; `lodging` with `roomId`, `startsAt` and `endsAt` of the stay in effect now, or null when no stay ends after now or its room is no longer in the content; and `restFee`, the minimum automatic rest cost for the character's level: 0 at level 100 or below, otherwise 10 × level.

#### Scenario: Listing with an active stay

- **WHEN** a level 6 character has a stay in `apprentice-loft` from 08:00 to 16:00 and requests the inn at 09:00
- **THEN** the response lists 6 rooms, `lodging` is `apprentice-loft` 08:00–16:00 and `restFee` is 0

#### Scenario: Ended stay is not listed

- **WHEN** the only record ended at 08:00 and the inn is requested at 09:00
- **THEN** `lodging` is null

##### Example: rest fee

| Level | restFee |
| --- | --- |
| 1 | 0 |
| 100 | 0 |
| 101 | 1010 |
| 120 | 1200 |

---
### Requirement: Automatic rest

Before each fight during adventure settlement (before the fight an advance would open, and before each idle fight) the character SHALL rest when dead, when HP × 100 is below the HP threshold × max HP, or, only when an active skill is equipped, when SP × 100 is below the SP threshold × max SP; a threshold of −1 SHALL skip that condition. Resting SHALL restore HP and SP to their maximum including equipment and SHALL begin a wait of 10 seconds, or 20 seconds when dead; in idle time the next encounter begins after one and a half times that wait, 15 or 30 seconds (see `battle-pacing` "Idle waits are one and a half times as long"). The rest event SHALL carry 10 or 20 in both cases. Resting SHALL be free at level 100 or below. Above level 100 it SHALL cost max(round(10 × level × coefficient), 10 × level), where the coefficient is 2.1 when dead, 1.8 when HP is below a tenth of max HP, and otherwise 1.4 × (max HP − HP) / max HP; when the character cannot pay, no money SHALL be taken and the experience SHALL become round(experience × 0.8) (midpoint away from zero).

#### Scenario: Rest triggers

- **WHEN** the rest conditions are evaluated before a fight
- **THEN** the character rests as listed

##### Example: rest triggers (max HP 100, max SP 100)

| HP | SP | HP threshold | SP threshold | Active skill | Rests |
| --- | --- | --- | --- | --- | --- |
| 0 | 100 | −1 | −1 | no | yes |
| 14 | 100 | 15 | 15 | no | yes |
| 15 | 100 | 15 | 15 | no | no |
| 100 | 10 | 15 | 15 | no | no |
| 100 | 10 | 15 | 15 | yes | yes |
| 10 | 100 | −1 | 15 | yes | no |

#### Scenario: Rest cost

- **WHEN** a character rests
- **THEN** the cost follows the level, HP and money

##### Example: rest cost (max HP 100)

| Level | HP | Money | Cost | Experience after (from 1000) |
| --- | --- | --- | --- | --- |
| 100 | 0 | 0 | 0 | 1000 |
| 101 | 0 | 5000 | 2121 | 1000 |
| 120 | 5 | 5000 | 2160 | 1000 |
| 120 | 50 | 5000 | 1200 | 1000 |
| 120 | 50 | 100 | 0 | 800 |

#### Scenario: Rest waiting time

- **WHEN** a living character rests, and when a dead character rests
- **THEN** the rest event's wait is 10 seconds for the living character and 20 seconds for the dead one, with no further interval; while watching the next encounter can begin at the end of that wait, and in idle time it begins 15 and 30 seconds after the rest began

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