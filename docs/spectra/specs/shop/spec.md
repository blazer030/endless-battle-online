# shop Specification

## Purpose

The shop sells the content items marked as shop-sellable, grouped into seven shops by shop level. This capability covers the goods list of one shop and the rules for buying; selling an item back is covered by the `bag-actions` capability.

## Requirements

### Requirement: Shop goods

`GET /api/shop/{level}` SHALL require sign-in and SHALL return every content item whose shop-sellable flag is set and whose shop level equals `level`, across all categories, ordered by the item's position in the content item list. A `level` outside 1–7 SHALL be rejected with 400 and reason `INVALID_LEVEL`. Each entry SHALL carry `itemId`, `name`, `category`, `consumable` (the consumable kind), `price`, `bonus` (the item's stat bonus), `requires` (the equipment requirement), `holes`, `refineMax`, `supplyHealthPoints`, `supplyManaPoints`, `amount` and `contentOrder` (the item's position in the content item list, starting at 0). The previous route `GET /api/shop?category=…&level=…` SHALL no longer exist.

#### Scenario: One shop lists every category

- **WHEN** a signed-in player requests `GET /api/shop/1`
- **THEN** the response lists the level 1 shop-sellable items of every category in content order, and no item of another level or that is not shop-sellable

##### Example: Filtering and order

- **GIVEN** the content item list starts with `test-sword` (Weapon, level 1, sellable), `test-helm` (Head, level 1, sellable) and `test-supply` (Consumable, level 1, sellable), every other level 1 item is not sellable (for example `test-axe`), and `test-large-supply` (Consumable, level 2, sellable) is item 24
- **WHEN** the player requests `GET /api/shop/1` and `GET /api/shop/2`
- **THEN** level 1 lists `test-sword`, `test-helm`, `test-supply` in that order with `contentOrder` 0, 1, 2, and level 2 lists only `test-large-supply` with `contentOrder` 24

#### Scenario: Entry fields for the shop screen

- **WHEN** the level 1 shop sells a supply item that restores 50 HP and 25 SP, and the level 2 shop sells an experience capsule with amount 9000
- **THEN** the supply entry has `consumable` "Supply", `supplyHealthPoints` 50 and `supplyManaPoints` 25, and the capsule entry has `consumable` "ExperienceCapsule" and `amount` 9000

#### Scenario: Level out of range

- **WHEN** a signed-in player requests `GET /api/shop/0` or `GET /api/shop/8`
- **THEN** the response is 400 with reason `INVALID_LEVEL`

#### Scenario: Old route is gone

- **WHEN** a signed-in player requests `GET /api/shop?category=Weapon&level=1`
- **THEN** the response is not a goods list

#### Scenario: Sign-in required

- **WHEN** a request without a valid token calls `GET /api/shop/1`
- **THEN** the response is 401

#### Scenario: Region eggs are not sold

- **WHEN** a signed-in player requests `GET /api/shop/1` through `GET /api/shop/7` with the official content
- **THEN** no entry has `consumable` "PetEgg" and no entry has `consumable` "Capture"


<!-- @trace
source: pet-region-eggs
updated: 2026-12-14
code:
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/ui/adventure/AdventureStage.tsx
  - admin/src/content/items/ItemFormModal.tsx
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterHatchCheck.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureCompanions.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - admin/src/content/monsters/MonsterListPage.tsx
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - admin/src/content/items/itemFormValues.ts
  - admin/src/content/items/ItemConverter.ts
  - admin/src/content/items/itemLabels.ts
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/ContentRecordBody.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Tests/Infrastructure/MonsterCodecTests.cs
  - backend/content/missions.json
  - docs/research/item-table.md
  - backend/openapi/EndlessBattle.Api.json
  - backend/content/items.json
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Content/ItemTableTests.cs
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/db/dml/V000000036__remove_capture_items.sql
  - backend/EndlessBattle.Domain/Items/ConsumableKind.cs
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - frontend/src/game/bagText.ts
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Domain/Pets/EggHatching.cs
  - frontend/src/game/offlineSummary.ts
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - backend/EndlessBattle.Tests/Support/WatchedAdventure.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/content/honour-shop.json
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - tools/content-sheet/src/tables.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - frontend/src/game/battlePlayback.ts
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Domain/Missions/MissionDefinition.cs
  - backend/content/world.json
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Domain/Content/MonsterRarity.cs
  - admin/src/content/items/ItemVo.ts
  - frontend/src/motion/timings.ts
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ItemEggPlaceCheck.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - docs/research/companion-table.md
  - docs/research/wog45/gaps.md
  - backend/content/encounters.json
  - frontend/src/game/battleEvents.ts
  - admin/src/content/monsters/rarity.ts
  - backend/EndlessBattle.Tests/Content/CompanionTableTests.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Domain/Pets/EggHatchingTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/MonsterRarityConverter.cs
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Domain/Pets/PetCapture.cs
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - frontend/src/api/adventureData.ts
  - admin/src/content/monsters/MonsterVo.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
tests:
  - frontend/src/game/stageModel.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/bag.test.ts
  - frontend/src/test/fixtures.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - admin/src/content/monsters/MonsterListPage.test.tsx
  - frontend/src/test/honourContent.ts
  - frontend/src/ui/temple/TempleScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/inventory.test.ts
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/honour.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/rebirthData.test.ts
-->

---
### Requirement: Buying an item

`POST /api/shop/buy` with `{ itemId, quantity }` SHALL let the signed-in player's character buy a shop-sellable item from any shop level; the character's level and stat requirements SHALL NOT be checked. The request SHALL be refused with 400 and the first failing reason in this order:

| Order | Reason | Condition |
| --- | --- | --- |
| 1 | `NOT_FOR_SALE` | the item does not exist or is not shop-sellable |
| 2 | `INVALID_QUANTITY` | equipment with a quantity other than 1, or a non-equipment item with a quantity outside 1–99 |
| 3 | `NOT_ENOUGH_MONEY` | price × quantity is more than the character's money |
| 4 | `BAG_FULL` | not all of the quantity fits into the item's bag category |

Fitting into the bag SHALL follow the bag rules: a stackable item first fills the character's existing stacks of the same item that are not enhanced, up to 99 per stack, then opens new slots of up to 99 each; equipment takes one slot each; only free slots of the item's own category count, and equipped items do not take slots. On success the system SHALL subtract price × quantity from the character's money, add the items to the bag with the item's default holes, and respond with the same body as `GET /api/inventory`. The money change and the bag change SHALL be written in one transaction: if either write fails or the character changed concurrently, nothing SHALL be written. A missing quantity or item id SHALL be rejected with 400; a player without a character SHALL get 404.

#### Scenario: Buying equipment

- **WHEN** a character with 2,000 money buys one weapon priced 200
- **THEN** the money becomes 1,800 and the weapon appears in the Weapon category of the returned inventory

#### Scenario: Buying stacks onto an existing stack

- **WHEN** a character holding 95 of a supply item (not enhanced) buys 10 more of it
- **THEN** the existing stack becomes 99 and a new stack of 6 is added

#### Scenario: Refusal order

- **WHEN** a purchase breaks several rules at once
- **THEN** only the first reason in the order table is returned

##### Example: Refusals

| Item | Quantity | Money | Bag | Reason |
| --- | --- | --- | --- | --- |
| not shop-sellable | 1 | 10 | empty | `NOT_FOR_SALE` |
| weapon priced 200 | 2 | 10 | empty | `INVALID_QUANTITY` |
| supply priced 20 | 100 | 10 | empty | `INVALID_QUANTITY` |
| supply priced 20 | 0 | 10 | empty | `INVALID_QUANTITY` |
| supply priced 20 | 1 | 10 | empty | `NOT_ENOUGH_MONEY` |
| weapon priced 200 | 1 | 100,000 | Weapon category 15 of 15 | `BAG_FULL` |
| weapon priced 200 | 1 | 100,000 | Weapon category 14 of 15 | accepted |

#### Scenario: Requirements are not checked

- **WHEN** a character whose strength is below a weapon's strength requirement buys that weapon with enough money and bag room
- **THEN** the purchase succeeds

#### Scenario: Any shop level can be bought from

- **WHEN** a level 1 character buys a shop-sellable item whose shop level is 7, with enough money and bag room
- **THEN** the purchase succeeds

#### Scenario: Failed write leaves nothing behind

- **WHEN** the bag write fails after the money was updated, or the character changed concurrently
- **THEN** neither the money nor the bag changes

<!-- @trace
source: shop-screen
updated: 2026-12-03
code:
  - frontend/src/assets/shop/shop-4.webp
  - frontend/src/assets/shop/shop-6.webp
  - frontend/src/assets/shop/keeper-5.webp
  - CLAUDE.md
  - frontend/src/ui/ForgeScreen.css
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/api/schema.ts
  - frontend/src/render/bookFlip.ts
  - frontend/src/assets/shop/shop-1.webp
  - frontend/src/assets/shop/shop-5.webp
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - frontend/src/render/shopMenuBook.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/shop/PurchaseCard.tsx
  - backend/EndlessBattle.Application/Content/IGameContent.cs
  - backend/EndlessBattle.Api/Endpoints/ShopEndpoints.cs
  - frontend/src/assets/shop/keeper-1.webp
  - frontend/src/ui/ShopAndForgeScreen.css
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/assets/shop/item-frame.webp
  - frontend/src/motion/timings.ts
  - frontend/src/ui/shop/ShopScreen.tsx
  - frontend/src/game/format.ts
  - frontend/src/ui/theme.css
  - frontend/src/assets/shop/keeper-6.webp
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/ui/shop/shopImages.ts
  - frontend/src/ui/shop/ShopInterior.tsx
  - frontend/src/assets/shop/keeper-4.webp
  - frontend/src/assets/shop/menu-inside.webp
  - frontend/src/assets/shop/keeper-7.webp
  - frontend/src/assets/shop/street.webp
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/game/shop.ts
  - frontend/src/assets/shop/shop-7.webp
  - frontend/src/ui/bagWidgets.tsx
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/ShopAndForgeScreen.tsx
  - frontend/src/ui/shop/shopLayout.ts
  - backend/EndlessBattle.Tests/TestContent/items.json
  - frontend/src/api/client.ts
  - frontend/src/assets/shop/shop-2.webp
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/ForgeScreen.tsx
  - backend/EndlessBattle.Application/Economy/ShopService.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Tests/Content/ItemTableTests.cs
  - frontend/src/ui/shop/testing.ts
  - frontend/src/ui/shop/ShopScreen.css
  - frontend/src/render/shopMenuCover.ts
  - frontend/src/game/inventory.ts
  - frontend/src/game/book.ts
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - docs/art/README.md
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/assets/shop/menu-cover.webp
  - frontend/src/assets/shop/keeper-2.webp
  - frontend/src/render/pixiHost.ts
  - frontend/src/ui/bag/Difference.tsx
  - frontend/src/assets/shop/shop-3.webp
  - frontend/src/assets/shop/keeper-3.webp
  - frontend/src/assets/shop/strap.webp
  - frontend/src/game/bagText.ts
  - frontend/src/ui/ForgePage.tsx
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
tests:
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/shop.test.ts
  - frontend/src/ui/shop/ShopPurchase.test.tsx
  - frontend/src/render/bookFlip.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/shop/ShopScreen.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/book.test.ts
  - frontend/src/ui/ShopAndForgeScreen.test.tsx
  - frontend/src/ui/shop/ShopMenu.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/ForgeScreen.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/game/format.test.ts
  - frontend/src/test/fixtures.ts
-->