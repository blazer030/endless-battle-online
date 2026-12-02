# bag-screen Specification

## Purpose

Defines the bag screen opened from the town gate: the equipment doll, stats panel with previews, supply slot, category tags and item grid with expansion, sorting, item details with their actions, sale and expansion dialogs, notices, loading states and layout across stage heights.

## Requirements

### Requirement: Entering and leaving the bag screen

Clicking "背包" at the town gate SHALL open the bag screen with a circular reveal centred at (311, 255) on the stage; "城鎮" at the top left SHALL close it back into the same point and show the town at the gate segment with the latest character the bag screen holds.

#### Scenario: Open and return

- **WHEN** the player clicks "背包" at the gate, sells an item, then clicks "城鎮"
- **THEN** the town is shown at the gate with the money after the sale


<!-- @trace
source: bag-screen
updated: 2026-12-03
code:
  - frontend/src/ui/ShopAndForgeScreen.css
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/bag/DetailActions.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/bag/icon-foot.webp
  - frontend/src/ui/ShopAndForgeScreen.tsx
  - frontend/src/assets/bag/icon-consumable.webp
  - frontend/src/ui/stage/screenImages.ts
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/assets/bag/gem-purple.webp
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/bag/ExpansionDialog.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/StatsPanel.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - docs/superpowers/specs/2026-10-23-deferred-backlog.md
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/assets/bag/socket-empty.webp
  - frontend/src/game/bagText.ts
  - frontend/src/ui/theme.css
  - frontend/src/assets/bag/icon-refine-stone.webp
  - frontend/src/assets/bag/gem-yellow.webp
  - frontend/src/ui/ForgePage.tsx
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/assets/bag/icon-hand.webp
  - frontend/src/assets/bag/tray-wood.webp
  - frontend/src/assets/bag/icon-body.webp
  - frontend/src/ui/bag/BagCell.tsx
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Economy/ShopTests.cs
  - frontend/src/ui/bag/useScrollHints.ts
  - frontend/src/assets/bag/gem-white.webp
  - frontend/src/assets/bag/tag.webp
  - frontend/src/assets/bag/armory.webp
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/bag/BagDialog.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - frontend/src/assets/bag/icon-medal.webp
  - frontend/src/api/inventoryData.ts
  - frontend/src/game/bag.ts
  - frontend/src/assets/bag/gem-red.webp
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/assets/bag/icon-weapon.webp
  - frontend/src/assets/bag/icon-key.webp
  - frontend/src/assets/bag/gem-green.webp
  - frontend/src/ui/bag/gemImages.ts
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/bagWidgets.tsx
  - frontend/src/assets/bag/icon-accessory.webp
  - frontend/src/assets/bag/icon-material.webp
  - docs/superpowers/specs/2026-10-21-wog-remake-design.md
  - frontend/src/ui/BagScreen.css
  - frontend/src/ui/BagScreen.tsx
  - frontend/src/api/schema.ts
  - frontend/src/ui/bag/SaleDialog.tsx
  - frontend/src/ui/bag/SortSlip.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - docs/art/README.md
  - frontend/src/ui/bag/BagScreen.css
  - frontend/src/assets/bag/icon-stone.webp
  - frontend/src/assets/bag/icon-head.webp
  - frontend/src/assets/bag/gem-blue.webp
tests:
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/bagWidgets.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/BagScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/ShopAndForgeScreen.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Loading the bag screen

On opening, the bag screen SHALL load the inventory and the character. While loading, the money, stat values and supply name SHALL show pale blocks, the equipment slots SHALL be empty and not clickable, the grid SHALL show 12 empty cells without the expansion cell, and the sort button SHALL be disabled. When either request fails, the grid area SHALL show "背包的資料讀不到。" and a "再試一次" seal that loads both again.

#### Scenario: Load failure and retry

- **WHEN** the inventory request fails and the player presses "再試一次" and the second load succeeds
- **THEN** the failure text disappears and the bag is shown


<!-- @trace
source: bag-screen
updated: 2026-12-03
code:
  - frontend/src/ui/ShopAndForgeScreen.css
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/bag/DetailActions.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/bag/icon-foot.webp
  - frontend/src/ui/ShopAndForgeScreen.tsx
  - frontend/src/assets/bag/icon-consumable.webp
  - frontend/src/ui/stage/screenImages.ts
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/assets/bag/gem-purple.webp
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/bag/ExpansionDialog.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/StatsPanel.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - docs/superpowers/specs/2026-10-23-deferred-backlog.md
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/assets/bag/socket-empty.webp
  - frontend/src/game/bagText.ts
  - frontend/src/ui/theme.css
  - frontend/src/assets/bag/icon-refine-stone.webp
  - frontend/src/assets/bag/gem-yellow.webp
  - frontend/src/ui/ForgePage.tsx
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/assets/bag/icon-hand.webp
  - frontend/src/assets/bag/tray-wood.webp
  - frontend/src/assets/bag/icon-body.webp
  - frontend/src/ui/bag/BagCell.tsx
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Economy/ShopTests.cs
  - frontend/src/ui/bag/useScrollHints.ts
  - frontend/src/assets/bag/gem-white.webp
  - frontend/src/assets/bag/tag.webp
  - frontend/src/assets/bag/armory.webp
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/bag/BagDialog.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - frontend/src/assets/bag/icon-medal.webp
  - frontend/src/api/inventoryData.ts
  - frontend/src/game/bag.ts
  - frontend/src/assets/bag/gem-red.webp
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/assets/bag/icon-weapon.webp
  - frontend/src/assets/bag/icon-key.webp
  - frontend/src/assets/bag/gem-green.webp
  - frontend/src/ui/bag/gemImages.ts
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/bagWidgets.tsx
  - frontend/src/assets/bag/icon-accessory.webp
  - frontend/src/assets/bag/icon-material.webp
  - docs/superpowers/specs/2026-10-21-wog-remake-design.md
  - frontend/src/ui/BagScreen.css
  - frontend/src/ui/BagScreen.tsx
  - frontend/src/api/schema.ts
  - frontend/src/ui/bag/SaleDialog.tsx
  - frontend/src/ui/bag/SortSlip.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - docs/art/README.md
  - frontend/src/ui/bag/BagScreen.css
  - frontend/src/assets/bag/icon-stone.webp
  - frontend/src/assets/bag/icon-head.webp
  - frontend/src/assets/bag/gem-blue.webp
