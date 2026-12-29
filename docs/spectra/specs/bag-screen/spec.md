# bag-screen Specification

## Purpose

Defines the bag screen opened from the town gate: the equipment doll, stats panel with previews, category tags and item grid with expansion, sorting, item details with their actions, sale and expansion dialogs, notices, loading states and layout across stage heights.

## Requirements

### Requirement: Entering and leaving the bag screen

Clicking "背包" at the town gate SHALL open the bag screen at its entrance with a circular reveal centred at (311, 255) on the stage; `城鎮` at the top left of the entrance SHALL close it back into the same point and show the town at the gate segment with the latest character the bag screen holds.

#### Scenario: Open and return

- **WHEN** the player clicks "背包" at the gate, chooses `背包`, sells an item, presses `返回` and then `城鎮`
- **THEN** the entrance was shown first, and the town is shown at the gate with the money after the sale


<!-- @trace
source: bag-talk-screen
updated: 2026-12-28
code:
  - frontend/src/game/inventory.ts
  - frontend/src/ui/bag/PickListPanel.tsx
  - frontend/src/ui/kit/Button.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/bag/useScrollHints.ts
  - frontend/src/ui/bag/GainedShowcase.tsx
  - frontend/src/ui/bag/LevelUpCard.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/bag/InactiveEquipmentCard.tsx
  - frontend/src/game/bagStats.ts
  - frontend/src/ui/bag/BatchSaleBar.tsx
  - frontend/src/ui/bag/SortSlip.tsx
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/BatchBar.tsx
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/StatsPanel.tsx
  - frontend/src/ui/kit/StatLines.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - docs/art/prompts/demo/PetEggs.md
  - frontend/src/ui/kit/StatLines.stories.tsx
  - frontend/src/game/bagCard.ts
  - frontend/src/ui/bag/DetailActions.tsx
  - frontend/src/game/inactiveConfirm.ts
  - frontend/src/ui/kit/RoundButton.tsx
  - frontend/src/ui/bag/BagTalkLayer.tsx
  - frontend/src/ui/bag/ExpansionCard.css
  - frontend/src/ui/kit/StatTag.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/game/equipmentStats.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - frontend/src/ui/bag/CardSection.tsx
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/ui/bag/BagPage.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/shop/shopScreenTesting.tsx
  - frontend/src/ui/kit/RoundButton.stories.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/bag/SortButton.tsx
  - frontend/src/ui/ContentImage.tsx
  - frontend/src/ui/bag/Difference.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/ui/bag/BagItemPicture.tsx
  - frontend/src/ui/bag/ExpansionCard.tsx
  - frontend/src/ui/bag/CategoryTabs.tsx
  - frontend/src/ui/bag/BagDialog.tsx
  - frontend/src/assets/shop/item-frame.webp
  - frontend/src/ui/bag/EquipmentStats.tsx
  - frontend/src/ui/bag/bagScreenTesting.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/items/ItemTags.tsx
  - frontend/src/ui/bag/BatchCell.tsx
  - frontend/src/ui/bag/ItemCard.tsx
  - frontend/src/assets/content-manifest.json
  - frontend/src/ui/bag/testing.ts
  - frontend/src/assets/bag/tag.webp
  - frontend/src/ui/kit/PictureFrame.tsx
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/api/inventoryData.ts
  - docs/art/README.md
  - docs/art/prompts/demo/README.md
  - frontend/src/game/bagPlaces.ts
  - frontend/src/ui/bag/BagCell.tsx
  - frontend/src/assets/bag/tray-wood.webp
  - frontend/src/game/bagTalk.ts
  - frontend/src/ui/bag/SaleDialog.tsx
  - frontend/src/game/bag.ts
  - frontend/src/ui/bag/ChestResultPopup.tsx
  - frontend/src/ui/bag/GainedShowcase.css
  - frontend/src/ui/bag/BagGrid.tsx
  - frontend/src/ui/bag/BatchSaleCard.tsx
  - frontend/src/ui/bag/BatchSaleDialog.tsx
  - frontend/src/ui/bag/characterReads.ts
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/bag/CardRow.tsx
  - frontend/src/ui/bag/SaleCard.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/bag/ExpansionDialog.tsx
  - frontend/src/ui/kit/classes.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/api/schema.ts
  - frontend/src/ui/bag/BagScreen.css
tests:
  - frontend/src/ui/bag/BagInactiveMarks.test.tsx
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/ui/bag/characterReads.test.ts
  - frontend/src/ui/bag/BagBatchSale.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/bag/BagUse.test.tsx
  - frontend/src/ui/bag/useScrollHints.test.tsx
  - frontend/src/game/buffs.test.ts
  - frontend/src/game/bagPlaces.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/kit/StatLines.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/kit/Button.test.tsx
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/ui/bag/PickListPanel.test.tsx
  - frontend/src/test/talkScreen.tsx
  - frontend/src/ui/bag/BagInactiveConfirm.test.tsx
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/test/apiDto.ts
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/ui/bag/BagPage.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/bag/BagExpansion.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/shop/ShopGoods.test.tsx
  - frontend/src/game/bagCard.test.ts
-->

---
### Requirement: Loading the bag screen

On opening, the bag screen SHALL load the inventory and the character. Until both have arrived the money SHALL show `—` and the entrance and its options SHALL be usable; the equipment page SHALL show `—` for every value of the stats block and seven blank placeholder rows that cannot be pressed, and the bag page SHALL show 12 empty cells without the expansion cell, with the sort button and `批次賣出` not pressable. A pick list cannot be reached while loading.

When either request fails, the bag screen SHALL NOT show the shared load failure popup: whatever place the player is at, the character SHALL say it in a talk step with the failure result `讀取失敗`, the line `奇怪，我的背包打不開……` and the options `再試一次` (primary) and `回城鎮`, while what lies behind keeps its loading look. `再試一次` SHALL close the talk step and load both again, showing the place the player was at once they arrive; when that load fails the talk step SHALL be shown again. `回城鎮` SHALL leave the bag screen for the town the same way the back control does at the entrance.

#### Scenario: The entrance is usable while loading

- **WHEN** the bag screen is opened and the inventory has not arrived
- **THEN** the money reads `—`, and choosing `裝備` shows the equipment page with seven placeholder rows and `—` for 力量

#### Scenario: The bag page while loading

- **WHEN** the player chooses `背包` before the inventory has arrived
- **THEN** the grid shows 12 empty cells and no expansion cell, and once the inventory arrives it shows the items of the 武器 category

#### Scenario: Load failure and retry

- **WHEN** the inventory request fails and the player presses `再試一次` and the second load succeeds
- **THEN** the failure `讀取失敗` was spoken with `奇怪，我的背包打不開……` and no popup, and after the retry the place the player was at is shown with its content

#### Scenario: Retry fails again

- **WHEN** the player presses `再試一次` and the load fails again
- **THEN** the same talk step is shown again

#### Scenario: Leaving after a failed load

- **WHEN** the load fails while the player is on the equipment page and the player chooses `回城鎮`
- **THEN** the town is shown at the gate


<!-- @trace
source: bag-talk-screen
updated: 2026-12-28
code:
  - frontend/src/game/inventory.ts
  - frontend/src/ui/bag/PickListPanel.tsx
  - frontend/src/ui/kit/Button.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/bag/useScrollHints.ts
  - frontend/src/ui/bag/GainedShowcase.tsx
  - frontend/src/ui/bag/LevelUpCard.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/bag/InactiveEquipmentCard.tsx
  - frontend/src/game/bagStats.ts
  - frontend/src/ui/bag/BatchSaleBar.tsx
  - frontend/src/ui/bag/SortSlip.tsx
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/BatchBar.tsx
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/StatsPanel.tsx
  - frontend/src/ui/kit/StatLines.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - docs/art/prompts/demo/PetEggs.md
  - frontend/src/ui/kit/StatLines.stories.tsx
  - frontend/src/game/bagCard.ts
  - frontend/src/ui/bag/DetailActions.tsx
  - frontend/src/game/inactiveConfirm.ts
  - frontend/src/ui/kit/RoundButton.tsx
  - frontend/src/ui/bag/BagTalkLayer.tsx
  - frontend/src/ui/bag/ExpansionCard.css
  - frontend/src/ui/kit/StatTag.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/game/equipmentStats.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - frontend/src/ui/bag/CardSection.tsx
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/ui/bag/BagPage.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/shop/shopScreenTesting.tsx
  - frontend/src/ui/kit/RoundButton.stories.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/bag/SortButton.tsx
  - frontend/src/ui/ContentImage.tsx
  - frontend/src/ui/bag/Difference.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/ui/bag/BagItemPicture.tsx
  - frontend/src/ui/bag/ExpansionCard.tsx
  - frontend/src/ui/bag/CategoryTabs.tsx
  - frontend/src/ui/bag/BagDialog.tsx
  - frontend/src/assets/shop/item-frame.webp
  - frontend/src/ui/bag/EquipmentStats.tsx
  - frontend/src/ui/bag/bagScreenTesting.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/items/ItemTags.tsx
  - frontend/src/ui/bag/BatchCell.tsx
  - frontend/src/ui/bag/ItemCard.tsx
  - frontend/src/assets/content-manifest.json
  - frontend/src/ui/bag/testing.ts
  - frontend/src/assets/bag/tag.webp
  - frontend/src/ui/kit/PictureFrame.tsx
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/api/inventoryData.ts
  - docs/art/README.md
  - docs/art/prompts/demo/README.md
  - frontend/src/game/bagPlaces.ts
  - frontend/src/ui/bag/BagCell.tsx
  - frontend/src/assets/bag/tray-wood.webp
  - frontend/src/game/bagTalk.ts
  - frontend/src/ui/bag/SaleDialog.tsx
  - frontend/src/game/bag.ts
  - frontend/src/ui/bag/ChestResultPopup.tsx
  - frontend/src/ui/bag/GainedShowcase.css
  - frontend/src/ui/bag/BagGrid.tsx
  - frontend/src/ui/bag/BatchSaleCard.tsx
  - frontend/src/ui/bag/BatchSaleDialog.tsx
  - frontend/src/ui/bag/characterReads.ts
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/bag/CardRow.tsx
  - frontend/src/ui/bag/SaleCard.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/bag/ExpansionDialog.tsx
  - frontend/src/ui/kit/classes.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/api/schema.ts
  - frontend/src/ui/bag/BagScreen.css
tests:
  - frontend/src/ui/bag/BagInactiveMarks.test.tsx
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/ui/bag/characterReads.test.ts
  - frontend/src/ui/bag/BagBatchSale.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/bag/BagUse.test.tsx
  - frontend/src/ui/bag/useScrollHints.test.tsx
  - frontend/src/game/buffs.test.ts
  - frontend/src/game/bagPlaces.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/kit/StatLines.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/kit/Button.test.tsx
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/ui/bag/PickListPanel.test.tsx
  - frontend/src/test/talkScreen.tsx
  - frontend/src/ui/bag/BagInactiveConfirm.test.tsx
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/test/apiDto.ts
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/ui/bag/BagPage.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/bag/BagExpansion.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/shop/ShopGoods.test.tsx
  - frontend/src/game/bagCard.test.ts
-->

---
### Requirement: Sorting

The bag page's title row and a pick list's title SHALL each carry a sort button that shows the current sort and its direction; pressing it SHALL open the sort menu, in which the current sort is ticked and carries its direction arrow. The sort menu SHALL offer, for Weapon: 種類, 取得順序, 物理攻擊, 魔法攻擊; for Head, Body, Hand and Foot: 種類, 取得順序, 物理護甲, 魔法護甲; for Accessory: 種類, 取得順序, 物理攻擊, 魔法攻擊, 物理護甲, 魔法護甲; for the other six categories: 種類, 取得順序, 數量. 種類 SHALL order by content order and then higher refine level first; 取得順序 by inventory id ascending; 物理攻擊, 魔法攻擊, 物理護甲 and 魔法護甲 by the item's bonus plus refine bonus plus socketed stones, higher first; 數量 by quantity, larger first; ties SHALL follow 種類. Choosing the current sort again SHALL toggle between ascending and descending, which reverses only the main key; choosing another sort SHALL select it ascending. Each category SHALL remember its own sort and direction in the browser's local storage; the default is 種類 ascending, also when the storage cannot be read. A pick list SHALL use and change the sort, direction and remembered preference of its slot's bag category.

#### Scenario: Toggle direction

- **WHEN** the player chooses 物理攻擊 for weapons and then chooses 物理攻擊 again
- **THEN** weapons with lower attack come first, and weapons with equal attack keep content order

##### Example: weapon order

| Weapons (content order, attack) | Sort | Order shown |
| --- | --- | --- |
| A (1, 8), B (2, 12), C (3, 8) | 物理攻擊 | B, A, C |
| A (1, 8), B (2, 12), C (3, 8) | 物理攻擊 descending | A, C, B |
| A (1, 8), B (2, 12), C (3, 8) | 種類 descending | C, B, A |

#### Scenario: Sort remembered per category

- **WHEN** the player sorts weapons by 物理攻擊, leaves the bag screen and opens it again
- **THEN** weapons are sorted by 物理攻擊 and consumables by 種類

#### Scenario: The pick list shares the bag's sort

- **WHEN** the player sorts weapons by 物理攻擊 on the bag page and then opens the 武器 pick list
- **THEN** the pick list's sort button reads 物理攻擊 and its rows are in that order, and choosing 取得順序 there also changes the bag page's weapon order


<!-- @trace
source: potions-by-kind
updated: 2026-12-29
code:
  - frontend/src/ui/adventure/LocationBar.tsx
  - frontend/src/ui/adventure/HeroTalk.tsx
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleOutcome.cs
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/assets/adventure/sub-place-card-selected.webp
  - frontend/src/ui/adventure/AdventureScreen.css
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/ui/adventure/AdventureLog.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - backend/EndlessBattle.Domain/Items/InventoryRules.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - frontend/src/ui/town/useBonuses.ts
  - frontend/src/ui/kit/ProgressBar.tsx
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/kit/SegmentedControl.stories.tsx
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/game/bag.ts
  - frontend/src/game/world.ts
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - frontend/src/game/adventureTalk.ts
  - frontend/src/game/inn.ts
  - backend/EndlessBattle.Domain/Characters/AdventureSettings.cs
  - frontend/src/ui/adventure/AdventureBonuses.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleSnapshotTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - frontend/src/ui/adventure/LiberationSlip.css
  - frontend/src/ui/kit/classes.ts
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Application/Adventure/PotionListService.cs
  - frontend/src/game/bagCard.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/AdventurePotionsTests.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Api/Errors/RequestErrors.cs
  - frontend/src/ui/adventure/AdventureSheet.css
  - frontend/src/api/characterData.ts
  - frontend/src/game/skills.ts
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - frontend/src/assets/adventure/sub-place-card.webp
  - frontend/src/ui/adventure/AdventureSettings.css
  - frontend/src/ui/adventure/MapPin.tsx
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/town/TownScreen.tsx
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureFight.cs
  - backend/EndlessBattle.Tests/Api/BattleSimulationEndpointsTests.cs
  - frontend/src/game/infoGuidePage.ts
  - frontend/src/game/bagTalk.ts
  - frontend/src/ui/adventure/AwayLevelUpCard.tsx
  - frontend/src/ui/adventure/useFailureTalk.ts
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/assets/adventure/ribbon.webp
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - frontend/src/assets/adventure/map-table.webp
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterMagicDrainTests.cs
  - frontend/src/ui/bag/PickListPanel.tsx
  - frontend/src/ui/adventure/AdventureLog.css
  - backend/EndlessBattle.Domain/Battle/PotionRules.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterSkillPartsTests.cs
  - frontend/src/ui/adventure/TopLists.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleTimingTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - frontend/src/assets/adventure/map-tab.webp
  - backend/EndlessBattle.Tests/Support/TestPotions.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentSlot.cs
  - backend/EndlessBattle.Application/Adventure/SupplySlot.cs
  - frontend/src/ui/kit/Tabs.tsx
  - frontend/src/ui/adventure/useCapsule.ts
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/game/adventureSettings.ts
  - frontend/src/ui/kit/BottomPanel.tsx
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StunnedCombatantTests.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventurePotionsContracts.cs
  - backend/db/ddl/V000000046__add_character_potions.sql
  - frontend/src/ui/simulation/SimulationScreen.css
  - backend/EndlessBattle.Infrastructure/Persistence/EquipmentRepository.cs
  - backend/EndlessBattle.Application/Adventure/BagPotions.cs
  - backend/EndlessBattle.Domain/Equipment/Loadout.cs
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - frontend/src/game/worldMap.ts
  - frontend/src/ui/adventure/AdventureSettings.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/ui/adventure/MissionPlaque.css
  - frontend/src/assets/adventure/map-tab-selected.webp
  - backend/EndlessBattle.Tests/Support/InMemoryEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/AdventureSettingsTests.cs
  - frontend/src/game/inventory.ts
  - frontend/src/ui/adventure/MapStars.tsx
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Api/RequestErrorsTests.cs
  - frontend/src/ui/adventure/PlacePanel.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterPhysicalStrikeTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Application/Adventure/BattleSimulationService.cs
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - frontend/src/ui/kit/BottomPanel.stories.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - frontend/src/assets/adventure/gear-base.webp
  - frontend/src/ui/shop/testing.ts
  - frontend/src/game/skillPage.ts
  - frontend/src/api/client.ts
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - frontend/src/ui/adventure/AdventureSkillRail.css
  - frontend/src/assets/adventure/gear.webp
  - frontend/src/ui/kit/SegmentedControl.tsx
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - frontend/src/ui/adventure/LiberationPanel.tsx
  - backend/EndlessBattle.Application/Inventory/IEquipmentRepository.cs
  - frontend/src/ui/adventure/AdventureSkillPage.tsx
  - frontend/src/ui/kit/PanelButton.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.css
  - frontend/src/ui/adventure/AwayCard.tsx
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - frontend/src/game/adventureScreen.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureStatus.tsx
  - frontend/src/game/inactiveConfirm.ts
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - frontend/src/ui/adventure/AdventureStatus.css
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - frontend/src/ui/adventure/Capsule.tsx
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - frontend/src/ui/town/TownBonuses.tsx
  - backend/EndlessBattle.Application/Inventory/BagReader.cs
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureMap.tsx
  - frontend/src/ui/bag/testing.ts
  - frontend/src/game/settings.ts
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/adventure/AdventureSheet.tsx
  - frontend/src/ui/kit/Panel.tsx
tests:
  - frontend/src/game/bagCard.test.ts
  - frontend/src/game/world.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/game/adventureSettings.test.ts
  - frontend/src/game/inn.test.ts
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/kit/BottomPanel.test.tsx
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/game/adventureScreen.test.ts
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/ui/adventure/AdventureSkillPage.test.tsx
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/game/worldMap.test.ts
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/ui/temple/ChangingJob.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/adventure/Liberation.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/game/settings.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/skillPage.test.ts
  - frontend/src/ui/kit/SegmentedControl.test.tsx
-->

---
### Requirement: Rating bonuses on items are listed by name

Wherever an item's bonuses are listed (the bag's equipment rows, pick list rows, item card and socket rows, the shop's goods rows and purchase confirmation, the forge's lists and result popups), a battle rating bonus SHALL be listed like the other bonuses, after them, with these names: 命中, 迴避, 物理暴擊, 魔法暴擊, 物理暴擊抵抗, 魔法暴擊抵抗, 魔法抵抗 and 異常狀態抵抗. A rating bonus of 0 SHALL NOT be listed. The difference shown beside a bonus on the bag's item card and on the shop's purchase confirmation SHALL have thousands separators.

