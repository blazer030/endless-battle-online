# bag-actions Specification

## Purpose

Defines the bag contents the game API returns for each item and the rules for equipping, unequipping, filling the supply slot and selling items back to the shop. The bag screen relies on these fields and refusals; they describe the existing behaviour plus the item fields and the medal sale rule added with the new bag screen.

## Requirements

### Requirement: Bag contents

`GET /api/inventory` SHALL return the bag as twelve categories in the order Weapon, Head, Body, Hand, Foot, Accessory, Consumable, Stone, RefineStone, Material, Medal, Key, each with its capacity and its items not currently equipped, ordered by inventory id ascending; the equipment as every occupied slot (including the supply slot with its quantity); and `bonus`, the sum of the six equipment slots' item bonus, refine bonus and socketed stone bonus, excluding the supply slot. Every item SHALL carry its inventory id, item id, name, category, consumable kind, quantity, bonus, requirements, job id, supply health and mana points, amount, refine level, refine maximum, refine bonus, holes, sockets (hole, stone id, stone name, rolled bonus), price, bound flag, refine stone level, enhanced flag and weapon skill.

#### Scenario: Bag and loadout

- **WHEN** a character with a sword in the bag and an equipped armour requests the inventory
- **THEN** the Weapon category lists the sword, the Body category does not list the armour, the equipment lists the armour in the Body slot and `bonus` includes the armour's bonus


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
### Requirement: Item fields for the bag screen

Every item in inventory responses SHALL also carry:

- `contentOrder`: the item's zero-based position in the content item list;
- `weaponSkill.skillId` alongside the weapon skill's name, level and rate;
- `elixir`: for elixirs, the buff kind, multiplier and seconds; otherwise null;
- `stone`: for stones, whether it is random, the fixed bonus, and for random stones the minimum and maximum bonus; otherwise null;
- `refineRanges`: for refine stones, each stat with a non-null range as the stat's complete field name with minimum and maximum, in the order attack, magicAttack, defense, magicDefense, strength, intelligence, life, vitality, agility, charisma, faith; otherwise empty;
- `key`: for area keys, the name of the place it opens and the seconds it allows; otherwise null.

#### Scenario: Content order follows the content file

- **WHEN** a character holding two items whose content positions are 3 and 10 requests the inventory
- **THEN** the items report `contentOrder` 3 and 10

#### Scenario: Effect values of non-equipment items

- **WHEN** a character holding an elixir, a fixed stone, a random stone, a refine stone and an area key requests the inventory
- **THEN** each item carries its own effect values and the other effect fields are null or empty

##### Example: effect fields

| Item (test content) | Field | Value |
| --- | --- | --- |
| `test-exp-elixir` (Experience ×1.5 for 3600 seconds) | `elixir` | `{ kind: "Experience", multiplier: 1.5, seconds: 3600 }` |
| `test-stone` (fixed attack 5) | `stone` | `{ random: false, fixed.attack: 5, minimum: null, maximum: null }` |
| `test-random-stone` (random attack 1～5) | `stone` | `{ random: true, minimum.attack: 1, maximum.attack: 5 }` |
| `test-refine-stone` (Lv 1, attack 1～2, defense 1～2) | `refineRanges` | `[{ stat: "attack", minimum: 1, maximum: 2 }, { stat: "defense", minimum: 1, maximum: 2 }]` |
| `test-key` (place 17 for 3600 seconds) | `key` | `{ placeName: <name of place 17>, seconds: 3600 }` |
| `test-sword` | `elixir`, `stone`, `key` / `refineRanges` | null / empty |

#### Scenario: Weapon skill carries its skill id

- **WHEN** a character holding a weapon with a skill requests the inventory
- **THEN** the item's weapon skill carries the skill id, name, level and rate

##### Example: test weapon

- **GIVEN** `test-burst-blade` with weapon skill `burst` at level 2 and rate 100
- **WHEN** the inventory is requested
- **THEN** its `weaponSkill` is `{ skillId: "burst", name: <name of burst>, level: 2, rate: 100 }`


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
### Requirement: Equipping an item