tests:
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/bagWidgets.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/BagScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/ShopAndForgeScreen.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Equipment doll, supply slot and money

The upper part SHALL show the six equipment slots (Weapon, Hand, Accessory on the left; Head, Body, Foot on the right) with each equipped item's picture, refine level `+N` and holes, empty slots with their slot icon; the supply slot with the item's name and quantity, or "（空）"; and the money with thousands separators. Clicking an occupied slot or the occupied supply slot SHALL open that item's details; clicking an empty slot SHALL do nothing.

#### Scenario: Empty slot does nothing

- **WHEN** the player clicks the empty Head slot
- **THEN** no details open and the grid category does not change


<!-- @trace
source: bag-screen
updated: 2026-12-03
code:
  - frontend/src/ui/ShopAndForgeScreen.css
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/bag/DetailActions.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/bag/icon-foot.webp
  - frontend/src/ui/ShopAndForgeScreen.tsx
  - frontend/src/assets/bag/icon-consumable.webp
  - frontend/src/ui/stage/screenImages.ts
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/assets/bag/gem-purple.webp
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/bag/ExpansionDialog.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/StatsPanel.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - docs/superpowers/specs/2026-10-23-deferred-backlog.md
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/assets/bag/socket-empty.webp
  - frontend/src/game/bagText.ts
  - frontend/src/ui/theme.css
  - frontend/src/assets/bag/icon-refine-stone.webp
  - frontend/src/assets/bag/gem-yellow.webp
  - frontend/src/ui/ForgePage.tsx
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/assets/bag/icon-hand.webp
  - frontend/src/assets/bag/tray-wood.webp
  - frontend/src/assets/bag/icon-body.webp
  - frontend/src/ui/bag/BagCell.tsx
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Economy/ShopTests.cs
  - frontend/src/ui/bag/useScrollHints.ts
  - frontend/src/assets/bag/gem-white.webp
  - frontend/src/assets/bag/tag.webp
  - frontend/src/assets/bag/armory.webp
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/bag/BagDialog.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - frontend/src/assets/bag/icon-medal.webp
  - frontend/src/api/inventoryData.ts
  - frontend/src/game/bag.ts
  - frontend/src/assets/bag/gem-red.webp
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/assets/bag/icon-weapon.webp
  - frontend/src/assets/bag/icon-key.webp
  - frontend/src/assets/bag/gem-green.webp
  - frontend/src/ui/bag/gemImages.ts
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/bagWidgets.tsx
  - frontend/src/assets/bag/icon-accessory.webp
  - frontend/src/assets/bag/icon-material.webp
  - docs/superpowers/specs/2026-10-21-wog-remake-design.md
  - frontend/src/ui/BagScreen.css
  - frontend/src/ui/BagScreen.tsx
  - frontend/src/api/schema.ts
  - frontend/src/ui/bag/SaleDialog.tsx
  - frontend/src/ui/bag/SortSlip.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - docs/art/README.md
  - frontend/src/ui/bag/BagScreen.css
  - frontend/src/assets/bag/icon-stone.webp
  - frontend/src/assets/bag/icon-head.webp
  - frontend/src/assets/bag/gem-blue.webp
tests:
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/bagWidgets.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/BagScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/ShopAndForgeScreen.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Stats panel and previews

The stats panel SHALL show strength, intelligence, life, vitality, agility, charisma and faith, and attack, magic attack, defense, magic defense, maximum health points and maximum mana points, computed from the character's base stats and the inventory's equipment bonus with the same formulas as the server. While the details of an equipment item in the bag are open, the panel SHALL show the values after swapping it into its slot; while the details of an equipped item are open, the values after unequipping it. A value that rises SHALL be green with "▲", a value that falls red with "▼"; unchanged values keep their colour.

#### Scenario: Current values match the server

- **WHEN** the bag screen shows a character's stats with no details open
- **THEN** every value equals the character response's stats

##### Example: swap preview

- **GIVEN** strength 20, an equipped sword with attack 8 and an unequipped sword with attack 12 and strength 2
- **WHEN** the player opens the unequipped sword's details
- **THEN** strength shows 22 ▲ and attack shows 34 ▲ (12 + 22), and defense is unchanged