#### Scenario: A ring with a rating bonus

- **WHEN** the bag shows the card of an item whose bonus is agility 2 and status resistance 25
- **THEN** its bonus lines are `敏捷` `+2` and `異常狀態抵抗` `+25`, in that order

#### Scenario: Items without rating bonuses are unchanged

- **WHEN** the bag shows the card of an item whose rating bonuses are all 0
- **THEN** no rating line is shown

#### Scenario: A four-digit difference

- **WHEN** the card of an item shows a bonus that is 1200 higher than the equipped item's
- **THEN** the difference reads `▲1,200`


<!-- @trace
source: bag-talk-screen
updated: 2026-12-28
code:
  - frontend/src/game/inventory.ts
  - frontend/src/ui/bag/PickListPanel.tsx
  - frontend/src/ui/kit/Button.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/bag/useScrollHints.ts
  - frontend/src/ui/bag/GainedShowcase.tsx
  - frontend/src/ui/bag/LevelUpCard.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/bag/InactiveEquipmentCard.tsx
  - frontend/src/game/bagStats.ts
  - frontend/src/ui/bag/BatchSaleBar.tsx
  - frontend/src/ui/bag/SortSlip.tsx
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/BatchBar.tsx
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/StatsPanel.tsx
  - frontend/src/ui/kit/StatLines.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - docs/art/prompts/demo/PetEggs.md
  - frontend/src/ui/kit/StatLines.stories.tsx
  - frontend/src/game/bagCard.ts
  - frontend/src/ui/bag/DetailActions.tsx
  - frontend/src/game/inactiveConfirm.ts
  - frontend/src/ui/kit/RoundButton.tsx
  - frontend/src/ui/bag/BagTalkLayer.tsx
  - frontend/src/ui/bag/ExpansionCard.css
  - frontend/src/ui/kit/StatTag.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/game/equipmentStats.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - frontend/src/ui/bag/CardSection.tsx
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/ui/bag/BagPage.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/shop/shopScreenTesting.tsx
  - frontend/src/ui/kit/RoundButton.stories.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/bag/SortButton.tsx
  - frontend/src/ui/ContentImage.tsx
  - frontend/src/ui/bag/Difference.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/ui/bag/BagItemPicture.tsx
  - frontend/src/ui/bag/ExpansionCard.tsx
  - frontend/src/ui/bag/CategoryTabs.tsx
  - frontend/src/ui/bag/BagDialog.tsx
  - frontend/src/assets/shop/item-frame.webp
  - frontend/src/ui/bag/EquipmentStats.tsx
  - frontend/src/ui/bag/bagScreenTesting.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/items/ItemTags.tsx
  - frontend/src/ui/bag/BatchCell.tsx
  - frontend/src/ui/bag/ItemCard.tsx
  - frontend/src/assets/content-manifest.json
  - frontend/src/ui/bag/testing.ts
  - frontend/src/assets/bag/tag.webp
  - frontend/src/ui/kit/PictureFrame.tsx
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/api/inventoryData.ts
  - docs/art/README.md
  - docs/art/prompts/demo/README.md
  - frontend/src/game/bagPlaces.ts
  - frontend/src/ui/bag/BagCell.tsx
  - frontend/src/assets/bag/tray-wood.webp
  - frontend/src/game/bagTalk.ts
  - frontend/src/ui/bag/SaleDialog.tsx
  - frontend/src/game/bag.ts
  - frontend/src/ui/bag/ChestResultPopup.tsx
  - frontend/src/ui/bag/GainedShowcase.css
  - frontend/src/ui/bag/BagGrid.tsx
  - frontend/src/ui/bag/BatchSaleCard.tsx
  - frontend/src/ui/bag/BatchSaleDialog.tsx
  - frontend/src/ui/bag/characterReads.ts
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/bag/CardRow.tsx
  - frontend/src/ui/bag/SaleCard.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/bag/ExpansionDialog.tsx
  - frontend/src/ui/kit/classes.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/api/schema.ts
  - frontend/src/ui/bag/BagScreen.css
tests:
  - frontend/src/ui/bag/BagInactiveMarks.test.tsx
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/ui/bag/characterReads.test.ts
  - frontend/src/ui/bag/BagBatchSale.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/bag/BagUse.test.tsx
  - frontend/src/ui/bag/useScrollHints.test.tsx
  - frontend/src/game/buffs.test.ts
  - frontend/src/game/bagPlaces.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/kit/StatLines.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/kit/Button.test.tsx
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/ui/bag/PickListPanel.test.tsx
  - frontend/src/test/talkScreen.tsx
  - frontend/src/ui/bag/BagInactiveConfirm.test.tsx
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/test/apiDto.ts
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/ui/bag/BagPage.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/bag/BagExpansion.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/shop/ShopGoods.test.tsx
  - frontend/src/game/bagCard.test.ts
-->

---
### Requirement: Inactive equipment is marked in the bag

A worn item whose `active` is false SHALL be marked on the equipment page: its row's picture frame in the inactive red, a `失效` tag beside its name, and its bonus tags struck through. In its slot's pick list the pinned row SHALL be tagged `失效` in place of `裝備中`. Its item card SHALL carry the warning result `失效中`, SHALL show its bonus lines, its sockets and its weapon skill struck through, and SHALL keep `卸下` as its first option. The bonus differences shown for a bag item that goes in the slot of an inactive item SHALL be measured against no bonus. Opening a card SHALL NOT mark, or add any text about, other items that would become inactive or active again; only the card's `換上之後` or `拿下來之後` values reflect them.

#### Scenario: Inactive boots on the equipment page

- **GIVEN** worn boots whose `active` is false, with evasion 120 and physical armor 3
- **WHEN** the equipment page is shown
- **THEN** the 腳部 row carries the `失效` tag and its tags `迴避 +120` and `物理護甲 +3` are struck through

#### Scenario: Card of an inactive weapon

- **GIVEN** a worn weapon whose `active` is false, with physical attack 30, one socketed stone and a weapon skill
- **WHEN** the player opens its card
- **THEN** the result line is the warning `失效中`, the line is `條件不夠，／它現在幫不上我。`, the bonus line, the stone and the weapon skill are struck through, and the first option is `卸下`

#### Scenario: Comparison against an inactive item

- **GIVEN** worn boots with physical armor 20 whose `active` is false, and boots in the bag with physical armor 15
- **WHEN** the player opens the bag boots' card
- **THEN** 物理護甲 shows a difference of `▲15`

#### Scenario: Opening a card marks nothing on other rows

- **GIVEN** a character with own agility 48 wearing an active ring with agility 5 and active boots that require agility 50
- **WHEN** the player opens the ring's card and presses `取消`
- **THEN** the 腳部 row of the equipment page is not marked


<!-- @trace
source: bag-talk-screen
updated: 2026-12-28
code:
  - frontend/src/game/inventory.ts
  - frontend/src/ui/bag/PickListPanel.tsx
  - frontend/src/ui/kit/Button.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/bag/useScrollHints.ts
  - frontend/src/ui/bag/GainedShowcase.tsx
  - frontend/src/ui/bag/LevelUpCard.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/bag/InactiveEquipmentCard.tsx
  - frontend/src/game/bagStats.ts
  - frontend/src/ui/bag/BatchSaleBar.tsx
  - frontend/src/ui/bag/SortSlip.tsx
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/BatchBar.tsx
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/StatsPanel.tsx
  - frontend/src/ui/kit/StatLines.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - docs/art/prompts/demo/PetEggs.md
  - frontend/src/ui/kit/StatLines.stories.tsx
  - frontend/src/game/bagCard.ts
  - frontend/src/ui/bag/DetailActions.tsx
  - frontend/src/game/inactiveConfirm.ts
  - frontend/src/ui/kit/RoundButton.tsx
  - frontend/src/ui/bag/BagTalkLayer.tsx
  - frontend/src/ui/bag/ExpansionCard.css
  - frontend/src/ui/kit/StatTag.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/game/equipmentStats.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - frontend/src/ui/bag/CardSection.tsx
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/ui/bag/BagPage.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/shop/shopScreenTesting.tsx
  - frontend/src/ui/kit/RoundButton.stories.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/bag/SortButton.tsx
  - frontend/src/ui/ContentImage.tsx
  - frontend/src/ui/bag/Difference.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/ui/bag/BagItemPicture.tsx
  - frontend/src/ui/bag/ExpansionCard.tsx
  - frontend/src/ui/bag/CategoryTabs.tsx
  - frontend/src/ui/bag/BagDialog.tsx
  - frontend/src/assets/shop/item-frame.webp
  - frontend/src/ui/bag/EquipmentStats.tsx
  - frontend/src/ui/bag/bagScreenTesting.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/items/ItemTags.tsx
  - frontend/src/ui/bag/BatchCell.tsx
  - frontend/src/ui/bag/ItemCard.tsx
  - frontend/src/assets/content-manifest.json
  - frontend/src/ui/bag/testing.ts
  - frontend/src/assets/bag/tag.webp
  - frontend/src/ui/kit/PictureFrame.tsx
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/api/inventoryData.ts
  - docs/art/README.md
  - docs/art/prompts/demo/README.md
  - frontend/src/game/bagPlaces.ts
  - frontend/src/ui/bag/BagCell.tsx
  - frontend/src/assets/bag/tray-wood.webp
  - frontend/src/game/bagTalk.ts
  - frontend/src/ui/bag/SaleDialog.tsx
  - frontend/src/game/bag.ts
  - frontend/src/ui/bag/ChestResultPopup.tsx
  - frontend/src/ui/bag/GainedShowcase.css
  - frontend/src/ui/bag/BagGrid.tsx
  - frontend/src/ui/bag/BatchSaleCard.tsx
  - frontend/src/ui/bag/BatchSaleDialog.tsx
  - frontend/src/ui/bag/characterReads.ts
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/bag/CardRow.tsx
  - frontend/src/ui/bag/SaleCard.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/bag/ExpansionDialog.tsx
  - frontend/src/ui/kit/classes.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/api/schema.ts
  - frontend/src/ui/bag/BagScreen.css
tests:
  - frontend/src/ui/bag/BagInactiveMarks.test.tsx
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/ui/bag/characterReads.test.ts
  - frontend/src/ui/bag/BagBatchSale.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/bag/BagUse.test.tsx
  - frontend/src/ui/bag/useScrollHints.test.tsx
  - frontend/src/game/buffs.test.ts
  - frontend/src/game/bagPlaces.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/kit/StatLines.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/kit/Button.test.tsx
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/ui/bag/PickListPanel.test.tsx
  - frontend/src/test/talkScreen.tsx
  - frontend/src/ui/bag/BagInactiveConfirm.test.tsx
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/test/apiDto.ts
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/ui/bag/BagPage.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/bag/BagExpansion.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/shop/ShopGoods.test.tsx
  - frontend/src/game/bagCard.test.ts
-->

---
### Requirement: Batch sale mode

The bag page's title row SHALL carry a `批次賣出` button. Pressing it SHALL enter batch sale mode, in which:

- the `＋` expansion cell is hidden;
- pressing a cell toggles its selection instead of opening the item card, and a stack is selected whole; a selected cell shows a tick in a circle at its top right;
- a cell whose item is a medal or has price 0 is dimmed and disabled;
- the selection is kept when the player changes category or sort order, and each category button shows the number of cells selected in that category when it is above 0;
- the button reads `全選` and selects every cell of the current category that can be sold and is not enhanced (refined, socketed or with added holes); when every such cell is already selected it reads `全不選` and clears the selection of the current category only; when the current category has no such cell it is disabled;
- a bar at the bottom of the panel shows `已選 N 件` where N is the total quantity (a stack of 23 counts 23), the total money as the sum over the selected cells of `floor(price × 0.5 × quantity)`, `取消` and `賣出`; `賣出` is disabled while nothing is selected.

`取消` on the bar SHALL leave batch sale mode and clear the selection, and so SHALL leaving the bag page with the back control. Selling one item from its item card SHALL keep working as before outside batch sale mode.

#### Scenario: Selecting cells across categories

- **GIVEN** the weapon category holds a wooden sword priced 15 and the consumable category holds 23 small potions priced 20
- **WHEN** the player enters batch sale mode, presses the wooden sword, switches to the consumable category and presses the small potions
- **THEN** the bar reads `已選 24 件` and 237 money, the weapon button shows 1 and the consumable button shows 1, and no item card opened

#### Scenario: Pressing a selected cell again

- **WHEN** the player presses the selected wooden sword again
- **THEN** its tick is gone and the bar reads `已選 23 件` and 230 money

#### Scenario: Select all skips enhanced equipment

- **GIVEN** the weapon category holds a wooden sword, a wooden bow and a steel sword refined to +2
- **WHEN** the player enters batch sale mode on the weapon category and presses `全選`
- **THEN** the wooden sword and the wooden bow are selected, the steel sword is not, and the button reads `全不選`

#### Scenario: Deselect all clears only the current category

- **GIVEN** the wooden sword and the wooden bow are selected in the weapon category and 23 small potions in the consumable category
- **WHEN** the player presses `全不選` on the weapon category
- **THEN** only the small potions remain selected and the bar reads `已選 23 件`

#### Scenario: Cells that cannot be selected

- **WHEN** the player enters batch sale mode and opens the medal category
- **THEN** every medal cell is disabled and `全選` is disabled

#### Scenario: Leaving the mode

- **WHEN** the player presses `取消` on the bar with two cells selected
- **THEN** the bag page is back to its normal state, no cell is selected and pressing a cell opens its item card

#### Scenario: Leaving the bag page ends the mode

- **WHEN** the player selects two cells in batch sale mode, presses `返回` and chooses `背包` again
- **THEN** the bag page is not in batch sale mode and no cell is selected


<!-- @trace
source: bag-talk-screen
updated: 2026-12-28
code:
  - frontend/src/game/inventory.ts
  - frontend/src/ui/bag/PickListPanel.tsx
  - frontend/src/ui/kit/Button.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/bag/useScrollHints.ts
  - frontend/src/ui/bag/GainedShowcase.tsx
  - frontend/src/ui/bag/LevelUpCard.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/bag/InactiveEquipmentCard.tsx
  - frontend/src/game/bagStats.ts
  - frontend/src/ui/bag/BatchSaleBar.tsx
  - frontend/src/ui/bag/SortSlip.tsx
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/BatchBar.tsx
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/StatsPanel.tsx
  - frontend/src/ui/kit/StatLines.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - docs/art/prompts/demo/PetEggs.md
  - frontend/src/ui/kit/StatLines.stories.tsx
  - frontend/src/game/bagCard.ts
  - frontend/src/ui/bag/DetailActions.tsx
  - frontend/src/game/inactiveConfirm.ts
  - frontend/src/ui/kit/RoundButton.tsx
  - frontend/src/ui/bag/BagTalkLayer.tsx
  - frontend/src/ui/bag/ExpansionCard.css
  - frontend/src/ui/kit/StatTag.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/game/equipmentStats.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - frontend/src/ui/bag/CardSection.tsx
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/ui/bag/BagPage.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/shop/shopScreenTesting.tsx
  - frontend/src/ui/kit/RoundButton.stories.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/bag/SortButton.tsx
  - frontend/src/ui/ContentImage.tsx
  - frontend/src/ui/bag/Difference.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/ui/bag/BagItemPicture.tsx
  - frontend/src/ui/bag/ExpansionCard.tsx
  - frontend/src/ui/bag/CategoryTabs.tsx
  - frontend/src/ui/bag/BagDialog.tsx
  - frontend/src/assets/shop/item-frame.webp
  - frontend/src/ui/bag/EquipmentStats.tsx
  - frontend/src/ui/bag/bagScreenTesting.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/items/ItemTags.tsx
  - frontend/src/ui/bag/BatchCell.tsx
  - frontend/src/ui/bag/ItemCard.tsx
  - frontend/src/assets/content-manifest.json
  - frontend/src/ui/bag/testing.ts
  - frontend/src/assets/bag/tag.webp
  - frontend/src/ui/kit/PictureFrame.tsx
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/api/inventoryData.ts
  - docs/art/README.md
  - docs/art/prompts/demo/README.md
  - frontend/src/game/bagPlaces.ts
  - frontend/src/ui/bag/BagCell.tsx
  - frontend/src/assets/bag/tray-wood.webp
  - frontend/src/game/bagTalk.ts
  - frontend/src/ui/bag/SaleDialog.tsx
  - frontend/src/game/bag.ts
  - frontend/src/ui/bag/ChestResultPopup.tsx
  - frontend/src/ui/bag/GainedShowcase.css
  - frontend/src/ui/bag/BagGrid.tsx
  - frontend/src/ui/bag/BatchSaleCard.tsx
  - frontend/src/ui/bag/BatchSaleDialog.tsx
  - frontend/src/ui/bag/characterReads.ts
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/bag/CardRow.tsx
  - frontend/src/ui/bag/SaleCard.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/bag/ExpansionDialog.tsx
  - frontend/src/ui/kit/classes.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/api/schema.ts
  - frontend/src/ui/bag/BagScreen.css
tests:
  - frontend/src/ui/bag/BagInactiveMarks.test.tsx
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/ui/bag/characterReads.test.ts
  - frontend/src/ui/bag/BagBatchSale.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/bag/BagUse.test.tsx
  - frontend/src/ui/bag/useScrollHints.test.tsx
  - frontend/src/game/buffs.test.ts
  - frontend/src/game/bagPlaces.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/kit/StatLines.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/kit/Button.test.tsx
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/ui/bag/PickListPanel.test.tsx
  - frontend/src/test/talkScreen.tsx
  - frontend/src/ui/bag/BagInactiveConfirm.test.tsx
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/test/apiDto.ts
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/ui/bag/BagPage.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/bag/BagExpansion.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/shop/ShopGoods.test.tsx
  - frontend/src/game/bagCard.test.ts
-->

---
### Requirement: Holes show the picture of the stone they hold

Wherever the game draws the holes of an item — the cells of the bag grid, the rows of the bag's equipment page and pick lists, the item card and its socket rows, the cells and the socket card of the forge, the forge result popups and the shop — an empty hole SHALL show the empty hole picture, and a hole holding a stone SHALL show the empty hole picture with the item picture of that stone (the item named by the socket's `stoneId`) centred over it at 104% of the hole picture's width and height. The stone picture SHALL be found and replaced by the item placeholder when missing, as every content picture is. The picture of a hole SHALL NOT depend on the bonus the stone rolled.

#### Scenario: Two stones of one kind and different levels

- **GIVEN** an item with two holes, one holding the level 1 stone of a kind and one holding the level 5 stone of the same kind
- **WHEN** its cell is shown in the bag grid
- **THEN** each hole shows the empty hole picture under the picture of its own stone, and the two holes differ

#### Scenario: A hole and its stone in the bag

- **GIVEN** a stone lying in the bag and another of the same item socketed in an equipment
- **WHEN** the visitor compares the stone's cell with the hole
- **THEN** both show the same item picture

#### Scenario: A stone without a picture

- **WHEN** the picture of the stone in a hole is missing or fails to load
- **THEN** the hole shows the empty hole picture under the item placeholder


