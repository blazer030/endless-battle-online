# item-use Specification

## Purpose

Players use consumable items from the bag: boxes that grant items, potions and capsules that change the character, and elixirs. This capability defines the rules that keep item use fair: a use that changes the character settles the adventure first, and a box that grants random items is checked before it is opened.

## Requirements

### Requirement: A stone box is checked before it is opened

Before rolling a stone box, the use SHALL compute the worst case of new bag slots the box can need: among all stones a box can grant (stones with a box class of 1 or more), count those that cannot be stacked onto an existing stone entry below the stack limit of 99; the worst case is the smaller of that count and the number of stones the box grants. When the stone category's free slots are fewer than the worst case, the use SHALL be rejected with 400 and reason `BAG_FULL`, SHALL NOT draw any random number, and SHALL NOT consume the box. Otherwise the box SHALL be opened and every granted stone SHALL fit.

#### Scenario: Full stone category rejects before rolling

- **WHEN** a player whose stone category is full uses a stone box
- **THEN** the response is 400 with reason `BAG_FULL`, the box quantity is unchanged and the random source was not used

#### Scenario: Retrying after a rejection does not pick the result

- **WHEN** a player is rejected opening a stone box, frees one stone slot and opens it again
- **THEN** the stone granted is the one the first draw of the random source picks, the same as if no rejection had happened

##### Example: Worst case per box

| Stone slots (capacity 15) | Box | Stones granted | Result |
| --- | --- | --- | --- |
| 15 used, each a different stone with quantity 5 | `stone-box` | 1 | rejected, `BAG_FULL` |
| 14 used | `stone-box` | 1 | opened |
| 14 used | `large-stone-box` | 2 | rejected, `BAG_FULL` |
| 13 used | `large-stone-box` | 2 | opened |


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
### Requirement: Character-changing items settle the adventure first

Using an experience capsule or a stat potion SHALL first settle the elapsed adventure time with the character as it was before the use, and SHALL then apply the item to the settled character, the same as an elixir. Battles that started before the use SHALL NOT be settled with the experience, level or stats the item gives.

#### Scenario: Capsule after unsettled battles

- **WHEN** a level 10 character with 60 seconds of unsettled battles uses an experience capsule that levels it up to 11
- **THEN** those 60 seconds are settled as level 10, and the capsule's experience is added after them

#### Scenario: Stat potion after unsettled battles

- **WHEN** a character with unsettled battles uses a strength potion
- **THEN** the unsettled battles are settled with the strength before the potion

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
### Requirement: Using an item reports the adventure it settled

When using an item settles the adventure first, the response of `POST /api/inventory/use` SHALL carry in `offline` the same report of the time away, with its settlement summary, that `POST /api/adventure/offline` would have returned for that settlement. For an item that does not settle first `offline` SHALL be null. Settling through item use SHALL leave the character in exactly the state the settlement did before this requirement.

#### Scenario: Elixir after two hours away

- **WHEN** a character last settled 2 hours ago uses an elixir
- **THEN** the response's `offline` reports 7200 seconds away with the battles, rewards and rests of those 2 hours

#### Scenario: An item that does not settle

- **WHEN** a character uses a box that only grants items
- **THEN** the response's `offline` is null

#### Scenario: Nothing to settle

- **WHEN** a character settled a moment ago uses an experience capsule
- **THEN** the response's `offline` reports no battles

<!-- @trace
source: adventure-wrap-up
updated: 2026-12-05
code:
  - docs/art/prompts/demo/AssetsJArt.md
  - docs/art/prompts/demo/AssetsJSpare.md
  - docs/art/prompts/demo/AssetsJ.md
-->

---
### Requirement: Using an item reports the items it granted

The response of `POST /api/inventory/use` SHALL carry `obtained`, a list with one entry per distinct item the use put into the bag, in the order the items were drawn. Each entry SHALL hold `itemId`, `name`, `category` (the item's bag category) and `quantity` (how many of that item this use granted). A use that grants no items SHALL return an empty list.

#### Scenario: A stone box grants one stone

- **WHEN** a player opens a `stone-box` that draws the stone `test-stone`
- **THEN** `obtained` is one entry with `itemId` `test-stone`, that stone's name, `category` `Stone` and `quantity` 1

#### Scenario: A large stone box grants two stones

- **WHEN** a player opens a `large-stone-box`
- **THEN** `obtained` has two entries with different `itemId`, each with `quantity` 1, in the order drawn

#### Scenario: A use that grants nothing

- **WHEN** a player uses an experience capsule
- **THEN** `obtained` is an empty list

<!-- @trace
source: bag-chest-popup
updated: 2026-12-06
code:
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/game/inventory.ts
  - frontend/src/ui/bag/BagScreen.css
  - frontend/src/game/missionAttention.ts
  - frontend/src/ui/bag/ChestResultPopup.tsx
  - frontend/src/ui/theme.css
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/api/inventoryData.ts
  - frontend/src/game/bag.ts
  - frontend/src/game/missions.ts
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/ui/town/TownScreen.css
  - frontend/src/game/bagText.ts
  - frontend/src/ui/town/TownBonuses.tsx
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
tests:
  - frontend/src/game/bag.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/missions.test.ts
  - frontend/src/ui/town/TownScreen.test.tsx
  - frontend/src/game/missionAttention.test.ts
  - frontend/src/game/inventory.test.ts
-->

---
### Requirement: No item gives proficiency or skill points

The game SHALL NOT have the consumable kind `ProficiencyBook`: proficiency comes only from level-ups (see the `job-proficiency-levels` capability). Loading item content, in the game or in the admin draft, with an item whose `consumable` is `ProficiencyBook` SHALL fail and name the file and the item. None of the 24 former proficiency books (`item-1853` to `item-1860`, `item-2239` to `item-2254`) SHALL be in the content or be dropped by any monster or place: 21 were removed with the kind, and the three that missions asked for at the time — `item-1855`, `item-1859` and `item-1860` — were removed with the unused materials (capability `unused-materials`) after the missions themselves were removed. The response of `POST /api/inventory/use` SHALL NOT carry `skillPoints`.

#### Scenario: Content with the removed kind

- **WHEN** the content is loaded with an item whose `consumable` is `ProficiencyBook`
- **THEN** loading fails with a message that names `items.json` and the item id

#### Scenario: No monster drops a removed book

- **WHEN** the released content is loaded
- **THEN** no item has the consumable kind `ProficiencyBook`, the 24 removed ids are not items, and no monster's or place's drops name one of them

#### Scenario: A save that holds a removed book

- **GIVEN** a character whose stored bag has a row for `item-1853`
- **WHEN** the player loads the inventory
- **THEN** the response does not list that row and every other item is listed as before

#### Scenario: The use response

- **WHEN** a player uses any usable item
- **THEN** the response has no `skillPoints`
