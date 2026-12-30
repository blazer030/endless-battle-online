# pet-equipment-locks Specification

## Purpose

Players can mark individual pets and equipment they want to keep. The game protects those exact instances against loss across sessions and devices while allowing normal use and upgrades.

## Requirements

### Requirement: An owner sets an individual lock

The game SHALL accept authenticated `POST /api/pets/lock` with `petId` and `locked` and `POST /api/inventory/lock` with `inventoryId` and `locked`. The id SHALL identify an instance belonging to the current character. The target state SHALL be an explicit JSON boolean. Success SHALL return HTTP 200 and the corresponding complete listing in the same shape as `GET /api/pets` or `GET /api/inventory`. Repeating the same target state SHALL leave that state in force. Neither a species, an item definition nor an equipment slot SHALL share a lock across instances.

Invalid or incomplete requests SHALL return HTTP 400 with `REQUEST_INVALID`. Missing and foreign instances SHALL receive the same HTTP 400 refusal, `PET_UNKNOWN` for pets or `ITEM_NOT_FOUND` for equipment. An owned item outside Weapon, Head, Body, Hand, Foot and Accessory SHALL be refused with HTTP 400 and `NOT_EQUIPMENT`. Unauthenticated requests SHALL return HTTP 401. A refusal SHALL leave every lock unchanged.

#### Scenario: The second identical weapon remains available

- **GIVEN** an equipped sword 34 and a bag sword 35 of the same item type
- **WHEN** the owner sends `{"inventoryId":34,"locked":true}` twice and then swaps the swords
- **THEN** sword 34 is locked in the bag and sword 35 is unlocked in the slot

#### Scenario: Unlocking is explicit

- **GIVEN** pets 12 and 13 of the same species are locked
- **WHEN** the owner sends `{"petId":12,"locked":false}`
- **THEN** the returned pet list has pet 12 unlocked and 13 locked, and neither has been released or fed away

#### Scenario: A request cannot change another owner's lock

- **WHEN** a signed-in player submits one of the invalid requests below
- **THEN** the response is HTTP 400 with the listed reason and no instance changes

##### Example: refused writes

| Request | Reason |
| --- | --- |
| Pet 12 without a target state | `REQUEST_INVALID` |
| Equipment 34 with a null target state | `REQUEST_INVALID` |
| A different character's pet | `PET_UNKNOWN` |
| A different character's weapon | `ITEM_NOT_FOUND` |
| A potion stack owned by the player | `NOT_EQUIPMENT` |


<!-- @trace
source: pet-equipment-locks
updated: 2026-12-30
code:
  - backend/EndlessBattle.Tests/Support/InMemoryAwayReportRepository.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementScheduleTests.cs
  - admin/src/content/skills/skillFormTest.tsx
  - scripts/check-timing-test.sh
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/vite.config.ts
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Tests/Api/SettlementPassTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AwayReportRepositoryTests.cs
  - backend/EndlessBattle.Tests/Support/InMemoryCharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - scripts/check.sh
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Api/PendingAwayReportTests.cs
  - scripts/check-timings.test.mjs
  - scripts/compare-test-cases.test.mjs
  - backend/EndlessBattle.Application/Adventure/IAwayReportRepository.cs
  - scripts/compare-test-cases.mjs
  - backend/EndlessBattle.Infrastructure/Persistence/EfUnitOfWork.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/RecordingLogger.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AwayReportTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/EfUnitOfWorkTests.cs
  - backend/EndlessBattle.Tests/Api/LastSeenTests.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Application/Balance/IBalanceReportBuilder.cs
  - tools/assets/src/testing/images.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - scripts/check-timings.mjs
  - backend/EndlessBattle.Tests/Api/ProtectionEndpointsTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementTests.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Application/BalanceReportRegistrationTests.cs
  - backend/EndlessBattle.Domain/Progression/LevelUpTotals.cs
  - backend/EndlessBattle.Application/Characters/ICharacterRepository.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Support/ReportContent.cs
  - backend/EndlessBattle.Tests/Api/SettlementLogTests.cs
  - backend/EndlessBattle.Tests/Support/SampleBalanceReports.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportRepository.cs
  - backend/EndlessBattle.Domain/Adventure/AwayReport.cs
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Support/InterruptedCharacterRepository.cs
  - backend/EndlessBattle.Application/Admin/ContentReportService.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportJson.cs
tests:
  - frontend/src/ui/title/TitleScreen.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - tools/assets/src/portrait.test.ts
  - admin/src/content/skills/SkillListPage.test.tsx
  - admin/src/content/skills/SkillValues.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - tools/assets/src/cli.test.ts
  - tools/assets/src/design.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/ui/App.test.tsx
-->

---
### Requirement: Protection survives normal use

Existing instances at migration and newly received instances SHALL start unlocked. Lock state SHALL persist on the server until explicitly changed. Locking SHALL NOT consume a turn, currency, an item or a pet. The game SHALL prevent the removal or consumption of a locked pet or piece of equipment by any player action. Locking SHALL NOT change stats, storage use, carrying, combat, renaming, fruit feeding, receiving experience, equipping, unequipping, refining, drilling, socketing or stone removal. These operations SHALL retain their own rules and costs. A locked instance SHALL continue to occupy its usual capacity and SHALL retain its lock after these operations.

#### Scenario: Raising a favorite

- **WHEN** the owner locks carried pet 12, renames it, feeds it an eligible fruit, stores it and signs in on another device
- **THEN** the same pet has its new name and fruit progress, is stored and is still locked

#### Scenario: Refining a protected item

- **WHEN** locked sword 34 is successfully refined and socketed, then equipped and unequipped
- **THEN** it retains the lock and the upgrades, and cannot be sold until explicitly unlocked

#### Scenario: Existing and new instances