<!-- @trace
source: bag-talk-screen
updated: 2026-12-28
code:
  - frontend/src/game/inventory.ts
  - frontend/src/ui/bag/PickListPanel.tsx
  - frontend/src/ui/kit/Button.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/bag/useScrollHints.ts
  - frontend/src/ui/bag/GainedShowcase.tsx
  - frontend/src/ui/bag/LevelUpCard.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/bag/InactiveEquipmentCard.tsx
  - frontend/src/game/bagStats.ts
  - frontend/src/ui/bag/BatchSaleBar.tsx
  - frontend/src/ui/bag/SortSlip.tsx
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/BatchBar.tsx
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/StatsPanel.tsx
  - frontend/src/ui/kit/StatLines.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - docs/art/prompts/demo/PetEggs.md
  - frontend/src/ui/kit/StatLines.stories.tsx
  - frontend/src/game/bagCard.ts
  - frontend/src/ui/bag/DetailActions.tsx
  - frontend/src/game/inactiveConfirm.ts
  - frontend/src/ui/kit/RoundButton.tsx
  - frontend/src/ui/bag/BagTalkLayer.tsx
  - frontend/src/ui/bag/ExpansionCard.css
  - frontend/src/ui/kit/StatTag.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/game/equipmentStats.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - frontend/src/ui/bag/CardSection.tsx
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/ui/bag/BagPage.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/shop/shopScreenTesting.tsx
  - frontend/src/ui/kit/RoundButton.stories.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/bag/SortButton.tsx
  - frontend/src/ui/ContentImage.tsx
  - frontend/src/ui/bag/Difference.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/ui/bag/BagItemPicture.tsx
  - frontend/src/ui/bag/ExpansionCard.tsx
  - frontend/src/ui/bag/CategoryTabs.tsx
  - frontend/src/ui/bag/BagDialog.tsx
  - frontend/src/assets/shop/item-frame.webp
  - frontend/src/ui/bag/EquipmentStats.tsx
  - frontend/src/ui/bag/bagScreenTesting.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/items/ItemTags.tsx
  - frontend/src/ui/bag/BatchCell.tsx
  - frontend/src/ui/bag/ItemCard.tsx
  - frontend/src/assets/content-manifest.json
  - frontend/src/ui/bag/testing.ts
  - frontend/src/assets/bag/tag.webp
  - frontend/src/ui/kit/PictureFrame.tsx
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/api/inventoryData.ts
  - docs/art/README.md
  - docs/art/prompts/demo/README.md
  - frontend/src/game/bagPlaces.ts
  - frontend/src/ui/bag/BagCell.tsx
  - frontend/src/assets/bag/tray-wood.webp
  - frontend/src/game/bagTalk.ts
  - frontend/src/ui/bag/SaleDialog.tsx
  - frontend/src/game/bag.ts
  - frontend/src/ui/bag/ChestResultPopup.tsx
  - frontend/src/ui/bag/GainedShowcase.css
  - frontend/src/ui/bag/BagGrid.tsx
  - frontend/src/ui/bag/BatchSaleCard.tsx
  - frontend/src/ui/bag/BatchSaleDialog.tsx
  - frontend/src/ui/bag/characterReads.ts
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/bag/CardRow.tsx
  - frontend/src/ui/bag/SaleCard.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/bag/ExpansionDialog.tsx
  - frontend/src/ui/kit/classes.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/api/schema.ts
  - frontend/src/ui/bag/BagScreen.css
tests:
  - frontend/src/ui/bag/BagInactiveMarks.test.tsx
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/ui/bag/characterReads.test.ts
  - frontend/src/ui/bag/BagBatchSale.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/bag/BagUse.test.tsx
  - frontend/src/ui/bag/useScrollHints.test.tsx
  - frontend/src/game/buffs.test.ts
  - frontend/src/game/bagPlaces.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/kit/StatLines.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/kit/Button.test.tsx
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/ui/bag/PickListPanel.test.tsx
  - frontend/src/test/talkScreen.tsx
  - frontend/src/ui/bag/BagInactiveConfirm.test.tsx
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/test/apiDto.ts
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/ui/bag/BagPage.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/bag/BagExpansion.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/shop/ShopGoods.test.tsx
  - frontend/src/game/bagCard.test.ts
-->

---
### Requirement: Entrance and places

The bag screen SHALL show the back control at the top left and the character's money at the top right at every place, over the armory background. It SHALL be at one of four places: the entrance, the equipment page, the pick list of one equipment slot, or the bag page.

At the entrance the player's own character SHALL speak: the portrait of the character's current job and sex (the portrait placeholder when that picture is missing), a dialogue box whose name plate is the character's name, the line `出發前，／我該先整理哪邊？` (`／` marks a line break in every line of this capability) and the options `裝備` and `背包`, with nothing dimmed behind. `裝備` SHALL show the equipment page and `背包` SHALL show the bag page. Every line of the bag screen SHALL be spoken by the character with this portrait and name plate.

| Place | Back control reads | Pressing it shows |
| --- | --- | --- |
| entrance | 城鎮 | the town (see "Entering and leaving the bag screen") |
| equipment page | 返回 | the entrance |
| pick list | 裝備 | the equipment page, scrolled to where it was |
| bag page | 返回 | the entrance |

While an item card, a question, a sale, a result or a load failure is spoken, the back control SHALL NOT be pressable.

#### Scenario: Entrance

- **WHEN** a character named 收尾者 opens the bag screen
- **THEN** the dialogue box names `收尾者`, says `出發前，／我該先整理哪邊？` and offers `裝備` and `背包`, and the back control reads `城鎮`

#### Scenario: To the equipment page and back

- **WHEN** the player chooses `裝備` and then presses `返回`
- **THEN** the equipment page is shown and then the entrance again

#### Scenario: Back from a pick list keeps the position

- **WHEN** the player scrolls the equipment rows down, presses the 飾品 row and then presses `裝備`
- **THEN** the equipment page is shown at the same scroll position as before

#### Scenario: Back is blocked while a card is shown

- **WHEN** an item card is shown on the bag page
- **THEN** the back control cannot be pressed


<!-- @trace
source: bag-talk-screen
updated: 2026-12-28
code:
  - frontend/src/game/inventory.ts
  - frontend/src/ui/bag/PickListPanel.tsx
  - frontend/src/ui/kit/Button.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/bag/useScrollHints.ts
  - frontend/src/ui/bag/GainedShowcase.tsx
  - frontend/src/ui/bag/LevelUpCard.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/bag/InactiveEquipmentCard.tsx
  - frontend/src/game/bagStats.ts
  - frontend/src/ui/bag/BatchSaleBar.tsx
  - frontend/src/ui/bag/SortSlip.tsx
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/BatchBar.tsx
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/StatsPanel.tsx
  - frontend/src/ui/kit/StatLines.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - docs/art/prompts/demo/PetEggs.md
  - frontend/src/ui/kit/StatLines.stories.tsx
  - frontend/src/game/bagCard.ts
  - frontend/src/ui/bag/DetailActions.tsx
  - frontend/src/game/inactiveConfirm.ts
  - frontend/src/ui/kit/RoundButton.tsx
  - frontend/src/ui/bag/BagTalkLayer.tsx
  - frontend/src/ui/bag/ExpansionCard.css
  - frontend/src/ui/kit/StatTag.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/game/equipmentStats.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - frontend/src/ui/bag/CardSection.tsx
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/ui/bag/BagPage.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/shop/shopScreenTesting.tsx
  - frontend/src/ui/kit/RoundButton.stories.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/bag/SortButton.tsx
  - frontend/src/ui/ContentImage.tsx
  - frontend/src/ui/bag/Difference.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/ui/bag/BagItemPicture.tsx
  - frontend/src/ui/bag/ExpansionCard.tsx
  - frontend/src/ui/bag/CategoryTabs.tsx
  - frontend/src/ui/bag/BagDialog.tsx
  - frontend/src/assets/shop/item-frame.webp
  - frontend/src/ui/bag/EquipmentStats.tsx
  - frontend/src/ui/bag/bagScreenTesting.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/items/ItemTags.tsx
  - frontend/src/ui/bag/BatchCell.tsx
  - frontend/src/ui/bag/ItemCard.tsx
  - frontend/src/assets/content-manifest.json
  - frontend/src/ui/bag/testing.ts
  - frontend/src/assets/bag/tag.webp
  - frontend/src/ui/kit/PictureFrame.tsx
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/api/inventoryData.ts
  - docs/art/README.md
  - docs/art/prompts/demo/README.md
  - frontend/src/game/bagPlaces.ts
  - frontend/src/ui/bag/BagCell.tsx
  - frontend/src/assets/bag/tray-wood.webp
  - frontend/src/game/bagTalk.ts
  - frontend/src/ui/bag/SaleDialog.tsx
  - frontend/src/game/bag.ts
  - frontend/src/ui/bag/ChestResultPopup.tsx
  - frontend/src/ui/bag/GainedShowcase.css
  - frontend/src/ui/bag/BagGrid.tsx
  - frontend/src/ui/bag/BatchSaleCard.tsx
  - frontend/src/ui/bag/BatchSaleDialog.tsx
  - frontend/src/ui/bag/characterReads.ts
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/bag/CardRow.tsx
  - frontend/src/ui/bag/SaleCard.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/bag/ExpansionDialog.tsx
  - frontend/src/ui/kit/classes.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/api/schema.ts
  - frontend/src/ui/bag/BagScreen.css
tests:
  - frontend/src/ui/bag/BagInactiveMarks.test.tsx
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/ui/bag/characterReads.test.ts
  - frontend/src/ui/bag/BagBatchSale.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/bag/BagUse.test.tsx
  - frontend/src/ui/bag/useScrollHints.test.tsx
  - frontend/src/game/buffs.test.ts
  - frontend/src/game/bagPlaces.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/kit/StatLines.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/kit/Button.test.tsx
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/ui/bag/PickListPanel.test.tsx
  - frontend/src/test/talkScreen.tsx
  - frontend/src/ui/bag/BagInactiveConfirm.test.tsx
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/test/apiDto.ts
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/ui/bag/BagPage.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/bag/BagExpansion.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/shop/ShopGoods.test.tsx
  - frontend/src/game/bagCard.test.ts
-->

---
### Requirement: Equipment page

The equipment page SHALL show a stats block fixed at the top and, under the heading `目前裝備`, six rows in the order 武器, 頭部, 身體, 手部, 腳部, 飾品, and no row for potions; only the rows SHALL scroll.

The stats block SHALL show maximum health points (HP) and maximum mana points (SP), then strength, intelligence, agility and spirit, then a table headed 物理 and 魔法 with the rows 傷害 (physical damage and magic damage maximums), 護甲 (physical armor and magic armor), 暴擊 (physical and magic critical ratings) and 暴擊抵抗 (physical and magic critical resistance ratings), and beside it the single values 命中, 迴避, 魔法抵抗 and 異常狀態抵抗. Every value SHALL be computed from the character's job, base stats, base maximum health points and mana points, the inventory's equipment bonus, `jobBonuses` and the current job's `combatWeights` with the same formulas as the server (the `character-stats`, `combat-formulas`, `combat-stat-weights` and `job-bonuses` capabilities), counting only active equipment, and SHALL be shown with thousands separators. The block SHALL show the current values only: it SHALL NOT preview a change, and it SHALL show the new values as soon as an action's answer brings a new inventory.

An occupied row SHALL show the item's picture with its holes, its name with `+N` when refined, the slot's name, and one tag per bonus of the item with battle rating bonuses after the others. The tags SHALL stay on one line, and tags that do not fit SHALL be replaced by one last tag `另 N 項`. An empty row SHALL read `沒有<slot name>裝備`. Pressing any row, empty or not, SHALL show that slot's pick list.

#### Scenario: Current values match the server

- **WHEN** the equipment page shows a character's stats
- **THEN** every value equals the character response's stats

#### Scenario: Six rows

- **GIVEN** a character wearing a 鋼劍 refined to +2 with physical attack 28 and nothing else, with 24 50HP回復劑 in the bag
- **WHEN** the equipment page is shown
- **THEN** the 武器 row reads `鋼劍 +2` with the tag `物理攻擊 +28`, the 頭部 row reads `沒有頭部裝備`, and the page has no 補給 row

#### Scenario: An empty slot opens its pick list

- **WHEN** the player presses the empty 頭部 row
- **THEN** the pick list titled `頭部` is shown

#### Scenario: Values follow an action at once

- **GIVEN** the equipment page shows 力量 26
- **WHEN** the player takes off a ring with strength 2 and the answer arrives, while the reload of the character has not answered yet
- **THEN** after the result is dismissed the stats block shows 力量 24


<!-- @trace
source: potions-by-kind
updated: 2026-12-29
code:
  - frontend/src/ui/adventure/LocationBar.tsx
  - frontend/src/ui/adventure/HeroTalk.tsx
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleOutcome.cs
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/assets/adventure/sub-place-card-selected.webp
  - frontend/src/ui/adventure/AdventureScreen.css
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/ui/adventure/AdventureLog.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - backend/EndlessBattle.Domain/Items/InventoryRules.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - frontend/src/ui/town/useBonuses.ts
  - frontend/src/ui/kit/ProgressBar.tsx
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/kit/SegmentedControl.stories.tsx
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/game/bag.ts
  - frontend/src/game/world.ts
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - frontend/src/game/adventureTalk.ts
  - frontend/src/game/inn.ts
  - backend/EndlessBattle.Domain/Characters/AdventureSettings.cs
  - frontend/src/ui/adventure/AdventureBonuses.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleSnapshotTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - frontend/src/ui/adventure/LiberationSlip.css
  - frontend/src/ui/kit/classes.ts
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Application/Adventure/PotionListService.cs
  - frontend/src/game/bagCard.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/AdventurePotionsTests.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Api/Errors/RequestErrors.cs
  - frontend/src/ui/adventure/AdventureSheet.css
  - frontend/src/api/characterData.ts
  - frontend/src/game/skills.ts
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - frontend/src/assets/adventure/sub-place-card.webp
  - frontend/src/ui/adventure/AdventureSettings.css
  - frontend/src/ui/adventure/MapPin.tsx
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/town/TownScreen.tsx
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureFight.cs
  - backend/EndlessBattle.Tests/Api/BattleSimulationEndpointsTests.cs
  - frontend/src/game/infoGuidePage.ts
  - frontend/src/game/bagTalk.ts
  - frontend/src/ui/adventure/AwayLevelUpCard.tsx
  - frontend/src/ui/adventure/useFailureTalk.ts
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/assets/adventure/ribbon.webp
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - frontend/src/assets/adventure/map-table.webp
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterMagicDrainTests.cs
  - frontend/src/ui/bag/PickListPanel.tsx
  - frontend/src/ui/adventure/AdventureLog.css
  - backend/EndlessBattle.Domain/Battle/PotionRules.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterSkillPartsTests.cs
  - frontend/src/ui/adventure/TopLists.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleTimingTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - frontend/src/assets/adventure/map-tab.webp
  - backend/EndlessBattle.Tests/Support/TestPotions.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentSlot.cs
  - backend/EndlessBattle.Application/Adventure/SupplySlot.cs
  - frontend/src/ui/kit/Tabs.tsx
  - frontend/src/ui/adventure/useCapsule.ts
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/game/adventureSettings.ts
  - frontend/src/ui/kit/BottomPanel.tsx
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StunnedCombatantTests.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventurePotionsContracts.cs
  - backend/db/ddl/V000000046__add_character_potions.sql
  - frontend/src/ui/simulation/SimulationScreen.css
  - backend/EndlessBattle.Infrastructure/Persistence/EquipmentRepository.cs
  - backend/EndlessBattle.Application/Adventure/BagPotions.cs
  - backend/EndlessBattle.Domain/Equipment/Loadout.cs
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - frontend/src/game/worldMap.ts
  - frontend/src/ui/adventure/AdventureSettings.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/ui/adventure/MissionPlaque.css
  - frontend/src/assets/adventure/map-tab-selected.webp
  - backend/EndlessBattle.Tests/Support/InMemoryEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/AdventureSettingsTests.cs
  - frontend/src/game/inventory.ts
  - frontend/src/ui/adventure/MapStars.tsx
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Api/RequestErrorsTests.cs
  - frontend/src/ui/adventure/PlacePanel.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterPhysicalStrikeTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Application/Adventure/BattleSimulationService.cs
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - frontend/src/ui/kit/BottomPanel.stories.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - frontend/src/assets/adventure/gear-base.webp
  - frontend/src/ui/shop/testing.ts
  - frontend/src/game/skillPage.ts
  - frontend/src/api/client.ts
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - frontend/src/ui/adventure/AdventureSkillRail.css
  - frontend/src/assets/adventure/gear.webp
  - frontend/src/ui/kit/SegmentedControl.tsx
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - frontend/src/ui/adventure/LiberationPanel.tsx
  - backend/EndlessBattle.Application/Inventory/IEquipmentRepository.cs
  - frontend/src/ui/adventure/AdventureSkillPage.tsx
  - frontend/src/ui/kit/PanelButton.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.css
  - frontend/src/ui/adventure/AwayCard.tsx
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - frontend/src/game/adventureScreen.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureStatus.tsx
  - frontend/src/game/inactiveConfirm.ts
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - frontend/src/ui/adventure/AdventureStatus.css
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - frontend/src/ui/adventure/Capsule.tsx
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - frontend/src/ui/town/TownBonuses.tsx
  - backend/EndlessBattle.Application/Inventory/BagReader.cs
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureMap.tsx
  - frontend/src/ui/bag/testing.ts
  - frontend/src/game/settings.ts
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/adventure/AdventureSheet.tsx
  - frontend/src/ui/kit/Panel.tsx
tests:
  - frontend/src/game/bagCard.test.ts
  - frontend/src/game/world.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/game/adventureSettings.test.ts
  - frontend/src/game/inn.test.ts
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/kit/BottomPanel.test.tsx
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/game/adventureScreen.test.ts
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/ui/adventure/AdventureSkillPage.test.tsx
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/game/worldMap.test.ts
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/ui/temple/ChangingJob.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/adventure/Liberation.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/game/settings.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/skillPage.test.ts
  - frontend/src/ui/kit/SegmentedControl.test.tsx
-->

---
### Requirement: Equipment pick list

A pick list SHALL be a panel titled with the slot's name, with the sort button at the right of the title. The item worn in the slot SHALL be pinned at the top, outside the scrolling rows, tagged `裝備中`, or `失效` when its `active` is false; an empty slot SHALL show no pinned row. Below it the panel SHALL list the items of the slot's bag category in the sort order of that category (see "Sorting").

Each row SHALL show the item's picture with its holes, its name with `+N`, one tag per bonus (battle rating bonuses after the others) and, for an item with requirements, `需要` followed by one tag per requirement with its name and value. A requirement the character would not meet with the item worn SHALL be marked insufficient and SHALL turn the picture's frame to the error colour; such a row SHALL still be pressable. A list with no item to offer SHALL read `沒有別的可以換`.

Pressing the pinned row SHALL open the worn item's card and pressing another row SHALL open that item's card (see "Item card"). An item card opened from a pick list SHALL NOT offer `賣出`. After an equip or an unequip started from a pick list succeeds, dismissing its result SHALL show the equipment page.

#### Scenario: A slot with a worn item

- **GIVEN** a worn 鋼劍 +2 and a 鐵劍 +3 and a 木杖 in the weapon category
- **WHEN** the player presses the 武器 row of the equipment page
- **THEN** the panel titled `武器` pins `鋼劍 +2` tagged `裝備中` and lists `鐵劍 +3` and `木杖` below it

#### Scenario: Nothing to change to

- **WHEN** the player opens the pick list of an empty slot whose bag category holds no item
- **THEN** no row is pinned and the list reads `沒有別的可以換`

#### Scenario: A requirement that is not met

- **GIVEN** a 木杖 that requires the job 術士 and intelligence 10, and a warrior with intelligence 8
- **WHEN** the weapon pick list is shown
- **THEN** the 木杖 row shows `需要` with `職業 術士` and `智力 10` both marked insufficient, and pressing the row opens its card

