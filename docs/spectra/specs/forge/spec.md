# forge Specification

## Purpose

The forge lets the player strengthen equipment and turn materials into items: refining equipment with refine stones, socketing, removing and drilling magic stones, merging refine stones, and synthesizing items from recipes. This capability covers the forge API and its rules; the forge screen is covered by the `forge-screen` capability, and the mission prerequisite of a recipe by the `recipe-prerequisites` capability.

## Requirements

### Requirement: Forge requests and writes

Every forge route under `/api/forge` SHALL require sign-in and SHALL answer 404 with reason `CHARACTER_NOT_FOUND` when the account has no character. The item being refined, socketed, unsocketed or drilled SHALL be looked up in the character's bag and equipped slots; refine stones, magic stones and tools SHALL be looked up only in the bag. An id that is not found SHALL be answered with 404 and reason `ITEM_NOT_FOUND`. A rejected request SHALL be answered with 400 and its reason code, and SHALL write nothing. Each forge action SHALL be one transaction that first locks the character by its version; a concurrent update SHALL be answered with 409 and reason `CONCURRENT_UPDATE`, and SHALL write nothing.

#### Scenario: Equipped item can be targeted

- **WHEN** the player refines the weapon they are wearing
- **THEN** the refine runs on the equipped entry

#### Scenario: Another character's item is not found

- **WHEN** the player sends the inventory id of another character's item
- **THEN** the response is 404 with reason `ITEM_NOT_FOUND`

#### Scenario: Concurrent update writes nothing

- **WHEN** the character's version changes between reading and writing a forge action
- **THEN** the response is 409 with reason `CONCURRENT_UPDATE` and no stone, tool, money or item changes


<!-- @trace
source: forge-screen
updated: 2026-12-04
code:
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/ForgePage.tsx
  - frontend/src/assets/forge/ledger-socket.webp
  - frontend/src/ui/bagWidgets.tsx
  - docs/art/README.md
  - frontend/src/assets/forge/ledger-refine.webp
  - frontend/src/game/forgeRecipes.ts
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/game/forgeCards.ts
  - backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs
  - frontend/src/ui/ForgeScreen.css
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/api/forgeData.ts
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/testing.ts
  - frontend/src/api/client.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/game/refreshSignals.ts
  - frontend/src/assets/forge/workshop.webp
  - frontend/src/game/forgeScreen.ts
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/ui/ForgeScreen.tsx
  - frontend/src/ui/ForgePage.css
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/shop/ShopScreen.css
  - frontend/src/render/forgeLedgerBook.ts
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/game/forge.ts
  - frontend/src/ui/bag/categoryIcons.ts
  - frontend/src/api/schema.ts
  - frontend/src/assets/forge/smith.webp
  - frontend/src/ui/bag/BagCell.tsx
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/game/forgeResults.ts
tests:
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/bagWidgets.test.tsx
  - frontend/src/game/forge.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/refreshSignals.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/ForgeScreen.test.tsx
-->

---
### Requirement: Refining equipment

`POST /api/forge/refine` with `inventoryId`, `stoneInventoryId` and optional `useSafeStone` SHALL refine the equipment one level using a refine stone whose level equals the equipment's refine level plus one. The checks SHALL report only the first failing reason, in this order: `NOT_EQUIPMENT`, `NOT_REFINE_STONE`, `WRONG_STONE_LEVEL`, `AT_REFINE_MAX` (the next level is above the item's refine maximum). When `useSafeStone` is true and the bag has no `safe-refine-stone`, the request SHALL be rejected with `MISSING_TOOL:safe-refine-stone`.

The roll SHALL be an integer r from 1 to 100; the refine SHALL fail when 10 × (next level) > r, so the success rate is 101 − 10 × (next level) percent. On success the refine level SHALL become the next level, each stat that the stone has a range for SHALL be rolled within that range and added to the equipment's refine bonus, and the stone SHALL be consumed. On failure the equipment SHALL be unchanged and SHALL never be destroyed; without the safe stone the refine stone SHALL be consumed, and with the safe stone one safe stone SHALL be consumed instead and the refine stone SHALL be kept. The response SHALL carry `success` and the updated inventory.

#### Scenario: Success adds the rolled bonus

- **WHEN** the player refines a +0 sword with a level 1 stone that ranges attack 1–2 and defense 1–2, and the roll succeeds with attack 2 and defense 1
- **THEN** the sword becomes +1 with a refine bonus of attack +2 and defense +1, and the stone is consumed

#### Scenario: Failure consumes only the stone

- **WHEN** the refine roll fails without the safe stone
- **THEN** the equipment keeps its refine level and bonus, and the refine stone is consumed

#### Scenario: Safe stone keeps the refine stone

- **WHEN** the refine roll fails with `useSafeStone` true
- **THEN** one safe refine stone is consumed and the refine stone stays in the bag