- **WHEN** a character with pet 12 and weapon 34 first loads the upgraded game and obtains pet 13 and weapon 35
- **THEN** all four instances start unlocked and occupy their normal slots


<!-- @trace
source: pet-equipment-locks
updated: 2026-12-30
code:
  - backend/EndlessBattle.Tests/Support/InMemoryAwayReportRepository.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementScheduleTests.cs
  - admin/src/content/skills/skillFormTest.tsx
  - scripts/check-timing-test.sh
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/vite.config.ts
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Tests/Api/SettlementPassTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AwayReportRepositoryTests.cs
  - backend/EndlessBattle.Tests/Support/InMemoryCharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - scripts/check.sh
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Api/PendingAwayReportTests.cs
  - scripts/check-timings.test.mjs
  - scripts/compare-test-cases.test.mjs
  - backend/EndlessBattle.Application/Adventure/IAwayReportRepository.cs
  - scripts/compare-test-cases.mjs
  - backend/EndlessBattle.Infrastructure/Persistence/EfUnitOfWork.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/RecordingLogger.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AwayReportTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/EfUnitOfWorkTests.cs
  - backend/EndlessBattle.Tests/Api/LastSeenTests.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Application/Balance/IBalanceReportBuilder.cs
  - tools/assets/src/testing/images.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - scripts/check-timings.mjs
  - backend/EndlessBattle.Tests/Api/ProtectionEndpointsTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementTests.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Application/BalanceReportRegistrationTests.cs
  - backend/EndlessBattle.Domain/Progression/LevelUpTotals.cs
  - backend/EndlessBattle.Application/Characters/ICharacterRepository.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Support/ReportContent.cs
  - backend/EndlessBattle.Tests/Api/SettlementLogTests.cs
  - backend/EndlessBattle.Tests/Support/SampleBalanceReports.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportRepository.cs
  - backend/EndlessBattle.Domain/Adventure/AwayReport.cs
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Support/InterruptedCharacterRepository.cs
  - backend/EndlessBattle.Application/Admin/ContentReportService.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportJson.cs
tests:
  - frontend/src/ui/title/TitleScreen.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - tools/assets/src/portrait.test.ts
  - admin/src/content/skills/SkillListPage.test.tsx
  - admin/src/content/skills/SkillValues.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - tools/assets/src/cli.test.ts
  - tools/assets/src/design.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/ui/App.test.tsx
-->

---
### Requirement: Consumption and lock writes cannot race past one another

The server SHALL check all destructive requests, including requests sent from an older client, against current ownership and lock state. The decision, changes to instances and related effects SHALL commit as one transaction with the character version check. A concurrent version mismatch SHALL fail with HTTP 409 and `CONCURRENT_UPDATE`. A losing request SHALL NOT remove, recreate or unlock an instance, add rewards or apply partial costs. A new request after a committed lock SHALL use the current eligibility rules for that action. Any separate preceding adventure settlement SHALL keep its existing semantics.

#### Scenario: Another tab locks a selected pet

- **GIVEN** one tab has confirmed feeding pets 3 and 4 to pet 2 without yet committing the absorption
- **WHEN** a lock on pet 4 commits first
- **THEN** the absorption fails with `PET_LOCKED` on current data or `CONCURRENT_UPDATE` on a version conflict, both materials remain and pet 2 gains no experience

#### Scenario: Sale wins before a lock request

- **WHEN** a sale commits before a second tab can lock the same weapon
- **THEN** the lock request fails with `ITEM_NOT_FOUND` or `CONCURRENT_UPDATE` and the sold instance is not restored

<!-- @trace
source: pet-equipment-locks
updated: 2026-12-30
code:
  - backend/EndlessBattle.Tests/Support/InMemoryAwayReportRepository.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementScheduleTests.cs
  - admin/src/content/skills/skillFormTest.tsx
  - scripts/check-timing-test.sh
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/vite.config.ts
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Tests/Api/SettlementPassTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AwayReportRepositoryTests.cs
  - backend/EndlessBattle.Tests/Support/InMemoryCharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - scripts/check.sh
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Api/PendingAwayReportTests.cs
  - scripts/check-timings.test.mjs
  - scripts/compare-test-cases.test.mjs
  - backend/EndlessBattle.Application/Adventure/IAwayReportRepository.cs
  - scripts/compare-test-cases.mjs
  - backend/EndlessBattle.Infrastructure/Persistence/EfUnitOfWork.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/RecordingLogger.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AwayReportTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/EfUnitOfWorkTests.cs
  - backend/EndlessBattle.Tests/Api/LastSeenTests.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Application/Balance/IBalanceReportBuilder.cs
  - tools/assets/src/testing/images.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - scripts/check-timings.mjs
  - backend/EndlessBattle.Tests/Api/ProtectionEndpointsTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementTests.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Application/BalanceReportRegistrationTests.cs
  - backend/EndlessBattle.Domain/Progression/LevelUpTotals.cs
  - backend/EndlessBattle.Application/Characters/ICharacterRepository.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Support/ReportContent.cs
  - backend/EndlessBattle.Tests/Api/SettlementLogTests.cs
  - backend/EndlessBattle.Tests/Support/SampleBalanceReports.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportRepository.cs
  - backend/EndlessBattle.Domain/Adventure/AwayReport.cs
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Support/InterruptedCharacterRepository.cs
  - backend/EndlessBattle.Application/Admin/ContentReportService.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportJson.cs
tests:
  - frontend/src/ui/title/TitleScreen.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - tools/assets/src/portrait.test.ts
  - admin/src/content/skills/SkillListPage.test.tsx
  - admin/src/content/skills/SkillValues.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - tools/assets/src/cli.test.ts
  - tools/assets/src/design.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/ui/App.test.tsx
-->