#### Scenario: Equipping returns to the equipment page

- **WHEN** the player opens `鐵劍 +3` from the weapon pick list, presses `裝備`, the request succeeds and the player dismisses the result
- **THEN** the equipment page is shown with `鐵劍 +3` in the 武器 row

#### Scenario: No sale from a pick list

- **WHEN** the player opens `鐵劍 +3` from the weapon pick list
- **THEN** the options are `裝備` and `取消`


<!-- @trace
source: potions-by-kind
updated: 2026-12-29
code:
  - frontend/src/ui/adventure/LocationBar.tsx
  - frontend/src/ui/adventure/HeroTalk.tsx
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleOutcome.cs
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/assets/adventure/sub-place-card-selected.webp
  - frontend/src/ui/adventure/AdventureScreen.css
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/ui/adventure/AdventureLog.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - backend/EndlessBattle.Domain/Items/InventoryRules.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - frontend/src/ui/town/useBonuses.ts
  - frontend/src/ui/kit/ProgressBar.tsx
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/kit/SegmentedControl.stories.tsx
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/game/bag.ts
  - frontend/src/game/world.ts
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - frontend/src/game/adventureTalk.ts
  - frontend/src/game/inn.ts
  - backend/EndlessBattle.Domain/Characters/AdventureSettings.cs
  - frontend/src/ui/adventure/AdventureBonuses.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleSnapshotTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - frontend/src/ui/adventure/LiberationSlip.css
  - frontend/src/ui/kit/classes.ts
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Application/Adventure/PotionListService.cs
  - frontend/src/game/bagCard.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/AdventurePotionsTests.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Api/Errors/RequestErrors.cs
  - frontend/src/ui/adventure/AdventureSheet.css
  - frontend/src/api/characterData.ts
  - frontend/src/game/skills.ts
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - frontend/src/assets/adventure/sub-place-card.webp
  - frontend/src/ui/adventure/AdventureSettings.css
  - frontend/src/ui/adventure/MapPin.tsx
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/town/TownScreen.tsx
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureFight.cs
  - backend/EndlessBattle.Tests/Api/BattleSimulationEndpointsTests.cs
  - frontend/src/game/infoGuidePage.ts
  - frontend/src/game/bagTalk.ts
  - frontend/src/ui/adventure/AwayLevelUpCard.tsx
  - frontend/src/ui/adventure/useFailureTalk.ts
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/assets/adventure/ribbon.webp
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - frontend/src/assets/adventure/map-table.webp
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterMagicDrainTests.cs
  - frontend/src/ui/bag/PickListPanel.tsx
  - frontend/src/ui/adventure/AdventureLog.css
  - backend/EndlessBattle.Domain/Battle/PotionRules.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterSkillPartsTests.cs
  - frontend/src/ui/adventure/TopLists.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleTimingTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - frontend/src/assets/adventure/map-tab.webp
  - backend/EndlessBattle.Tests/Support/TestPotions.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentSlot.cs
  - backend/EndlessBattle.Application/Adventure/SupplySlot.cs
  - frontend/src/ui/kit/Tabs.tsx
  - frontend/src/ui/adventure/useCapsule.ts
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/game/adventureSettings.ts
  - frontend/src/ui/kit/BottomPanel.tsx
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StunnedCombatantTests.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventurePotionsContracts.cs
  - backend/db/ddl/V000000046__add_character_potions.sql
  - frontend/src/ui/simulation/SimulationScreen.css
  - backend/EndlessBattle.Infrastructure/Persistence/EquipmentRepository.cs
  - backend/EndlessBattle.Application/Adventure/BagPotions.cs
  - backend/EndlessBattle.Domain/Equipment/Loadout.cs
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - frontend/src/game/worldMap.ts
  - frontend/src/ui/adventure/AdventureSettings.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/ui/adventure/MissionPlaque.css
  - frontend/src/assets/adventure/map-tab-selected.webp
  - backend/EndlessBattle.Tests/Support/InMemoryEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/AdventureSettingsTests.cs
  - frontend/src/game/inventory.ts
  - frontend/src/ui/adventure/MapStars.tsx
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Api/RequestErrorsTests.cs
  - frontend/src/ui/adventure/PlacePanel.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterPhysicalStrikeTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Application/Adventure/BattleSimulationService.cs
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - frontend/src/ui/kit/BottomPanel.stories.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - frontend/src/assets/adventure/gear-base.webp
  - frontend/src/ui/shop/testing.ts
  - frontend/src/game/skillPage.ts
  - frontend/src/api/client.ts
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - frontend/src/ui/adventure/AdventureSkillRail.css
  - frontend/src/assets/adventure/gear.webp
  - frontend/src/ui/kit/SegmentedControl.tsx
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - frontend/src/ui/adventure/LiberationPanel.tsx
  - backend/EndlessBattle.Application/Inventory/IEquipmentRepository.cs
  - frontend/src/ui/adventure/AdventureSkillPage.tsx
  - frontend/src/ui/kit/PanelButton.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.css
  - frontend/src/ui/adventure/AwayCard.tsx
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - frontend/src/game/adventureScreen.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureStatus.tsx
  - frontend/src/game/inactiveConfirm.ts
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - frontend/src/ui/adventure/AdventureStatus.css
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - frontend/src/ui/adventure/Capsule.tsx
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - frontend/src/ui/town/TownBonuses.tsx
  - backend/EndlessBattle.Application/Inventory/BagReader.cs
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureMap.tsx
  - frontend/src/ui/bag/testing.ts
  - frontend/src/game/settings.ts
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/adventure/AdventureSheet.tsx
  - frontend/src/ui/kit/Panel.tsx
tests:
  - frontend/src/game/bagCard.test.ts
  - frontend/src/game/world.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/game/adventureSettings.test.ts
  - frontend/src/game/inn.test.ts
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/kit/BottomPanel.test.tsx
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/game/adventureScreen.test.ts
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/ui/adventure/AdventureSkillPage.test.tsx
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/game/worldMap.test.ts
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/ui/temple/ChangingJob.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/adventure/Liberation.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/game/settings.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/skillPage.test.ts
  - frontend/src/ui/kit/SegmentedControl.test.tsx
-->

---
### Requirement: Bag page

The bag page SHALL show, at the left, twelve category buttons in two columns in the order 武器, 頭部, 身體, 手部, 腳部, 飾品, 道具, 魔石, 精鍊石, 材料, 勳章, 鑰匙, with no button for all items; the selected category SHALL be highlighted and a category that holds no item SHALL be drawn faded and SHALL still be selectable. At the right it SHALL show a title row with the category's name, `used/capacity` (the number of occupied cells and the category's capacity), the sort button and `批次賣出`, and under it a grid of four columns for the selected category with as many cells as the category's capacity: items first in the selected sort order, empty cells after them, and one expansion cell `＋` at the end.

Each item cell SHALL show the item picture (or the category placeholder), the refine level `+N`, the quantity `×N` for non-equipment, and holes; equipment whose requirements the character does not meet SHALL be covered in red. Holes SHALL be drawn as "Holes show the picture of the stone they hold" says. The category column and the grid SHALL each scroll within their area. The selected category SHALL be 武器 when the bag screen opens and SHALL be kept while the bag screen stays open. Pressing an item cell SHALL open its item card; pressing an empty cell SHALL do nothing.

#### Scenario: Grid of an expanded category

- **WHEN** the selected category has capacity 20 and 3 items
- **THEN** the title row reads `3/20` and the grid shows 3 item cells, 17 empty cells and the expansion cell

#### Scenario: An empty category can be opened

- **WHEN** the 鑰匙 category holds no item and the player presses its button
- **THEN** the title row reads `鑰匙` and the grid shows only empty cells and the expansion cell

#### Scenario: The category is kept

- **WHEN** the player selects 道具, presses `返回` and chooses `背包` again
- **THEN** the bag page shows the 道具 category


<!-- @trace
source: bag-talk-screen
updated: 2026-12-28
code:
  - frontend/src/game/inventory.ts
  - frontend/src/ui/bag/PickListPanel.tsx
  - frontend/src/ui/kit/Button.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/bag/useScrollHints.ts
  - frontend/src/ui/bag/GainedShowcase.tsx
  - frontend/src/ui/bag/LevelUpCard.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/bag/InactiveEquipmentCard.tsx
  - frontend/src/game/bagStats.ts
  - frontend/src/ui/bag/BatchSaleBar.tsx
  - frontend/src/ui/bag/SortSlip.tsx
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/BatchBar.tsx
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/StatsPanel.tsx
  - frontend/src/ui/kit/StatLines.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - docs/art/prompts/demo/PetEggs.md
  - frontend/src/ui/kit/StatLines.stories.tsx
  - frontend/src/game/bagCard.ts
  - frontend/src/ui/bag/DetailActions.tsx
  - frontend/src/game/inactiveConfirm.ts
  - frontend/src/ui/kit/RoundButton.tsx
  - frontend/src/ui/bag/BagTalkLayer.tsx
  - frontend/src/ui/bag/ExpansionCard.css
  - frontend/src/ui/kit/StatTag.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/game/equipmentStats.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - frontend/src/ui/bag/CardSection.tsx
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/ui/bag/BagPage.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/shop/shopScreenTesting.tsx
  - frontend/src/ui/kit/RoundButton.stories.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/bag/SortButton.tsx
  - frontend/src/ui/ContentImage.tsx
  - frontend/src/ui/bag/Difference.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/ui/bag/BagItemPicture.tsx
  - frontend/src/ui/bag/ExpansionCard.tsx
  - frontend/src/ui/bag/CategoryTabs.tsx
  - frontend/src/ui/bag/BagDialog.tsx
  - frontend/src/assets/shop/item-frame.webp
  - frontend/src/ui/bag/EquipmentStats.tsx
  - frontend/src/ui/bag/bagScreenTesting.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/items/ItemTags.tsx
  - frontend/src/ui/bag/BatchCell.tsx
  - frontend/src/ui/bag/ItemCard.tsx
  - frontend/src/assets/content-manifest.json
  - frontend/src/ui/bag/testing.ts
  - frontend/src/assets/bag/tag.webp
  - frontend/src/ui/kit/PictureFrame.tsx
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/api/inventoryData.ts
  - docs/art/README.md
  - docs/art/prompts/demo/README.md
  - frontend/src/game/bagPlaces.ts
  - frontend/src/ui/bag/BagCell.tsx
  - frontend/src/assets/bag/tray-wood.webp
  - frontend/src/game/bagTalk.ts
  - frontend/src/ui/bag/SaleDialog.tsx
  - frontend/src/game/bag.ts
  - frontend/src/ui/bag/ChestResultPopup.tsx
  - frontend/src/ui/bag/GainedShowcase.css
  - frontend/src/ui/bag/BagGrid.tsx
  - frontend/src/ui/bag/BatchSaleCard.tsx
  - frontend/src/ui/bag/BatchSaleDialog.tsx
  - frontend/src/ui/bag/characterReads.ts
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/bag/CardRow.tsx
  - frontend/src/ui/bag/SaleCard.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/bag/ExpansionDialog.tsx
  - frontend/src/ui/kit/classes.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/api/schema.ts
  - frontend/src/ui/bag/BagScreen.css
tests:
  - frontend/src/ui/bag/BagInactiveMarks.test.tsx
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/ui/bag/characterReads.test.ts
  - frontend/src/ui/bag/BagBatchSale.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/bag/BagUse.test.tsx
  - frontend/src/ui/bag/useScrollHints.test.tsx
  - frontend/src/game/buffs.test.ts
  - frontend/src/game/bagPlaces.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/kit/StatLines.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/kit/Button.test.tsx
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/ui/bag/PickListPanel.test.tsx
  - frontend/src/test/talkScreen.tsx
  - frontend/src/ui/bag/BagInactiveConfirm.test.tsx
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/test/apiDto.ts
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/ui/bag/BagPage.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/bag/BagExpansion.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/shop/ShopGoods.test.tsx
  - frontend/src/game/bagCard.test.ts
-->

---
### Requirement: Item card

Pressing an item cell of the bag page, a row of a pick list or the pinned row SHALL open the item's card without sending a request: the character's portrait and the dialogue box come to the front, what lies behind is dimmed and cannot be pressed, and the card is shown above the options. Pressing the dialogue box or the background SHALL do nothing while the card is shown.

The card SHALL show, from top to bottom, these blocks, each only when it has content:

1. the picture with its holes, the name with `+N`, and the category, followed by `・裝備中` for a worn item and by `・持有 N` for non-equipment;
2. `能力`, for equipment: one line for every stat that the item or the item worn in the same slot has, with the stat's name, the item's signed value and the difference against the worn item (`▲N`, `▼N` or `—`, N with thousands separators); an empty slot counts as 0, a worn item whose `active` is false counts as no bonus, and the card of a worn item SHALL show no differences;
3. `裝備條件`, for equipment with requirements: one line per requirement with its name and value, the job first as `職業` followed by the job's name (never its id; for a job other than the character's own the name comes from the game's job list, read in the background only when the inventory holds such an item, and `—` stands in until it is known), a requirement the character would not meet with the item worn in the error colour;
4. `換上之後` for equipment in the bag and `拿下來之後` for worn equipment: one line for every stat of the stats block that the change would alter, with the stat's name, its value after the change with thousands separators, and `▲` when it rises or `▼` when it falls, in the order 力量, 智力, 敏捷, 精神, HP 上限, SP 上限, 物理傷害, 魔法傷害, 物理護甲, 魔法護甲, 物理暴擊, 魔法暴擊, 物理暴擊抵抗, 魔法暴擊抵抗, 命中, 迴避, 魔法抵抗, 異常狀態抵抗. The values SHALL be computed with the same rules as the stats block after recomputing which worn items are active once the item is placed in its slot or removed (the `job-bonuses` capability), so that an item which becomes inactive or active again because of the change is reflected. The block SHALL NOT be shown when the item cannot be equipped or when no value would change;
5. `附帶技能`, for a weapon with a skill: the skill's name, level and activation rate;
6. `鑲嵌`, for equipment with holes: one row per hole with the stone's picture, name and bonus, or `空孔`;
7. for non-equipment with an effect: a block headed `效果` (a stone: `鑲嵌效果`; a refine stone: `精鍊 Lv N`) with one tag per part of the item's effect text that the text joins with `、`. Materials, medals and keys SHALL show no such block.

Bonus names SHALL be the full names 物理攻擊, 魔法攻擊, 物理護甲, 魔法護甲 and HP 上限 (and 穿甲 for armor penetration); elixir and skill effects on the character SHALL be named 物理傷害, 魔法傷害, 物理護甲 and 魔法護甲. A card taller than its space SHALL scroll inside itself.

#### Scenario: Equipment against the worn item

- **GIVEN** a worn 鋼劍 with physical attack 28 and a 銀刃劍 +1 in the bag with physical attack 63
- **WHEN** the player presses the 銀刃劍 cell
- **THEN** the card is headed `銀刃劍 +1` and `武器`, and its `能力` block reads `物理攻擊` `+63` `▲35`

#### Scenario: The worn item's own card

- **WHEN** the player opens the pinned 鋼甲 +1 with physical armor 17 from the 身體 pick list
- **THEN** the card is headed `鋼甲 +1` and `身體・裝備中`, and `物理護甲` `+17` shows no difference

#### Scenario: After wearing

- **WHEN** the player opens an item that can be equipped
- **THEN** the `換上之後` block lists only the stats that would change

##### Example: swap

- **GIVEN** a character with strength 20 and agility 10 whose job has no bonuses, physical weights strength 1.2 and agility 0.4, hit weights strength 0.3 and agility 0.7, evasion weight agility 1 and `physicalArmor` weight strength 0.2; an equipped sword with physical attack 8 and an unequipped sword with physical attack 12 and strength 2
- **WHEN** the player opens the unequipped sword's card
- **THEN** `換上之後` reads `力量` `22` `▲`, `物理傷害` `34` `▲` and `命中` `14` `▲`, and lists neither 物理護甲 nor 迴避

##### Example: ratings

- **GIVEN** a character with agility 10 and spirit 10 whose job's weights are agility 1 for hit, evasion, physical critical and physical critical resistance and spirit 1 for the other four ratings, nothing equipped, and an unequipped ring with agility 2 and status resistance 25
- **WHEN** the player opens the ring's card
- **THEN** `換上之後` reads `敏捷` `12` `▲`, `物理暴擊` `12` `▲`, `物理暴擊抵抗` `12` `▲`, `命中` `12` `▲`, `迴避` `12` `▲` and `異常狀態抵抗` `35` `▲`, and lists neither 魔法暴擊, 魔法暴擊抵抗 nor 魔法抵抗

##### Example: armor with a thousands separator

- **GIVEN** base maximum health points 900, base physical armor 4, no body armor equipped, and an unequipped armor with physical armor 25 and maximum health points 100
- **WHEN** the player opens the armor's card
- **THEN** `換上之後` reads `HP 上限` `1,000` `▲` and `物理護甲` `29` `▲`

##### Example: job bonus

- **GIVEN** `jobBonuses` with strength +10%, a character with own strength 40 and nothing equipped, and an unequipped sword with strength 2
- **WHEN** the player opens the sword's card
- **THEN** `換上之後` reads `力量` `46` `▲`

#### Scenario: After taking off shows the loss from an item that would become inactive

- **GIVEN** a character with own agility 48 wearing an active ring with agility 5 and active boots with physical armor 20 that require agility 50
- **WHEN** the player opens the worn ring's card
- **THEN** `拿下來之後` lists `敏捷` `48` `▼` and `物理護甲` `0` `▼`, and the card shows no text about the boots

#### Scenario: No after block when the item cannot be equipped

- **GIVEN** an unequipped axe that requires strength 50 and a character whose strength with the axe worn would be 46
- **WHEN** the player opens the axe's card
- **THEN** `裝備條件` shows `力量` `50` in the error colour and there is no `換上之後` block

#### Scenario: Sockets and skill

- **GIVEN** a worn armor with two holes, one holding a 守護魔石 with physical armor 3, and a weapon with the skill 爆氣 Lv 2 activating at 12%
- **WHEN** the player opens each card
- **THEN** the armor's `鑲嵌` block shows `守護魔石` with `物理護甲 +3` and `空孔`, and the weapon's `附帶技能` block shows `爆氣 Lv 2` and `發動率 12%`

#### Scenario: Effect block

- **WHEN** the player opens the card of each non-equipment item
- **THEN** the effect block reads as in the table

##### Example: effect blocks

| Item | Heading | Tags |
| --- | --- | --- |
| supply with 50 health points, 0 mana points | 效果 | HP +50 |
| supply with 1500 health points, 300 mana points | 效果 | HP +1,500 and SP +300 |
| stat potion with strength 3 | 效果 | 力量 +3 |
| elixir Attack ×1.05 for 7200 seconds | 效果 | 物理傷害 ×1.05・120 分鐘 |
| experience capsule amount 9000 | 效果 | 經驗值 +9,000 |
| stone box amount 2 | 效果 | 打開獲得 2 顆魔石 |
| refine box amount 3 | 效果 | 打開獲得 1 顆 Lv 3 精鍊石 |
| region egg of 中央平原 | 效果 | 孵出一隻「中央平原」的寵物 |
| bag expansion ticket amount 5 | 效果 | 背包任一分類 +5 格 |
| fixed stone physical attack 5, magic armor -2 | 鑲嵌效果 | 物理攻擊 +5 and 魔法護甲 -2 |
| random stone physical attack 1～5, physical armor 1～3 | 鑲嵌效果 | 物理攻擊 +1～5 and 物理護甲 +1～3 |
| refine stone Lv 1, physical attack 1～2, physical armor 1～2 | 精鍊 Lv 1 | 物理攻擊 +1～2 and 物理護甲 +1～2 |
| material, medal or key | (no block) | |