<!-- @trace
source: bag-screen
updated: 2026-12-03
code:
  - frontend/src/ui/ShopAndForgeScreen.css
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/bag/DetailActions.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/bag/icon-foot.webp
  - frontend/src/ui/ShopAndForgeScreen.tsx
  - frontend/src/assets/bag/icon-consumable.webp
  - frontend/src/ui/stage/screenImages.ts
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/assets/bag/gem-purple.webp
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/bag/ExpansionDialog.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/StatsPanel.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - docs/superpowers/specs/2026-10-23-deferred-backlog.md
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/assets/bag/socket-empty.webp
  - frontend/src/game/bagText.ts
  - frontend/src/ui/theme.css
  - frontend/src/assets/bag/icon-refine-stone.webp
  - frontend/src/assets/bag/gem-yellow.webp
  - frontend/src/ui/ForgePage.tsx
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/assets/bag/icon-hand.webp
  - frontend/src/assets/bag/tray-wood.webp
  - frontend/src/assets/bag/icon-body.webp
  - frontend/src/ui/bag/BagCell.tsx
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Economy/ShopTests.cs
  - frontend/src/ui/bag/useScrollHints.ts
  - frontend/src/assets/bag/gem-white.webp
  - frontend/src/assets/bag/tag.webp
  - frontend/src/assets/bag/armory.webp
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/bag/BagDialog.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - frontend/src/assets/bag/icon-medal.webp
  - frontend/src/api/inventoryData.ts
  - frontend/src/game/bag.ts
  - frontend/src/assets/bag/gem-red.webp
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/assets/bag/icon-weapon.webp
  - frontend/src/assets/bag/icon-key.webp
  - frontend/src/assets/bag/gem-green.webp
  - frontend/src/ui/bag/gemImages.ts
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/bagWidgets.tsx
  - frontend/src/assets/bag/icon-accessory.webp
  - frontend/src/assets/bag/icon-material.webp
  - docs/superpowers/specs/2026-10-21-wog-remake-design.md
  - frontend/src/ui/BagScreen.css
  - frontend/src/ui/BagScreen.tsx
  - frontend/src/api/schema.ts
  - frontend/src/ui/bag/SaleDialog.tsx
  - frontend/src/ui/bag/SortSlip.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - docs/art/README.md
  - frontend/src/ui/bag/BagScreen.css
  - frontend/src/assets/bag/icon-stone.webp
  - frontend/src/assets/bag/icon-head.webp
  - frontend/src/assets/bag/gem-blue.webp
tests:
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/bagWidgets.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/BagScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/ShopAndForgeScreen.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Category tags and grid

The lower part SHALL show twelve category tags in the order 武器, 頭部, 身體, 手部, 腳部, 飾品, 道具, 魔石, 精鍊石, 材料, 勳章, 鑰匙, and a grid of four columns for the selected category with as many cells as the category's capacity, items first in the selected sort order, empty cells after them, and one expansion cell "＋" at the end. Each item cell SHALL show the item picture (or the category placeholder), the refine level `+N`, the quantity `×N` for non-equipment, and holes; equipment whose requirements the character does not meet SHALL be covered in red. A hole holding a stone SHALL show a gem coloured by the stat with the largest rolled bonus (ties in the order attack, magic attack, defense, magic defense, max health points, strength, intelligence, life, vitality, agility, charisma, faith): attack or strength red, magic attack or intelligence purple, defense or vitality blue, magic defense or faith white, agility or charisma green, life or max health points yellow; an empty hole SHALL show the empty hole picture. The tag column and the grid SHALL each scroll within their area; the opening category is Weapon.

##### Example: gem colours

| Rolled bonus | Gem |
| --- | --- |
| attack 5 | red |
| magic defense 3 | white |
| life 2, max health points 700 | yellow |
| agility 4, attack 4 | red |

#### Scenario: Grid of an expanded category

- **WHEN** the selected category has capacity 20 and 3 items
- **THEN** the grid shows 3 item cells, 17 empty cells and the expansion cell


<!-- @trace
source: bag-screen
updated: 2026-12-03
code:
  - frontend/src/ui/ShopAndForgeScreen.css
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/bag/DetailActions.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/bag/icon-foot.webp
  - frontend/src/ui/ShopAndForgeScreen.tsx
  - frontend/src/assets/bag/icon-consumable.webp
  - frontend/src/ui/stage/screenImages.ts
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/assets/bag/gem-purple.webp
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/bag/ExpansionDialog.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/StatsPanel.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - docs/superpowers/specs/2026-10-23-deferred-backlog.md
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/assets/bag/socket-empty.webp
  - frontend/src/game/bagText.ts
  - frontend/src/ui/theme.css
  - frontend/src/assets/bag/icon-refine-stone.webp
  - frontend/src/assets/bag/gem-yellow.webp
  - frontend/src/ui/ForgePage.tsx
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/assets/bag/icon-hand.webp
  - frontend/src/assets/bag/tray-wood.webp
  - frontend/src/assets/bag/icon-body.webp
  - frontend/src/ui/bag/BagCell.tsx
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Economy/ShopTests.cs
  - frontend/src/ui/bag/useScrollHints.ts
  - frontend/src/assets/bag/gem-white.webp
  - frontend/src/assets/bag/tag.webp
  - frontend/src/assets/bag/armory.webp
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/bag/BagDialog.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - frontend/src/assets/bag/icon-medal.webp
  - frontend/src/api/inventoryData.ts
  - frontend/src/game/bag.ts
  - frontend/src/assets/bag/gem-red.webp
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/assets/bag/icon-weapon.webp
  - frontend/src/assets/bag/icon-key.webp
  - frontend/src/assets/bag/gem-green.webp
  - frontend/src/ui/bag/gemImages.ts
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/bagWidgets.tsx
  - frontend/src/assets/bag/icon-accessory.webp
  - frontend/src/assets/bag/icon-material.webp
  - docs/superpowers/specs/2026-10-21-wog-remake-design.md
  - frontend/src/ui/BagScreen.css
  - frontend/src/ui/BagScreen.tsx
  - frontend/src/api/schema.ts
  - frontend/src/ui/bag/SaleDialog.tsx
  - frontend/src/ui/bag/SortSlip.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - docs/art/README.md
  - frontend/src/ui/bag/BagScreen.css
  - frontend/src/assets/bag/icon-stone.webp
  - frontend/src/assets/bag/icon-head.webp
  - frontend/src/assets/bag/gem-blue.webp