##### Example: Success rate by next level

| Refine level now | Next level | Success rate |
| ---------------- | ---------- | ------------ |
| +0 | 1 | 91% |
| +4 | 5 | 51% |
| +9 | 10 | 1% |

#### Scenario: Wrong stone level and refine maximum

- **WHEN** the player uses a level 2 stone on a +0 item, or any stone on an item already at its refine maximum
- **THEN** the response is 400 with reason `WRONG_STONE_LEVEL`, or `AT_REFINE_MAX`


<!-- @trace
source: forge-screen
updated: 2026-12-04
code:
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/ForgePage.tsx
  - frontend/src/assets/forge/ledger-socket.webp
  - frontend/src/ui/bagWidgets.tsx
  - docs/art/README.md
  - frontend/src/assets/forge/ledger-refine.webp
  - frontend/src/game/forgeRecipes.ts
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/game/forgeCards.ts
  - backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs
  - frontend/src/ui/ForgeScreen.css
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/api/forgeData.ts
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/testing.ts
  - frontend/src/api/client.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/game/refreshSignals.ts
  - frontend/src/assets/forge/workshop.webp
  - frontend/src/game/forgeScreen.ts
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/ui/ForgeScreen.tsx
  - frontend/src/ui/ForgePage.css
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/shop/ShopScreen.css
  - frontend/src/render/forgeLedgerBook.ts
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/game/forge.ts
  - frontend/src/ui/bag/categoryIcons.ts
  - frontend/src/api/schema.ts
  - frontend/src/assets/forge/smith.webp
  - frontend/src/ui/bag/BagCell.tsx
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/game/forgeResults.ts
tests:
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/bagWidgets.test.tsx
  - frontend/src/game/forge.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/refreshSignals.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/ForgeScreen.test.tsx
-->

---
### Requirement: Socketing a magic stone