#### Scenario: A material

- **WHEN** the player opens the card of 木材, which is a material with 12 in the stack
- **THEN** the card is headed `木材` and `材料・持有 12`, shows no effect block, and offers no `使用`


<!-- @trace
source: potions-by-kind
updated: 2026-12-29
code:
  - frontend/src/ui/adventure/LocationBar.tsx
  - frontend/src/ui/adventure/HeroTalk.tsx
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleOutcome.cs
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/assets/adventure/sub-place-card-selected.webp
  - frontend/src/ui/adventure/AdventureScreen.css
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/ui/adventure/AdventureLog.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - backend/EndlessBattle.Domain/Items/InventoryRules.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - frontend/src/ui/town/useBonuses.ts
  - frontend/src/ui/kit/ProgressBar.tsx
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/kit/SegmentedControl.stories.tsx
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/game/bag.ts
  - frontend/src/game/world.ts
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - frontend/src/game/adventureTalk.ts
  - frontend/src/game/inn.ts
  - backend/EndlessBattle.Domain/Characters/AdventureSettings.cs
  - frontend/src/ui/adventure/AdventureBonuses.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleSnapshotTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - frontend/src/ui/adventure/LiberationSlip.css
  - frontend/src/ui/kit/classes.ts
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Application/Adventure/PotionListService.cs
  - frontend/src/game/bagCard.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/AdventurePotionsTests.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Api/Errors/RequestErrors.cs
  - frontend/src/ui/adventure/AdventureSheet.css
  - frontend/src/api/characterData.ts
  - frontend/src/game/skills.ts
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - frontend/src/assets/adventure/sub-place-card.webp
  - frontend/src/ui/adventure/AdventureSettings.css
  - frontend/src/ui/adventure/MapPin.tsx
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/town/TownScreen.tsx
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureFight.cs
  - backend/EndlessBattle.Tests/Api/BattleSimulationEndpointsTests.cs
  - frontend/src/game/infoGuidePage.ts
  - frontend/src/game/bagTalk.ts
  - frontend/src/ui/adventure/AwayLevelUpCard.tsx
  - frontend/src/ui/adventure/useFailureTalk.ts
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/assets/adventure/ribbon.webp
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - frontend/src/assets/adventure/map-table.webp
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterMagicDrainTests.cs
  - frontend/src/ui/bag/PickListPanel.tsx
  - frontend/src/ui/adventure/AdventureLog.css
  - backend/EndlessBattle.Domain/Battle/PotionRules.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterSkillPartsTests.cs
  - frontend/src/ui/adventure/TopLists.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleTimingTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - frontend/src/assets/adventure/map-tab.webp
  - backend/EndlessBattle.Tests/Support/TestPotions.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentSlot.cs
  - backend/EndlessBattle.Application/Adventure/SupplySlot.cs
  - frontend/src/ui/kit/Tabs.tsx
  - frontend/src/ui/adventure/useCapsule.ts
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/game/adventureSettings.ts
  - frontend/src/ui/kit/BottomPanel.tsx
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StunnedCombatantTests.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventurePotionsContracts.cs
  - backend/db/ddl/V000000046__add_character_potions.sql
  - frontend/src/ui/simulation/SimulationScreen.css
  - backend/EndlessBattle.Infrastructure/Persistence/EquipmentRepository.cs
  - backend/EndlessBattle.Application/Adventure/BagPotions.cs
  - backend/EndlessBattle.Domain/Equipment/Loadout.cs
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - frontend/src/game/worldMap.ts
  - frontend/src/ui/adventure/AdventureSettings.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/ui/adventure/MissionPlaque.css
  - frontend/src/assets/adventure/map-tab-selected.webp
  - backend/EndlessBattle.Tests/Support/InMemoryEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/AdventureSettingsTests.cs
  - frontend/src/game/inventory.ts
  - frontend/src/ui/adventure/MapStars.tsx
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Api/RequestErrorsTests.cs
  - frontend/src/ui/adventure/PlacePanel.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterPhysicalStrikeTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Application/Adventure/BattleSimulationService.cs
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - frontend/src/ui/kit/BottomPanel.stories.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - frontend/src/assets/adventure/gear-base.webp
  - frontend/src/ui/shop/testing.ts
  - frontend/src/game/skillPage.ts
  - frontend/src/api/client.ts
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - frontend/src/ui/adventure/AdventureSkillRail.css
  - frontend/src/assets/adventure/gear.webp
  - frontend/src/ui/kit/SegmentedControl.tsx
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - frontend/src/ui/adventure/LiberationPanel.tsx
  - backend/EndlessBattle.Application/Inventory/IEquipmentRepository.cs
  - frontend/src/ui/adventure/AdventureSkillPage.tsx
  - frontend/src/ui/kit/PanelButton.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.css
  - frontend/src/ui/adventure/AwayCard.tsx
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - frontend/src/game/adventureScreen.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureStatus.tsx
  - frontend/src/game/inactiveConfirm.ts
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - frontend/src/ui/adventure/AdventureStatus.css
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - frontend/src/ui/adventure/Capsule.tsx
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - frontend/src/ui/town/TownBonuses.tsx
  - backend/EndlessBattle.Application/Inventory/BagReader.cs
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureMap.tsx
  - frontend/src/ui/bag/testing.ts
  - frontend/src/game/settings.ts
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/adventure/AdventureSheet.tsx
  - frontend/src/ui/kit/Panel.tsx
tests:
  - frontend/src/game/bagCard.test.ts
  - frontend/src/game/world.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/game/adventureSettings.test.ts
  - frontend/src/game/inn.test.ts
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/kit/BottomPanel.test.tsx
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/game/adventureScreen.test.ts
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/ui/adventure/AdventureSkillPage.test.tsx
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/game/worldMap.test.ts
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/ui/temple/ChangingJob.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/adventure/Liberation.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/game/settings.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/skillPage.test.ts
  - frontend/src/ui/kit/SegmentedControl.test.tsx
-->

---
### Requirement: Item card actions

The item card's line and options SHALL follow the item and where the card was opened from. The first option, when there is one, SHALL be the primary button (`卸下` in the danger colour); `賣出` and `取消` SHALL be laid side by side under it, and `取消` alone SHALL take the full width.

| Item | First option | Other options | Result line | Line |
| --- | --- | --- | --- | --- |
| worn equipment | 卸下 | 取消 | none | 要拿下來嗎？／我會收進背包。 |
| the same, when its `active` is false | 卸下 | 取消 | warning `失效中` | 條件不夠，／它現在幫不上我。 |
| the same, when it does not fit back in the bag | 卸下, disabled | 取消 | failure `背包這一類滿了` | 我得先騰出位置，／才能拿下來。 |
| equipment in the bag that can be equipped | 裝備 | 賣出, 取消 | none | 我要換上這件嗎？ |
| equipment in the bag that cannot be equipped | 裝備, disabled | 賣出, 取消 | none | 條件還不夠，／我現在用不了。 |
| supply item in the bag | none | 賣出, 取消 | none | 路上要喝的，／我先收著。 |
| usable consumable | 使用 | 賣出, 取消 | none | 我要現在用掉嗎？ |
| bag expansion ticket | none | 賣出, 取消 | none | 格子不夠的時候，／我會需要它。 |
| stone, refine stone, material, key | none | 賣出, 取消 | none | 先留著吧，／我之後用得到。 |
| medal | none | 取消 | none | 拿去勳章所，／我能換些好東西。 |

A card opened from a pick list SHALL offer the same options without `賣出`. Equipment in the bag cannot be equipped when it would be inactive after being placed in its slot. A worn item does not fit back in the bag when its bag category is full. A worn item that is inactive and does not fit back SHALL show the row for not fitting back.

`取消` SHALL close the card and show the place it was opened from, unchanged. Pressing `裝備` or `卸下` SHALL first ask when the action would make other equipment newly inactive (see "Question before equipment becomes inactive"). An action SHALL be sent with the shared action waiting (see the `action-feedback` capability, "Waiting ink dots while an action is sent"), the options keeping their look while waiting, and its outcome SHALL be spoken as "Action results" says.

#### Scenario: Equip from the grid

- **WHEN** the player opens a sword's card on the bag page and presses `裝備`
- **THEN** one equip request is sent, and after it succeeds the result reads `已裝備 {name}`

#### Scenario: Cancel

- **WHEN** the player opens the card of the 9th cell of a scrolled grid and presses `取消`
- **THEN** the bag page is shown with the same category and scroll position and no request was sent

#### Scenario: A worn item that does not fit back

- **GIVEN** the 武器 category is full and the character wears a 鋼劍
- **WHEN** the player opens the worn 鋼劍
- **THEN** `卸下` is disabled, the result line is the failure `背包這一類滿了` and the line is `我得先騰出位置，／才能拿下來。`

#### Scenario: The equip action follows the adjusted stat

- **GIVEN** `jobBonuses` with strength +10%, a character with own strength 46, and an unequipped axe that requires strength 50
- **WHEN** the player opens the axe's card
- **THEN** `裝備` is enabled and the line is `我要換上這件嗎？`

#### Scenario: A medal

- **WHEN** the player opens the card of a medal
- **THEN** the only option is `取消` and the line is `拿去勳章所，／我能換些好東西。`

#### Scenario: A potion in the bag

- **WHEN** the player opens a 50HP回復劑 on the bag page
- **THEN** the card offers `賣出` and `取消` and no first option, and the line is `路上要喝的，／我先收著。`


<!-- @trace
source: potions-by-kind
updated: 2026-12-29
code:
  - frontend/src/ui/adventure/LocationBar.tsx
  - frontend/src/ui/adventure/HeroTalk.tsx
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleOutcome.cs
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/assets/adventure/sub-place-card-selected.webp
  - frontend/src/ui/adventure/AdventureScreen.css
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/ui/adventure/AdventureLog.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - backend/EndlessBattle.Domain/Items/InventoryRules.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - frontend/src/ui/town/useBonuses.ts
  - frontend/src/ui/kit/ProgressBar.tsx
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/kit/SegmentedControl.stories.tsx
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/game/bag.ts
  - frontend/src/game/world.ts
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - frontend/src/game/adventureTalk.ts
  - frontend/src/game/inn.ts
  - backend/EndlessBattle.Domain/Characters/AdventureSettings.cs
  - frontend/src/ui/adventure/AdventureBonuses.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleSnapshotTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - frontend/src/ui/adventure/LiberationSlip.css
  - frontend/src/ui/kit/classes.ts
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Application/Adventure/PotionListService.cs
  - frontend/src/game/bagCard.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/AdventurePotionsTests.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Api/Errors/RequestErrors.cs
  - frontend/src/ui/adventure/AdventureSheet.css
  - frontend/src/api/characterData.ts
  - frontend/src/game/skills.ts
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - frontend/src/assets/adventure/sub-place-card.webp
  - frontend/src/ui/adventure/AdventureSettings.css
  - frontend/src/ui/adventure/MapPin.tsx
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/town/TownScreen.tsx
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureFight.cs
  - backend/EndlessBattle.Tests/Api/BattleSimulationEndpointsTests.cs
  - frontend/src/game/infoGuidePage.ts
  - frontend/src/game/bagTalk.ts
  - frontend/src/ui/adventure/AwayLevelUpCard.tsx
  - frontend/src/ui/adventure/useFailureTalk.ts
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/assets/adventure/ribbon.webp
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - frontend/src/assets/adventure/map-table.webp
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterMagicDrainTests.cs
  - frontend/src/ui/bag/PickListPanel.tsx
  - frontend/src/ui/adventure/AdventureLog.css
  - backend/EndlessBattle.Domain/Battle/PotionRules.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterSkillPartsTests.cs
  - frontend/src/ui/adventure/TopLists.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleTimingTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - frontend/src/assets/adventure/map-tab.webp
  - backend/EndlessBattle.Tests/Support/TestPotions.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentSlot.cs
  - backend/EndlessBattle.Application/Adventure/SupplySlot.cs
  - frontend/src/ui/kit/Tabs.tsx
  - frontend/src/ui/adventure/useCapsule.ts
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/game/adventureSettings.ts
  - frontend/src/ui/kit/BottomPanel.tsx
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StunnedCombatantTests.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventurePotionsContracts.cs
  - backend/db/ddl/V000000046__add_character_potions.sql
  - frontend/src/ui/simulation/SimulationScreen.css
  - backend/EndlessBattle.Infrastructure/Persistence/EquipmentRepository.cs
  - backend/EndlessBattle.Application/Adventure/BagPotions.cs
  - backend/EndlessBattle.Domain/Equipment/Loadout.cs
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - frontend/src/game/worldMap.ts
  - frontend/src/ui/adventure/AdventureSettings.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/ui/adventure/MissionPlaque.css
  - frontend/src/assets/adventure/map-tab-selected.webp
  - backend/EndlessBattle.Tests/Support/InMemoryEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/AdventureSettingsTests.cs
  - frontend/src/game/inventory.ts
  - frontend/src/ui/adventure/MapStars.tsx
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Api/RequestErrorsTests.cs
  - frontend/src/ui/adventure/PlacePanel.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterPhysicalStrikeTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Application/Adventure/BattleSimulationService.cs
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - frontend/src/ui/kit/BottomPanel.stories.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - frontend/src/assets/adventure/gear-base.webp
  - frontend/src/ui/shop/testing.ts
  - frontend/src/game/skillPage.ts
  - frontend/src/api/client.ts
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - frontend/src/ui/adventure/AdventureSkillRail.css
  - frontend/src/assets/adventure/gear.webp
  - frontend/src/ui/kit/SegmentedControl.tsx
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - frontend/src/ui/adventure/LiberationPanel.tsx
  - backend/EndlessBattle.Application/Inventory/IEquipmentRepository.cs
  - frontend/src/ui/adventure/AdventureSkillPage.tsx
  - frontend/src/ui/kit/PanelButton.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.css
  - frontend/src/ui/adventure/AwayCard.tsx
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - frontend/src/game/adventureScreen.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureStatus.tsx
  - frontend/src/game/inactiveConfirm.ts
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - frontend/src/ui/adventure/AdventureStatus.css
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - frontend/src/ui/adventure/Capsule.tsx
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - frontend/src/ui/town/TownBonuses.tsx
  - backend/EndlessBattle.Application/Inventory/BagReader.cs
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureMap.tsx
  - frontend/src/ui/bag/testing.ts
  - frontend/src/game/settings.ts
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/adventure/AdventureSheet.tsx
  - frontend/src/ui/kit/Panel.tsx
tests:
  - frontend/src/game/bagCard.test.ts
  - frontend/src/game/world.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/game/adventureSettings.test.ts
  - frontend/src/game/inn.test.ts
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/kit/BottomPanel.test.tsx
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/game/adventureScreen.test.ts
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/ui/adventure/AdventureSkillPage.test.tsx
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/game/worldMap.test.ts
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/ui/temple/ChangingJob.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/adventure/Liberation.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/game/settings.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/skillPage.test.ts
  - frontend/src/ui/kit/SegmentedControl.test.tsx
-->

---
### Requirement: Question before equipment becomes inactive

When pressing `裝備` or `卸下` on an item card would make other equipment newly inactive (as "Confirmation before equipment becomes inactive" of the `action-feedback` capability defines the list), the bag screen SHALL NOT send the request and SHALL NOT show the shared confirmation popup. It SHALL replace the item card with a question: the warning result `有裝備會失效`, the line `換上的話，／我就用不了這些了。` for equipping or `拿下來的話，／我就用不了這些了。` for unequipping, a card with one row per newly inactive item in the order 武器, 頭部, 身體, 手部, 腳部, 飾品 — its picture covered by the inactive red, its name with ` +N` when refined, and its slot's name — and the options `裝備` (primary) or `卸下` (danger) and `取消`. `取消` SHALL show the item card again and send nothing. The first option SHALL send the request exactly as when no question is needed; no further question or text about inactive equipment SHALL follow. When the list is empty the request SHALL be sent directly. The question SHALL NOT be answered by the press that opened it: a confirmation within 0.5 seconds of the question appearing SHALL be ignored (the question stays and nothing is sent), and holding Enter on a button SHALL count as one press. `取消` is not delayed.

Whether an action would make equipment newly inactive SHALL be judged with the character as read after the player's last action. While that read is still under way the bag screen SHALL wait for it (shown as an action in progress); when it fails the screen SHALL read the character once more, and when that also fails it SHALL send nothing and the character SHALL speak the failure `連線失敗`, returning to the item card when dismissed.

#### Scenario: Equipping that makes another item inactive asks first

- **GIVEN** a character with own agility 48 wearing an active ring with agility 5 and active boots that require agility 50, and an amulet in the bag with no agility
- **WHEN** the player opens the amulet's card and presses `裝備`
- **THEN** no request is sent, the result line is the warning `有裝備會失效`, the line is `換上的話，／我就用不了這些了。`, the card lists the boots with 腳部, and the options are `裝備` and `取消`

#### Scenario: Cancelling the question

- **GIVEN** the question opened by pressing `卸下` on the worn ring
- **WHEN** the player presses `取消`
- **THEN** the ring's card is shown again and no request is sent

#### Scenario: Confirming carries out the action once

- **GIVEN** the question opened by pressing `卸下` on the worn ring
- **WHEN** the player presses the question's `卸下` and the request succeeds
- **THEN** one unequip request was sent, the result reads `已卸下 {name}`, and nothing more is asked

#### Scenario: No newly inactive equipment, no question

- **GIVEN** a character whose equipment all stays active without the helmet
- **WHEN** the player presses `卸下` on the helmet's card
- **THEN** the request is sent without a question

#### Scenario: Already inactive equipment is not listed

- **GIVEN** boots that are already inactive and a helmet whose removal changes no other item
- **WHEN** the player presses `卸下` on the helmet's card
- **THEN** the request is sent without a question

#### Scenario: A second press right after the question appears

- **GIVEN** the question `有裝備會失效` appeared 0.2 seconds ago after the player pressed `卸下`
- **WHEN** the player presses the option `卸下` in the same place
- **THEN** no request is sent and the question stays; pressing it again 0.5 seconds or more after the question appeared sends the request once

#### Scenario: The character is still being read

- **GIVEN** the player has just used an item that raises agility and the character has not been read again yet
- **WHEN** the player presses `卸下` on a ring whose removal makes boots inactive only with the new values
- **THEN** the screen waits for the character, then decides with the values it read; when the character cannot be read twice in a row nothing is sent and the failure `連線失敗` is spoken


