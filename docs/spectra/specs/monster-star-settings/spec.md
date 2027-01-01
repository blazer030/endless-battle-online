# monster-star-settings Specification

## Purpose

Settings a monster carries for one star of its area, so that what a monster is can differ from star to star. Drops are the first setting; later settings (skills, levels) are meant to join the same per-star entries.

## Requirements

### Requirement: A monster can carry settings for a star

A monster in `monsters.json` SHALL accept an optional `stars` list. Each entry SHALL have `star` (an integer from 1 to 5) and `drops` (a list of drops written as the monster's own `drops` are, which may be empty). Loading the content SHALL fail when a `star` is missing, outside 1 to 5 or repeated within the monster, when an entry has no `drops`, when a drop of an entry fails a check that the monster's own drops must pass, or when an NPC (`npc` true) has `stars`, even an empty list. In the admin, a fault of the star list itself (a `star` outside 1 to 5 or repeated) SHALL refuse the save, and a fault of a drop SHALL be handled as the same fault in the monster's own drops is: a level range whose lower end is above its upper end SHALL refuse the save, and an unknown item or a `dropRarity` below 1 SHALL be saved into a draft that reports it and cannot be published. A monster without `stars` SHALL behave as before.

#### Scenario: A repeated star is refused

- **WHEN** content is loaded in which a monster's `stars` has two entries with `star` 2
- **THEN** loading fails and the error names that monster and its `stars`

#### Scenario: An NPC with star settings is refused

- **WHEN** content is loaded in which an NPC has `stars`, with entries or empty
- **THEN** loading fails and the error names that NPC and its `stars`

#### Scenario: A monster without star settings loads as before

- **WHEN** content is loaded in which a monster has `drops` and no `stars`
- **THEN** loading succeeds and the monster drops its `drops` at every star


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
### Requirement: A monster's drops at a star come from that star's entry

Wherever a monster's drops are rolled or listed for a star — an adventure fight, a mercenary's fight, the item sources shown in the game and the public data of the information page — the monster's drops at that star SHALL be the `drops` of its entry for that star when it has one, in place of the monster's own `drops`, and the monster's own `drops` otherwise. The monster level range of a drop SHALL still apply: a drop can be rolled, and is listed as a source, only at stars where the monster's levels at that star, from its lowest to its highest including the levels the star adds, reach into the range. Places' drops SHALL be unaffected.

##### Example: drops by star

- **GIVEN** a monster whose own `drops` are 藥草 with drop rarity 100, and whose `stars` has an entry for star 2 with 紫精鍊石LV1 with drop rarity 334 and an entry for star 3 with no drops

| Star of the fight | Drops that can be rolled from the monster |
| ----------------- | ----------------------------------------- |
| 1 | 藥草 |
| 2 | 紫精鍊石LV1 |
| 3 | none |

#### Scenario: A fight rolls the entry of its star

- **GIVEN** the monster of the example
- **WHEN** it is beaten in an adventure at two stars
- **THEN** only 紫精鍊石LV1 can drop from the monster, and 藥草 cannot

#### Scenario: A drop out of the monster's levels is not a source

- **GIVEN** an area whose star 2 adds 12 levels, and a monster met there at levels 1 to 3 that drops 藥草 only at monster levels 10 and above
- **WHEN** the item sources of 藥草 are listed
- **THEN** the monster is a source at star 2 and not at star 1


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
### Requirement: The admin edits a monster's star settings

The monster form of the admin SHALL list the monster's star entries, each with its star and a drop list edited as the monster's own drop list is, and SHALL let an entry be added and removed. Saving and publishing SHALL write `stars` with the entries in star order, and SHALL write no `stars` when the monster has none. Opening and saving a monster without changing it SHALL leave its record unchanged.

#### Scenario: Adding a star entry

- **GIVEN** a monster without star settings opened in the admin
- **WHEN** an entry for star 2 with one drop is added and the monster is saved
- **THEN** the draft holds the monster with `stars` of one entry, star 2, with that drop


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
### Requirement: The content sheet carries star settings

The content sheet tool SHALL export a monster's star entries and their drops and read them back, so that exporting the content and importing the unchanged sheet leaves `monsters.json` byte for byte the same.

#### Scenario: Round trip

- **GIVEN** content in which a monster has `stars` with drops
- **WHEN** the content is exported to a sheet and the sheet is imported unchanged
- **THEN** `monsters.json` is unchanged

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