tests:
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/bagWidgets.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/BagScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/ShopAndForgeScreen.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Sorting

The usage note SHALL show the category name and a sort button with the current sort and direction. The sort menu SHALL offer, for Weapon: 種類, 取得順序, 物攻, 魔攻; for Head, Body, Hand and Foot: 種類, 取得順序, 物防, 魔防; for Accessory: 種類, 取得順序, 物攻, 魔攻, 物防, 魔防; for the other six categories: 種類, 取得順序, 數量. 種類 SHALL order by content order and then higher refine level first; 取得順序 by inventory id ascending; 物攻, 魔攻, 物防 and 魔防 by the item's bonus plus refine bonus plus socketed stones, higher first; 數量 by quantity, larger first; ties SHALL follow 種類. Choosing the current sort again SHALL toggle between ascending and descending, which reverses only the main key; choosing another sort SHALL select it ascending. Each category SHALL remember its own sort and direction in the browser's local storage; the default is 種類 ascending, also when the storage cannot be read.

#### Scenario: Toggle direction

- **WHEN** the player chooses 物攻 for weapons and then chooses 物攻 again
- **THEN** weapons with lower attack come first, and weapons with equal attack keep content order

##### Example: weapon order

| Weapons (content order, attack) | Sort | Order shown |
| --- | --- | --- |
| A (1, 8), B (2, 12), C (3, 8) | 物攻 | B, A, C |
| A (1, 8), B (2, 12), C (3, 8) | 物攻 descending | A, C, B |
| A (1, 8), B (2, 12), C (3, 8) | 種類 descending | C, B, A |

#### Scenario: Sort remembered per category

- **WHEN** the player sorts weapons by 物攻, leaves the bag screen and opens it again
- **THEN** weapons are sorted by 物攻 and consumables by 種類


<!-- @trace
source: bag-screen
updated: 2026-12-03
code:
  - frontend/src/ui/ShopAndForgeScreen.css
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/bag/DetailActions.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/bag/icon-foot.webp
  - frontend/src/ui/ShopAndForgeScreen.tsx
  - frontend/src/assets/bag/icon-consumable.webp
  - frontend/src/ui/stage/screenImages.ts
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/assets/bag/gem-purple.webp
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/bag/ExpansionDialog.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/StatsPanel.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - docs/superpowers/specs/2026-10-23-deferred-backlog.md
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/assets/bag/socket-empty.webp
  - frontend/src/game/bagText.ts
  - frontend/src/ui/theme.css
  - frontend/src/assets/bag/icon-refine-stone.webp
  - frontend/src/assets/bag/gem-yellow.webp
  - frontend/src/ui/ForgePage.tsx
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/assets/bag/icon-hand.webp
  - frontend/src/assets/bag/tray-wood.webp
  - frontend/src/assets/bag/icon-body.webp
  - frontend/src/ui/bag/BagCell.tsx
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Economy/ShopTests.cs
  - frontend/src/ui/bag/useScrollHints.ts
  - frontend/src/assets/bag/gem-white.webp
  - frontend/src/assets/bag/tag.webp
  - frontend/src/assets/bag/armory.webp
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/bag/BagDialog.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - frontend/src/assets/bag/icon-medal.webp
  - frontend/src/api/inventoryData.ts
  - frontend/src/game/bag.ts
  - frontend/src/assets/bag/gem-red.webp
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/assets/bag/icon-weapon.webp
  - frontend/src/assets/bag/icon-key.webp
  - frontend/src/assets/bag/gem-green.webp
  - frontend/src/ui/bag/gemImages.ts
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/bagWidgets.tsx
  - frontend/src/assets/bag/icon-accessory.webp
  - frontend/src/assets/bag/icon-material.webp
  - docs/superpowers/specs/2026-10-21-wog-remake-design.md
  - frontend/src/ui/BagScreen.css
  - frontend/src/ui/BagScreen.tsx
  - frontend/src/api/schema.ts
  - frontend/src/ui/bag/SaleDialog.tsx
  - frontend/src/ui/bag/SortSlip.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - docs/art/README.md
  - frontend/src/ui/bag/BagScreen.css
  - frontend/src/assets/bag/icon-stone.webp
  - frontend/src/assets/bag/icon-head.webp
  - frontend/src/assets/bag/gem-blue.webp
tests:
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/bagWidgets.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/BagScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/ShopAndForgeScreen.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Scroll hints

The tag column, the grid and the middle of the details card SHALL each fade their top edge while content is above the visible area and their bottom edge while content is below it, and show neither when the content fits. The tag column SHALL also show a small up arrow and down arrow under the same conditions. The hints SHALL be recomputed on scroll and after changing category, expanding, loading and opening details.

#### Scenario: Hints at the top of the tag column

- **WHEN** the tag column is scrolled to the top and its content is taller than its area
- **THEN** only the bottom fade and the down arrow are shown

##### Example: hint states

| scrollTop | clientHeight | scrollHeight | Top hint | Bottom hint |
| --- | --- | --- | --- | --- |
| 0 | 284 | 516 | no | yes |
| 100 | 284 | 516 | yes | yes |
| 232 | 284 | 516 | yes | no |
| 0 | 440 | 440 | no | no |


