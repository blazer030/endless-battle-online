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

`POST /api/forge/socket` with `inventoryId`, `hole` (from 1) and `stoneInventoryId` SHALL put the magic stone into the hole and consume it. The checks SHALL report only the first failing reason, in this order: `NOT_EQUIPMENT`, `NOT_STONE`, `HOLE_OUT_OF_RANGE` (the hole is below 1 or above the item's holes, at most 4), `HOLE_OCCUPIED`, `DUPLICATE_STONE`. A stone that has a kind SHALL be a duplicate when the item already holds a stone of the same kind, whatever their levels; a stone without a kind SHALL be a duplicate when the item already holds a stone of the same item id. A random stone SHALL roll each stat once between its minimum and maximum, and the rolled bonus SHALL be stored with the socket. A fixed stone SHALL NOT roll.

#### Scenario: Socketing consumes the stone

- **WHEN** the player sockets a fixed attack +10 stone into hole 1 of a one-hole sword
- **THEN** hole 1 holds the stone with bonus attack +10 and the stone leaves the bag

#### Scenario: Same stone twice is rejected

- **WHEN** the item already has that stone in another hole
- **THEN** the response is 400 with reason `DUPLICATE_STONE`

#### Scenario: Another level of the same kind is rejected

- **WHEN** the item holds a level 1 stone of kind `physicalAttack` and the player sockets a level 3 stone of kind `physicalAttack` into an empty hole
- **THEN** the response is 400 with reason `DUPLICATE_STONE`, the stone stays in the bag and the hole stays empty

#### Scenario: Stones of different kinds share an item

- **WHEN** the item holds a stone of kind `physicalAttack` and the player sockets a stone of kind `strength` into an empty hole
- **THEN** the stone is socketed

#### Scenario: Stones without a kind are compared by item

- **WHEN** the item holds a stone without a kind and the player sockets a different stone without a kind
- **THEN** the stone is socketed


<!-- @trace
source: magic-stone-simplification
updated: 2026-12-27
code:
  - backend/EndlessBattle.Tests/Domain/Battle/StatusAilmentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - frontend/src/ui/info/ItemTags.tsx
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - frontend/src/ui/info/DetailRow.tsx
  - frontend/src/ui/info/useInfoRoute.ts
  - scripts/smoke-compose.sh
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Domain/Progression/Rebirth.cs
  - frontend/src/game/infoItemPage.ts
  - backend/EndlessBattle.Application/Skills/EquippedSkills.cs
  - frontend/src/ui/theme.css
  - frontend/src/ui/info/JobDetail.tsx
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - backend/EndlessBattle.Application/World/InfoGuideService.cs
  - backend/EndlessBattle.Tests/Support/SkillCasters.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Application/World/InfoItemService.cs
  - frontend/src/ui/forge/testing.ts
  - frontend/src/api/adventureData.ts
  - frontend/src/ui/info/info.css
  - backend/content/world.json
  - backend/content/monsters.json
  - frontend/src/ui/info/GuideSection.tsx
  - frontend/src/ui/info/DetailTop.tsx
  - tools/content-sheet/src/testing/sampleContent.ts
  - frontend/src/api/infoData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Tests/Api/InfoMonsterEndpointsTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/ui/info/DetailSection.tsx
  - tools/content-sheet/src/tables.ts
  - backend/EndlessBattle.Tests/Api/InfoItemEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - frontend/src/game/forgeCards.ts
  - frontend/src/game/infoJobPage.ts
  - admin/src/content/items/itemsOfEveryShape.ts
  - backend/EndlessBattle.Tests/Domain/Battle/BattleEventTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/info/InfoTag.tsx
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - frontend/src/ui/info/DetailWindow.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - frontend/src/ui/info/ItemDetail.tsx
  - CLAUDE.md
  - backend/EndlessBattle.Domain/Equipment/EquipmentRules.cs
  - backend/content/items.json
  - frontend/src/game/infoJobs.ts
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Domain/World/ItemSources.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCooldownEventTests.cs
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetAlwaysActsTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyCleanseTests.cs
  - frontend/src/ui/info/classes.ts
  - frontend/src/ui/info/sex.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleGuaranteedStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleReflectTests.cs
  - frontend/src/ui/info/useReturnFocus.ts
  - frontend/src/ui/info/StarSwitch.tsx
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/info/JobSection.tsx
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StunnedCombatantTests.cs
  - admin/src/content/items/ItemConverter.ts
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetFallClearsEffectsTests.cs
  - backend/db/dml/V000000045__convert_magic_stones.sql
  - frontend/src/ui/info/SectionList.tsx
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - backend/content/recipes.json
  - frontend/src/ui/info/SectionStatus.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/OpeningRoundsTests.cs
  - frontend/src/api/infoGuideData.ts
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - frontend/src/game/infoGuidePage.ts
  - backend/EndlessBattle.Domain/Items/StoneKinds.cs
  - frontend/src/game/infoMonsterPage.ts
  - frontend/src/ui/App.tsx
  - frontend/src/game/jobPages.ts
  - frontend/src/ui/info/JobCard.tsx
  - frontend/src/ui/info/SegmentedSwitch.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Application/Inventory/HealthPointsCap.cs
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - backend/EndlessBattle.Application/Jobs/InfoJobService.cs
  - frontend/src/game/inventory.ts
  - frontend/src/ui/info/PhrasedText.tsx
  - frontend/src/game/infoItems.ts
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Support/CombatantStates.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Application/World/InfoWorld.cs
  - frontend/src/ui/adventure/AdventureStatus.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - frontend/src/ui/info/MonsterDetail.tsx
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/nginx.conf
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - frontend/src/api/infoItemData.ts
  - frontend/src/ui/info/InfoPage.tsx
  - frontend/src/ui/info/ItemSection.tsx
  - frontend/src/ui/info/MonsterSection.tsx
  - frontend/src/ui/info/SkillRow.tsx
  - admin/src/content/items/ItemVo.ts
  - backend/EndlessBattle.Tests/Api/InfoGuideEndpointsTests.cs
  - frontend/src/ui/info/InfoHeader.tsx
  - backend/EndlessBattle.Application/Admin/Content/ItemStoneKindCheck.cs
  - backend/EndlessBattle.Application/Inventory/EquipmentBonusLoader.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Forge/SocketTests.cs
  - frontend/src/api/schema.ts
  - frontend/src/ui/info/InfoWindow.tsx
  - frontend/src/ui/info/GrowthTable.tsx
  - backend/EndlessBattle.Domain/Adventure/DropRoller.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - frontend/src/ui/info/JobArt.tsx
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/api/infoMonsterData.ts
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - frontend/src/game/infoMonsters.ts
  - backend/EndlessBattle.Domain/Items/SocketBonus.cs
  - admin/src/content/items/ItemFormModal.tsx
  - admin/src/content/items/itemFormValues.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - backend/EndlessBattle.Application/World/InfoMonsterService.cs
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - frontend/src/ui/info/GuideBlocks.tsx
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Domain/Forge/Socket.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - frontend/src/ui/adventure/SkillEffects.stories.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - frontend/src/ui/adventure/AdventureStatus.css
  - frontend/src/ui/info/SkillEntry.tsx
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - frontend/src/ui/info/useSectionData.ts
  - frontend/src/game/infoPath.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/ui/info/FilterPanel.tsx
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - frontend/src/motion/timings.ts
  - frontend/src/ui/info/UnderlineTabs.tsx
  - frontend/src/game/infoGuide.ts
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
tests:
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/bag/BagInactiveMarks.test.tsx
  - frontend/src/game/infoJobPage.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/game/stageEffects.test.ts
  - frontend/src/ui/info/GuideSection.test.tsx
  - frontend/src/game/infoPath.test.ts
  - frontend/src/game/infoGuidePage.test.ts
  - frontend/src/ui/info/InfoPage.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/api/infoGuideData.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/game/infoMonsterPage.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/ui/info/ItemSection.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/petPose.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/ui/info/MonsterSection.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/infoMonsterData.test.ts
  - frontend/src/api/infoData.test.ts
  - frontend/src/game/battlePlayback.test.ts
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/game/skillEffects.test.ts
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/api/infoItemData.test.ts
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
### Requirement: Recipe list

`GET /api/forge/recipes` SHALL list every recipe of the content in content order, including recipes whose required mission is not completed; it SHALL NOT list the refine stone recipes. Each entry SHALL carry `id`, `resultItemId`, `resultName`, `resultCategory` (the result item's category), `resultQuantity`, `materials` (each with `itemId`, `name`, `quantity` and `sources`, see "Item sources"), `result` (the result item's `bonus`, `requires`, `holes`, `refineMax`, `stone` and `refine`, in the shapes the shop goods and the inventory use; `stone` is null unless the result is a magic stone; `refine` is null unless the result is a refine stone, and then carries its `level`, `kind` and `refineRanges` as the refine stone catalogue does), `successRate`, `costPerAttempt` (the recipe's cost for each successful attempt: 1,000 for a recipe of the content) and `requiredMission` (as described by the `recipe-prerequisites` capability, or null).

#### Scenario: Result category is reported

- **WHEN** the player requests the recipe list and a recipe makes `test-sword`
- **THEN** that entry's `resultCategory` is "Weapon"

#### Scenario: Result details are reported

- **WHEN** the player requests the recipe list and a recipe makes a weapon with physical attack 21, a strength requirement of 19, 1 hole and refine maximum 3
- **THEN** that entry's `result` carries that bonus, that requirement, `holes` 1 and `refineMax` 3, a null `stone` and a null `refine`

#### Scenario: Materials carry their sources

- **WHEN** the player requests the recipe list and a recipe needs a material that the level 6 shop sells for 64,348
- **THEN** that material's `sources.shop` is level 6 with price 64,348

#### Scenario: Refine stone recipes are left out

- **WHEN** the player requests the recipe list and the content has refine stones with merge recipes
- **THEN** no entry's id starts with `stone-merge-` or `stone-combine-`


<!-- @trace
source: refine-stone-recipes
updated: 2026-12-26
code:
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/World/ItemSourcesTests.cs
  - backend/content/recipes.json
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Application/Forge/ForgeListService.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - backend/EndlessBattle.Domain/Forge/RefineStoneRecipes.cs
  - backend/EndlessBattle.Domain/World/ItemSources.cs
  - backend/EndlessBattle.Tests/Domain/Forge/SynthesisTests.cs
  - backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs
  - backend/EndlessBattle.Domain/Items/Recipe.cs
  - backend/EndlessBattle.Tests/Infrastructure/RefineStoneRecipeContentTests.cs
  - backend/EndlessBattle.Tests/Api/ForgeSourcesEndpointsTests.cs
  - backend/EndlessBattle.Domain/Forge/Synthesis.cs
  - DESIGN.md
  - backend/EndlessBattle.Tests/Domain/Forge/RefineStoneRecipesTests.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - backend/EndlessBattle.Application/Content/IGameContent.cs
  - backend/EndlessBattle.Tests/TestContent/recipes.json
-->

---
### Requirement: Synthesizing from a recipe

`POST /api/forge/synthesize` with `recipeId` and `attempts` SHALL attempt the recipe `attempts` times; `recipeId` SHALL be the id of a recipe of the content or of a refine stone recipe. An unknown recipe SHALL be answered with 404 and reason `RECIPE_UNKNOWN`. The checks SHALL report only the first failing reason, in this order: `MISSION_INCOMPLETE`, `INVALID_QUANTITY` (`attempts` below 1), `MISSING_MATERIALS` (the bag, excluding equipped and locked items, has fewer than each material's quantity × `attempts`), `NOT_ENOUGH_MONEY` (money below the recipe's cost × `attempts`), `BAG_FULL` (the result category has no room for the result quantity × `attempts` after the materials are taken). Money and room SHALL be checked as if every attempt succeeds.

Each attempt SHALL succeed when an integer roll from 1 to 100 is at most the recipe's success rate. The materials SHALL be taken for every attempt, from unlocked bag entries in bag order, whether it succeeds or not; the recipe's cost SHALL be charged only for each successful attempt; the bag SHALL gain the result quantity for each success. The cost of a recipe of the content is 1,000; the cost of a refine stone recipe is given by "Refine stone recipes". The response SHALL carry `successes`, `attempts`, `cost` and the updated inventory.

The check, the simulated deduction for capacity and the actual deduction SHALL skip exactly the same locked entries. A locked item SHALL still occupy space when testing capacity. Insufficient eligible materials SHALL cause no attempt, charge, output or deduction.

#### Scenario: Materials for every attempt, money for successes

- **WHEN** the player attempts a 70% recipe of the content needing 3 ore 3 times, and 2 attempts succeed
- **THEN** 9 ore are taken, 2,000 money is charged, the bag gains 2 results, and the response reports `successes` 2, `attempts` 3, `cost` 2000

#### Scenario: Money must cover every attempt

- **WHEN** the player has 2,500 money and attempts a recipe of the content 3 times
- **THEN** the response is 400 with reason `NOT_ENOUGH_MONEY` and nothing is taken

#### Scenario: Merging through a refine stone recipe

- **GIVEN** the bag holds 5 `white-1` and the player has 0 money
- **WHEN** the player synthesizes `stone-merge-white-2` with `attempts` 2
- **THEN** the bag has 1 `white-1` and 2 `white-2`, and the response reports `successes` 2, `attempts` 2, `cost` 0

#### Scenario: A failed combination loses the materials

- **GIVEN** the bag holds 1 `white-2` and 1 `yellow-2`, the player has 500 money, and the roll is above 90
- **WHEN** the player synthesizes `stone-combine-sun-2` with `attempts` 1
- **THEN** both stones are taken, the bag gains nothing, no money is charged, and the response reports `successes` 0, `attempts` 1, `cost` 0

#### Scenario: A successful combination charges by level

- **GIVEN** the bag holds 1 `white-2` and 1 `yellow-2`, the player has 500 money, and the roll is at most 90
- **WHEN** the player synthesizes `stone-combine-sun-2` with `attempts` 1
- **THEN** both stones are taken, the bag gains 1 `sun-2`, the player has 300 money, and the response reports `successes` 1, `cost` 200

#### Scenario: Money for a combination must cover every attempt

- **GIVEN** the bag holds 2 `white-2` and 2 `yellow-2` and the player has 300 money
- **WHEN** the player synthesizes `stone-combine-sun-2` with `attempts` 2
- **THEN** the response is 400 with reason `NOT_ENOUGH_MONEY` and nothing is taken

#### Scenario: Failed rolls cannot consume the protected copy

- **GIVEN** the first matching bag sword is locked and the second is unlocked
- **WHEN** a recipe consumes one sword and the roll fails
- **THEN** only the unlocked sword is taken and no equipment lock changes

#### Scenario: A protected item still occupies space

- **GIVEN** the weapon category is full including a locked sword
- **WHEN** the player attempts to make a weapon with otherwise sufficient non-weapon materials
- **THEN** the request fails with `BAG_FULL` and nothing is taken

#### Scenario: Check totals before any rolls

- **WHEN** the player attempts a recipe twice with one unlocked and one locked sword for a cost of one sword per attempt
- **THEN** the response is `MISSING_MATERIALS` and both swords and the money are unchanged


<!-- @trace
source: pet-equipment-locks
updated: 2026-12-30
code:
  - backend/EndlessBattle.Tests/Support/InMemoryAwayReportRepository.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementScheduleTests.cs
  - admin/src/content/skills/skillFormTest.tsx
  - scripts/check-timing-test.sh
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/vite.config.ts
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Tests/Api/SettlementPassTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AwayReportRepositoryTests.cs
  - backend/EndlessBattle.Tests/Support/InMemoryCharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - scripts/check.sh
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Api/PendingAwayReportTests.cs
  - scripts/check-timings.test.mjs
  - scripts/compare-test-cases.test.mjs
  - backend/EndlessBattle.Application/Adventure/IAwayReportRepository.cs
  - scripts/compare-test-cases.mjs
  - backend/EndlessBattle.Infrastructure/Persistence/EfUnitOfWork.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/RecordingLogger.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AwayReportTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/EfUnitOfWorkTests.cs
  - backend/EndlessBattle.Tests/Api/LastSeenTests.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Application/Balance/IBalanceReportBuilder.cs
  - tools/assets/src/testing/images.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - scripts/check-timings.mjs
  - backend/EndlessBattle.Tests/Api/ProtectionEndpointsTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementTests.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Application/BalanceReportRegistrationTests.cs
  - backend/EndlessBattle.Domain/Progression/LevelUpTotals.cs
  - backend/EndlessBattle.Application/Characters/ICharacterRepository.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Support/ReportContent.cs
  - backend/EndlessBattle.Tests/Api/SettlementLogTests.cs
  - backend/EndlessBattle.Tests/Support/SampleBalanceReports.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportRepository.cs
  - backend/EndlessBattle.Domain/Adventure/AwayReport.cs
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Support/InterruptedCharacterRepository.cs
  - backend/EndlessBattle.Application/Admin/ContentReportService.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportJson.cs
tests:
  - frontend/src/ui/title/TitleScreen.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - tools/assets/src/portrait.test.ts
  - admin/src/content/skills/SkillListPage.test.tsx
  - admin/src/content/skills/SkillValues.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - tools/assets/src/cli.test.ts
  - tools/assets/src/design.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/ui/App.test.tsx
-->

---
### Requirement: Item sources

The sources of an item SHALL be computed from the content and reported as `drops`, `shop`, `honour`, `recipeIds` and `boxes`:

- `drops` SHALL have one entry per place where the item can drop: the place's drop table lists it, or a monster with an encounter at the place has it among its drops. Each entry SHALL carry `placeId`, `placeName`, `areaId`, `recommendedMinimum` (the lower end of the place's recommended level range as `GET /api/world` reports it for this character, which includes the level bonus of the stars the character selected on that continent) and `subPlace`. `subPlace` SHALL be the sub place's number when the place's drop table does not list the item and every encounter at the place of the monsters that drop it is in that one sub place; otherwise it SHALL be null. The entries SHALL be ordered by `recommendedMinimum` ascending and then by the place's order in the content.
- `shop` SHALL carry `level` (the item's shop level) and `price` when the shop sells the item, and SHALL be null otherwise.
- `honour` SHALL carry `exchangeId` of the first honour exchange in content order that gives the item, and SHALL be null when none does.
- `recipeIds` SHALL list the id of every recipe whose result is the item: the recipes of the content in content order, then the item's merge recipe, then its combination recipe (see "Refine stone recipes"). It SHALL be empty when nothing makes the item.
- `boxes` SHALL list, for a refine stone, every refine box of the content whose level is the stone's level, in content order, each with `itemId`, `name` and `honour` (the `exchangeId` of the first honour exchange in content order that gives the box, or null). It SHALL be empty for any other item.

An item with no drop entry, a null `shop`, a null `honour`, an empty `recipeIds` and an empty `boxes` has no source.

#### Scenario: Sources of an item

- **WHEN** the sources in the example are computed
- **THEN** they are as the row says

##### Example: one item per row

| Item | Content | drops | shop | honour | recipeIds | boxes |
| --- | --- | --- | --- | --- | --- | --- |
| ore | in the drop table of place 2 (recommended 6 to 10) and of place 1 (recommended 1 to 5) | place 1 with minimum 1, then place 2 with minimum 6, both with a null sub place | null | null | empty | empty |
| fang | dropped by a monster met only in sub place 3 of place 2 | place 2 with sub place 3 | null | null | empty | empty |
| hide | dropped by a monster met in sub places 1 and 2 of place 2 | place 2 with a null sub place | null | null | empty | empty |
| claw | dropped by a monster met only in sub place 3 of place 2, and also in the drop table of place 2 | place 2 with a null sub place | null | null | empty | empty |
| potion | sold by the shop at level 4 for 2,000 | none | level 4, price 2,000 | null | empty | empty |
| crest | given by the honour exchange `honour-3` | none | null | `honour-3` | empty | empty |
| ingot | the result of `recipe-7` and of the later `recipe-9` | none | null | null | `recipe-7`, `recipe-9` | empty |
| relic | not dropped, sold, exchanged, made or opened from a box | none | null | null | empty | empty |

#### Scenario: The recommended level follows the selected stars

- **GIVEN** place 2 is recommended 6 to 10 and the character selected stars with level bonus 12 on its continent
- **WHEN** the sources of an item in place 2's drop table are computed for that character
- **THEN** the entry's `recommendedMinimum` is 18

#### Scenario: A refine stone made two ways

- **GIVEN** the refine stones and the combination of the example in "Refine stone recipes"
- **WHEN** the sources of `sun-2` are computed
- **THEN** `recipeIds` is `stone-merge-sun-2`, `stone-combine-sun-2`

#### Scenario: No single recipe field

- **WHEN** the sources of an item made by `recipe-7` are reported by the API
- **THEN** they carry `recipeIds` with `recipe-7` and no `recipeId` field

#### Scenario: A refine stone of a box's level

- **GIVEN** a refine box `refine-box` of level 3 that the honour exchange `honour-refine-box` gives, and refine stones `white-3` (level 3) and `white-2` (level 2)
- **WHEN** their sources are computed
- **THEN** `white-3` has `boxes` with one entry (`itemId` `refine-box`, its name, `honour.exchangeId` `honour-refine-box`) and `white-2` has an empty `boxes`

#### Scenario: A box nothing gives

- **GIVEN** a refine box of level 1 that no honour exchange gives, and a level 1 refine stone
- **WHEN** the stone's sources are computed
- **THEN** its `boxes` entry for that box has a null `honour`


<!-- @trace
source: forge-merge-removal
updated: 2026-12-27
code:
  - docs/art/prompts/demo/MonsterRestricted.md
  - frontend/src/ui/forge/ForgePicture.tsx
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - frontend/src/game/forgeEquipment.ts
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/ui/kit/SectionHeading.tsx
  - frontend/src/ui/theme.css
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/game/forgeResults.ts
  - frontend/src/render/forgeLedgerBook.ts
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/ui/kit/ListRow.tsx
  - backend/EndlessBattle.Tests/Domain/Forge/StoneMergeTests.cs
  - frontend/src/game/inventory.ts
  - frontend/src/game/infoGuidePage.ts
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/kit/Switch.tsx
  - frontend/src/game/forgePlaces.ts
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/game/itemSources.ts
  - frontend/src/api/forgeData.ts
  - frontend/src/game/forge.ts
  - frontend/src/ui/forge/SourceList.tsx
  - frontend/src/ui/kit/Switch.stories.tsx
  - docs/art/README.md
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/testing.ts
  - frontend/src/assets/content-manifest.json
  - frontend/src/game/forgeCards.ts
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/kit/Slider.tsx
  - frontend/src/ui/forge/tagsOf.tsx
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/game/forgeRecipes.ts
  - frontend/src/ui/kit/TalkLayer.tsx
  - backend/EndlessBattle.Domain/Forge/StoneMerge.cs
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/ui/forge/ForgeTalkCard.tsx
  - backend/EndlessBattle.Tests/Domain/World/ItemSourcesTests.cs
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/game/forgeRules.ts
  - frontend/src/api/schema.ts
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/ui/kit/Amount.tsx
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - frontend/src/ui/forge/EquipmentPanels.tsx
  - frontend/src/game/forgeSynthesis.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/forge/SmithTalk.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/forge/ForgeTags.tsx
  - frontend/src/assets/forge/ledger-socket.webp
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/forge/forgeScreenTesting.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/kit/kit.css
  - backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs
  - frontend/src/game/forgeTags.ts
  - frontend/src/game/forgeTalk.ts
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/assets/forge/ledger-refine.webp
  - backend/EndlessBattle.Domain/World/ItemSources.cs
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/ItemSources.tsx
  - frontend/src/game/forgeScreen.ts
  - frontend/src/ui/forge/SynthesisPanels.tsx
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Tests/Api/ForgeSourcesEndpointsTests.cs
  - frontend/src/ui/forge/smithSpeech.ts
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/ui/kit/MoneyPill.tsx
  - frontend/src/ui/kit/PictureFrame.tsx
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/game/forgeRecipeRules.ts
  - frontend/src/game/equipmentStats.ts
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/forge/RecipeCards.tsx
tests:
  - frontend/src/game/forge.test.ts
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/game/forgePlaces.test.ts
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/game/inventory.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/forge/ForgeActions.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/kit/Switch.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/itemSources.test.ts
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/forgeSynthesis.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/forge/ForgeSources.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/ui/forge/ForgeScreen.test.tsx
-->

---
### Requirement: Refine stone catalogue

`GET /api/forge/refine-stones` SHALL list every refine stone of the content in content order as `stones`, each with `itemId`, `name`, `level`, `kind`, its stat ranges in the shape the inventory uses for a refine stone, and `sources` (all of the stone's sources as in "Item sources" for this character). An entry SHALL NOT carry `drops` outside `sources`.

#### Scenario: A level 1 stone with a drop place

- **WHEN** the player requests the catalogue and 白精鍊石LV1 is in the drop table of place 1
- **THEN** its entry has `level` 1, its `kind`, its ranges, and `sources.drops` with one entry for place 1

#### Scenario: A stone that does not drop

- **WHEN** the player requests the catalogue and 白精鍊石LV2 drops nowhere
- **THEN** its entry has an empty `sources.drops` and no `drops` field of its own

#### Scenario: A stone made by merging

- **WHEN** the player requests the catalogue and 白精鍊石LV2 has a merge recipe
- **THEN** its entry's `sources.recipeIds` holds that merge recipe's id


<!-- @trace
source: forge-merge-removal
updated: 2026-12-27
code:
  - docs/art/prompts/demo/MonsterRestricted.md
  - frontend/src/ui/forge/ForgePicture.tsx
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - frontend/src/game/forgeEquipment.ts
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/ui/kit/SectionHeading.tsx
  - frontend/src/ui/theme.css
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/game/forgeResults.ts
  - frontend/src/render/forgeLedgerBook.ts
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/ui/kit/ListRow.tsx
  - backend/EndlessBattle.Tests/Domain/Forge/StoneMergeTests.cs
  - frontend/src/game/inventory.ts
  - frontend/src/game/infoGuidePage.ts
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/kit/Switch.tsx
  - frontend/src/game/forgePlaces.ts
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/game/itemSources.ts
  - frontend/src/api/forgeData.ts
  - frontend/src/game/forge.ts
  - frontend/src/ui/forge/SourceList.tsx
  - frontend/src/ui/kit/Switch.stories.tsx
  - docs/art/README.md
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/testing.ts
  - frontend/src/assets/content-manifest.json
  - frontend/src/game/forgeCards.ts
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/kit/Slider.tsx
  - frontend/src/ui/forge/tagsOf.tsx
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/game/forgeRecipes.ts
  - frontend/src/ui/kit/TalkLayer.tsx
  - backend/EndlessBattle.Domain/Forge/StoneMerge.cs
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/ui/forge/ForgeTalkCard.tsx
  - backend/EndlessBattle.Tests/Domain/World/ItemSourcesTests.cs
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/game/forgeRules.ts
  - frontend/src/api/schema.ts
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/ui/kit/Amount.tsx
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - frontend/src/ui/forge/EquipmentPanels.tsx
  - frontend/src/game/forgeSynthesis.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/forge/SmithTalk.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/forge/ForgeTags.tsx
  - frontend/src/assets/forge/ledger-socket.webp
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/forge/forgeScreenTesting.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/kit/kit.css
  - backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs
  - frontend/src/game/forgeTags.ts
  - frontend/src/game/forgeTalk.ts
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/assets/forge/ledger-refine.webp
  - backend/EndlessBattle.Domain/World/ItemSources.cs
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/ItemSources.tsx
  - frontend/src/game/forgeScreen.ts
  - frontend/src/ui/forge/SynthesisPanels.tsx
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Tests/Api/ForgeSourcesEndpointsTests.cs
  - frontend/src/ui/forge/smithSpeech.ts
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/ui/kit/MoneyPill.tsx
  - frontend/src/ui/kit/PictureFrame.tsx
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/game/forgeRecipeRules.ts
  - frontend/src/game/equipmentStats.ts
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/forge/RecipeCards.tsx
tests:
  - frontend/src/game/forge.test.ts
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/game/forgePlaces.test.ts
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/game/inventory.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/forge/ForgeActions.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/kit/Switch.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/itemSources.test.ts
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/forgeSynthesis.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/forge/ForgeSources.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/ui/forge/ForgeScreen.test.tsx
-->

---
### Requirement: Refine stone recipes

The content SHALL be able to declare, for a refine stone kind, the kinds it is combined from: a combination with `resultKind` and `materialKinds`. From the refine stones and the combinations of the content, the rules SHALL derive the refine stone recipes; they are not written one by one in the content.

- A merge recipe SHALL exist for every refine stone of level 2 or above whose kind also has a stone one level lower: its result is 1 of that stone, its materials are 2 of the same-kind stone one level lower, its success rate is 100 and its cost is 0. Its id SHALL be `stone-merge-` followed by the result item's id.
- A combination recipe SHALL exist for every refine stone whose kind has a combination: its result is 1 of that stone, its materials are 1 stone of each material kind at the result's level, in the order the combination lists the kinds; its success rate SHALL follow the number of material kinds (2 → 90, 3 → 80, 4 → 70, 5 → 60) and its cost SHALL be 100 × the result's level. Its id SHALL be `stone-combine-` followed by the result item's id.

A refine stone recipe SHALL have no required mission. The refine stone recipes SHALL be ordered by the result's level ascending, then by the result's kind ascending, with a stone's merge recipe before its combination recipe.

Loading the content SHALL fail when a combination's `resultKind` has no refine stone, when a kind has more than one combination, when `materialKinds` holds fewer than 2 or more than 5 kinds, repeats a kind or contains the `resultKind`, when a material kind has no stone at a level at which the result kind has one, or when a recipe of the content has an id starting with `stone-merge-` or `stone-combine-`.

#### Scenario: Recipes derived from two levels of three kinds

- **WHEN** the refine stone recipes of the example content are derived
- **THEN** they are the rows of the example, in that order

##### Example: kinds 1 and 6 combined into kind 8

- **GIVEN** refine stones `white-1`, `white-2` (kind 1, levels 1 and 2), `yellow-1`, `yellow-2` (kind 6), `sun-1`, `sun-2` (kind 8), and a combination with `resultKind` 8 and `materialKinds` [1, 6]

| Order | Id | Result | Materials | Success rate | Cost |
| --- | --- | --- | --- | --- | --- |
| 1 | `stone-combine-sun-1` | `sun-1` ×1 | `white-1` ×1, `yellow-1` ×1 | 90 | 100 |
| 2 | `stone-merge-white-2` | `white-2` ×1 | `white-1` ×2 | 100 | 0 |
| 3 | `stone-merge-yellow-2` | `yellow-2` ×1 | `yellow-1` ×2 | 100 | 0 |
| 4 | `stone-merge-sun-2` | `sun-2` ×1 | `sun-1` ×2 | 100 | 0 |
| 5 | `stone-combine-sun-2` | `sun-2` ×1 | `white-2` ×1, `yellow-2` ×1 | 90 | 200 |

#### Scenario: Success rate follows the number of material kinds

- **WHEN** a combination lists 2, 3, 4 or 5 material kinds
- **THEN** its recipes have success rate 90, 80, 70 or 60

#### Scenario: Cost follows the level

- **WHEN** a combination recipe makes a level 10 stone
- **THEN** its cost is 1,000

#### Scenario: A stone without a lower level has no merge recipe

- **WHEN** a kind has stones of level 1 and level 3 only
- **THEN** neither stone has a merge recipe

#### Scenario: A broken combination stops the content from loading

- **WHEN** the content is loaded with one of the combinations of the example
- **THEN** loading fails

##### Example: rejected combinations

| Combination | Why |
| --- | --- |
| `resultKind` 99 with no refine stone of kind 99 | the result kind has no stone |
| two combinations with `resultKind` 8 | more than one for a kind |
| `materialKinds` [1] | fewer than 2 kinds |
| `materialKinds` [1, 2, 3, 4, 5, 6] | more than 5 kinds |
| `materialKinds` [1, 1] | a repeated kind |
| `resultKind` 8 with `materialKinds` [1, 8] | contains the result kind |
| `resultKind` 8 with stones at levels 1 and 2, `materialKinds` [1, 6], and no level 2 stone of kind 6 | a material stone is missing |


<!-- @trace
source: refine-stone-recipes
updated: 2026-12-26
code:
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/World/ItemSourcesTests.cs
  - backend/content/recipes.json
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Application/Forge/ForgeListService.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - backend/EndlessBattle.Domain/Forge/RefineStoneRecipes.cs
  - backend/EndlessBattle.Domain/World/ItemSources.cs
  - backend/EndlessBattle.Tests/Domain/Forge/SynthesisTests.cs
  - backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs
  - backend/EndlessBattle.Domain/Items/Recipe.cs
  - backend/EndlessBattle.Tests/Infrastructure/RefineStoneRecipeContentTests.cs
  - backend/EndlessBattle.Tests/Api/ForgeSourcesEndpointsTests.cs
  - backend/EndlessBattle.Domain/Forge/Synthesis.cs
  - DESIGN.md
  - backend/EndlessBattle.Tests/Domain/Forge/RefineStoneRecipesTests.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - backend/EndlessBattle.Application/Content/IGameContent.cs
  - backend/EndlessBattle.Tests/TestContent/recipes.json
-->

---
### Requirement: Refine stone recipe list

`GET /api/forge/stone-recipes` SHALL list every refine stone recipe in the order "Refine stone recipes" gives, each entry in the shape of a recipe list entry (see "Recipe list"): `resultCategory` is the refine stone category, `result.refine` carries the result stone's data, `successRate` and `costPerAttempt` are the recipe's, `requiredMission` is null, and each material carries its `sources` for this character.

#### Scenario: A combination recipe in the list

- **WHEN** the player requests the list and `stone-combine-sun-2` makes a level 2 stone of kind 8 from `white-2` and `yellow-2`
- **THEN** that entry has `resultItemId` `sun-2`, `resultQuantity` 1, two materials with quantity 1, `successRate` 90, `costPerAttempt` 200, a null `requiredMission`, and `result.refine` with `level` 2 and `kind` 8

#### Scenario: A merge recipe in the list

- **WHEN** the player requests the list and `white-2` has a merge recipe
- **THEN** the entry `stone-merge-white-2` has one material `white-1` with quantity 2, `successRate` 100 and `costPerAttempt` 0

<!-- @trace
source: refine-stone-recipes
updated: 2026-12-26
code:
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/World/ItemSourcesTests.cs
  - backend/content/recipes.json
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Application/Forge/ForgeListService.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - backend/EndlessBattle.Domain/Forge/RefineStoneRecipes.cs
  - backend/EndlessBattle.Domain/World/ItemSources.cs
  - backend/EndlessBattle.Tests/Domain/Forge/SynthesisTests.cs
  - backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs
  - backend/EndlessBattle.Domain/Items/Recipe.cs
  - backend/EndlessBattle.Tests/Infrastructure/RefineStoneRecipeContentTests.cs
  - backend/EndlessBattle.Tests/Api/ForgeSourcesEndpointsTests.cs
  - backend/EndlessBattle.Domain/Forge/Synthesis.cs
  - DESIGN.md
  - backend/EndlessBattle.Tests/Domain/Forge/RefineStoneRecipesTests.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - backend/EndlessBattle.Application/Content/IGameContent.cs
  - backend/EndlessBattle.Tests/TestContent/recipes.json
-->

---
### Requirement: Magic stone kinds

A magic stone MAY have a kind, one of `strength`, `intelligence`, `agility`, `spirit`, `physicalAttack`, `magicAttack`, `physicalArmor`, `magicArmor` and `maxHealthPoints`: the one stat it adds. A stone with a kind SHALL be a fixed stone whose fixed bonus adds that stat and no other. The game content SHALL refuse to load when a stone's kind is not one of the nine, when a stone with a kind is random, or when its fixed bonus is zero for that stat or adds another stat; the error SHALL name the item id.

The inventory and forge responses SHALL carry the kind of every magic stone, in the bag and in a socket, or null when it has none.

#### Scenario: A stone of a kind that adds another stat is refused

- **WHEN** the content has a stone of kind `strength` whose fixed bonus is `agility` 10
- **THEN** the content fails to load and the error names that item

#### Scenario: A random stone with a kind is refused

- **WHEN** the content has a random stone with kind `spirit`
- **THEN** the content fails to load and the error names that item

#### Scenario: The kind is in the responses

- **WHEN** the player reads the bag holding a stone of kind `magicArmor` and an item with a stone without a kind in hole 1
- **THEN** the bag's stone carries kind `magicArmor` and the socket's stone carries a null kind


<!-- @trace
source: magic-stone-simplification
updated: 2026-12-27
code:
  - backend/EndlessBattle.Tests/Domain/Battle/StatusAilmentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - frontend/src/ui/info/ItemTags.tsx
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - frontend/src/ui/info/DetailRow.tsx
  - frontend/src/ui/info/useInfoRoute.ts
  - scripts/smoke-compose.sh
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Domain/Progression/Rebirth.cs
  - frontend/src/game/infoItemPage.ts
  - backend/EndlessBattle.Application/Skills/EquippedSkills.cs
  - frontend/src/ui/theme.css
  - frontend/src/ui/info/JobDetail.tsx
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - backend/EndlessBattle.Application/World/InfoGuideService.cs
  - backend/EndlessBattle.Tests/Support/SkillCasters.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Application/World/InfoItemService.cs
  - frontend/src/ui/forge/testing.ts
  - frontend/src/api/adventureData.ts
  - frontend/src/ui/info/info.css
  - backend/content/world.json
  - backend/content/monsters.json
  - frontend/src/ui/info/GuideSection.tsx
  - frontend/src/ui/info/DetailTop.tsx
  - tools/content-sheet/src/testing/sampleContent.ts
  - frontend/src/api/infoData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Tests/Api/InfoMonsterEndpointsTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/ui/info/DetailSection.tsx
  - tools/content-sheet/src/tables.ts
  - backend/EndlessBattle.Tests/Api/InfoItemEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - frontend/src/game/forgeCards.ts
  - frontend/src/game/infoJobPage.ts
  - admin/src/content/items/itemsOfEveryShape.ts
  - backend/EndlessBattle.Tests/Domain/Battle/BattleEventTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/info/InfoTag.tsx
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - frontend/src/ui/info/DetailWindow.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - frontend/src/ui/info/ItemDetail.tsx
  - CLAUDE.md
  - backend/EndlessBattle.Domain/Equipment/EquipmentRules.cs
  - backend/content/items.json
  - frontend/src/game/infoJobs.ts
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Domain/World/ItemSources.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCooldownEventTests.cs
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetAlwaysActsTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyCleanseTests.cs
  - frontend/src/ui/info/classes.ts
  - frontend/src/ui/info/sex.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleGuaranteedStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleReflectTests.cs
  - frontend/src/ui/info/useReturnFocus.ts
  - frontend/src/ui/info/StarSwitch.tsx
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/info/JobSection.tsx
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StunnedCombatantTests.cs
  - admin/src/content/items/ItemConverter.ts
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetFallClearsEffectsTests.cs
  - backend/db/dml/V000000045__convert_magic_stones.sql
  - frontend/src/ui/info/SectionList.tsx
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - backend/content/recipes.json
  - frontend/src/ui/info/SectionStatus.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/OpeningRoundsTests.cs
  - frontend/src/api/infoGuideData.ts
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - frontend/src/game/infoGuidePage.ts
  - backend/EndlessBattle.Domain/Items/StoneKinds.cs
  - frontend/src/game/infoMonsterPage.ts
  - frontend/src/ui/App.tsx
  - frontend/src/game/jobPages.ts
  - frontend/src/ui/info/JobCard.tsx
  - frontend/src/ui/info/SegmentedSwitch.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Application/Inventory/HealthPointsCap.cs
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - backend/EndlessBattle.Application/Jobs/InfoJobService.cs
  - frontend/src/game/inventory.ts
  - frontend/src/ui/info/PhrasedText.tsx
  - frontend/src/game/infoItems.ts
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Support/CombatantStates.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Application/World/InfoWorld.cs
  - frontend/src/ui/adventure/AdventureStatus.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - frontend/src/ui/info/MonsterDetail.tsx
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/nginx.conf
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - frontend/src/api/infoItemData.ts
  - frontend/src/ui/info/InfoPage.tsx
  - frontend/src/ui/info/ItemSection.tsx
  - frontend/src/ui/info/MonsterSection.tsx
  - frontend/src/ui/info/SkillRow.tsx
  - admin/src/content/items/ItemVo.ts
  - backend/EndlessBattle.Tests/Api/InfoGuideEndpointsTests.cs
  - frontend/src/ui/info/InfoHeader.tsx
  - backend/EndlessBattle.Application/Admin/Content/ItemStoneKindCheck.cs
  - backend/EndlessBattle.Application/Inventory/EquipmentBonusLoader.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Forge/SocketTests.cs
  - frontend/src/api/schema.ts
  - frontend/src/ui/info/InfoWindow.tsx
  - frontend/src/ui/info/GrowthTable.tsx
  - backend/EndlessBattle.Domain/Adventure/DropRoller.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - frontend/src/ui/info/JobArt.tsx
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/api/infoMonsterData.ts
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - frontend/src/game/infoMonsters.ts
  - backend/EndlessBattle.Domain/Items/SocketBonus.cs
  - admin/src/content/items/ItemFormModal.tsx
  - admin/src/content/items/itemFormValues.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - backend/EndlessBattle.Application/World/InfoMonsterService.cs
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - frontend/src/ui/info/GuideBlocks.tsx
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Domain/Forge/Socket.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - frontend/src/ui/adventure/SkillEffects.stories.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - frontend/src/ui/adventure/AdventureStatus.css
  - frontend/src/ui/info/SkillEntry.tsx
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - frontend/src/ui/info/useSectionData.ts
  - frontend/src/game/infoPath.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/ui/info/FilterPanel.tsx
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - frontend/src/motion/timings.ts
  - frontend/src/ui/info/UnderlineTabs.tsx
  - frontend/src/game/infoGuide.ts
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
tests:
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/bag/BagInactiveMarks.test.tsx
  - frontend/src/game/infoJobPage.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/game/stageEffects.test.ts
  - frontend/src/ui/info/GuideSection.test.tsx
  - frontend/src/game/infoPath.test.ts
  - frontend/src/game/infoGuidePage.test.ts
  - frontend/src/ui/info/InfoPage.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/api/infoGuideData.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/game/infoMonsterPage.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/ui/info/ItemSection.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/petPose.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/ui/info/MonsterSection.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/infoMonsterData.test.ts
  - frontend/src/api/infoData.test.ts
  - frontend/src/game/battlePlayback.test.ts
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/game/skillEffects.test.ts
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/api/infoItemData.test.ts
-->

---
### Requirement: A fixed stone's bonus follows the content

The bonus of a socketed fixed stone SHALL be the fixed bonus the game content gives that stone now, wherever the bonus is used: the item's bonus, the character's battle values and the socket in the inventory and forge responses. Changing a fixed stone's bonus in the content SHALL change it on every item that already holds the stone, without socketing again. The bonus of a socketed random stone SHALL stay the bonus rolled when it was socketed. A socket whose stone is not in the content SHALL add nothing and SHALL NOT make the inventory unreadable.

#### Scenario: A stone changed after socketing

- **GIVEN** a sword with a fixed stone socketed while the content gave it attack +10
- **WHEN** the content gives that stone attack +25 and the character's battle values are computed
- **THEN** the stone adds attack 25 and the inventory response shows the socket with attack +25

#### Scenario: A random stone keeps its roll

- **GIVEN** a random stone socketed with a rolled strength of 31
- **WHEN** the content's range for that stone changes
- **THEN** the socket still adds strength 31

#### Scenario: A stone missing from the content

- **WHEN** an item holds a stone whose item id the content no longer has
- **THEN** the inventory loads, and that socket adds nothing

<!-- @trace
source: magic-stone-simplification
updated: 2026-12-27
code:
  - backend/EndlessBattle.Tests/Domain/Battle/StatusAilmentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - frontend/src/ui/info/ItemTags.tsx
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - frontend/src/ui/info/DetailRow.tsx
  - frontend/src/ui/info/useInfoRoute.ts
  - scripts/smoke-compose.sh
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Domain/Progression/Rebirth.cs
  - frontend/src/game/infoItemPage.ts
  - backend/EndlessBattle.Application/Skills/EquippedSkills.cs
  - frontend/src/ui/theme.css
  - frontend/src/ui/info/JobDetail.tsx
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - backend/EndlessBattle.Application/World/InfoGuideService.cs
  - backend/EndlessBattle.Tests/Support/SkillCasters.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Application/World/InfoItemService.cs
  - frontend/src/ui/forge/testing.ts
  - frontend/src/api/adventureData.ts
  - frontend/src/ui/info/info.css
  - backend/content/world.json
  - backend/content/monsters.json
  - frontend/src/ui/info/GuideSection.tsx
  - frontend/src/ui/info/DetailTop.tsx
  - tools/content-sheet/src/testing/sampleContent.ts
  - frontend/src/api/infoData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Tests/Api/InfoMonsterEndpointsTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/ui/info/DetailSection.tsx
  - tools/content-sheet/src/tables.ts
  - backend/EndlessBattle.Tests/Api/InfoItemEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - frontend/src/game/forgeCards.ts
  - frontend/src/game/infoJobPage.ts
  - admin/src/content/items/itemsOfEveryShape.ts
  - backend/EndlessBattle.Tests/Domain/Battle/BattleEventTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/info/InfoTag.tsx
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - frontend/src/ui/info/DetailWindow.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - frontend/src/ui/info/ItemDetail.tsx
  - CLAUDE.md
  - backend/EndlessBattle.Domain/Equipment/EquipmentRules.cs
  - backend/content/items.json
  - frontend/src/game/infoJobs.ts
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Domain/World/ItemSources.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCooldownEventTests.cs
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetAlwaysActsTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyCleanseTests.cs
  - frontend/src/ui/info/classes.ts
  - frontend/src/ui/info/sex.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleGuaranteedStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleReflectTests.cs
  - frontend/src/ui/info/useReturnFocus.ts
  - frontend/src/ui/info/StarSwitch.tsx
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/info/JobSection.tsx
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StunnedCombatantTests.cs
  - admin/src/content/items/ItemConverter.ts
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetFallClearsEffectsTests.cs
  - backend/db/dml/V000000045__convert_magic_stones.sql
  - frontend/src/ui/info/SectionList.tsx
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - backend/content/recipes.json
  - frontend/src/ui/info/SectionStatus.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/OpeningRoundsTests.cs
  - frontend/src/api/infoGuideData.ts
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - frontend/src/game/infoGuidePage.ts
  - backend/EndlessBattle.Domain/Items/StoneKinds.cs
  - frontend/src/game/infoMonsterPage.ts
  - frontend/src/ui/App.tsx
  - frontend/src/game/jobPages.ts
  - frontend/src/ui/info/JobCard.tsx
  - frontend/src/ui/info/SegmentedSwitch.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Application/Inventory/HealthPointsCap.cs
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - backend/EndlessBattle.Application/Jobs/InfoJobService.cs
  - frontend/src/game/inventory.ts
  - frontend/src/ui/info/PhrasedText.tsx
  - frontend/src/game/infoItems.ts
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Support/CombatantStates.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Application/World/InfoWorld.cs
  - frontend/src/ui/adventure/AdventureStatus.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - frontend/src/ui/info/MonsterDetail.tsx
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/nginx.conf
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - frontend/src/api/infoItemData.ts
  - frontend/src/ui/info/InfoPage.tsx
  - frontend/src/ui/info/ItemSection.tsx
  - frontend/src/ui/info/MonsterSection.tsx
  - frontend/src/ui/info/SkillRow.tsx
  - admin/src/content/items/ItemVo.ts
  - backend/EndlessBattle.Tests/Api/InfoGuideEndpointsTests.cs
  - frontend/src/ui/info/InfoHeader.tsx
  - backend/EndlessBattle.Application/Admin/Content/ItemStoneKindCheck.cs
  - backend/EndlessBattle.Application/Inventory/EquipmentBonusLoader.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Forge/SocketTests.cs
  - frontend/src/api/schema.ts
  - frontend/src/ui/info/InfoWindow.tsx
  - frontend/src/ui/info/GrowthTable.tsx
  - backend/EndlessBattle.Domain/Adventure/DropRoller.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - frontend/src/ui/info/JobArt.tsx
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/api/infoMonsterData.ts
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - frontend/src/game/infoMonsters.ts
  - backend/EndlessBattle.Domain/Items/SocketBonus.cs
  - admin/src/content/items/ItemFormModal.tsx
  - admin/src/content/items/itemFormValues.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - backend/EndlessBattle.Application/World/InfoMonsterService.cs
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - frontend/src/ui/info/GuideBlocks.tsx
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Domain/Forge/Socket.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - frontend/src/ui/adventure/SkillEffects.stories.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - frontend/src/ui/adventure/AdventureStatus.css
  - frontend/src/ui/info/SkillEntry.tsx
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - frontend/src/ui/info/useSectionData.ts
  - frontend/src/game/infoPath.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/ui/info/FilterPanel.tsx
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - frontend/src/motion/timings.ts
  - frontend/src/ui/info/UnderlineTabs.tsx
  - frontend/src/game/infoGuide.ts
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
tests:
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/bag/BagInactiveMarks.test.tsx
  - frontend/src/game/infoJobPage.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/game/stageEffects.test.ts
  - frontend/src/ui/info/GuideSection.test.tsx
  - frontend/src/game/infoPath.test.ts
  - frontend/src/game/infoGuidePage.test.ts
  - frontend/src/ui/info/InfoPage.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/api/infoGuideData.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/game/infoMonsterPage.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/ui/info/ItemSection.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/petPose.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/ui/info/MonsterSection.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/infoMonsterData.test.ts
  - frontend/src/api/infoData.test.ts
  - frontend/src/game/battlePlayback.test.ts
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/game/skillEffects.test.ts
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/api/infoItemData.test.ts
-->