<!-- @trace
source: bag-talk-screen
updated: 2026-12-28
code:
  - frontend/src/game/inventory.ts
  - frontend/src/ui/bag/PickListPanel.tsx
  - frontend/src/ui/kit/Button.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/bag/useScrollHints.ts
  - frontend/src/ui/bag/GainedShowcase.tsx
  - frontend/src/ui/bag/LevelUpCard.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/bag/InactiveEquipmentCard.tsx
  - frontend/src/game/bagStats.ts
  - frontend/src/ui/bag/BatchSaleBar.tsx
  - frontend/src/ui/bag/SortSlip.tsx
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/BatchBar.tsx
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/StatsPanel.tsx
  - frontend/src/ui/kit/StatLines.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - docs/art/prompts/demo/PetEggs.md
  - frontend/src/ui/kit/StatLines.stories.tsx
  - frontend/src/game/bagCard.ts
  - frontend/src/ui/bag/DetailActions.tsx
  - frontend/src/game/inactiveConfirm.ts
  - frontend/src/ui/kit/RoundButton.tsx
  - frontend/src/ui/bag/BagTalkLayer.tsx
  - frontend/src/ui/bag/ExpansionCard.css
  - frontend/src/ui/kit/StatTag.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/game/equipmentStats.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - frontend/src/ui/bag/CardSection.tsx
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/ui/bag/BagPage.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/shop/shopScreenTesting.tsx
  - frontend/src/ui/kit/RoundButton.stories.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/bag/SortButton.tsx
  - frontend/src/ui/ContentImage.tsx
  - frontend/src/ui/bag/Difference.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/ui/bag/BagItemPicture.tsx
  - frontend/src/ui/bag/ExpansionCard.tsx
  - frontend/src/ui/bag/CategoryTabs.tsx
  - frontend/src/ui/bag/BagDialog.tsx
  - frontend/src/assets/shop/item-frame.webp
  - frontend/src/ui/bag/EquipmentStats.tsx
  - frontend/src/ui/bag/bagScreenTesting.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/items/ItemTags.tsx
  - frontend/src/ui/bag/BatchCell.tsx
  - frontend/src/ui/bag/ItemCard.tsx
  - frontend/src/assets/content-manifest.json
  - frontend/src/ui/bag/testing.ts
  - frontend/src/assets/bag/tag.webp
  - frontend/src/ui/kit/PictureFrame.tsx
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/api/inventoryData.ts
  - docs/art/README.md
  - docs/art/prompts/demo/README.md
  - frontend/src/game/bagPlaces.ts
  - frontend/src/ui/bag/BagCell.tsx
  - frontend/src/assets/bag/tray-wood.webp
  - frontend/src/game/bagTalk.ts
  - frontend/src/ui/bag/SaleDialog.tsx
  - frontend/src/game/bag.ts
  - frontend/src/ui/bag/ChestResultPopup.tsx
  - frontend/src/ui/bag/GainedShowcase.css
  - frontend/src/ui/bag/BagGrid.tsx
  - frontend/src/ui/bag/BatchSaleCard.tsx
  - frontend/src/ui/bag/BatchSaleDialog.tsx
  - frontend/src/ui/bag/characterReads.ts
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/bag/CardRow.tsx
  - frontend/src/ui/bag/SaleCard.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/bag/ExpansionDialog.tsx
  - frontend/src/ui/kit/classes.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/api/schema.ts
  - frontend/src/ui/bag/BagScreen.css
tests:
  - frontend/src/ui/bag/BagInactiveMarks.test.tsx
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/ui/bag/characterReads.test.ts
  - frontend/src/ui/bag/BagBatchSale.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/bag/BagUse.test.tsx
  - frontend/src/ui/bag/useScrollHints.test.tsx
  - frontend/src/game/buffs.test.ts
  - frontend/src/game/bagPlaces.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/kit/StatLines.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/kit/Button.test.tsx
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/ui/bag/PickListPanel.test.tsx
  - frontend/src/test/talkScreen.tsx
  - frontend/src/ui/bag/BagInactiveConfirm.test.tsx
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/test/apiDto.ts
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/ui/bag/BagPage.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/bag/BagExpansion.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/shop/ShopGoods.test.tsx
  - frontend/src/game/bagCard.test.ts
-->

---
### Requirement: Action results

The outcome of an action SHALL be spoken by the character as a talk step with a result line and a line, with no options and no card; the bag screen SHALL NOT show a timed notice or the shared failure popup. Pressing the dialogue box or the background SHALL dismiss it.

| Outcome | Result line | Line |
| --- | --- | --- |
| equipped | success `已裝備 <name>` | 嗯，我準備好了。 |
| unequipped | success `已卸下 <name>` | 我先收進背包。 |
| sold one item | success `賣出 <name>`, with ` ×N` when N is above 1 | 獲得 N 金錢。 |
| sold a batch | success `賣出 N 件` | 獲得 N 金錢。 |
| used an elixir | success `<name> 生效` | `<effect name> ×<multiplier>，持續 N 分鐘。` |
| used another consumable that is not a box or an egg and gains no level | success `使用了 <name>` | the use's result texts joined with `，` and ended with `。`; `嗯，我準備好了。` when the use reports none |
| refused with `BAG_FULL` | failure `背包已滿` | 我得先騰出一些位置。 |
| an egg refused with `PETS_FULL` | failure `獸欄已滿` | as "A full stable offers the way to it" says, with options |
| any other failure | failure with the screen's text for the first reason code it knows, or `連線失敗` when the request did not reach the server or carries no known code | 我等一下再試試看吧。 |

Numbers SHALL have thousands separators. Opening a box, hatching an egg and a use that gains a level are spoken as "Opening a box", "Hatching an egg" and the `level-up-popup` capability say.

After a success the screen SHALL show the returned inventory and reload the character, keeping the character it has when that reload fails. Dismissing a success SHALL show the bag page with the same category and scroll position when the action was started there, and the equipment page when it was started from a pick list. Dismissing a failure SHALL show the step the action was sent from — the item card, the sale, the batch sale confirmation or the expansion — with the quantities chosen there kept.

#### Scenario: Results of actions

- **WHEN** an action succeeds
- **THEN** the result line and the line read as in the table

##### Example: results

| Action | Result line | Line |
| --- | --- | --- |
| use an experience capsule of 9000 that gains no level | 使用了 經驗膠囊 | 經驗值 +9,000。 |
| use an elixir Attack ×1.05 for 7200 seconds | {name} 生效 | 物理傷害 ×1.05，持續 120 分鐘。 |
| unequip a helmet | 已卸下 {name} | 我先收進背包。 |
| sell 3 small potions for 30 | 賣出 小補給藥劑 ×3 | 獲得 30 金錢。 |
| sell 1 sword for 3010 | 賣出 {name} | 獲得 3,010 金錢。 |

#### Scenario: A failure returns to the card

- **WHEN** the player presses `使用` and the server refuses with `BAG_FULL`
- **THEN** the failure `背包已滿` is spoken with `我得先騰出一些位置。`, no popup is shown, and after dismissing it the item's card is shown again

#### Scenario: Hatching with a full stable keeps the egg

- **WHEN** the player with 50 pets presses `使用` on a region egg and the server refuses with `PETS_FULL`
- **THEN** the failure reads `獸欄已滿` with the options `去獸欄` and `先不要`, and the egg count is unchanged

#### Scenario: The request does not reach the server

- **WHEN** the player presses `裝備` and the request fails without reaching the server
- **THEN** the failure `連線失敗` is spoken and announced as an alert

#### Scenario: A success on the bag page keeps the place

- **WHEN** the player scrolls the 道具 grid down, sells an item from its card and dismisses the result
- **THEN** the bag page shows the 道具 category at the same scroll position

#### Scenario: A name with a comma is not split

- **WHEN** the player sells one item named `劍，盾` for 100
- **THEN** the result line reads `賣出 劍，盾` and the line reads `獲得 100 金錢。`


<!-- @trace
source: companion-talk-screen
updated: 2026-12-29
code:
  - frontend/src/motion/timings.ts
  - frontend/src/ui/inn/InnScreen.css
  - backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Tests/Application/PetServiceTests.cs
  - frontend/src/ui/kit/FruitRow.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/missions/MissionSheet.tsx
  - frontend/src/ui/feedback/answerOrder.ts
  - frontend/src/ui/bag/bagScreenTesting.tsx
  - frontend/src/assets/inn/counter-edge.webp
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/companions/PetFruitsPanel.tsx
  - frontend/src/ui/companions/GradePicture.tsx
  - backend/EndlessBattle.Domain/Pets/PetRules.cs
  - frontend/src/ui/companions/RenameField.tsx
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/ui/missions/MissionsScreen.css
  - frontend/src/api/schema.ts
  - frontend/src/ui/companions/ContractPanel.tsx
  - frontend/src/game/companionsTalk.ts
  - frontend/src/ui/companions/KeeperTalk.tsx
  - frontend/src/ui/companions/testing.ts
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - frontend/src/ui/companions/useKeeper.ts
  - frontend/src/api/client.ts
  - frontend/src/assets/companions/pet-silhouette.webp
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Application/Pets/IPetRepository.cs
  - backend/EndlessBattle.Tests/Infrastructure/CompanionRepositoryTests.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/companions/PetFruitsPanel.css
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/ui/companions/StablePage.tsx
  - frontend/src/ui/companions/PetSummaryRow.tsx
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/BagTalkLayer.tsx
  - frontend/src/ui/companions/NameInput.tsx
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbsorbTests.cs
  - frontend/src/ui/BackButton.tsx
  - frontend/src/ui/feedback/useLoad.ts
  - frontend/src/ui/companions/companionsScreenTesting.tsx
  - frontend/src/ui/kit/SectionHeading.tsx
  - backend/EndlessBattle.Tests/Support/InMemoryPetRepository.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/game/companions.ts
  - frontend/src/ui/companions/CompanionsScreen.css
  - frontend/src/ui/kit/SortControl.tsx
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - frontend/src/ui/missions/MissionsScreen.tsx
  - frontend/src/game/petFeeding.ts
  - frontend/src/ui/companions/PetFeedingPanel.tsx
  - frontend/src/game/companionsPlaces.ts
  - backend/EndlessBattle.Domain/Pets/PetCapture.cs
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/ui/companions/CompanionsTopBar.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/assets/companions/stall-gate.webp
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/game/petList.ts
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetGrowthTests.cs
  - frontend/src/ui/bag/SortButton.tsx
  - frontend/src/ui/companions/HallScreen.tsx
  - frontend/src/game/pets.ts
  - frontend/src/ui/companions/BackButton.tsx
  - frontend/src/ui/companions/HeadCard.tsx
  - frontend/src/ui/companions/PetListPanel.tsx
  - frontend/src/assets/inn/door-plate.webp
  - frontend/src/ui/companions/KeeperSay.tsx
  - frontend/src/game/missions.ts
  - frontend/src/ui/character/StatDetailPage.tsx
  - frontend/src/ui/kit/PetRow.tsx
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - frontend/src/api/companionData.ts
  - frontend/src/ui/kit/Pets.stories.tsx
  - frontend/src/assets/companions/name-plate.webp
  - frontend/src/ui/companions/HallPage.tsx
  - frontend/src/ui/kit/RarityTag.tsx
  - frontend/src/ui/companions/useKeeperPage.ts
  - frontend/src/ui/companions/AbsorbConfirmPopup.tsx
  - frontend/src/ui/kit/SegmentedControl.tsx
  - frontend/src/ui/missions/LiseSay.tsx
  - frontend/src/ui/companions/DeploymentPanel.tsx
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - frontend/src/ui/companions/RosterPanel.tsx
  - frontend/src/ui/companions/StableScreen.tsx
  - frontend/src/ui/companions/PetFilterBar.tsx
  - frontend/src/game/names.ts
  - frontend/src/ui/companions/Entrance.tsx
  - frontend/src/ui/companions/PenButton.tsx
  - frontend/src/game/bag.ts
  - frontend/src/game/infoGuidePage.ts
  - frontend/src/ui/companions/PetPanel.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/PetRepository.cs
  - frontend/src/ui/BackButton.css
  - frontend/src/ui/kit/SelectionBar.tsx
  - docs/art/README.md
  - frontend/src/ui/theme.css
  - frontend/src/game/bagTalk.ts
  - backend/EndlessBattle.Domain/Pets/PetGrowth.cs
tests:
  - frontend/src/ui/companions/KeeperSay.test.tsx
  - frontend/src/game/names.test.ts
  - frontend/src/game/missions.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/companions/RenameField.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/game/petList.test.ts
  - frontend/src/ui/kit/SelectionBar.test.tsx
  - frontend/src/ui/kit/PetRow.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/missions/LiseSay.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/ui/companions/PetPage.test.tsx
  - frontend/src/game/companions.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/companions/PetList.test.tsx
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/game/companionsPlaces.test.ts
  - frontend/src/ui/companions/StablePage.test.tsx
  - frontend/src/ui/companions/HallPage.test.tsx
  - frontend/src/game/companionsTalk.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/pets.test.ts
  - frontend/src/ui/companions/PetFeeding.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/bag/BagUse.test.tsx
  - frontend/src/ui/companions/CompanionsScreen.test.tsx
  - frontend/src/game/petFeeding.test.ts
  - frontend/src/ui/companions/PetFruits.test.tsx
  - frontend/src/ui/kit/FruitRow.test.tsx
  - frontend/src/game/inventory.test.ts
  - frontend/src/api/companionData.test.ts
  - frontend/src/ui/companions/NameInput.test.tsx
  - frontend/src/ui/companions/BackButton.test.tsx
  - frontend/src/ui/companions/Hall.test.tsx
  - frontend/src/ui/kit/SegmentedControl.test.tsx
  - frontend/src/ui/companions/CompanionsBackKey.test.tsx
  - frontend/src/ui/BackButton.test.tsx
-->

---
### Requirement: Selling from the item card

`賣出` on an item card SHALL replace it with the sale: a card with the item's picture, name and category (non-equipment: `持有 N`), the line `我真的／不需要它了嗎？`, and the options `賣出` with the money the sale gives, `floor(price × 0.5 × quantity)` with thousands separators, and `取消`. For a stack larger than 1 the card SHALL also show a quantity with −, + and a slider, from 1 to the stack, starting at 1; − SHALL be disabled at 1 and + at the stack. For an enhanced item (refined, socketed or with added holes) the result line SHALL be the warning `精鍊與鑲嵌不會補償` and `賣出` SHALL be in the danger colour; otherwise it SHALL be the primary button with no result line. `取消` SHALL show the item card again. `賣出` SHALL send the sale with the chosen quantity.

#### Scenario: Selling all of a stack

- **WHEN** the player opens the sale of 30 small potions priced 20, moves the slider to its end and presses `賣出`
- **THEN** the option read `賣出` with 300 before the press and the sale request carries quantity 30

#### Scenario: One item has no quantity

- **WHEN** the player opens the sale of a single 鐵劍 priced 200
- **THEN** the card shows no quantity control and the option reads `賣出` with 100

#### Scenario: An enhanced item warns first

- **WHEN** the player opens the sale of a 銀刃劍 refined to +1
- **THEN** the result line is the warning `精鍊與鑲嵌不會補償` and `賣出` is in the danger colour

#### Scenario: Cancelling the sale

- **WHEN** the player raises the quantity to 5 and presses `取消`
- **THEN** the item's card is shown again and no request was sent


<!-- @trace
source: bag-talk-screen
updated: 2026-12-28
code:
  - frontend/src/game/inventory.ts
  - frontend/src/ui/bag/PickListPanel.tsx
  - frontend/src/ui/kit/Button.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/bag/useScrollHints.ts
  - frontend/src/ui/bag/GainedShowcase.tsx
  - frontend/src/ui/bag/LevelUpCard.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/bag/InactiveEquipmentCard.tsx
  - frontend/src/game/bagStats.ts
  - frontend/src/ui/bag/BatchSaleBar.tsx
  - frontend/src/ui/bag/SortSlip.tsx
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/BatchBar.tsx
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/StatsPanel.tsx
  - frontend/src/ui/kit/StatLines.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - docs/art/prompts/demo/PetEggs.md
  - frontend/src/ui/kit/StatLines.stories.tsx
  - frontend/src/game/bagCard.ts
  - frontend/src/ui/bag/DetailActions.tsx
  - frontend/src/game/inactiveConfirm.ts
  - frontend/src/ui/kit/RoundButton.tsx
  - frontend/src/ui/bag/BagTalkLayer.tsx
  - frontend/src/ui/bag/ExpansionCard.css
  - frontend/src/ui/kit/StatTag.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/game/equipmentStats.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - frontend/src/ui/bag/CardSection.tsx
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/ui/bag/BagPage.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/shop/shopScreenTesting.tsx
  - frontend/src/ui/kit/RoundButton.stories.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/bag/SortButton.tsx
  - frontend/src/ui/ContentImage.tsx
  - frontend/src/ui/bag/Difference.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/ui/bag/BagItemPicture.tsx
  - frontend/src/ui/bag/ExpansionCard.tsx
  - frontend/src/ui/bag/CategoryTabs.tsx
  - frontend/src/ui/bag/BagDialog.tsx
  - frontend/src/assets/shop/item-frame.webp
  - frontend/src/ui/bag/EquipmentStats.tsx
  - frontend/src/ui/bag/bagScreenTesting.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/items/ItemTags.tsx
  - frontend/src/ui/bag/BatchCell.tsx
  - frontend/src/ui/bag/ItemCard.tsx
  - frontend/src/assets/content-manifest.json
  - frontend/src/ui/bag/testing.ts
  - frontend/src/assets/bag/tag.webp
  - frontend/src/ui/kit/PictureFrame.tsx
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/api/inventoryData.ts
  - docs/art/README.md
  - docs/art/prompts/demo/README.md
  - frontend/src/game/bagPlaces.ts
  - frontend/src/ui/bag/BagCell.tsx
  - frontend/src/assets/bag/tray-wood.webp
  - frontend/src/game/bagTalk.ts
  - frontend/src/ui/bag/SaleDialog.tsx
  - frontend/src/game/bag.ts
  - frontend/src/ui/bag/ChestResultPopup.tsx
  - frontend/src/ui/bag/GainedShowcase.css
  - frontend/src/ui/bag/BagGrid.tsx
  - frontend/src/ui/bag/BatchSaleCard.tsx
  - frontend/src/ui/bag/BatchSaleDialog.tsx
  - frontend/src/ui/bag/characterReads.ts
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/bag/CardRow.tsx
  - frontend/src/ui/bag/SaleCard.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/bag/ExpansionDialog.tsx
  - frontend/src/ui/kit/classes.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/api/schema.ts
  - frontend/src/ui/bag/BagScreen.css
tests:
  - frontend/src/ui/bag/BagInactiveMarks.test.tsx
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/ui/bag/characterReads.test.ts
  - frontend/src/ui/bag/BagBatchSale.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/bag/BagUse.test.tsx
  - frontend/src/ui/bag/useScrollHints.test.tsx
  - frontend/src/game/buffs.test.ts
  - frontend/src/game/bagPlaces.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/kit/StatLines.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/kit/Button.test.tsx
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/ui/bag/PickListPanel.test.tsx
  - frontend/src/test/talkScreen.tsx
  - frontend/src/ui/bag/BagInactiveConfirm.test.tsx
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/test/apiDto.ts
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/ui/bag/BagPage.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/bag/BagExpansion.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/shop/ShopGoods.test.tsx
  - frontend/src/game/bagCard.test.ts
-->

---
### Requirement: Batch sale confirmation

`賣出` on the batch sale bar SHALL open a talk step with a card that lists one row per selected cell with the item's picture, its name and its money, enhanced equipment first with the note `不補償精鍊與鑲嵌`, then the other rows in bag order. A row of a stackable item whose stack holds more than 1 SHALL have − and + buttons that change the quantity between 1 and the stack, with the quantity between them; the other rows SHALL show no quantity. The line SHALL be `一共 N 件，／我都不需要了嗎？` with N the total of the quantities shown; the result line SHALL be the warning `精鍊與鑲嵌不會補償` when a row is enhanced equipment; the options SHALL be `賣出` with the total money for the quantities shown (in the danger colour when a row is enhanced equipment, otherwise the primary button) and `取消`. While the step is shown, the controls behind it (the grid, the category buttons, `全選` and the bar) SHALL NOT be reachable by pointer or keyboard. A card taller than its space SHALL scroll inside itself. `取消` SHALL close the step and keep the selection with the quantities set in it.