<!-- @trace
source: bag-screen
updated: 2026-12-03
code:
  - frontend/src/ui/ShopAndForgeScreen.css
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/bag/DetailActions.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/bag/icon-foot.webp
  - frontend/src/ui/ShopAndForgeScreen.tsx
  - frontend/src/assets/bag/icon-consumable.webp
  - frontend/src/ui/stage/screenImages.ts
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/assets/bag/gem-purple.webp
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/bag/ExpansionDialog.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/StatsPanel.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - docs/superpowers/specs/2026-10-23-deferred-backlog.md
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/assets/bag/socket-empty.webp
  - frontend/src/game/bagText.ts
  - frontend/src/ui/theme.css
  - frontend/src/assets/bag/icon-refine-stone.webp
  - frontend/src/assets/bag/gem-yellow.webp
  - frontend/src/ui/ForgePage.tsx
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/assets/bag/icon-hand.webp
  - frontend/src/assets/bag/tray-wood.webp
  - frontend/src/assets/bag/icon-body.webp
  - frontend/src/ui/bag/BagCell.tsx
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Economy/ShopTests.cs
  - frontend/src/ui/bag/useScrollHints.ts
  - frontend/src/assets/bag/gem-white.webp
  - frontend/src/assets/bag/tag.webp
  - frontend/src/assets/bag/armory.webp
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/bag/BagDialog.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - frontend/src/assets/bag/icon-medal.webp
  - frontend/src/api/inventoryData.ts
  - frontend/src/game/bag.ts
  - frontend/src/assets/bag/gem-red.webp
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/assets/bag/icon-weapon.webp
  - frontend/src/assets/bag/icon-key.webp
  - frontend/src/assets/bag/gem-green.webp
  - frontend/src/ui/bag/gemImages.ts
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/bagWidgets.tsx
  - frontend/src/assets/bag/icon-accessory.webp
  - frontend/src/assets/bag/icon-material.webp
  - docs/superpowers/specs/2026-10-21-wog-remake-design.md
  - frontend/src/ui/BagScreen.css
  - frontend/src/ui/BagScreen.tsx
  - frontend/src/api/schema.ts
  - frontend/src/ui/bag/SaleDialog.tsx
  - frontend/src/ui/bag/SortSlip.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - docs/art/README.md
  - frontend/src/ui/bag/BagScreen.css
  - frontend/src/assets/bag/icon-stone.webp
  - frontend/src/assets/bag/icon-head.webp
  - frontend/src/assets/bag/gem-blue.webp
tests:
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/bagWidgets.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/BagScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/ShopAndForgeScreen.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Item details

