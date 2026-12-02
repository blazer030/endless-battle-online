# adventure-catch-up Specification

## Purpose

The adventure runs on the server whether or not a client is watching: each advance request simulates the time since the character was last settled. This capability defines how much offline time is simulated and how much of it is reported battle by battle, so a client can stop polling (for example while the player stays in the town) without losing progress.

## Requirements

### Requirement: Advance simulates the elapsed time

`POST /api/adventure/advance` SHALL simulate the character's adventure from the last settled time to the current time, starting a new battle while time remains and always finishing a battle once started, and SHALL save the resulting character and its new settled time. When no time has elapsed, it SHALL change nothing and return no events.

#### Scenario: Advance after a pause

- **WHEN** a character last settled 20 seconds ago requests an advance
- **THEN** the battles of those 20 seconds are applied to the character and the settled time moves to the end of the last started battle

#### Scenario: No time elapsed

- **WHEN** two advance requests arrive at the same moment
- **THEN** the second returns no events, an empty summary and writes nothing

---
### Requirement: Offline time is capped at 24 hours

When more than 86400 seconds have elapsed since the last settled time, the advance SHALL simulate only the last 86400 seconds and SHALL discard the time before them. In a restricted place the discarded time is the oldest time even when it was covered by the area pass, so a pass that expired before the simulated window began yields no battles.

#### Scenario: Thirty hours offline

- **WHEN** a character last settled 108000 seconds ago requests an advance
- **THEN** only the last 86400 seconds are simulated

#### Scenario: Pass time before the window is discarded

- **WHEN** a character in a restricted place last settled 108000 seconds ago and its area pass expired 100000 seconds ago
- **THEN** the advance simulates no battles, because the simulated window starts 86400 seconds ago, after the pass expired


<!-- @trace
source: backlog-cleanup
updated: 2026-12-02
code:
  - frontend/src/render/contentAssets.ts
  - frontend/src/ui/companions/HallPage.tsx
  - frontend/tsconfig.node.json
  - scripts/deploy-nas.sh
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - frontend/src/ui/title/Seal.tsx
  - backend/EndlessBattle.Tests/Support/MySqlDatabaseFixture.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/ContainerStartupTests.cs
  - docker-compose.yml
  - scripts/smoke-compose.sh
  - docs/superpowers/specs/2026-10-23-deferred-backlog.md
  - README.md
  - backend/EndlessBattle.Tests/Support/InMemoryAreaPassRepository.cs
  - backend/Dockerfile
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - frontend/vite-plugins/slimContentManifest.ts
  - backend/EndlessBattle.Tests/Support/FakeClock.cs
  - frontend/nginx.conf
  - docs/superpowers/specs/2026-10-22-wog-remake-rulings.md
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - backend/EndlessBattle.Domain/World/PlaceRecovery.cs
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.Partial.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Support/ContainerStartup.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceRecoveryTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - frontend/vite.config.ts
tests:
  - frontend/src/ui/companions/HallPage.test.tsx
  - frontend/src/game/format.test.ts
  - frontend/src/render/contentAssets.test.ts
  - frontend/vite-plugins/slimContentManifest.test.ts
-->

---
### Requirement: Only the last 30 seconds are reported as events

The advance response SHALL contain battle events only for battles that start within the last 30 seconds of the simulated time. The summary SHALL cover every simulated battle (fights, wins, losses, timeouts, escapes, experience, money, job experience, levels gained, skills cast, drops, potions used, mission kills, pets captured), and `eventsCoverAll` SHALL be true only when no battle was left out of the events (a skipped rest does not count).

#### Scenario: Long absence reports a summary

- **WHEN** an advance simulates 3600 seconds containing many battles
- **THEN** the events cover only battles starting in the last 30 seconds, the summary counts all battles, and `eventsCoverAll` is false

#### Scenario: Only an opening rest is skipped

- **WHEN** a defeated character advances after 40 seconds, resting first and then fighting from second 15
- **THEN** all battles are in the events and `eventsCoverAll` is true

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

- **WHEN** a character in a removed place moves to an existing unrestricted place
- **THEN** the move succeeds and the character is in the target place

<!-- @trace
source: backlog-cleanup
updated: 2026-12-02
code:
  - frontend/src/render/contentAssets.ts
  - frontend/src/ui/companions/HallPage.tsx
  - frontend/tsconfig.node.json
  - scripts/deploy-nas.sh
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - frontend/src/ui/title/Seal.tsx
  - backend/EndlessBattle.Tests/Support/MySqlDatabaseFixture.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/ContainerStartupTests.cs
  - docker-compose.yml
  - scripts/smoke-compose.sh
  - docs/superpowers/specs/2026-10-23-deferred-backlog.md
  - README.md
  - backend/EndlessBattle.Tests/Support/InMemoryAreaPassRepository.cs
  - backend/Dockerfile
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - frontend/vite-plugins/slimContentManifest.ts
  - backend/EndlessBattle.Tests/Support/FakeClock.cs
  - frontend/nginx.conf
  - docs/superpowers/specs/2026-10-22-wog-remake-rulings.md
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - backend/EndlessBattle.Domain/World/PlaceRecovery.cs
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.Partial.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Support/ContainerStartup.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceRecoveryTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - frontend/vite.config.ts
tests:
  - frontend/src/ui/companions/HallPage.test.tsx
  - frontend/src/game/format.test.ts
  - frontend/src/render/contentAssets.test.ts
  - frontend/vite-plugins/slimContentManifest.test.ts
-->