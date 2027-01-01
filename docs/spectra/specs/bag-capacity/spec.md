# bag-capacity Specification

## Purpose

The bag holds a character's items in twelve categories. This capability covers how many slots each category has, the bag expansion ticket that adds slots to one chosen category, and the absence of a depot or a bank.

## Requirements

### Requirement: Bag capacity per category

Each of the twelve bag categories (Weapon, Head, Body, Hand, Foot, Accessory, Consumable, Stone, RefineStone, Material, Medal, Key) SHALL have a capacity of its base slots plus that category's own expansion slots. The base SHALL be 40 slots for Material and 15 slots for every other category, for new and existing characters alike. A new character SHALL have no expansion slots in any category. Adding items to the bag (shop purchase, unequipping, battle drops, mission rewards, honour exchanges, item use, forge results) SHALL use the capacity of the item's category. `GET /api/inventory` SHALL report each category's capacity in `bag[].capacity`.

#### Scenario: Capacities with expansions in two categories

- **WHEN** a character with 10 expansion slots in Medal and 5 in Weapon requests the inventory
- **THEN** Medal reports capacity 25, Weapon reports capacity 20, Material reports capacity 40 and every other category reports capacity 15

#### Scenario: Full category refuses a purchase

- **WHEN** a character whose Weapon category has 5 expansion slots and 20 weapons in it buys a weapon
- **THEN** the purchase is refused with `BAG_FULL`


<!-- @trace
source: monster-own-drops
updated: 2027-01-01
code:
  - backend/EndlessBattle.Tests/Api/InfoMonsterEndpointsTests.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterDropsTests.cs
  - backend/EndlessBattle.Tests/Api/InfoItemEndpointsTests.cs
  - frontend/src/game/infoItems.ts
  - backend/EndlessBattle.Domain/Items/InventoryRules.cs
  - backend/EndlessBattle.Application/Admin/Content/LiberationChecks.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Application/World/InfoItemService.cs
  - backend/content/items.json
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Honour/HonourShopTests.cs
  - backend/EndlessBattle.Application/World/InfoMonsterService.cs
  - backend/EndlessBattle.Tests/Api/Admin/MonsterStarRecordTests.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/content/monsters.json
  - frontend/src/game/infoItemPage.ts
  - tools/content-sheet/src/tables.ts
  - tools/content-sheet/src/testing/sampleContent.ts
  - admin/src/content/monsters/monsterFormValues.ts
  - admin/src/content/monsters/MonsterVo.ts
  - backend/content/world.json
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - admin/src/content/shared/DropList.tsx
  - backend/EndlessBattle.Domain/World/MonsterDrops.cs
  - backend/EndlessBattle.Domain/Content/MonsterStarSettings.cs
  - frontend/src/api/infoMonsterData.ts
  - backend/EndlessBattle.Domain/World/ItemSources.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/game/infoMonsterPage.ts
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Api/ForgeSourcesEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/MonsterStarSettingsTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/InventoryRulesTests.cs
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - docs/art/prompts/demo/MonsterDrops.md
  - frontend/src/ui/info/MonsterDetail.tsx
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Application/World/ItemSourceReader.cs
  - admin/src/api/schema.ts
  - frontend/src/api/infoItemData.ts
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/game/infoMonsters.ts
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/World/ItemSourcesTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
tests:
  - frontend/src/api/infoItemData.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/api/infoMonsterData.test.ts
  - frontend/src/ui/info/MonsterSection.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - frontend/src/ui/info/ItemSection.test.tsx
  - frontend/src/game/infoMonsterPage.test.ts
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/test/fixtures.ts
-->

---

#### Scenario: Expansion adds to the larger base

- **WHEN** a character with 5 expansion slots in Material requests the inventory
- **THEN** Material reports capacity 45

#### Scenario: The sixteenth material fits

- **GIVEN** a character without expansion slots whose bag holds 15 different materials
- **WHEN** a won fight drops another material the character does not hold
- **THEN** the material is put in the bag and is not reported as discarded