Clicking an item cell SHALL open its details card from the bottom; clicking the same cell, the backdrop or "×" SHALL close it. The card SHALL show the picture, name with `+N`, the category, "裝備中" for equipped items and "持有 N" for non-equipment. Equipment SHALL show its bonus rows with the difference from the item in the same slot (none for the equipped item itself), its requirements with unmet rows in red or "無", its weapon skill (name, level, activation rate) and its sockets ("已鑲 / 孔數", each stone's name and bonus, "空孔" for empty holes). Non-equipment SHALL show one effect row built from the item's values, and none for materials and medals.

#### Scenario: Effect rows

- **WHEN** the player opens the details of each non-equipment item
- **THEN** the effect row reads as in the table

##### Example: effect rows

| Item | Row |
| --- | --- |
| supply with 50 health points, 0 mana points | 回復 HP +50 |
| stat potion with strength 3 | 效果 力量 +3 |
| elixir Attack ×1.05 for 7200 seconds | 效果 物攻 ×1.05・120 分鐘 |
| experience capsule amount 9000 | 效果 經驗值 +9,000 |
| proficiency book amount 50 | 效果 技能點 +50 |
| stone box amount 2 | 效果 打開獲得 2 顆魔石 |
| refine box amount 3 | 效果 打開獲得 1 顆 Lv 3 精鍊石 |
| pet egg amount 280 | 效果 孵出一隻寵物・能力 ×280 |
| capture net amount 8 | 效果 捕捉寵物・能力 ×8 |
| bag expansion ticket amount 5 | 效果 在「＋」格使用，該分類 +5 格 |
| fixed stone attack 5 | 鑲嵌效果 物攻 +5 |
| random stone attack 1～5, defense 1～3 | 鑲嵌效果 物攻 +1～5、物防 +1～3 |
| refine stone Lv 1, attack 1～2, defense 1～2 | 精鍊 Lv 1：物攻 +1～2、物防 +1～2 |
| key to 洞窟 for 86400 seconds | 效果 進入 洞窟 停留 24 小時 |
| material or medal | (no row) |


<!-- @trace
source: bag-screen
updated: 2026-12-03
code:
  - frontend/src/ui/ShopAndForgeScreen.css
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/bag/DetailActions.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/bag/icon-foot.webp
  - frontend/src/ui/ShopAndForgeScreen.tsx
  - frontend/src/assets/bag/icon-consumable.webp
  - frontend/src/ui/stage/screenImages.ts
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/assets/bag/gem-purple.webp
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/bag/ExpansionDialog.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/StatsPanel.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - docs/superpowers/specs/2026-10-23-deferred-backlog.md
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/assets/bag/socket-empty.webp
  - frontend/src/game/bagText.ts
  - frontend/src/ui/theme.css
  - frontend/src/assets/bag/icon-refine-stone.webp
  - frontend/src/assets/bag/gem-yellow.webp
  - frontend/src/ui/ForgePage.tsx
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/assets/bag/icon-hand.webp
  - frontend/src/assets/bag/tray-wood.webp
  - frontend/src/assets/bag/icon-body.webp
  - frontend/src/ui/bag/BagCell.tsx
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Economy/ShopTests.cs
  - frontend/src/ui/bag/useScrollHints.ts
  - frontend/src/assets/bag/gem-white.webp
  - frontend/src/assets/bag/tag.webp
  - frontend/src/assets/bag/armory.webp
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/bag/BagDialog.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - frontend/src/assets/bag/icon-medal.webp
  - frontend/src/api/inventoryData.ts
  - frontend/src/game/bag.ts
  - frontend/src/assets/bag/gem-red.webp
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/assets/bag/icon-weapon.webp
  - frontend/src/assets/bag/icon-key.webp
  - frontend/src/assets/bag/gem-green.webp
  - frontend/src/ui/bag/gemImages.ts
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/bagWidgets.tsx
  - frontend/src/assets/bag/icon-accessory.webp
  - frontend/src/assets/bag/icon-material.webp
  - docs/superpowers/specs/2026-10-21-wog-remake-design.md
  - frontend/src/ui/BagScreen.css
  - frontend/src/ui/BagScreen.tsx
  - frontend/src/api/schema.ts
  - frontend/src/ui/bag/SaleDialog.tsx
  - frontend/src/ui/bag/SortSlip.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - docs/art/README.md
  - frontend/src/ui/bag/BagScreen.css
  - frontend/src/assets/bag/icon-stone.webp
  - frontend/src/assets/bag/icon-head.webp
  - frontend/src/assets/bag/gem-blue.webp
tests:
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/bagWidgets.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/BagScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/ShopAndForgeScreen.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Item actions

The details card SHALL offer actions by item:

| Item | Sell | Main action |
| --- | --- | --- |
| equipment in the bag | yes | 裝備, disabled when requirements are not met |
| equipped item or supply slot item | no | 卸下, disabled with "背包這一類已滿，卸不下來" when its bag category (Consumable for the supply slot) has no room for it: the category is full and, for the supply slot, the non-enhanced stacks of the same item in the bag have less room left (99 − quantity, summed) than the slot holds |
| supply or capture item | yes | 放進補給欄 (whole stack, at most 99) |
| usable consumable | yes | 使用 |
| bag expansion ticket, stone, refine stone, material, key | yes | none |
| medal | no | none |

While a request is pending the shared waiting dots SHALL block input; on failure the shared failure popup SHALL show the reason text and the card stays open; on success the screen SHALL show the new inventory, reload the character, close the card and show a one-line notice for 2.4 seconds.

#### Scenario: Equip from the grid

- **WHEN** the player opens a sword's details and presses "裝備"
- **THEN** the sword appears in the Weapon slot, the card closes and the notice reads "已裝備 {name}"

##### Example: notices

| Action | Notice |
| --- | --- |
| use a stone box that grants A and B | 使用了 魔石寶箱：獲得 A、B |
| use an experience capsule of 9000 that levels up | 使用了 經驗膠囊：經驗值 +9,000，升級了！ |
| use an elixir Attack ×1.05 for 7200 seconds | {name} 生效：物攻 ×1.05，持續 120 分鐘 |
| put 30 small potions in the supply slot | 小補給藥劑 ×30 放進補給欄 |
| unequip a helmet | 已卸下 {name} |
| sell 3 small potions for 30 | 賣出 小補給藥劑 ×3，獲得 30 金錢 |
| sell 1 sword for 100 | 賣出 {name}，獲得 100 金錢 |

#### Scenario: Supply unequip fills a matching stack

- **WHEN** the Consumable category is full and holds 51 small potions while the supply slot holds 30 small potions
- **THEN** the supply slot's "卸下" is enabled

#### Scenario: Failure keeps the card open

- **WHEN** the player presses "使用" and the server refuses with `BAG_FULL`
- **THEN** the failure popup shows "背包已滿" and after "確定" the details card is still open


<!-- @trace
source: bag-screen
updated: 2026-12-03
code:
  - frontend/src/ui/ShopAndForgeScreen.css
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/bag/DetailActions.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/bag/icon-foot.webp
  - frontend/src/ui/ShopAndForgeScreen.tsx
  - frontend/src/assets/bag/icon-consumable.webp
  - frontend/src/ui/stage/screenImages.ts
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/assets/bag/gem-purple.webp
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/bag/ExpansionDialog.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/StatsPanel.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - docs/superpowers/specs/2026-10-23-deferred-backlog.md
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/assets/bag/socket-empty.webp
  - frontend/src/game/bagText.ts
  - frontend/src/ui/theme.css
  - frontend/src/assets/bag/icon-refine-stone.webp
  - frontend/src/assets/bag/gem-yellow.webp
  - frontend/src/ui/ForgePage.tsx
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/assets/bag/icon-hand.webp
  - frontend/src/assets/bag/tray-wood.webp
  - frontend/src/assets/bag/icon-body.webp
  - frontend/src/ui/bag/BagCell.tsx
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Economy/ShopTests.cs
  - frontend/src/ui/bag/useScrollHints.ts
  - frontend/src/assets/bag/gem-white.webp
  - frontend/src/assets/bag/tag.webp
  - frontend/src/assets/bag/armory.webp
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/bag/BagDialog.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - frontend/src/assets/bag/icon-medal.webp
  - frontend/src/api/inventoryData.ts
  - frontend/src/game/bag.ts
  - frontend/src/assets/bag/gem-red.webp
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/assets/bag/icon-weapon.webp
  - frontend/src/assets/bag/icon-key.webp
  - frontend/src/assets/bag/gem-green.webp
  - frontend/src/ui/bag/gemImages.ts
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/bagWidgets.tsx
  - frontend/src/assets/bag/icon-accessory.webp
  - frontend/src/assets/bag/icon-material.webp
  - docs/superpowers/specs/2026-10-21-wog-remake-design.md
  - frontend/src/ui/BagScreen.css
  - frontend/src/ui/BagScreen.tsx
  - frontend/src/api/schema.ts
  - frontend/src/ui/bag/SaleDialog.tsx
  - frontend/src/ui/bag/SortSlip.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - docs/art/README.md
  - frontend/src/ui/bag/BagScreen.css
  - frontend/src/assets/bag/icon-stone.webp
  - frontend/src/assets/bag/icon-head.webp
  - frontend/src/assets/bag/gem-blue.webp
tests:
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/bagWidgets.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/BagScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/ShopAndForgeScreen.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Sale dialog

"賣出" SHALL open a dialog with the item, a quantity control (−, +, 全部; 1 to the stack) for stacks larger than 1, "獲得 N 金錢" with `floor(price × 0.5 × quantity)`, the red line "精鍊與鑲嵌不會補償" for enhanced equipment, and "取消" and "確定賣出".

#### Scenario: Selling all of a stack

- **WHEN** the player opens the sale dialog for 30 small potions priced 20, presses "全部" and "確定賣出"
- **THEN** the sale request carries quantity 30 and the dialog showed "獲得 300 金錢"


<!-- @trace
source: bag-screen
updated: 2026-12-03
code:
  - frontend/src/ui/ShopAndForgeScreen.css
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/bag/DetailActions.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/bag/icon-foot.webp
  - frontend/src/ui/ShopAndForgeScreen.tsx
  - frontend/src/assets/bag/icon-consumable.webp
  - frontend/src/ui/stage/screenImages.ts
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/assets/bag/gem-purple.webp
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/bag/ExpansionDialog.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/StatsPanel.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - docs/superpowers/specs/2026-10-23-deferred-backlog.md
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/assets/bag/socket-empty.webp
  - frontend/src/game/bagText.ts
  - frontend/src/ui/theme.css
  - frontend/src/assets/bag/icon-refine-stone.webp
  - frontend/src/assets/bag/gem-yellow.webp
  - frontend/src/ui/ForgePage.tsx
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/assets/bag/icon-hand.webp
  - frontend/src/assets/bag/tray-wood.webp
  - frontend/src/assets/bag/icon-body.webp
  - frontend/src/ui/bag/BagCell.tsx
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Economy/ShopTests.cs
  - frontend/src/ui/bag/useScrollHints.ts
  - frontend/src/assets/bag/gem-white.webp
  - frontend/src/assets/bag/tag.webp
  - frontend/src/assets/bag/armory.webp
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/bag/BagDialog.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - frontend/src/assets/bag/icon-medal.webp
  - frontend/src/api/inventoryData.ts
  - frontend/src/game/bag.ts
  - frontend/src/assets/bag/gem-red.webp
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/assets/bag/icon-weapon.webp
  - frontend/src/assets/bag/icon-key.webp
  - frontend/src/assets/bag/gem-green.webp
  - frontend/src/ui/bag/gemImages.ts
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/bagWidgets.tsx
  - frontend/src/assets/bag/icon-accessory.webp
  - frontend/src/assets/bag/icon-material.webp
  - docs/superpowers/specs/2026-10-21-wog-remake-design.md
  - frontend/src/ui/BagScreen.css
  - frontend/src/ui/BagScreen.tsx
  - frontend/src/api/schema.ts
  - frontend/src/ui/bag/SaleDialog.tsx
  - frontend/src/ui/bag/SortSlip.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - docs/art/README.md
  - frontend/src/ui/bag/BagScreen.css
  - frontend/src/assets/bag/icon-stone.webp
  - frontend/src/assets/bag/icon-head.webp
  - frontend/src/assets/bag/gem-blue.webp
tests:
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/bagWidgets.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/BagScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/ShopAndForgeScreen.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Expansion dialog

The expansion cell SHALL open a dialog titled "擴充{category}欄" with "N格 → N+5格", the bag expansion tickets held ("持有 N・每張 +5 格") and "取消" and "擴充 +5 格", disabled when no ticket is held. Expanding SHALL send the first ticket stack and the category to `POST /api/inventory/expand`; on success the dialog SHALL stay open with the new capacities so the player can expand again. While the expansion dialog is open a successful expansion SHALL NOT show the one-line notice; instead the current capacity in the dialog SHALL play a short highlight with a floating "+N" (decorative, hidden from assistive technology), replayed on every success, and a visually hidden status line in the dialog SHALL read "{category}欄 +N 格，共 M 格". Opening the dialog SHALL reset the highlight so nothing plays on open.

#### Scenario: Expanding twice

- **WHEN** the player holding 2 tickets opens the Consumable expansion dialog and presses "擴充 +5 格" twice
- **THEN** the dialog shows "25格 → 30格", the tickets held is 0 and the button is disabled

#### Scenario: Success feedback stays in the dialog

- **WHEN** the player holding 2 tickets expands the Consumable category of 20 slots once
- **THEN** no one-line notice is shown, the dialog status reads "道具欄 +5 格，共 25 格" and the current capacity shows a floating "+5"

#### Scenario: Reopening plays nothing

- **WHEN** the player expands once, closes the dialog and opens it again
- **THEN** the dialog status is empty and no floating "+5" is shown


<!-- @trace
source: bag-screen
updated: 2026-12-03
code:
  - frontend/src/ui/ShopAndForgeScreen.css
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/bag/DetailActions.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/bag/icon-foot.webp
  - frontend/src/ui/ShopAndForgeScreen.tsx
  - frontend/src/assets/bag/icon-consumable.webp
  - frontend/src/ui/stage/screenImages.ts
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/assets/bag/gem-purple.webp
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/bag/ExpansionDialog.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/StatsPanel.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - docs/superpowers/specs/2026-10-23-deferred-backlog.md
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/assets/bag/socket-empty.webp
  - frontend/src/game/bagText.ts
  - frontend/src/ui/theme.css
  - frontend/src/assets/bag/icon-refine-stone.webp
  - frontend/src/assets/bag/gem-yellow.webp
  - frontend/src/ui/ForgePage.tsx
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/assets/bag/icon-hand.webp
  - frontend/src/assets/bag/tray-wood.webp
  - frontend/src/assets/bag/icon-body.webp
  - frontend/src/ui/bag/BagCell.tsx
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Economy/ShopTests.cs
  - frontend/src/ui/bag/useScrollHints.ts
  - frontend/src/assets/bag/gem-white.webp
  - frontend/src/assets/bag/tag.webp
  - frontend/src/assets/bag/armory.webp
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/bag/BagDialog.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - frontend/src/assets/bag/icon-medal.webp
  - frontend/src/api/inventoryData.ts
  - frontend/src/game/bag.ts
  - frontend/src/assets/bag/gem-red.webp
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/assets/bag/icon-weapon.webp
  - frontend/src/assets/bag/icon-key.webp
  - frontend/src/assets/bag/gem-green.webp
  - frontend/src/ui/bag/gemImages.ts
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/bagWidgets.tsx
  - frontend/src/assets/bag/icon-accessory.webp
  - frontend/src/assets/bag/icon-material.webp
  - docs/superpowers/specs/2026-10-21-wog-remake-design.md
  - frontend/src/ui/BagScreen.css
  - frontend/src/ui/BagScreen.tsx
  - frontend/src/api/schema.ts
  - frontend/src/ui/bag/SaleDialog.tsx
  - frontend/src/ui/bag/SortSlip.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - docs/art/README.md
  - frontend/src/ui/bag/BagScreen.css
  - frontend/src/assets/bag/icon-stone.webp
  - frontend/src/assets/bag/icon-head.webp
  - frontend/src/assets/bag/gem-blue.webp
tests:
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/bagWidgets.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/BagScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/ShopAndForgeScreen.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Bag screen layout

The bag screen SHALL lay out on the 390-wide stage of height 624 to 780: the area above y 316 (doll, stats panel, supply slot, money) SHALL keep its size and position at every height; the tray from y 316 to the bottom SHALL stretch, with the tag column from y 330 to H − 10 and the grid from y 362 to H − 12; the details card SHALL be at most H − 254 tall. Text SHALL be at least 11px at the base size and no part of the screen SHALL extend outside the stage.

#### Scenario: Tallest stage

- **WHEN** the stage is 780 tall
- **THEN** the grid area is 406 tall and the details card is at most 526 tall

<!-- @trace
source: bag-screen
updated: 2026-12-03
code:
  - frontend/src/ui/ShopAndForgeScreen.css
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/bag/DetailActions.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/bag/icon-foot.webp
  - frontend/src/ui/ShopAndForgeScreen.tsx
  - frontend/src/assets/bag/icon-consumable.webp
  - frontend/src/ui/stage/screenImages.ts
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/assets/bag/gem-purple.webp
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/bag/ExpansionDialog.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/StatsPanel.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - docs/superpowers/specs/2026-10-23-deferred-backlog.md
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/assets/bag/socket-empty.webp
  - frontend/src/game/bagText.ts
  - frontend/src/ui/theme.css
  - frontend/src/assets/bag/icon-refine-stone.webp
  - frontend/src/assets/bag/gem-yellow.webp
  - frontend/src/ui/ForgePage.tsx
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/assets/bag/icon-hand.webp
  - frontend/src/assets/bag/tray-wood.webp
  - frontend/src/assets/bag/icon-body.webp
  - frontend/src/ui/bag/BagCell.tsx
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Economy/ShopTests.cs
  - frontend/src/ui/bag/useScrollHints.ts
  - frontend/src/assets/bag/gem-white.webp
  - frontend/src/assets/bag/tag.webp
  - frontend/src/assets/bag/armory.webp
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/bag/BagDialog.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - frontend/src/assets/bag/icon-medal.webp
  - frontend/src/api/inventoryData.ts
  - frontend/src/game/bag.ts
  - frontend/src/assets/bag/gem-red.webp
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/assets/bag/icon-weapon.webp
  - frontend/src/assets/bag/icon-key.webp
  - frontend/src/assets/bag/gem-green.webp
  - frontend/src/ui/bag/gemImages.ts
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/bagWidgets.tsx
  - frontend/src/assets/bag/icon-accessory.webp
  - frontend/src/assets/bag/icon-material.webp
  - docs/superpowers/specs/2026-10-21-wog-remake-design.md
  - frontend/src/ui/BagScreen.css
  - frontend/src/ui/BagScreen.tsx
  - frontend/src/api/schema.ts
  - frontend/src/ui/bag/SaleDialog.tsx
  - frontend/src/ui/bag/SortSlip.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - docs/art/README.md
  - frontend/src/ui/bag/BagScreen.css
  - frontend/src/assets/bag/icon-stone.webp
  - frontend/src/assets/bag/icon-head.webp
  - frontend/src/assets/bag/gem-blue.webp
tests:
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/bagWidgets.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/BagScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/ShopAndForgeScreen.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->