`賣出` SHALL send one batch sale request with every row. On success the bag SHALL leave batch sale mode, show the returned inventory and speak the result `賣出 N 件` (see "Action results"). On failure the selection SHALL stay and the failure SHALL be spoken: when the reason is `ITEM_NOT_FOUND` or `INVALID_QUANTITY` the result line SHALL be `道具數量已變動` and the bag SHALL reload the inventory, drop the selected cells that no longer exist and lower a selected quantity that exceeds the stack to the stack; otherwise the result line SHALL be the screen's text for the first known reason code, or `連線失敗` when the request did not reach the server or carries no known code, and the selection SHALL be unchanged. Dismissing the failure SHALL show the confirmation again with the rows of the selection as it then is, or the grid in batch sale mode when no cell is selected any more.

#### Scenario: Confirming a batch

- **GIVEN** a wooden sword priced 15, a steel sword +2 priced 400 and 23 small potions priced 20 are selected
- **WHEN** the player presses `賣出` on the bar
- **THEN** the card lists the steel sword first with `不補償精鍊與鑲嵌`, then the wooden sword and the small potions with the quantity 23, the result line is the warning `精鍊與鑲嵌不會補償`, the line reads `一共 25 件，／我都不需要了嗎？` and the option reads `賣出` with 437

#### Scenario: Lowering a stack in the confirmation

- **WHEN** the player presses − on the small potions row 13 times and then `賣出`
- **THEN** the line read `一共 12 件，／我都不需要了嗎？` and the option read 307 before the press, and one request is sent with the wooden sword ×1, the steel sword ×1 and the small potions ×10

#### Scenario: Quantity limits in the confirmation

- **WHEN** the small potions row shows 1, or shows 23 of a stack of 23
- **THEN** − is disabled at 1 and + is disabled at 23, and the rows of the two swords have no − or + button

#### Scenario: A successful batch

- **WHEN** the batch request of the previous scenario succeeds
- **THEN** the bag is out of batch sale mode with 13 small potions and neither sword, and the result reads `賣出 12 件` with the line `獲得 307 金錢。`

#### Scenario: Cancelling keeps the selection

- **WHEN** the player lowers the small potions to 10 in the confirmation and presses `取消`
- **THEN** the step closes, the three cells are still selected and the bar reads `已選 12 件` and 307 money

#### Scenario: The batch request does not reach the server

- **WHEN** `賣出` is pressed and the request fails without reaching the server
- **THEN** the failure `連線失敗` is spoken, and after dismissing it the confirmation is shown again with the same three rows

#### Scenario: A stack changed on the server

- **GIVEN** 23 small potions and a wooden sword are selected, and the server now holds 8 small potions and no wooden sword
- **WHEN** `賣出` is pressed and the server answers `INVALID_QUANTITY`
- **THEN** the failure `道具數量已變動` is spoken, the inventory is reloaded, and after dismissing it the confirmation lists only the small potions with the quantity 8, the line reads `一共 8 件，／我都不需要了嗎？` and the option reads 80

#### Scenario: Nothing left after a stale batch

- **GIVEN** only a wooden sword is selected and the server no longer holds it
- **WHEN** `賣出` is pressed, the server answers `ITEM_NOT_FOUND` and the player dismisses the failure
- **THEN** the grid is shown in batch sale mode with no cell selected

#### Scenario: The controls behind the confirmation cannot change the selection

- **GIVEN** three cells are selected and the confirmation is shown
- **WHEN** the player tries to reach a cell of the grid or `全選` with the keyboard
- **THEN** neither can be focused or pressed, and the card still lists the three rows


<!-- @trace
source: bag-talk-screen
updated: 2026-12-28
code:
  - frontend/src/game/inventory.ts
  - frontend/src/ui/bag/PickListPanel.tsx
  - frontend/src/ui/kit/Button.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/bag/useScrollHints.ts
  - frontend/src/ui/bag/GainedShowcase.tsx
  - frontend/src/ui/bag/LevelUpCard.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/bag/InactiveEquipmentCard.tsx
  - frontend/src/game/bagStats.ts
  - frontend/src/ui/bag/BatchSaleBar.tsx
  - frontend/src/ui/bag/SortSlip.tsx
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/BatchBar.tsx
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/StatsPanel.tsx
  - frontend/src/ui/kit/StatLines.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - docs/art/prompts/demo/PetEggs.md
  - frontend/src/ui/kit/StatLines.stories.tsx
  - frontend/src/game/bagCard.ts
  - frontend/src/ui/bag/DetailActions.tsx
  - frontend/src/game/inactiveConfirm.ts
  - frontend/src/ui/kit/RoundButton.tsx
  - frontend/src/ui/bag/BagTalkLayer.tsx
  - frontend/src/ui/bag/ExpansionCard.css
  - frontend/src/ui/kit/StatTag.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/game/equipmentStats.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - frontend/src/ui/bag/CardSection.tsx
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/ui/bag/BagPage.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/shop/shopScreenTesting.tsx
  - frontend/src/ui/kit/RoundButton.stories.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/bag/SortButton.tsx
  - frontend/src/ui/ContentImage.tsx
  - frontend/src/ui/bag/Difference.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/ui/bag/BagItemPicture.tsx
  - frontend/src/ui/bag/ExpansionCard.tsx
  - frontend/src/ui/bag/CategoryTabs.tsx
  - frontend/src/ui/bag/BagDialog.tsx
  - frontend/src/assets/shop/item-frame.webp
  - frontend/src/ui/bag/EquipmentStats.tsx
  - frontend/src/ui/bag/bagScreenTesting.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/items/ItemTags.tsx
  - frontend/src/ui/bag/BatchCell.tsx
  - frontend/src/ui/bag/ItemCard.tsx
  - frontend/src/assets/content-manifest.json
  - frontend/src/ui/bag/testing.ts
  - frontend/src/assets/bag/tag.webp
  - frontend/src/ui/kit/PictureFrame.tsx
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/api/inventoryData.ts
  - docs/art/README.md
  - docs/art/prompts/demo/README.md
  - frontend/src/game/bagPlaces.ts
  - frontend/src/ui/bag/BagCell.tsx
  - frontend/src/assets/bag/tray-wood.webp
  - frontend/src/game/bagTalk.ts
  - frontend/src/ui/bag/SaleDialog.tsx
  - frontend/src/game/bag.ts
  - frontend/src/ui/bag/ChestResultPopup.tsx
  - frontend/src/ui/bag/GainedShowcase.css
  - frontend/src/ui/bag/BagGrid.tsx
  - frontend/src/ui/bag/BatchSaleCard.tsx
  - frontend/src/ui/bag/BatchSaleDialog.tsx
  - frontend/src/ui/bag/characterReads.ts
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/bag/CardRow.tsx
  - frontend/src/ui/bag/SaleCard.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/bag/ExpansionDialog.tsx
  - frontend/src/ui/kit/classes.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/api/schema.ts
  - frontend/src/ui/bag/BagScreen.css
tests:
  - frontend/src/ui/bag/BagInactiveMarks.test.tsx
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/ui/bag/characterReads.test.ts
  - frontend/src/ui/bag/BagBatchSale.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/bag/BagUse.test.tsx
  - frontend/src/ui/bag/useScrollHints.test.tsx
  - frontend/src/game/buffs.test.ts
  - frontend/src/game/bagPlaces.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/kit/StatLines.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/kit/Button.test.tsx
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/ui/bag/PickListPanel.test.tsx
  - frontend/src/test/talkScreen.tsx
  - frontend/src/ui/bag/BagInactiveConfirm.test.tsx
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/test/apiDto.ts
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/ui/bag/BagPage.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/bag/BagExpansion.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/shop/ShopGoods.test.tsx
  - frontend/src/game/bagCard.test.ts
-->

---
### Requirement: Expanding a category

