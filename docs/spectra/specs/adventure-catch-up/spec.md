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

- **WHEN** a defeated character advances after 40 seconds, resting first and then fighting from second 20
- **THEN** all battles are in the events and `eventsCoverAll` is true


<!-- @trace
source: battle-pacing
updated: 2026-12-05
code:
  - docs/art/prompts/demo/AssetsJ.md
  - frontend/src/ui/feedback/FailurePopup.css
  - frontend/src/assets/inn/parchment-formal.webp
  - docs/art/prompts/demo/AssetsJArt.md
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/assets/inn/parchment-certificate.webp
  - frontend/src/ui/character/LearnedPopup.tsx
  - frontend/src/ui/character/JobChangedPopup.tsx
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - docs/art/prompts/demo/AssetsJSpare.md
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - frontend/src/ui/feedback/Popup.css
tests:
  - frontend/src/ui/stage/screenImages.test.ts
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

---
### Requirement: Entering the adventure settles and reports the time away

`POST /api/adventure/offline` SHALL settle the character exactly as `POST /api/adventure/advance` does (the same simulation, the same 24-hour cap, the same 30-second event window, the same handling of a removed place, and the same conflict response when the character changed meanwhile) and SHALL return every field of the advance response plus an `offline` object describing that settlement:

| Field | Meaning |
| --- | --- |
| `awaySeconds` | Whole seconds from the last settled time to the request time, rounded down; 0 when that time is not positive. It is not reduced by the 24-hour cap. |
| `capped` | True only when more than 86400 seconds had elapsed, so the oldest time was discarded. |
| `levelBefore` | The character's level before this settlement. |
| `items` | The items this settlement put into the bag, from the character's and the mercenary's battles together, one entry per item with `itemId`, `name` and `quantity`, in the order each item first dropped. |
| `discardedItems` | The number of dropped items thrown away because the bag had no room. |
| `missions` | One entry for each mission whose kill progress grew during this settlement, with `missionId`, `title`, `progress` (the sum of its targets' progress afterwards), `required` (the sum of its targets' required counts) and `targetsMet` (true when every target is full). |
| `captured` | The pets captured during this settlement, one entry per monster with `monsterId`, `name` and `quantity`, in capture order. |

When the settlement simulates nothing (no time elapsed, or the character was moved out of a removed place), `offline` SHALL report `capped` false, `levelBefore` equal to the current level, and empty `items`, `missions` and `captured` with `discardedItems` 0. The server SHALL NOT decide whether the report is shown; the client compares `awaySeconds` with its own threshold. `POST /api/adventure/advance` SHALL keep its response without `offline`.

#### Scenario: Returning after an hour

- **WHEN** a character last settled 3600 seconds ago requests `POST /api/adventure/offline`
- **THEN** the response has the events, summary, `eventsCoverAll`, character, mercenary and `areaPassExpiresAt` that an advance at the same moment would return, and `offline.awaySeconds` is 3600 with `offline.capped` false

#### Scenario: Away longer than the cap

- **WHEN** a character last settled 108000 seconds ago requests `POST /api/adventure/offline`
- **THEN** only the last 86400 seconds are simulated, `offline.awaySeconds` is 108000 and `offline.capped` is true

#### Scenario: Nothing to settle

- **WHEN** a character requests `POST /api/adventure/offline` twice at the same moment
- **THEN** the second response has no events, an empty summary, `offline.awaySeconds` 0, `offline.capped` false, `offline.levelBefore` equal to the character's level, and empty `items`, `missions` and `captured`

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

#### Scenario: Captured pets are grouped by monster

- **WHEN** an offline request settles battles in which the character captures 飛兔, 史萊姆 and 飛兔 in that order
- **THEN** `offline.captured` is 飛兔 with `quantity` 2 then 史萊姆 with `quantity` 1

#### Scenario: Advance has no offline report

- **WHEN** a character last settled 3600 seconds ago requests `POST /api/adventure/advance`
- **THEN** the response has no `offline` field


<!-- @trace
source: adventure-screen-api
updated: 2026-12-05
code:
  - docs/art/prompts/demo/AssetsJArt.md
-->

---
### Requirement: The summary counts automatic rests

The summary returned by `POST /api/adventure/advance` and `POST /api/adventure/offline` SHALL include `rests` (the number of automatic rests in the simulated time), `restCost` (the money those rests charged in total) and `restPenalties` (the number of those rests the character could not pay for and paid with experience instead). These numbers SHALL cover every simulated rest, including rests before the 30-second event window.

#### Scenario: Rests outside the event window are counted

- **WHEN** a settlement of 3600 seconds contains four automatic rests that each charge 1200 money, all before the last 30 seconds
- **THEN** the summary has `rests` 4, `restCost` 4800 and `restPenalties` 0, and the events contain no rest event

#### Scenario: A rest paid with experience

- **WHEN** a settlement contains one automatic rest that the character cannot pay for
- **THEN** the summary has `rests` 1, `restCost` 0 and `restPenalties` 1

#### Scenario: Free rests below the charging level

- **WHEN** a level 50 character rests twice during a settlement
- **THEN** the summary has `rests` 2, `restCost` 0 and `restPenalties` 0

<!-- @trace
source: adventure-screen-api
updated: 2026-12-05
code:
  - docs/art/prompts/demo/AssetsJArt.md
-->