---
### Requirement: Earlier bag expansion carries over

A character that had used the earlier bag expansions SHALL keep those slots: an earlier bag bonus of n slots (n greater than 0) SHALL become n expansion slots in Consumable and n expansion slots in Stone, and every other category SHALL have none.

#### Scenario: Earlier bonus of 4

- **WHEN** the database is migrated with a character whose earlier bag bonus is 4
- **THEN** that character's Consumable and Stone capacities are 19 and every other category has no expansion slots


<!-- @trace
source: monster-own-drops
updated: 2027-01-01
code:
  - backend/EndlessBattle.Tests/Api/InfoMonsterEndpointsTests.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterDropsTests.cs
  - backend/EndlessBattle.Tests/Api/InfoItemEndpointsTests.cs
  - frontend/src/game/infoItems.ts
  - backend/EndlessBattle.Domain/Items/InventoryRules.cs
  - backend/EndlessBattle.Application/Admin/Content/LiberationChecks.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Application/World/InfoItemService.cs
  - backend/content/items.json
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Honour/HonourShopTests.cs
  - backend/EndlessBattle.Application/World/InfoMonsterService.cs
  - backend/EndlessBattle.Tests/Api/Admin/MonsterStarRecordTests.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/content/monsters.json
  - frontend/src/game/infoItemPage.ts
  - tools/content-sheet/src/tables.ts
  - tools/content-sheet/src/testing/sampleContent.ts
  - admin/src/content/monsters/monsterFormValues.ts
  - admin/src/content/monsters/MonsterVo.ts
  - backend/content/world.json
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - admin/src/content/shared/DropList.tsx
  - backend/EndlessBattle.Domain/World/MonsterDrops.cs
  - backend/EndlessBattle.Domain/Content/MonsterStarSettings.cs
  - frontend/src/api/infoMonsterData.ts
  - backend/EndlessBattle.Domain/World/ItemSources.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/game/infoMonsterPage.ts
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Api/ForgeSourcesEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/MonsterStarSettingsTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/InventoryRulesTests.cs
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - docs/art/prompts/demo/MonsterDrops.md
  - frontend/src/ui/info/MonsterDetail.tsx
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Application/World/ItemSourceReader.cs
  - admin/src/api/schema.ts
  - frontend/src/api/infoItemData.ts
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/game/infoMonsters.ts
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/World/ItemSourcesTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
tests:
  - frontend/src/api/infoItemData.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/api/infoMonsterData.test.ts
  - frontend/src/ui/info/MonsterSection.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - frontend/src/ui/info/ItemSection.test.tsx
  - frontend/src/game/infoMonsterPage.test.ts
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/test/fixtures.ts
-->

---
### Requirement: Bag expansion ticket

The content SHALL define the item `bag-expansion-ticket` named 背包擴充券: category Consumable, consumable kind BagExpansion, amount 5, price 10,000, sold in the shop's Consumable category at shop level 4, stackable like other consumables. `POST /api/inventory/expand` with an `inventoryId` and a `category` SHALL consume one item from that bag stack and add the item's amount to that category's expansion slots, with no upper limit, and SHALL return the inventory. The expansion SHALL be refused with HTTP 400 and SHALL change nothing when: `inventoryId` or `category` is missing or `category` is not one of the twelve categories (`REQUEST_INVALID`); the stack is not in the character's bag (`ITEM_NOT_FOUND`); the stack's item is not a BagExpansion item (`NOT_USABLE`). `POST /api/inventory/use` SHALL refuse a BagExpansion item with `NOT_USABLE` and SHALL leave its quantity unchanged.

#### Scenario: Expanding the medal category twice

- **WHEN** a character holding 3 bag expansion tickets in one stack expands Medal with that stack twice
- **THEN** Medal reports capacity 25, the stack holds 1 ticket and every other category reports the same capacity as before