`POST /api/inventory/equip` with an `inventoryId` SHALL equip that bag item and return the inventory. An equipment item SHALL go to the slot of its category; the item previously in that slot SHALL return to the bag, so the category's used slots do not change. The request SHALL be refused with HTTP 400 and SHALL change nothing when: `inventoryId` is missing (`REQUEST_INVALID`); the item is equipped (`ALREADY_EQUIPPED`); the item is not in the character's bag (`ITEM_NOT_FOUND`); the item is neither equipment nor a supply or capture item (`NOT_EQUIPMENT`); the item's job id differs from the character's job (`JOB_MISMATCH`), and each of strength, intelligence, agility and charisma below the requirement (`STAT_TOO_LOW:<stat>`), reported together in that order.

#### Scenario: Swapping a weapon in a full category

- **WHEN** a character with a full Weapon category and a sword equipped equips another sword from the bag
- **THEN** the new sword is in the Weapon slot, the old sword is in the bag and the Weapon category still lists the same number of items

#### Scenario: Requirement not met

- **WHEN** a character with strength 10 equips a weapon requiring strength 15
- **THEN** the request is refused with `STAT_TOO_LOW:strength` and nothing is equipped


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
### Requirement: Filling the supply slot

Equipping a Supply or Capture item SHALL place `quantity` of its stack in the supply slot, the whole stack when `quantity` is omitted; the quantity SHALL be 1 to 99 and not more than the stack, otherwise the request is refused with `INVALID_QUANTITY`. The item previously in the supply slot SHALL return to the bag's Consumable category; when it does not fit the request SHALL be refused with `BAG_FULL` and SHALL change nothing.

#### Scenario: Whole stack to the supply slot

- **WHEN** a character with 30 small potions in the bag equips them without a quantity
- **THEN** the supply slot holds 30 small potions and the bag no longer lists them

#### Scenario: Previous supply returns to the bag

- **WHEN** a character with 5 capture nets in the supply slot equips 20 small potions
- **THEN** the supply slot holds 20 small potions and the bag lists 5 capture nets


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
### Requirement: Unequipping an item

`POST /api/inventory/unequip` with a `slot` SHALL return the item in that slot to the bag and return the inventory; the supply slot's item SHALL return to the Consumable category with its quantity. The request SHALL be refused with HTTP 400 and SHALL change nothing when the slot is missing or unknown (`REQUEST_INVALID`), the slot is empty (`SLOT_EMPTY`), or the item does not fit in its bag category (`BAG_FULL`).

#### Scenario: Unequipping into a full category

- **WHEN** a character whose Head category is full unequips the Head slot
- **THEN** the request is refused with `BAG_FULL` and the helmet stays equipped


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
### Requirement: Selling an item

`POST /api/shop/sell` with an `inventoryId` and a `quantity` SHALL remove that quantity from the bag stack, add `floor(price × 0.5 × quantity)` money, and return the inventory; bound items SHALL be sellable. The request SHALL be refused with HTTP 400 and SHALL change nothing when: the item is equipped (`EQUIPPED`); the item is not in the character's bag (`ITEM_NOT_FOUND`); the item is a medal (`NOT_FOR_SALE`); the quantity is not 1 for equipment or not between 1 and the stack's quantity for other items (`INVALID_QUANTITY`). `NOT_FOR_SALE` SHALL be reported before `INVALID_QUANTITY`.

#### Scenario: Selling part of a stack

- **WHEN** a character with 2,000 money sells 3 of 30 small potions priced 20
- **THEN** the bag lists 27 small potions and the character has 2,030 money

#### Scenario: Medals cannot be sold

- **WHEN** a character sells 1 continent medal
- **THEN** the request is refused with `NOT_FOR_SALE`, the medal stays in the bag and the money is unchanged

##### Example: sale refusals

| Request | Reason |
| --- | --- |
| an equipped sword | `EQUIPPED` |
| `inventoryId` 999999 | `ITEM_NOT_FOUND` |
| a medal with quantity 0 | `NOT_FOR_SALE` |
| a sword with quantity 2 | `INVALID_QUANTITY` |
| 31 of 30 small potions | `INVALID_QUANTITY` |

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