The expansion cell SHALL open a talk step for the selected category: a card with `N → M 格` (the category's capacity now and after one ticket) and `背包擴充券` with the number of tickets held, `N 張`; the line `用一張擴充券，／我就能多帶 S 格。` with S the slots one ticket adds; and the options `擴充` (primary) and `取消`. When no ticket is held, `擴充` SHALL be disabled and the line SHALL be `擴充券都用完了，／我得再找找。`. `擴充` SHALL send the first ticket stack and the category to `POST /api/inventory/expand`.

On success the step SHALL stay with the new capacities so the player can expand again: the result line SHALL be the success `<category>欄 +S 格`, the line `我又能多帶一些了。` while a ticket is still held, and the second option SHALL read `好了`. The current capacity on the card SHALL play a short highlight with a floating `+S` (decorative, hidden from assistive technology), replayed on every success, and a visually hidden status line SHALL read `{category}欄 +S 格，共 M 格`. Opening the step SHALL reset the highlight and the status so nothing plays on open. `取消` or `好了` SHALL show the bag page with the grid of the new capacity.

#### Scenario: Expanding twice

- **WHEN** the player holding 2 tickets opens the expansion of the 道具 category of 20 slots and presses `擴充` twice
- **THEN** the card reads `30 → 35 格` and `0 張`, `擴充` is disabled and the line is `擴充券都用完了，／我得再找找。`

#### Scenario: Success feedback stays in the step

- **WHEN** the player holding 2 tickets expands the 道具 category of 20 slots once
- **THEN** the result line reads `道具欄 +5 格`, the line reads `我又能多帶一些了。`, the status reads `道具欄 +5 格，共 25 格`, the card reads `25 → 30 格` with a floating `+5`, and the options are `擴充` and `好了`

#### Scenario: Reopening plays nothing

- **WHEN** the player expands once, presses `好了` and presses the expansion cell again
- **THEN** the status is empty, no floating `+5` is shown, no result line is shown and the second option reads `取消`

#### Scenario: An expansion fails

- **WHEN** the player presses `擴充` and the request fails without reaching the server
- **THEN** the failure `連線失敗` is spoken, and after dismissing it the expansion step is shown again with the same capacities


<!-- @trace
source: bag-talk-screen
updated: 2026-12-28
code:
  - frontend/src/game/inventory.ts
  - frontend/src/ui/bag/PickListPanel.tsx
  - frontend/src/ui/kit/Button.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/bag/useScrollHints.ts
  - frontend/src/ui/bag/GainedShowcase.tsx
  - frontend/src/ui/bag/LevelUpCard.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/bag/InactiveEquipmentCard.tsx
  - frontend/src/game/bagStats.ts
  - frontend/src/ui/bag/BatchSaleBar.tsx
  - frontend/src/ui/bag/SortSlip.tsx
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/BatchBar.tsx
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/StatsPanel.tsx
  - frontend/src/ui/kit/StatLines.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - docs/art/prompts/demo/PetEggs.md
  - frontend/src/ui/kit/StatLines.stories.tsx
  - frontend/src/game/bagCard.ts
  - frontend/src/ui/bag/DetailActions.tsx
  - frontend/src/game/inactiveConfirm.ts
  - frontend/src/ui/kit/RoundButton.tsx
  - frontend/src/ui/bag/BagTalkLayer.tsx
  - frontend/src/ui/bag/ExpansionCard.css
  - frontend/src/ui/kit/StatTag.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/game/equipmentStats.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - frontend/src/ui/bag/CardSection.tsx
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/ui/bag/BagPage.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/shop/shopScreenTesting.tsx
  - frontend/src/ui/kit/RoundButton.stories.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/bag/SortButton.tsx
  - frontend/src/ui/ContentImage.tsx
  - frontend/src/ui/bag/Difference.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/ui/bag/BagItemPicture.tsx
  - frontend/src/ui/bag/ExpansionCard.tsx
  - frontend/src/ui/bag/CategoryTabs.tsx
  - frontend/src/ui/bag/BagDialog.tsx
  - frontend/src/assets/shop/item-frame.webp
  - frontend/src/ui/bag/EquipmentStats.tsx
  - frontend/src/ui/bag/bagScreenTesting.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/items/ItemTags.tsx
  - frontend/src/ui/bag/BatchCell.tsx
  - frontend/src/ui/bag/ItemCard.tsx
  - frontend/src/assets/content-manifest.json
  - frontend/src/ui/bag/testing.ts
  - frontend/src/assets/bag/tag.webp
  - frontend/src/ui/kit/PictureFrame.tsx
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/api/inventoryData.ts
  - docs/art/README.md
  - docs/art/prompts/demo/README.md
  - frontend/src/game/bagPlaces.ts
  - frontend/src/ui/bag/BagCell.tsx
  - frontend/src/assets/bag/tray-wood.webp
  - frontend/src/game/bagTalk.ts
  - frontend/src/ui/bag/SaleDialog.tsx
  - frontend/src/game/bag.ts
  - frontend/src/ui/bag/ChestResultPopup.tsx
  - frontend/src/ui/bag/GainedShowcase.css
  - frontend/src/ui/bag/BagGrid.tsx
  - frontend/src/ui/bag/BatchSaleCard.tsx
  - frontend/src/ui/bag/BatchSaleDialog.tsx
  - frontend/src/ui/bag/characterReads.ts
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/bag/CardRow.tsx
  - frontend/src/ui/bag/SaleCard.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/bag/ExpansionDialog.tsx
  - frontend/src/ui/kit/classes.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/api/schema.ts
  - frontend/src/ui/bag/BagScreen.css
tests:
  - frontend/src/ui/bag/BagInactiveMarks.test.tsx
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/ui/bag/characterReads.test.ts
  - frontend/src/ui/bag/BagBatchSale.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/bag/BagUse.test.tsx
  - frontend/src/ui/bag/useScrollHints.test.tsx
  - frontend/src/game/buffs.test.ts
  - frontend/src/game/bagPlaces.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/kit/StatLines.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/kit/Button.test.tsx
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/ui/bag/PickListPanel.test.tsx
  - frontend/src/test/talkScreen.tsx
  - frontend/src/ui/bag/BagInactiveConfirm.test.tsx
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/test/apiDto.ts
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/ui/bag/BagPage.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/bag/BagExpansion.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/shop/ShopGoods.test.tsx
  - frontend/src/game/bagCard.test.ts
-->

---
### Requirement: Opening a box

When the player uses a consumable whose kind is `StoneBox` or `RefineBox` and the use succeeds, the character SHALL speak the success `打開了 <box name>` and the screen SHALL show what was obtained in the middle of the stage, in front of the dimmed bag page, with the character's portrait hidden while the dialogue box and its name plate stay: one entry per item of `obtained`, in the order returned, each with the item's content picture (the category placeholder when it is missing or fails to load) and under it a plate with the item's name and the same effect tags as the item card's effect block. One entry SHALL be shown alone and centred; two SHALL stand side by side. An entry whose `quantity` is above 1 SHALL be shown once, with ` ×N` after its name on the plate. The screen SHALL show the returned inventory.

The step SHALL count the boxes of the same item id left in the returned inventory (quantities summed). Its line SHALL start with `我拿到這個！` when the quantities of `obtained` sum to 1 and `我拿到這些！` when they sum to more. When at least one box is left the line SHALL continue with `／剩 N 個，還要開嗎？` and the options SHALL be `再開一個` (primary) and `收好`, side by side; when none is left there SHALL be no options, and pressing the dialogue box or the background SHALL close the step. `收好` SHALL close the step. Closing SHALL show the bag page. `再開一個` SHALL use one more box of the same item id with the shared action waiting; on success the step SHALL show only the new result and the new count; on failure the step SHALL close and the failure SHALL be spoken (see "Action results"), and dismissing it SHALL show the bag page.

Each time a result is shown, also after `再開一個` returns the same item again, the obtained pictures SHALL play their appearing motion once; when the player's system asks for reduced motion they SHALL be shown at once without it. The options and the dialogue box SHALL be usable without waiting for the motion.

#### Scenario: Open one of several boxes

- **WHEN** the player holds 3 魔石寶箱, presses `使用` and the box grants 1 力量魔石LV1 with strength 10
- **THEN** the result line reads `打開了 魔石寶箱`, the middle of the stage shows the picture of 力量魔石LV1 over a plate with `力量魔石LV1` and `力量 +10`, the character's portrait is not shown, the line reads `我拿到這個！／剩 2 個，還要開嗎？` and the options are `再開一個` and `收好`

#### Scenario: Open the last box

- **WHEN** the player uses their only 精鍊寶盒
- **THEN** the granted refine stone is shown with its name and effect tags, the line reads `我拿到這個！`, there are no options, and pressing the background shows the bag page

#### Scenario: Open another

- **WHEN** the step shows `剩 2 個` and the player presses `再開一個` and the box grants 1 水之魔石
- **THEN** one more use request is sent, and the step then shows only 水之魔石 and the line reads `我拿到這個！／剩 1 個，還要開嗎？`

#### Scenario: The same item twice in a row

- **WHEN** the player presses `再開一個` and the box grants the same stone as before
- **THEN** the stone is shown again as a new result, so that its appearing motion plays again

#### Scenario: An entry with a quantity above one

- **WHEN** a box's `obtained` holds one entry, 力量魔石LV1 with quantity 2
- **THEN** one picture is shown alone and centred, its plate reads `力量魔石LV1 ×2`, and the line starts with `我拿到這些！`

#### Scenario: Opening another fails

- **WHEN** the player presses `再開一個` and the server refuses with `BAG_FULL`
- **THEN** the obtained items are gone, the failure `背包已滿` is spoken, and after dismissing it the bag page is shown

#### Scenario: Other consumables are not boxes

- **WHEN** the player uses an experience capsule that gains no level
- **THEN** nothing is shown in the middle of the stage and the result reads `使用了 經驗膠囊` with the line `經驗值 +9,000。`

##### Example: box content

| Box used | Same box left in the bag | Shown | Line | Options |
| --- | --- | --- | --- | --- |
| 魔石寶箱 granting A | 2 | A alone | 我拿到這個！／剩 2 個，還要開嗎？ | 再開一個, 收好 |
| 大魔石寶箱 granting A and B | 0 | A and B side by side | 我拿到這些！ | none |
| 精鍊寶盒 granting R | 1 | R alone | 我拿到這個！／剩 1 個，還要開嗎？ | 再開一個, 收好 |


<!-- @trace
source: bag-talk-screen
updated: 2026-12-28
code:
  - frontend/src/game/inventory.ts
  - frontend/src/ui/bag/PickListPanel.tsx
  - frontend/src/ui/kit/Button.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/bag/useScrollHints.ts
  - frontend/src/ui/bag/GainedShowcase.tsx
  - frontend/src/ui/bag/LevelUpCard.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/bag/InactiveEquipmentCard.tsx
  - frontend/src/game/bagStats.ts
  - frontend/src/ui/bag/BatchSaleBar.tsx
  - frontend/src/ui/bag/SortSlip.tsx
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/BatchBar.tsx
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/StatsPanel.tsx
  - frontend/src/ui/kit/StatLines.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - docs/art/prompts/demo/PetEggs.md
  - frontend/src/ui/kit/StatLines.stories.tsx
  - frontend/src/game/bagCard.ts
  - frontend/src/ui/bag/DetailActions.tsx
  - frontend/src/game/inactiveConfirm.ts
  - frontend/src/ui/kit/RoundButton.tsx
  - frontend/src/ui/bag/BagTalkLayer.tsx
  - frontend/src/ui/bag/ExpansionCard.css
  - frontend/src/ui/kit/StatTag.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/game/equipmentStats.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - frontend/src/ui/bag/CardSection.tsx
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/ui/bag/BagPage.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/shop/shopScreenTesting.tsx
  - frontend/src/ui/kit/RoundButton.stories.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/bag/SortButton.tsx
  - frontend/src/ui/ContentImage.tsx
  - frontend/src/ui/bag/Difference.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/ui/bag/BagItemPicture.tsx
  - frontend/src/ui/bag/ExpansionCard.tsx
  - frontend/src/ui/bag/CategoryTabs.tsx
  - frontend/src/ui/bag/BagDialog.tsx
  - frontend/src/assets/shop/item-frame.webp
  - frontend/src/ui/bag/EquipmentStats.tsx
  - frontend/src/ui/bag/bagScreenTesting.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/items/ItemTags.tsx
  - frontend/src/ui/bag/BatchCell.tsx
  - frontend/src/ui/bag/ItemCard.tsx
  - frontend/src/assets/content-manifest.json
  - frontend/src/ui/bag/testing.ts
  - frontend/src/assets/bag/tag.webp
  - frontend/src/ui/kit/PictureFrame.tsx
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/api/inventoryData.ts
  - docs/art/README.md
  - docs/art/prompts/demo/README.md
  - frontend/src/game/bagPlaces.ts
  - frontend/src/ui/bag/BagCell.tsx
  - frontend/src/assets/bag/tray-wood.webp
  - frontend/src/game/bagTalk.ts
  - frontend/src/ui/bag/SaleDialog.tsx
  - frontend/src/game/bag.ts
  - frontend/src/ui/bag/ChestResultPopup.tsx
  - frontend/src/ui/bag/GainedShowcase.css
  - frontend/src/ui/bag/BagGrid.tsx
  - frontend/src/ui/bag/BatchSaleCard.tsx
  - frontend/src/ui/bag/BatchSaleDialog.tsx
  - frontend/src/ui/bag/characterReads.ts
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/bag/CardRow.tsx
  - frontend/src/ui/bag/SaleCard.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/bag/ExpansionDialog.tsx
  - frontend/src/ui/kit/classes.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/api/schema.ts
  - frontend/src/ui/bag/BagScreen.css
tests:
  - frontend/src/ui/bag/BagInactiveMarks.test.tsx
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/ui/bag/characterReads.test.ts
  - frontend/src/ui/bag/BagBatchSale.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/bag/BagUse.test.tsx
  - frontend/src/ui/bag/useScrollHints.test.tsx
  - frontend/src/game/buffs.test.ts
  - frontend/src/game/bagPlaces.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/kit/StatLines.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/kit/Button.test.tsx
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/ui/bag/PickListPanel.test.tsx
  - frontend/src/test/talkScreen.tsx
  - frontend/src/ui/bag/BagInactiveConfirm.test.tsx
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/test/apiDto.ts
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/ui/bag/BagPage.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/bag/BagExpansion.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/shop/ShopGoods.test.tsx
  - frontend/src/game/bagCard.test.ts
-->

---
### Requirement: Hatching an egg

When the player uses a consumable whose kind is `PetEgg` and the use succeeds, the character SHALL speak the success `孵出了 <pet name>` and the screen SHALL show the hatched pet from the response's `hatchedPet` (see the `region-eggs` capability, "Hatching reports the pet") in the middle of the stage, in the same way as "Opening a box" shows an item: the monster's content picture (the monster placeholder when it is missing or fails to load), with the character's portrait hidden, over a plate with the pet's name, after the name the tag `稀有` when the pet's `rarity` is `Rare` or the tag `傳說` when it is `Legendary` (no tag for `Common` and `Uncommon`), and the tags `Lv N` and the personality's name with the bonus it gives (`積極　物理傷害 +10%`, `冷酷　魔法傷害 +10%`, `鐵壁　最大 HP +10%` or `危急　登場率 +10%`, worded as the companions screen words them). The screen SHALL show the returned inventory.

The step SHALL count the eggs of the same item id left in the returned inventory (quantities summed). When at least one is left the line SHALL be `以後請多指教！／蛋還有 N 顆，要接著孵嗎？` and the options SHALL be `再孵一個` (primary) and `收好`, side by side; when none is left the line SHALL be `以後請多指教！`, there SHALL be no options, and pressing the dialogue box or the background SHALL close the step. `收好` SHALL close the step. Closing SHALL show the bag page. `再孵一個` SHALL use one more egg of the same item id with the shared action waiting; on success the step SHALL show only the new pet and the new count, playing the appearing motion again; on failure the step SHALL close and the failure SHALL be spoken (see "Action results"), and dismissing it SHALL show the bag page; a refusal with `PETS_FULL` SHALL instead be spoken as "A full stable offers the way to it" says. The first use of an egg that is refused is spoken from the item card as "Action results" says.

#### Scenario: Hatching shows the pet

- **WHEN** the player holding 3 中央平原的蛋 presses `使用` and the response's `hatchedPet` is 香茅史萊姆 of `monster-3`, level 2, personality `Aggressive`, rarity `Common`
- **THEN** the result line reads `孵出了 香茅史萊姆`, the middle of the stage shows the picture of `monster-3` over a plate with `香茅史萊姆`, `Lv 2` and `積極　物理傷害 +10%`, the character's portrait is not shown, the line reads `以後請多指教！／蛋還有 2 顆，要接著孵嗎？` and the options are `再孵一個` and `收好`

#### Scenario: A rare pet

- **WHEN** the hatched pet's `rarity` is `Rare`
- **THEN** the plate shows the tag `稀有` after the pet's name

#### Scenario: A legendary pet

- **WHEN** the hatched pet's `rarity` is `Legendary`
- **THEN** the plate shows the tag `傳說` after the pet's name and no tag `稀有`

#### Scenario: The last egg

- **WHEN** the player uses their only egg
- **THEN** the line reads `以後請多指教！`, there are no options, and pressing the background shows the bag page with no egg

#### Scenario: Hatching another

- **WHEN** the step shows `蛋還有 2 顆` and the player presses `再孵一個`
- **THEN** one more use request is sent, and the step then shows only the new pet and `蛋還有 1 顆`

#### Scenario: The stable fills up while hatching

- **WHEN** the player presses `再孵一個` and the server refuses with `PETS_FULL`
- **THEN** the pet is gone, the character says `獸欄已滿` with the options `去獸欄` and `先不要`, and the egg count is unchanged

#### Scenario: A pet without a picture

- **WHEN** the hatched pet's monster has no content picture
- **THEN** the monster placeholder is shown over the plate with the pet's name, level and personality


<!-- @trace
source: companion-talk-screen
updated: 2026-12-29
code:
  - frontend/src/motion/timings.ts
  - frontend/src/ui/inn/InnScreen.css
  - backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Tests/Application/PetServiceTests.cs
  - frontend/src/ui/kit/FruitRow.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/missions/MissionSheet.tsx
  - frontend/src/ui/feedback/answerOrder.ts
  - frontend/src/ui/bag/bagScreenTesting.tsx
  - frontend/src/assets/inn/counter-edge.webp
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/companions/PetFruitsPanel.tsx
  - frontend/src/ui/companions/GradePicture.tsx
  - backend/EndlessBattle.Domain/Pets/PetRules.cs
  - frontend/src/ui/companions/RenameField.tsx
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/ui/missions/MissionsScreen.css
  - frontend/src/api/schema.ts
  - frontend/src/ui/companions/ContractPanel.tsx
  - frontend/src/game/companionsTalk.ts
  - frontend/src/ui/companions/KeeperTalk.tsx
  - frontend/src/ui/companions/testing.ts
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - frontend/src/ui/companions/useKeeper.ts
  - frontend/src/api/client.ts
  - frontend/src/assets/companions/pet-silhouette.webp
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Application/Pets/IPetRepository.cs
  - backend/EndlessBattle.Tests/Infrastructure/CompanionRepositoryTests.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/companions/PetFruitsPanel.css
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/ui/companions/StablePage.tsx
  - frontend/src/ui/companions/PetSummaryRow.tsx
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/BagTalkLayer.tsx
  - frontend/src/ui/companions/NameInput.tsx
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbsorbTests.cs
  - frontend/src/ui/BackButton.tsx
  - frontend/src/ui/feedback/useLoad.ts
  - frontend/src/ui/companions/companionsScreenTesting.tsx
  - frontend/src/ui/kit/SectionHeading.tsx
  - backend/EndlessBattle.Tests/Support/InMemoryPetRepository.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/game/companions.ts
  - frontend/src/ui/companions/CompanionsScreen.css
  - frontend/src/ui/kit/SortControl.tsx
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - frontend/src/ui/missions/MissionsScreen.tsx
  - frontend/src/game/petFeeding.ts
  - frontend/src/ui/companions/PetFeedingPanel.tsx
  - frontend/src/game/companionsPlaces.ts
  - backend/EndlessBattle.Domain/Pets/PetCapture.cs
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/ui/companions/CompanionsTopBar.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/assets/companions/stall-gate.webp
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/game/petList.ts
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetGrowthTests.cs
  - frontend/src/ui/bag/SortButton.tsx
  - frontend/src/ui/companions/HallScreen.tsx
  - frontend/src/game/pets.ts
  - frontend/src/ui/companions/BackButton.tsx
  - frontend/src/ui/companions/HeadCard.tsx
  - frontend/src/ui/companions/PetListPanel.tsx
  - frontend/src/assets/inn/door-plate.webp
  - frontend/src/ui/companions/KeeperSay.tsx
  - frontend/src/game/missions.ts
  - frontend/src/ui/character/StatDetailPage.tsx
  - frontend/src/ui/kit/PetRow.tsx
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - frontend/src/api/companionData.ts
  - frontend/src/ui/kit/Pets.stories.tsx
  - frontend/src/assets/companions/name-plate.webp
  - frontend/src/ui/companions/HallPage.tsx
  - frontend/src/ui/kit/RarityTag.tsx
  - frontend/src/ui/companions/useKeeperPage.ts
  - frontend/src/ui/companions/AbsorbConfirmPopup.tsx
  - frontend/src/ui/kit/SegmentedControl.tsx
  - frontend/src/ui/missions/LiseSay.tsx
  - frontend/src/ui/companions/DeploymentPanel.tsx
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - frontend/src/ui/companions/RosterPanel.tsx
  - frontend/src/ui/companions/StableScreen.tsx
  - frontend/src/ui/companions/PetFilterBar.tsx
  - frontend/src/game/names.ts
  - frontend/src/ui/companions/Entrance.tsx
  - frontend/src/ui/companions/PenButton.tsx
  - frontend/src/game/bag.ts
  - frontend/src/game/infoGuidePage.ts
  - frontend/src/ui/companions/PetPanel.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/PetRepository.cs
  - frontend/src/ui/BackButton.css
  - frontend/src/ui/kit/SelectionBar.tsx
  - docs/art/README.md
  - frontend/src/ui/theme.css
  - frontend/src/game/bagTalk.ts
  - backend/EndlessBattle.Domain/Pets/PetGrowth.cs
tests:
  - frontend/src/ui/companions/KeeperSay.test.tsx
  - frontend/src/game/names.test.ts
  - frontend/src/game/missions.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/companions/RenameField.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/game/petList.test.ts
  - frontend/src/ui/kit/SelectionBar.test.tsx
  - frontend/src/ui/kit/PetRow.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/missions/LiseSay.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/ui/companions/PetPage.test.tsx
  - frontend/src/game/companions.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/companions/PetList.test.tsx
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/game/companionsPlaces.test.ts
  - frontend/src/ui/companions/StablePage.test.tsx
  - frontend/src/ui/companions/HallPage.test.tsx
  - frontend/src/game/companionsTalk.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/pets.test.ts
  - frontend/src/ui/companions/PetFeeding.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/bag/BagUse.test.tsx
  - frontend/src/ui/companions/CompanionsScreen.test.tsx
  - frontend/src/game/petFeeding.test.ts
  - frontend/src/ui/companions/PetFruits.test.tsx
  - frontend/src/ui/kit/FruitRow.test.tsx
  - frontend/src/game/inventory.test.ts
  - frontend/src/api/companionData.test.ts
  - frontend/src/ui/companions/NameInput.test.tsx
  - frontend/src/ui/companions/BackButton.test.tsx
  - frontend/src/ui/companions/Hall.test.tsx
  - frontend/src/ui/kit/SegmentedControl.test.tsx
  - frontend/src/ui/companions/CompanionsBackKey.test.tsx
  - frontend/src/ui/BackButton.test.tsx
-->

---
### Requirement: A full stable offers the way to it

When using an egg is refused with `PETS_FULL` — the first `使用` from the item card or `再孵一個` — the character SHALL speak the failure `獸欄已滿` with the line `牠沒地方住了，／我得先去獸欄整理一下。` (`／` is a line break) and the options `去獸欄` (primary) and `先不要`. Pressing the dialogue box or the background SHALL do nothing while the options are shown. `先不要` SHALL show the bag page with the same category and scroll position. `去獸欄` SHALL open the companions screen at the pet list (see the `companions-screen` capability, "Enter and leave the companions screen"); coming back from there SHALL show the bag page on the egg's category with the inventory and the character loaded again. The egg SHALL NOT be used.

#### Scenario: Going to the stable

- **WHEN** the player with 50 pets presses `使用` on a region egg, the server refuses with `PETS_FULL` and the player presses `去獸欄`
- **THEN** the pet list is shown with a back button `背包`, and pressing it shows the bag page on the egg's category with the same egg count

#### Scenario: Not now

- **WHEN** the character says `獸欄已滿` and the player presses `先不要`
- **THEN** the bag page is shown and nothing is sent

#### Scenario: The background does not dismiss it

- **WHEN** the character says `獸欄已滿` and the player presses the background
- **THEN** the options are still shown

<!-- @trace
source: companion-talk-screen
updated: 2026-12-29
code:
  - frontend/src/motion/timings.ts
  - frontend/src/ui/inn/InnScreen.css
  - backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Tests/Application/PetServiceTests.cs
  - frontend/src/ui/kit/FruitRow.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/missions/MissionSheet.tsx
  - frontend/src/ui/feedback/answerOrder.ts
  - frontend/src/ui/bag/bagScreenTesting.tsx
  - frontend/src/assets/inn/counter-edge.webp
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/companions/PetFruitsPanel.tsx
  - frontend/src/ui/companions/GradePicture.tsx
  - backend/EndlessBattle.Domain/Pets/PetRules.cs
  - frontend/src/ui/companions/RenameField.tsx
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/ui/missions/MissionsScreen.css
  - frontend/src/api/schema.ts
  - frontend/src/ui/companions/ContractPanel.tsx
  - frontend/src/game/companionsTalk.ts
  - frontend/src/ui/companions/KeeperTalk.tsx
  - frontend/src/ui/companions/testing.ts
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - frontend/src/ui/companions/useKeeper.ts
  - frontend/src/api/client.ts
  - frontend/src/assets/companions/pet-silhouette.webp
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Application/Pets/IPetRepository.cs
  - backend/EndlessBattle.Tests/Infrastructure/CompanionRepositoryTests.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/companions/PetFruitsPanel.css
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/ui/companions/StablePage.tsx
  - frontend/src/ui/companions/PetSummaryRow.tsx
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/BagTalkLayer.tsx
  - frontend/src/ui/companions/NameInput.tsx
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbsorbTests.cs
  - frontend/src/ui/BackButton.tsx
  - frontend/src/ui/feedback/useLoad.ts
  - frontend/src/ui/companions/companionsScreenTesting.tsx
  - frontend/src/ui/kit/SectionHeading.tsx
  - backend/EndlessBattle.Tests/Support/InMemoryPetRepository.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/game/companions.ts
  - frontend/src/ui/companions/CompanionsScreen.css
  - frontend/src/ui/kit/SortControl.tsx
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - frontend/src/ui/missions/MissionsScreen.tsx
  - frontend/src/game/petFeeding.ts
  - frontend/src/ui/companions/PetFeedingPanel.tsx
  - frontend/src/game/companionsPlaces.ts
  - backend/EndlessBattle.Domain/Pets/PetCapture.cs
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/ui/companions/CompanionsTopBar.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/assets/companions/stall-gate.webp
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/game/petList.ts
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetGrowthTests.cs
  - frontend/src/ui/bag/SortButton.tsx
  - frontend/src/ui/companions/HallScreen.tsx
  - frontend/src/game/pets.ts
  - frontend/src/ui/companions/BackButton.tsx
  - frontend/src/ui/companions/HeadCard.tsx
  - frontend/src/ui/companions/PetListPanel.tsx
  - frontend/src/assets/inn/door-plate.webp
  - frontend/src/ui/companions/KeeperSay.tsx
  - frontend/src/game/missions.ts
  - frontend/src/ui/character/StatDetailPage.tsx
  - frontend/src/ui/kit/PetRow.tsx
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - frontend/src/api/companionData.ts
  - frontend/src/ui/kit/Pets.stories.tsx
  - frontend/src/assets/companions/name-plate.webp
  - frontend/src/ui/companions/HallPage.tsx
  - frontend/src/ui/kit/RarityTag.tsx
  - frontend/src/ui/companions/useKeeperPage.ts
  - frontend/src/ui/companions/AbsorbConfirmPopup.tsx
  - frontend/src/ui/kit/SegmentedControl.tsx
  - frontend/src/ui/missions/LiseSay.tsx
  - frontend/src/ui/companions/DeploymentPanel.tsx
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - frontend/src/ui/companions/RosterPanel.tsx
  - frontend/src/ui/companions/StableScreen.tsx
  - frontend/src/ui/companions/PetFilterBar.tsx
  - frontend/src/game/names.ts
  - frontend/src/ui/companions/Entrance.tsx
  - frontend/src/ui/companions/PenButton.tsx
  - frontend/src/game/bag.ts
  - frontend/src/game/infoGuidePage.ts
  - frontend/src/ui/companions/PetPanel.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/PetRepository.cs
  - frontend/src/ui/BackButton.css
  - frontend/src/ui/kit/SelectionBar.tsx
  - docs/art/README.md
  - frontend/src/ui/theme.css
  - frontend/src/game/bagTalk.ts
  - backend/EndlessBattle.Domain/Pets/PetGrowth.cs
tests:
  - frontend/src/ui/companions/KeeperSay.test.tsx
  - frontend/src/game/names.test.ts
  - frontend/src/game/missions.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/companions/RenameField.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/game/petList.test.ts
  - frontend/src/ui/kit/SelectionBar.test.tsx
  - frontend/src/ui/kit/PetRow.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/missions/LiseSay.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/ui/companions/PetPage.test.tsx
  - frontend/src/game/companions.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/companions/PetList.test.tsx
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/game/companionsPlaces.test.ts
  - frontend/src/ui/companions/StablePage.test.tsx
  - frontend/src/ui/companions/HallPage.test.tsx
  - frontend/src/game/companionsTalk.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/pets.test.ts
  - frontend/src/ui/companions/PetFeeding.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/bag/BagUse.test.tsx
  - frontend/src/ui/companions/CompanionsScreen.test.tsx
  - frontend/src/game/petFeeding.test.ts
  - frontend/src/ui/companions/PetFruits.test.tsx
  - frontend/src/ui/kit/FruitRow.test.tsx
  - frontend/src/game/inventory.test.ts
  - frontend/src/api/companionData.test.ts
  - frontend/src/ui/companions/NameInput.test.tsx
  - frontend/src/ui/companions/BackButton.test.tsx
  - frontend/src/ui/companions/Hall.test.tsx
  - frontend/src/ui/kit/SegmentedControl.test.tsx
  - frontend/src/ui/companions/CompanionsBackKey.test.tsx
  - frontend/src/ui/BackButton.test.tsx
-->