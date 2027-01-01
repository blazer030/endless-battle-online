# restricted-zone-keys Specification

## Purpose

The liberation missions of the area `restricted` (禁區) each ask for a key. This capability covers where the keys come from: the rare monster of each of the area's four places drops a material of its own, and the forge makes the keys from the four materials.

## Requirements

### Requirement: Rare monsters of the restricted area drop their own material

The official content SHALL have four items of the category `Material`, each dropped by the rare monster of one place of the area `restricted` and by nothing else. The items SHALL be bound, SHALL NOT be sold by the shop and SHALL have price 8. Each drop SHALL have no level limit, so it can be rolled at every star. Each of the monster's star entries (capability `monster-star-settings`) SHALL name its material with the same `dropRarity`. These materials are the monsters' own materials in the sense of capability `monster-materials`.

| Material | Dropped by | Place | `dropRarity` |
| --- | --- | --- | --- |
| 零號核心 (`item-3441`) | 零號實驗體 (`monster-1183`) | 17 廢棄洞窟 | 4 |
| 守備官徽印 (`item-3442`) | 末代守備官 (`monster-1193`) | 18 日沒碉堡 | 4 |
| 停擺的秒針 (`item-3443`) | 最後一刻 (`monster-1203`) | 19 靜止之城 | 4 |
| 無名神殘片 (`item-3444`) | 無名神的半身 (`monster-1211`) | 20 黑曜神廟 | 3 |

#### Scenario: Winning against a rare monster

- **GIVEN** a character in place 17 who meets 零號實驗體
- **WHEN** the character wins and the drop of 零號核心 is rolled
- **THEN** it drops with a chance of 1 in 3, whatever star the area is fought at

#### Scenario: The chance of each drop

##### Example: denominators

| `dropRarity` | Chance |
| --- | --- |
| 4 | 1 in 3 |
| 3 | 1 in 2 |

- **WHEN** the drop of a row is rolled for a character
- **THEN** it drops with the chance of that row

#### Scenario: No other source

- **WHEN** the official content is loaded
- **THEN** each of the four materials is named by the drops of exactly one monster, by no place's drops, by no shop and by no honour exchange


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
### Requirement: The keys of the restricted area are synthesised from the four materials

The official content SHALL have one recipe for each key the liberation missions of the area `restricted` ask for. Every recipe SHALL need all four materials of "Rare monsters of the restricted area drop their own material" in the same quantity, SHALL give 1 key, SHALL have a success rate of 100 and SHALL require no mission. No drop, shop or honour exchange SHALL give a key.

| Recipe | Key | Liberates | Quantity of each material |
| --- | --- | --- | --- |
| `recipe-235` | 洞窟鑰匙 (`item-1338`) | star 2 | 1 |
| `recipe-236` | 日末鑰匙 (`item-1339`) | star 3 | 2 |
| `recipe-237` | 靜止鑰匙 (`item-1405`) | star 4 | 3 |
| `recipe-238` | 黑曜鑰匙 (`item-1522`) | star 5 | 4 |

#### Scenario: Making the first key

- **GIVEN** a character with 1 of each of the four materials and 1,000 money
- **WHEN** the character synthesises `recipe-235` once
- **THEN** the character has one 洞窟鑰匙, none of the four materials and 0 money

#### Scenario: One material is missing

- **GIVEN** a character with 2 of three of the materials and 1 無名神殘片
- **WHEN** the character looks at `recipe-236`
- **THEN** it cannot be made and 無名神殘片 is shown as 1 of 2

#### Scenario: Keys can be made in any order

- **GIVEN** a character with 1 liberated star in the area `restricted` and 4 of each material
- **WHEN** the character synthesises `recipe-238`
- **THEN** the character has one 黑曜鑰匙, which stays in the bag until the liberation of star 5 asks for it

#### Scenario: The recipes in the forge

- **WHEN** the player opens the tab 其他 of the synthesis list
- **THEN** the four keys are listed in the order of the table

<!-- @trace
source: restricted-zone-keys
updated: 2027-01-01
code:
  - frontend/src/game/inventory.ts
  - backend/content/honour-shop.json
  - backend/content/items.json
  - docs/art/prompts/demo/RestrictedKeys.md
  - backend/content/monsters.json
  - frontend/src/assets/content-manifest.json
  - backend/content/recipes.json
-->