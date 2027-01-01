# stone-drops Specification

## Purpose

Where magic stones and refine stones come from in the official content: which monster drops which stone, at which level, and which stones can only be made.

## Requirements

### Requirement: A monster drops stones of one kind only

In the official content, magic stones (category `Stone`) and refine stones (category `RefineStone`) SHALL be dropped by monsters only: no place's `drops` SHALL name one. Every monster met in an encounter that is not an NPC SHALL drop stones of exactly one kind — one of the nine magic stone kinds with levels, or one of the seven single-stat refine stone kinds (kinds 1 to 7) — and SHALL NOT drop both a magic stone and a refine stone. In every area, each of those sixteen kinds SHALL be dropped by at least one monster.

#### Scenario: One kind per monster

- **WHEN** the official content is loaded
- **THEN** no place's drops name a magic stone or a refine stone, and the stones named by any one monster's drops are all of the same kind

#### Scenario: Every kind has a source in every area

- **WHEN** the monsters of the encounters of any one area are taken together
- **THEN** their drops cover the nine magic stone kinds and the refine stone kinds 1 to 7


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
### Requirement: The stone's level and chance follow the area and the star

Within one star of an area, a monster SHALL drop the same level of its stone at the same chance whatever level it is met at: every monster met in an encounter that is not an NPC SHALL have an entry for each star of its area (capability `monster-star-settings`), each entry holding exactly one stone drop without a monster level range, next to the monster's drops that are not stones. Each star SHALL move one step along a ladder of twelve steps, and the step at one star SHALL follow the area: 中央大陸 starts at step 1, 魔法王國 at step 3, 蠻荒邊境 at step 4, 末日王城 at step 6 and 禁區 at step 8. Refine stones and magic stones SHALL share the ladder, a magic stone level spanning two refine stone levels:

| Steps | Refine stone | Magic stone |
| ----- | ------------ | ----------- |
| 1, 2 | level 1 | level 1 |
| 3, 4 | level 2 | level 1 |
| 5, 6 | level 3 | level 2 |
| 7, 8 | level 4 | level 2 |
| 9, 10 | level 5 | level 3 |
| 11, 12 | level 6 | level 3 |

The chance SHALL rise with each step spent at the same level and return to the first chance at the next level. Being elite is not a field of the content: the elite monsters are the 21 below, one per place, and a rare monster is one whose `rarity` says so (`monster-1009` 洞穴棕熊, `monster-1021` 鏽釜骷髏兵, `monster-1032` 灰翼墮者, `monster-1040` 晶甲騎士, `monster-1052` 試鍊石牛, `monster-1060` 草原白虎, `monster-1072` 殿堂審判者, `monster-1078` 人馬戰士, `monster-1092` 霧林鹿王, `monster-1101` 亡靈騎士長, `monster-1112` 冰峰飛龍, `monster-1122` 星晶獸王, `monster-1131` 熔砂炎獅, `monster-1139` 遺跡黑衛, `monster-1151` 無首騎士, `monster-1160` 珊瑚巨像, `monster-1172` 煉獄炎魔, `monster-1182` 縫合獸, `monster-1189` 齒輪塔心, `monster-1202` 鐘擺行者, `monster-1210` 黑曜使徒). On an ordinary monster a refine stone's two steps SHALL be 1 in 400 and 1 in 300, and a magic stone's four steps 1 in 400, 1 in 350, 1 in 300 and 1 in 250; on an elite monster 1 in 200 and 1 in 150, and 1 in 200, 1 in 175, 1 in 150 and 1 in 125; on a rare monster 1 in 80 and 1 in 60, and 1 in 80, 1 in 70, 1 in 60 and 1 in 50 — before a mercenary's adjustment.

#### Scenario: One star, one stone and one chance

- **GIVEN** 香茅史萊姆, an ordinary monster of 中央大陸 whose stone is the 紫精鍊石, met at any of its levels at one star
- **WHEN** its drops are rolled
- **THEN** the only stone that can drop is 紫精鍊石LV1, at 1 in 400

#### Scenario: The next star raises the chance, the one after raises the level

- **GIVEN** the same monster
- **WHEN** it is met at two stars, at three stars and at five stars
- **THEN** the only stone that can drop is 紫精鍊石LV1 at 1 in 300, then 紫精鍊石LV2 at 1 in 400, then 紫精鍊石LV3 at 1 in 400

#### Scenario: A magic stone keeps its level over four steps

- **GIVEN** 謎語貓, a rare monster of 中央大陸 whose stone is the 敏捷魔石
- **WHEN** it is met at one star, at four stars and at five stars
- **THEN** the only stone that can drop is 敏捷魔石LV1 at 1 in 80, then 敏捷魔石LV1 at 1 in 50, then 敏捷魔石LV2 at 1 in 80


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
### Requirement: The highest stones are only made

Nothing in the official content SHALL drop a magic stone of level 4 or 5, a magic stone without a level, a refine stone of level 7 to 10, or a refine stone of a kind that has a combination (kinds 8 to 18).

#### Scenario: No drop is one of the made-only stones

- **WHEN** the official content is loaded
- **THEN** no monster's drops name a magic stone of level 4 or 5 or without a level, a refine stone above level 6, or a refine stone of kinds 8 to 18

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