`POST /api/forge/socket` with `inventoryId`, `hole` (from 1) and `stoneInventoryId` SHALL put the magic stone into the hole and consume it. The checks SHALL report only the first failing reason, in this order: `NOT_EQUIPMENT`, `NOT_STONE`, `HOLE_OUT_OF_RANGE` (the hole is below 1 or above the item's holes, at most 4), `HOLE_OCCUPIED`, `DUPLICATE_STONE` (the item already has a stone of the same item id). A fixed stone SHALL add its fixed bonus without rolling; a random stone SHALL roll each stat once between its minimum and maximum, and the rolled bonus SHALL be stored with the socket.

#### Scenario: Socketing consumes the stone

- **WHEN** the player sockets a fixed attack +5 stone into hole 1 of a one-hole sword
- **THEN** hole 1 holds the stone with bonus attack +5 and the stone leaves the bag

#### Scenario: Same stone twice is rejected

- **WHEN** the item already has that stone in another hole
- **THEN** the response is 400 with reason `DUPLICATE_STONE`


<!-- @trace
source: forge-screen
updated: 2026-12-04
code:
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/ForgePage.tsx
  - frontend/src/assets/forge/ledger-socket.webp
  - frontend/src/ui/bagWidgets.tsx
  - docs/art/README.md
  - frontend/src/assets/forge/ledger-refine.webp
  - frontend/src/game/forgeRecipes.ts
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/game/forgeCards.ts
  - backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs
  - frontend/src/ui/ForgeScreen.css
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/api/forgeData.ts
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/testing.ts
  - frontend/src/api/client.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/game/refreshSignals.ts
  - frontend/src/assets/forge/workshop.webp
  - frontend/src/game/forgeScreen.ts
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/ui/ForgeScreen.tsx
  - frontend/src/ui/ForgePage.css
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/shop/ShopScreen.css
  - frontend/src/render/forgeLedgerBook.ts
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/game/forge.ts
  - frontend/src/ui/bag/categoryIcons.ts
  - frontend/src/api/schema.ts
  - frontend/src/assets/forge/smith.webp
  - frontend/src/ui/bag/BagCell.tsx
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/game/forgeResults.ts
tests:
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/bagWidgets.test.tsx
  - frontend/src/game/forge.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/refreshSignals.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/ForgeScreen.test.tsx
-->

---
### Requirement: Removing a magic stone

`POST /api/forge/unsocket` with `inventoryId` and `hole` SHALL clear the hole and consume one stone remover (`item-1378`, 分離魔石LV1). The checks SHALL report, in this order, `NOT_EQUIPMENT`, `HOLE_OUT_OF_RANGE`, `HOLE_EMPTY`, then `MISSING_TOOL:item-1378` when the bag has no stone remover. Before rolling, the request SHALL check that the stone's category in the bag has room for the stone, and SHALL be rejected with `BAG_FULL` otherwise, leaving the stone in the hole and the remover in the bag. The roll SHALL be an integer from 1 to 100 and the stone SHALL be recovered into the bag when the roll is below 25 (24%); otherwise the stone SHALL be lost. The hole SHALL be cleared either way. The response SHALL carry `recovered` and the updated inventory.

#### Scenario: Recovered stone returns to the bag

- **WHEN** the unsocket roll recovers the stone
- **THEN** the hole is empty, the stone is in the bag, and one stone remover is consumed

#### Scenario: Lost stone still clears the hole

- **WHEN** the unsocket roll does not recover the stone
- **THEN** the hole is empty, the stone is gone, and one stone remover is consumed

#### Scenario: Full stone category writes nothing

- **WHEN** the bag's magic stone category is full
- **THEN** the response is 400 with reason `BAG_FULL`, the stone stays in the hole and the remover stays in the bag


<!-- @trace
source: forge-screen
updated: 2026-12-04
code:
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/ForgePage.tsx
  - frontend/src/assets/forge/ledger-socket.webp
  - frontend/src/ui/bagWidgets.tsx
  - docs/art/README.md
  - frontend/src/assets/forge/ledger-refine.webp
  - frontend/src/game/forgeRecipes.ts
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/game/forgeCards.ts
  - backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs
  - frontend/src/ui/ForgeScreen.css
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/api/forgeData.ts
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/testing.ts
  - frontend/src/api/client.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/game/refreshSignals.ts
  - frontend/src/assets/forge/workshop.webp
  - frontend/src/game/forgeScreen.ts
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/ui/ForgeScreen.tsx
  - frontend/src/ui/ForgePage.css
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/shop/ShopScreen.css
  - frontend/src/render/forgeLedgerBook.ts
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/game/forge.ts
  - frontend/src/ui/bag/categoryIcons.ts
  - frontend/src/api/schema.ts
  - frontend/src/assets/forge/smith.webp
  - frontend/src/ui/bag/BagCell.tsx
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/game/forgeResults.ts
tests:
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/bagWidgets.test.tsx
  - frontend/src/game/forge.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/refreshSignals.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/ForgeScreen.test.tsx
-->

---
### Requirement: Drilling a hole

`POST /api/forge/drill` with `inventoryId` SHALL try to add one hole to the item and SHALL consume one hole driller (`item-3361`, 劣質打孔石) whether it succeeds or not. The checks SHALL report, in this order, `NOT_EQUIPMENT`, `MAX_HOLES` (the item already has 4 holes), then `MISSING_TOOL:item-3361`. The drill SHALL succeed when an integer roll from 1 to 100 is at most 8 (8%), adding one hole to the same inventory entry. The response SHALL carry `success` and the updated inventory.

#### Scenario: Success adds a hole to the same entry

- **WHEN** the drill roll succeeds on an item with 2 holes
- **THEN** the same inventory entry has 3 holes and one hole driller is consumed

#### Scenario: Failure still consumes the driller

- **WHEN** the drill roll fails
- **THEN** the item's holes are unchanged and one hole driller is consumed


<!-- @trace
source: forge-screen
updated: 2026-12-04
code:
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/ForgePage.tsx
  - frontend/src/assets/forge/ledger-socket.webp
  - frontend/src/ui/bagWidgets.tsx
  - docs/art/README.md
  - frontend/src/assets/forge/ledger-refine.webp
  - frontend/src/game/forgeRecipes.ts
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/game/forgeCards.ts
  - backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs
  - frontend/src/ui/ForgeScreen.css
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/api/forgeData.ts
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/testing.ts
  - frontend/src/api/client.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/game/refreshSignals.ts
  - frontend/src/assets/forge/workshop.webp
  - frontend/src/game/forgeScreen.ts
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/ui/ForgeScreen.tsx
  - frontend/src/ui/ForgePage.css
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/shop/ShopScreen.css
  - frontend/src/render/forgeLedgerBook.ts
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/game/forge.ts
  - frontend/src/ui/bag/categoryIcons.ts
  - frontend/src/api/schema.ts
  - frontend/src/assets/forge/smith.webp
  - frontend/src/ui/bag/BagCell.tsx
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/game/forgeResults.ts
tests:
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/bagWidgets.test.tsx
  - frontend/src/game/forge.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/refreshSignals.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/ForgeScreen.test.tsx
-->

---
### Requirement: Merging refine stones of one kind

`POST /api/forge/merge-stones` with `stoneInventoryId` and `quantityPairs` SHALL take 2 × `quantityPairs` stones from that bag entry and add `quantityPairs` refine stones of the same kind one level higher; it SHALL always succeed and SHALL cost no money. The checks SHALL report, in this order, `NOT_REFINE_STONE`, `CANNOT_MERGE` (the stone is level 10 or no stone of the next level exists), `INVALID_QUANTITY` (`quantityPairs` below 1 or above the entry's quantity divided by 2). When the refine stone category has no room for the results after the stones are taken, the request SHALL be rejected with `BAG_FULL`.

#### Scenario: Pairs become the next level

- **WHEN** the player merges 2 pairs from a stack of 5 level 1 stones
- **THEN** the stack has 1 stone left and the bag gains 2 level 2 stones of the same kind

#### Scenario: Level 10 cannot merge

- **WHEN** the player merges level 10 stones
- **THEN** the response is 400 with reason `CANNOT_MERGE`


<!-- @trace
source: forge-screen
updated: 2026-12-04
code:
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/ForgePage.tsx
  - frontend/src/assets/forge/ledger-socket.webp
  - frontend/src/ui/bagWidgets.tsx
  - docs/art/README.md
  - frontend/src/assets/forge/ledger-refine.webp
  - frontend/src/game/forgeRecipes.ts
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/game/forgeCards.ts
  - backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs
  - frontend/src/ui/ForgeScreen.css
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/api/forgeData.ts
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/testing.ts
  - frontend/src/api/client.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/game/refreshSignals.ts
  - frontend/src/assets/forge/workshop.webp
  - frontend/src/game/forgeScreen.ts
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/ui/ForgeScreen.tsx
  - frontend/src/ui/ForgePage.css
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/shop/ShopScreen.css
  - frontend/src/render/forgeLedgerBook.ts
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/game/forge.ts
  - frontend/src/ui/bag/categoryIcons.ts
  - frontend/src/api/schema.ts
  - frontend/src/assets/forge/smith.webp
  - frontend/src/ui/bag/BagCell.tsx
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/game/forgeResults.ts
tests:
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/bagWidgets.test.tsx
  - frontend/src/game/forge.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/refreshSignals.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/ForgeScreen.test.tsx
-->

---
### Requirement: Merging refine stones of two kinds

`POST /api/forge/merge-cross` with `firstInventoryId`, `secondInventoryId` and `quantityPairs` SHALL take `quantityPairs` stones from each of two bag entries holding refine stones of different kinds and the same level, at least level 2, and SHALL give one refine stone per pair. Each result SHALL be drawn independently and uniformly from the refine stones one level lower whose kind is neither of the two, in content order. The checks SHALL report, in this order, `NOT_REFINE_STONE`, `CANNOT_MERGE` (same kind, different levels, level 1, or no candidate), `INVALID_QUANTITY` (`quantityPairs` below 1 or above the smaller of the two quantities). All results SHALL be drawn before writing; when the refine stone category has no room for them, the request SHALL be rejected with `BAG_FULL`. The response SHALL carry `success` true, `obtained` and the updated inventory. `obtained` SHALL list each item received once with its `itemId`, `name` and `quantity`, in content order.

#### Scenario: Two kinds give the third kind one level lower

- **WHEN** the player merges 1 pair of a level 2 kind-1 stone and a level 2 kind-2 stone, and the only level 1 stone of another kind is kind 3
- **THEN** each stack loses one stone and the bag gains one level 1 kind-3 stone

##### Example: Obtained list

- **GIVEN** the bag holds `test-refine-stone-2` ×2 (kind 1, level 2) and `test-arcane-refine-stone-2` ×2 (kind 2, level 2), and the only level 1 refine stone of another kind is `test-vigor-refine-stone` (kind 3)
- **WHEN** the player merges 2 pairs of them
- **THEN** `obtained` is `[{ "itemId": "test-vigor-refine-stone", "name": "測試活力精鍊石 Lv1", "quantity": 2 }]` and both stacks are used up

#### Scenario: Level 1 cannot cross merge

- **WHEN** the player cross merges two level 1 stones
- **THEN** the response is 400 with reason `CANNOT_MERGE`


<!-- @trace
source: forge-screen
updated: 2026-12-04
code:
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/ForgePage.tsx
  - frontend/src/assets/forge/ledger-socket.webp
  - frontend/src/ui/bagWidgets.tsx
  - docs/art/README.md
  - frontend/src/assets/forge/ledger-refine.webp
  - frontend/src/game/forgeRecipes.ts
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/game/forgeCards.ts
  - backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs
  - frontend/src/ui/ForgeScreen.css
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/api/forgeData.ts
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/testing.ts
  - frontend/src/api/client.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/game/refreshSignals.ts
  - frontend/src/assets/forge/workshop.webp
  - frontend/src/game/forgeScreen.ts
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/ui/ForgeScreen.tsx
  - frontend/src/ui/ForgePage.css
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/shop/ShopScreen.css
  - frontend/src/render/forgeLedgerBook.ts
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/game/forge.ts
  - frontend/src/ui/bag/categoryIcons.ts
  - frontend/src/api/schema.ts
  - frontend/src/assets/forge/smith.webp
  - frontend/src/ui/bag/BagCell.tsx
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/game/forgeResults.ts
tests:
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/bagWidgets.test.tsx
  - frontend/src/game/forge.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/refreshSignals.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/ForgeScreen.test.tsx
-->

---
### Requirement: Recipe list

`GET /api/forge/recipes` SHALL list every recipe in content order, including recipes whose required mission is not completed. Each entry SHALL carry `id`, `resultItemId`, `resultName`, `resultCategory` (the result item's category), `resultQuantity`, `materials` (each with `itemId`, `name`, `quantity` and `sources`, see "Item sources"), `result` (the result item's `bonus`, `requires`, `holes`, `refineMax` and `stone`, in the shapes the shop goods and the inventory use; `stone` is null unless the result is a magic stone), `successRate`, `costPerAttempt` and `requiredMission` (as described by the `recipe-prerequisites` capability, or null).

#### Scenario: Result category is reported

- **WHEN** the player requests the recipe list and a recipe makes `test-sword`
- **THEN** that entry's `resultCategory` is "Weapon"

#### Scenario: Result details are reported

- **WHEN** the player requests the recipe list and a recipe makes a weapon with physical attack 21, a strength requirement of 19, 1 hole and refine maximum 3
- **THEN** that entry's `result` carries that bonus, that requirement, `holes` 1 and `refineMax` 3, and a null `stone`

#### Scenario: Materials carry their sources

- **WHEN** the player requests the recipe list and a recipe needs a material that the level 6 shop sells for 64,348
- **THEN** that material's `sources.shop` is level 6 with price 64,348


<!-- @trace
source: forge-material-sources
updated: 2026-12-26
code:
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/ui/forge/ForgeScreen.tsx
  - backend/balance-baseline/report.json
  - frontend/src/game/characterScreen.ts
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - backend/EndlessBattle.Tests/Content/KnightSkillsTests.cs
  - frontend/src/ui/character/JobDetail.tsx
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - frontend/src/ui/forge/RecipeCard.tsx
  - backend/EndlessBattle.Tests/Domain/Jobs/JobDamageDominantAttackKindTests.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - admin/src/content/jobs/testData.ts
  - frontend/src/api/schema.ts
  - frontend/src/game/itemSources.ts
  - backend/EndlessBattle.Tests/Application/JobAbilitiesServiceTests.cs
  - backend/EndlessBattle.Tests/Content/FighterSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - frontend/src/ui/character/JobPages.css
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - backend/content/jobs.json
  - frontend/src/game/statDetail.ts
  - backend/EndlessBattle.Tests/Content/MonsterValueFormat.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - frontend/src/game/jobTexts.ts
  - frontend/src/ui/forge/SourceList.tsx
  - frontend/src/ui/honour/HonourScreen.tsx
  - frontend/src/game/forgeRecipes.ts
  - frontend/src/ui/forge/testing.ts
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - frontend/src/api/forgeData.ts
  - frontend/src/ui/character/JobList.tsx
  - frontend/src/ui/shop/MenuPage.tsx
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Domain/Jobs/ReachedLevelBonusesTests.cs
  - frontend/src/api/client.ts
  - frontend/src/ui/shop/ShopInterior.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - frontend/src/api/characterData.ts
  - admin/src/content/jobs/JobVo.ts
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/game/bagStats.ts
  - frontend/src/game/journalSlide.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Api/MapOfflineReportTests.cs
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/game/forgeResults.ts
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - backend/EndlessBattle.Tests/Content/MagicKingdomMonstersTests.cs
  - frontend/src/ui/character/useJournalSlide.ts
  - backend/EndlessBattle.Domain/Characters/StatBreakdown.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - frontend/src/game/bagText.ts
  - admin/src/api/schema.ts
  - frontend/src/ui/adventure/renderAdventure.tsx
  - backend/EndlessBattle.Domain/Content/CombatWeights.cs
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Support/TestJobs.cs
  - frontend/src/game/forgeCards.ts
  - frontend/src/game/battleEvents.ts
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Content/CentralContinentMonstersTests.cs
  - frontend/src/game/statBreakdown.ts
  - frontend/src/ui/adventure/AdventureMap.tsx
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Tests/Api/ForgeSourcesEndpointsTests.cs
  - frontend/src/ui/character/testing.ts
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/ui/character/CharacterScreen.tsx
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Application/Forge/ForgeListService.cs
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/create/JobBook.css
  - backend/EndlessBattle.Application/Missions/CompletedMissions.cs
  - frontend/src/game/jobPages.ts
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Tests/Content/CentralContinentTables.cs
  - backend/EndlessBattle.Domain/World/ItemSources.cs
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Domain/World/ItemSourcesTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - frontend/src/game/forge.ts
  - frontend/src/api/adventureData.ts
  - backend/content/monsters.json
  - frontend/src/ui/forge/ForgeCard.tsx
  - admin/src/report/jobAbilities.ts
  - backend/EndlessBattle.Application/World/WorldService.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs
  - frontend/src/ui/forge/RecipeCards.tsx
  - frontend/src/ui/shop/ShopScreen.tsx
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
tests:
  - frontend/src/test/setup.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/ui/create/JobBook.test.tsx
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/jobPages.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/game/journalSlide.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/game/itemSources.test.ts
  - frontend/src/ui/shop/ShopMenu.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/api/forgeData.test.ts
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/game/statDetail.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/ui/forge/ForgeSources.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/forgeResults.test.ts
-->

---
### Requirement: Synthesizing from a recipe

`POST /api/forge/synthesize` with `recipeId` and `attempts` SHALL attempt the recipe `attempts` times. An unknown recipe SHALL be answered with 404 and reason `RECIPE_UNKNOWN`. The checks SHALL report only the first failing reason, in this order: `MISSION_INCOMPLETE`, `INVALID_QUANTITY` (`attempts` below 1), `MISSING_MATERIALS` (the bag, not counting equipped items, has fewer than each material's quantity × `attempts`), `NOT_ENOUGH_MONEY` (money below 1,000 × `attempts`), `BAG_FULL` (the result category has no room for the result quantity × `attempts` after the materials are taken). Money and room SHALL be checked as if every attempt succeeds.

Each attempt SHALL succeed when an integer roll from 1 to 100 is at most the recipe's success rate. The materials SHALL be taken for every attempt, from bag entries in bag order, whether it succeeds or not; 1,000 money SHALL be charged only for each successful attempt; the bag SHALL gain the result quantity for each success. The response SHALL carry `successes`, `attempts`, `cost` and the updated inventory.

#### Scenario: Materials for every attempt, money for successes

- **WHEN** the player attempts a 70% recipe needing 3 ore 3 times, and 2 attempts succeed
- **THEN** 9 ore are taken, 2,000 money is charged, the bag gains 2 results, and the response reports `successes` 2, `attempts` 3, `cost` 2000

#### Scenario: Money must cover every attempt

- **WHEN** the player has 2,500 money and attempts a recipe 3 times
- **THEN** the response is 400 with reason `NOT_ENOUGH_MONEY` and nothing is taken

<!-- @trace
source: forge-screen
updated: 2026-12-04
code:
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/ForgePage.tsx
  - frontend/src/assets/forge/ledger-socket.webp
  - frontend/src/ui/bagWidgets.tsx
  - docs/art/README.md
  - frontend/src/assets/forge/ledger-refine.webp
  - frontend/src/game/forgeRecipes.ts
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/game/forgeCards.ts
  - backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs
  - frontend/src/ui/ForgeScreen.css
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/api/forgeData.ts
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/testing.ts
  - frontend/src/api/client.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/game/refreshSignals.ts
  - frontend/src/assets/forge/workshop.webp
  - frontend/src/game/forgeScreen.ts
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/ui/ForgeScreen.tsx
  - frontend/src/ui/ForgePage.css
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/shop/ShopScreen.css
  - frontend/src/render/forgeLedgerBook.ts
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/game/forge.ts
  - frontend/src/ui/bag/categoryIcons.ts
  - frontend/src/api/schema.ts
  - frontend/src/assets/forge/smith.webp
  - frontend/src/ui/bag/BagCell.tsx
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/game/forgeResults.ts
tests:
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/bagWidgets.test.tsx
  - frontend/src/game/forge.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/refreshSignals.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/ForgeScreen.test.tsx
-->

---
### Requirement: Item sources

The sources of an item SHALL be computed from the content and reported as `drops`, `shop`, `honour` and `recipeId`:

- `drops` SHALL have one entry per place where the item can drop: the place's drop table lists it, or a monster with an encounter at the place has it among its drops. Each entry SHALL carry `placeId`, `placeName`, `areaId`, `recommendedMinimum` (the lower end of the place's recommended level range as `GET /api/world` reports it for this character, which includes the level bonus of the stars the character selected on that continent) and `subPlace`. `subPlace` SHALL be the sub place's number when the place's drop table does not list the item and every encounter at the place of the monsters that drop it is in that one sub place; otherwise it SHALL be null. The entries SHALL be ordered by `recommendedMinimum` ascending and then by the place's order in the content.
- `shop` SHALL carry `level` (the item's shop level) and `price` when the shop sells the item, and SHALL be null otherwise.
- `honour` SHALL carry `exchangeId` of the first honour exchange in content order that gives the item, and SHALL be null when none does.
- `recipeId` SHALL be the id of the first recipe in content order whose result is the item, and SHALL be null when none is.

An item with no drop entry, a null `shop`, a null `honour` and a null `recipeId` has no source.

#### Scenario: Sources of an item

- **WHEN** the sources in the example are computed
- **THEN** they are as the row says

##### Example: one item per row

| Item | Content | drops | shop | honour | recipeId |
| --- | --- | --- | --- | --- | --- |
| ore | in the drop table of place 2 (recommended 6 to 10) and of place 1 (recommended 1 to 5) | place 1 with minimum 1, then place 2 with minimum 6, both with a null sub place | null | null | null |
| fang | dropped by a monster met only in sub place 3 of place 2 | place 2 with sub place 3 | null | null | null |
| hide | dropped by a monster met in sub places 1 and 2 of place 2 | place 2 with a null sub place | null | null | null |
| claw | dropped by a monster met only in sub place 3 of place 2, and also in the drop table of place 2 | place 2 with a null sub place | null | null | null |
| potion | sold by the shop at level 4 for 2,000 | none | level 4, price 2,000 | null | null |
| crest | given by the honour exchange `honour-3` | none | null | `honour-3` | null |
| ingot | the result of `recipe-7` | none | null | null | `recipe-7` |
| relic | not dropped, sold, exchanged or made | none | null | null | null |

#### Scenario: The recommended level follows the selected stars

- **GIVEN** place 2 is recommended 6 to 10 and the character selected stars with level bonus 12 on its continent
- **WHEN** the sources of an item in place 2's drop table are computed for that character
- **THEN** the entry's `recommendedMinimum` is 18


<!-- @trace
source: forge-material-sources
updated: 2026-12-26
code:
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/ui/forge/ForgeScreen.tsx
  - backend/balance-baseline/report.json
  - frontend/src/game/characterScreen.ts
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - backend/EndlessBattle.Tests/Content/KnightSkillsTests.cs
  - frontend/src/ui/character/JobDetail.tsx
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - frontend/src/ui/forge/RecipeCard.tsx
  - backend/EndlessBattle.Tests/Domain/Jobs/JobDamageDominantAttackKindTests.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - admin/src/content/jobs/testData.ts
  - frontend/src/api/schema.ts
  - frontend/src/game/itemSources.ts
  - backend/EndlessBattle.Tests/Application/JobAbilitiesServiceTests.cs
  - backend/EndlessBattle.Tests/Content/FighterSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - frontend/src/ui/character/JobPages.css
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - backend/content/jobs.json
  - frontend/src/game/statDetail.ts
  - backend/EndlessBattle.Tests/Content/MonsterValueFormat.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - frontend/src/game/jobTexts.ts
  - frontend/src/ui/forge/SourceList.tsx
  - frontend/src/ui/honour/HonourScreen.tsx
  - frontend/src/game/forgeRecipes.ts
  - frontend/src/ui/forge/testing.ts
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - frontend/src/api/forgeData.ts
  - frontend/src/ui/character/JobList.tsx
  - frontend/src/ui/shop/MenuPage.tsx
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Domain/Jobs/ReachedLevelBonusesTests.cs
  - frontend/src/api/client.ts
  - frontend/src/ui/shop/ShopInterior.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - frontend/src/api/characterData.ts
  - admin/src/content/jobs/JobVo.ts
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/game/bagStats.ts
  - frontend/src/game/journalSlide.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Api/MapOfflineReportTests.cs
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/game/forgeResults.ts
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - backend/EndlessBattle.Tests/Content/MagicKingdomMonstersTests.cs
  - frontend/src/ui/character/useJournalSlide.ts
  - backend/EndlessBattle.Domain/Characters/StatBreakdown.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - frontend/src/game/bagText.ts
  - admin/src/api/schema.ts
  - frontend/src/ui/adventure/renderAdventure.tsx
  - backend/EndlessBattle.Domain/Content/CombatWeights.cs
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Support/TestJobs.cs
  - frontend/src/game/forgeCards.ts
  - frontend/src/game/battleEvents.ts
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Content/CentralContinentMonstersTests.cs
  - frontend/src/game/statBreakdown.ts
  - frontend/src/ui/adventure/AdventureMap.tsx
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Tests/Api/ForgeSourcesEndpointsTests.cs
  - frontend/src/ui/character/testing.ts
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/ui/character/CharacterScreen.tsx
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Application/Forge/ForgeListService.cs
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/create/JobBook.css
  - backend/EndlessBattle.Application/Missions/CompletedMissions.cs
  - frontend/src/game/jobPages.ts
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Tests/Content/CentralContinentTables.cs
  - backend/EndlessBattle.Domain/World/ItemSources.cs
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Domain/World/ItemSourcesTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - frontend/src/game/forge.ts
  - frontend/src/api/adventureData.ts
  - backend/content/monsters.json
  - frontend/src/ui/forge/ForgeCard.tsx
  - admin/src/report/jobAbilities.ts
  - backend/EndlessBattle.Application/World/WorldService.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs
  - frontend/src/ui/forge/RecipeCards.tsx
  - frontend/src/ui/shop/ShopScreen.tsx
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
tests:
  - frontend/src/test/setup.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/ui/create/JobBook.test.tsx
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/jobPages.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/game/journalSlide.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/game/itemSources.test.ts
  - frontend/src/ui/shop/ShopMenu.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/api/forgeData.test.ts
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/game/statDetail.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/ui/forge/ForgeSources.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/forgeResults.test.ts
-->

---
### Requirement: Refine stone catalogue

`GET /api/forge/refine-stones` SHALL list every refine stone of the content in content order as `stones`, each with `itemId`, `name`, `level`, `kind`, its stat ranges in the shape the inventory uses for a refine stone, and `drops` computed as in "Item sources" for this character.

#### Scenario: A level 1 stone with a drop place

- **WHEN** the player requests the catalogue and 白精鍊石LV1 is in the drop table of place 1
- **THEN** its entry has `level` 1, its `kind`, its ranges and one drop entry for place 1

#### Scenario: A stone that does not drop

- **WHEN** the player requests the catalogue and 白精鍊石LV2 drops nowhere
- **THEN** its entry has an empty `drops`

<!-- @trace
source: forge-material-sources
updated: 2026-12-26
code:
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/ui/forge/ForgeScreen.tsx
  - backend/balance-baseline/report.json
  - frontend/src/game/characterScreen.ts
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - backend/EndlessBattle.Tests/Content/KnightSkillsTests.cs
  - frontend/src/ui/character/JobDetail.tsx
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - frontend/src/ui/forge/RecipeCard.tsx
  - backend/EndlessBattle.Tests/Domain/Jobs/JobDamageDominantAttackKindTests.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - admin/src/content/jobs/testData.ts
  - frontend/src/api/schema.ts
  - frontend/src/game/itemSources.ts
  - backend/EndlessBattle.Tests/Application/JobAbilitiesServiceTests.cs
  - backend/EndlessBattle.Tests/Content/FighterSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - frontend/src/ui/character/JobPages.css
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - backend/content/jobs.json
  - frontend/src/game/statDetail.ts
  - backend/EndlessBattle.Tests/Content/MonsterValueFormat.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - frontend/src/game/jobTexts.ts
  - frontend/src/ui/forge/SourceList.tsx
  - frontend/src/ui/honour/HonourScreen.tsx
  - frontend/src/game/forgeRecipes.ts
  - frontend/src/ui/forge/testing.ts
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - frontend/src/api/forgeData.ts
  - frontend/src/ui/character/JobList.tsx
  - frontend/src/ui/shop/MenuPage.tsx
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Domain/Jobs/ReachedLevelBonusesTests.cs
  - frontend/src/api/client.ts
  - frontend/src/ui/shop/ShopInterior.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - frontend/src/api/characterData.ts
  - admin/src/content/jobs/JobVo.ts
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/game/bagStats.ts
  - frontend/src/game/journalSlide.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Api/MapOfflineReportTests.cs
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/game/forgeResults.ts
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - backend/EndlessBattle.Tests/Content/MagicKingdomMonstersTests.cs
  - frontend/src/ui/character/useJournalSlide.ts
  - backend/EndlessBattle.Domain/Characters/StatBreakdown.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - frontend/src/game/bagText.ts
  - admin/src/api/schema.ts
  - frontend/src/ui/adventure/renderAdventure.tsx
  - backend/EndlessBattle.Domain/Content/CombatWeights.cs
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Support/TestJobs.cs
  - frontend/src/game/forgeCards.ts
  - frontend/src/game/battleEvents.ts
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Content/CentralContinentMonstersTests.cs
  - frontend/src/game/statBreakdown.ts
  - frontend/src/ui/adventure/AdventureMap.tsx
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Tests/Api/ForgeSourcesEndpointsTests.cs
  - frontend/src/ui/character/testing.ts
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/ui/character/CharacterScreen.tsx
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Application/Forge/ForgeListService.cs
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/create/JobBook.css
  - backend/EndlessBattle.Application/Missions/CompletedMissions.cs
  - frontend/src/game/jobPages.ts
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Tests/Content/CentralContinentTables.cs
  - backend/EndlessBattle.Domain/World/ItemSources.cs
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Domain/World/ItemSourcesTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - frontend/src/game/forge.ts
  - frontend/src/api/adventureData.ts
  - backend/content/monsters.json
  - frontend/src/ui/forge/ForgeCard.tsx
  - admin/src/report/jobAbilities.ts
  - backend/EndlessBattle.Application/World/WorldService.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs
  - frontend/src/ui/forge/RecipeCards.tsx
  - frontend/src/ui/shop/ShopScreen.tsx
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
tests:
  - frontend/src/test/setup.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/ui/create/JobBook.test.tsx
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/jobPages.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/game/journalSlide.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/game/itemSources.test.ts
  - frontend/src/ui/shop/ShopMenu.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/api/forgeData.test.ts
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/game/statDetail.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/ui/forge/ForgeSources.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/forgeResults.test.ts
-->