##### Example: expansion refusals

| Request | Reason |
| --- | --- |
| `{ "inventoryId": 999999, "category": "Medal" }` with no such stack | `ITEM_NOT_FOUND` |
| a stack of 小補給藥劑 with `"category": "Medal"` | `NOT_USABLE` |
| a ticket stack with `"category": "Pocket"` | `REQUEST_INVALID` |
| a ticket stack without `category` | `REQUEST_INVALID` |

#### Scenario: Using a ticket from the use endpoint

- **WHEN** a character uses a bag expansion ticket with `POST /api/inventory/use`
- **THEN** the request is refused with `NOT_USABLE` and the ticket quantity is unchanged

#### Scenario: Ticket on sale

- **WHEN** the shop's Consumable category at level 4 is requested
- **THEN** it lists 背包擴充券 at 10,000


<!-- @trace
source: monster-own-drops
updated: 2027-01-01
code:
  - backend/EndlessBattle.Tests/Api/InfoMonsterEndpointsTests.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterDropsTests.cs
  - backend/EndlessBattle.Tests/Api/InfoItemEndpointsTests.cs
  - frontend/src/game/infoItems.ts
  - backend/EndlessBattle.Domain/Items/InventoryRules.cs
  - backend/EndlessBattle.Application/Admin/Content/LiberationChecks.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Application/World/InfoItemService.cs
  - backend/content/items.json
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Honour/HonourShopTests.cs
  - backend/EndlessBattle.Application/World/InfoMonsterService.cs
  - backend/EndlessBattle.Tests/Api/Admin/MonsterStarRecordTests.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/content/monsters.json
  - frontend/src/game/infoItemPage.ts
  - tools/content-sheet/src/tables.ts
  - tools/content-sheet/src/testing/sampleContent.ts
  - admin/src/content/monsters/monsterFormValues.ts
  - admin/src/content/monsters/MonsterVo.ts
  - backend/content/world.json
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - admin/src/content/shared/DropList.tsx
  - backend/EndlessBattle.Domain/World/MonsterDrops.cs
  - backend/EndlessBattle.Domain/Content/MonsterStarSettings.cs
  - frontend/src/api/infoMonsterData.ts
  - backend/EndlessBattle.Domain/World/ItemSources.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/game/infoMonsterPage.ts
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Api/ForgeSourcesEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/MonsterStarSettingsTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/InventoryRulesTests.cs
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - docs/art/prompts/demo/MonsterDrops.md
  - frontend/src/ui/info/MonsterDetail.tsx
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Application/World/ItemSourceReader.cs
  - admin/src/api/schema.ts
  - frontend/src/api/infoItemData.ts
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/game/infoMonsters.ts
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/World/ItemSourcesTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
tests:
  - frontend/src/api/infoItemData.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/api/infoMonsterData.test.ts
  - frontend/src/ui/info/MonsterSection.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - frontend/src/ui/info/ItemSection.test.tsx
  - frontend/src/game/infoMonsterPage.test.ts
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/test/fixtures.ts
-->

---
### Requirement: No depot or bank

The game SHALL NOT offer a depot or a bank. `GET /api/depot`, `POST /api/depot/store`, `POST /api/depot/take`, `POST /api/bank/deposit` and `POST /api/bank/withdraw` SHALL respond 404, and the character response SHALL NOT carry a bank balance. Items stored in the depot and money deposited in the bank before this change SHALL be discarded. The bag tab of the old screen SHALL offer the sub-pages 背包, 裝備, 商店 and 鍛造 only.

#### Scenario: Depot route is gone

- **WHEN** a signed-in player requests `GET /api/depot`
- **THEN** the response is 404

#### Scenario: Character has no bank balance

- **WHEN** a signed-in player requests `GET /api/characters/me`
- **THEN** the response has no `bank` field

<!-- @trace
source: rule-specs-without-content
updated: 2026-12-26
code:
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - DESIGN.md
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/RefineTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
-->