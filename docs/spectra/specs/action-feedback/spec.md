# action-feedback Specification

## Purpose

Action feedback is the shared way a screen shows that a player action is waiting for the server and that it failed. It gives every new screen the same waiting ink dots and the same failure popup, so feedback does not depend on an NPC being on screen.

## Requirements

### Requirement: Waiting ink dots while an action is sent

While a player action's request is in flight, the screen SHALL cover the stage with a transparent layer that blocks every click and tap, so the action cannot be sent twice and nothing else on the screen can be pressed. When the request has not settled after 0.45 seconds, the ink dots (the same three dots as the title screen's loading, on a small dark plate at the centre of the stage) SHALL fade in over 0.2 seconds; when the request settles earlier, the ink dots SHALL NOT appear. Once the ink dots have appeared they SHALL stay for at least 300 milliseconds before fading out over 0.15 seconds. The blocking layer SHALL be removed when the request settles and the ink dots, if shown, have faded out. The button the player pressed SHALL keep its text while waiting.

#### Scenario: A quick response shows no ink dots

- **WHEN** an action's request settles 0.2 seconds after it was sent
- **THEN** the ink dots never appear and the blocking layer is removed when the request settles

#### Scenario: A slow response shows the ink dots

- **WHEN** an action's request settles 1.5 seconds after it was sent
- **THEN** the ink dots appear 0.45 seconds after sending and fade out after the request settles

#### Scenario: The ink dots stay at least the minimum time

- **WHEN** an action's request settles 0.5 seconds after it was sent
- **THEN** the ink dots, which appeared at 0.45 seconds, stay until at least 0.75 seconds before fading out

#### Scenario: Nothing can be pressed while waiting

- **WHEN** the player presses the same button again or another button while a request is in flight
- **THEN** no second request is sent and nothing else happens

---
### Requirement: Shared failure popup

When a player action fails on any screen but the forge, the inn, the shop and the bag, the screen SHALL show the failure popup: a parchment frame like the logout confirmation, a red wax seal with a white "！", one line of red text and a light "確定" button 150 pixels wide (see "Popup button colours"). The text SHALL be `連線失敗` when the request did not reach the server or the server answered without reason codes the screen knows, and otherwise the screen's own text for the first reason code it knows; the texts of other reason codes SHALL NOT be joined to it. The popup SHALL fade in while scaling from 0.92 to 1 over 0.22 seconds and fade out over 0.15 seconds. Pressing "確定" or anywhere outside the popup SHALL close it, and the screen SHALL keep the state it had before the action. The forge screen SHALL NOT show the failure popup; its failures are spoken by the smith (see the `forge-screen` capability, "Waiting and failures"). The inn screen SHALL NOT show it either; its failures are spoken by the innkeeper (see the `inn-screen` capability, "Booking results" and "Automatic rest panel"). The shop screen SHALL NOT show it either; a failed purchase is spoken by the shopkeeper (see the `shop-screen` capability, "Purchase results"). The bag screen SHALL NOT show it either; a failed action is spoken by the player's character (see the `bag-screen` capability, "Action results").

#### Scenario: Connection failure

- **WHEN** an action's request fails without reaching the server
- **THEN** the failure popup shows `連線失敗`

#### Scenario: Server rejection

- **WHEN** an action's request fails with reason codes the screen knows
- **THEN** the failure popup shows the screen's text for the first known reason

#### Scenario: Several or unknown reasons

- **WHEN** an action is rejected with an unknown code followed by `BAG_FULL` and `NOT_ENOUGH_MONEY`, and another with only an unknown code
- **THEN** the first popup shows only `背包已滿` and the second shows `連線失敗`

#### Scenario: Closing the popup

- **WHEN** the player presses outside the failure popup
- **THEN** the popup closes and the screen is unchanged

#### Scenario: The forge does not use the popup

- **WHEN** a forge action is rejected
- **THEN** no failure popup is shown and the smith's dialogue box shows the failure

#### Scenario: The inn does not use the popup

- **WHEN** an inn booking is rejected
- **THEN** no failure popup is shown and the innkeeper's dialogue box shows the failure

#### Scenario: The shop does not use the popup

- **WHEN** a purchase is rejected
- **THEN** no failure popup is shown and the shopkeeper's dialogue box shows the failure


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

#### Scenario: The bag does not use the popup

- **WHEN** a bag action is rejected
- **THEN** no failure popup is shown and the character's dialogue box shows the failure

---
### Requirement: Feedback timings live with the other motion constants

The waiting delay (0.45 seconds), the minimum time the ink dots stay (300 milliseconds), the ink dots' fade-in and fade-out (0.2 and 0.15 seconds) and the popup's fade-in and fade-out (0.22 and 0.15 seconds) SHALL be defined in `frontend/src/motion/timings.ts`, and the waiting delay SHALL equal the title screen's ink dots delay.

#### Scenario: Waiting delay matches the title screen

- **WHEN** the timing constants are read
- **THEN** the action waiting delay equals the title screen's ink dots delay

---
### Requirement: Money is reloaded after NOT_ENOUGH_MONEY

When a player action on the inn, companions, shop, forge or character screen is rejected with `NOT_ENOUGH_MONEY`, the screen SHALL request the character again after the waiting layer is removed and, when it arrives, SHALL show its money and report it to the game screen. This reload SHALL NOT show the waiting ink dots, and when it fails the shown money SHALL stay as it was.

#### Scenario: Buying without enough money refreshes the money

- **GIVEN** the shop shows 5,000 money but the character has spent money elsewhere and now has 800
- **WHEN** the player buys an item costing 1,000 and the purchase is rejected with `NOT_ENOUGH_MONEY`
- **THEN** the shopkeeper speaks the failure `金錢不足` and the money changes to `800`


<!-- @trace
source: shop-talk-screen
updated: 2026-12-28
code:
  - frontend/src/ui/shop/PurchaseCard.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/shopGoods.ts
  - frontend/src/render/shopMenuCover.ts
  - frontend/src/ui/forge/SynthesisPanels.tsx
  - frontend/src/ui/shop/StreetPanel.tsx
  - frontend/src/render/bookFlip.ts
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/shop/shopLayout.ts
  - frontend/src/ui/shop/testing.ts
  - frontend/src/ui/feedback/answerOrder.ts
  - frontend/src/ui/shop/GoodsPanel.tsx
  - frontend/src/ui/kit/CardBlock.tsx
  - frontend/src/ui/kit/ListRow.tsx
  - docs/art/README.md
  - frontend/src/motion/timings.ts
  - frontend/src/ui/shop/shopScreenTesting.tsx
  - frontend/src/assets/shop/menu-cover.webp
  - frontend/src/ui/kit/CardHeading.tsx
  - frontend/src/game/shopTalk.ts
  - frontend/src/ui/forge/tagsOf.tsx
  - frontend/src/render/shopMenuBook.ts
  - frontend/src/ui/items/ItemTags.tsx
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/ui/shop/PictureHoles.tsx
  - frontend/src/ui/forge/ForgeTags.tsx
  - frontend/src/ui/forge/ForgePicture.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/shop/ShopInterior.tsx
  - frontend/src/ui/shop/GoodsPicture.tsx
  - frontend/src/ui/items/SocketedItemPicture.tsx
  - frontend/src/ui/items/tagsOf.tsx
  - frontend/src/ui/kit/StatLines.stories.tsx
  - frontend/src/ui/shop/PurchaseConfirmationCard.tsx
  - frontend/src/game/shop.ts
  - frontend/src/game/forgeTalk.ts
  - frontend/src/ui/forge/EquipmentPanels.tsx
  - frontend/src/assets/shop/strap.webp
  - frontend/src/game/book.ts
  - frontend/src/game/itemTags.ts
  - frontend/src/ui/kit/StatLines.tsx
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/game/forgeEquipment.ts
  - frontend/src/game/forgeSynthesis.ts
  - frontend/src/game/forgeTags.ts
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/assets/shop/menu-inside.webp
  - frontend/src/ui/shop/ShopScreen.css
  - frontend/src/ui/forge/ForgeTalkCard.tsx
  - frontend/src/ui/shop/ShopScreen.tsx
  - frontend/src/ui/shop/ShopkeeperTalk.tsx
  - frontend/src/ui/theme.css
tests:
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/ui/shop/ShopGoods.test.tsx
  - frontend/src/game/book.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/shop/ShopStreet.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/game/shopTalk.test.ts
  - frontend/src/ui/feedback/answerOrder.test.ts
  - frontend/src/ui/shop/ShopPurchase.test.tsx
  - frontend/src/ui/shop/ShopScreen.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/shopGoods.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/render/bookFlip.test.ts
  - frontend/src/ui/kit/StatLines.test.tsx
  - frontend/src/game/shop.test.ts
  - frontend/src/ui/shop/ShopArrival.test.tsx
  - frontend/src/ui/shop/ShopMenu.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Loading and failures are announced

On the inn, companions, honour, missions, character, bag, shop and forge screens, an NPC line marked failed SHALL be announced as an alert (`role="alert"`) and other NPC lines SHALL stay polite status messages; on every one of these screens but the forge, the inn and the bag a load failure SHALL be announced by the load failure popup, an alert dialog (`role="alertdialog"`) named `讀取失敗`, and SHALL NOT also be announced by a line in the page. On the forge, inn and bag screens a failure result of the dialogue box, a load failure included, SHALL be announced as an alert (`role="alert"`) and no alert dialog SHALL be shown. On the shop screen a failure result of the dialogue box SHALL be announced the same way, the failed load of a shop's goods included, while a failed load of the character or the inventory SHALL be announced by the load failure popup. While a screen, a shop's goods or a page is loading, it SHALL expose exactly one status (`role="status"`) named `讀取中`, which is not visible and is removed when loading ends.

#### Scenario: Loading is announced

- **WHEN** the bag screen is opened and the inventory has not arrived
- **THEN** one status named `讀取中` exists, and it is gone once the inventory and the character have arrived

#### Scenario: A failed keeper line is an alert

- **WHEN** Mira says a line marked failed
- **THEN** the line is exposed with `role="alert"`

#### Scenario: A load failure is announced by the popup

- **WHEN** the honour listing request fails
- **THEN** one alert dialog named `讀取失敗` exists and the page holds no other alert

#### Scenario: A forge load failure is announced by the dialogue box

- **WHEN** the forge screen's inventory request fails
- **THEN** one alert holding `讀取失敗` exists and no alert dialog is shown

#### Scenario: An inn load failure is announced by the dialogue box

- **WHEN** the inn listing request fails
- **THEN** one alert holding `讀取失敗` exists and no alert dialog is shown

#### Scenario: A failed load of a shop's goods is announced by the dialogue box

- **WHEN** a shop's goods request fails
- **THEN** one alert holding `讀取失敗` exists and no alert dialog is shown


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

#### Scenario: A bag load failure is announced by the dialogue box

- **WHEN** the bag screen's inventory request fails
- **THEN** one alert holding `讀取失敗` exists and no alert dialog is shown

---
### Requirement: Popup button colours

On the new-design screens, a popup button that changes the game state (for example 登出) SHALL be red: `--seal-red` background and `--paper` text. A button that only closes, goes back or acknowledges (確定, 取消, 關閉) SHALL be light: `--paper` background, `--ink` text and a thin `--umber` border. The failure popup and a result popup with one button SHALL show a light "確定" 150 pixels wide. A popup with two buttons SHALL put the light button on the left and the single red button on the right, both the same width.

#### Scenario: Popups with one button use a light 確定

- **WHEN** the failure popup, the skill learned popup or the job changed popup opens
- **THEN** its "確定" has the light look and no red background

#### Scenario: The red button is on the right

- **WHEN** the sign-out confirmation opens
- **THEN** the light "取消" is on the left and the red "登出" is on the right


<!-- @trace
source: forge-talk-screen
updated: 2026-12-27
code:
  - frontend/src/ui/kit/Slider.tsx
  - docs/art/prompts/demo/README.md
  - frontend/src/game/forgeScreen.ts
  - frontend/src/ui/forge/ForgeTalkCard.tsx
  - frontend/src/game/forgeRules.ts
  - frontend/src/game/forgePlaces.ts
  - frontend/src/assets/forge/ledger-socket.webp
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/game/itemSources.ts
  - frontend/src/ui/forge/ForgePicture.tsx
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - frontend/src/ui/kit/Switch.tsx
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/forge/RecipeCards.tsx
  - frontend/src/game/equipmentStats.ts
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/forge/forgeScreenTesting.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/forge/SourceList.tsx
  - frontend/src/ui/forge/EquipmentPanels.tsx
  - frontend/src/game/forgeRecipes.ts
  - frontend/src/game/forgeEquipment.ts
  - frontend/src/game/forgeSynthesis.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/forge/ledger-refine.webp
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/ui/kit/SectionHeading.tsx
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/SynthesisPanels.tsx
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/game/forgeResults.ts
  - frontend/src/ui/forge/ForgeTags.tsx
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/game/forgeRecipeRules.ts
  - frontend/src/ui/theme.css
  - frontend/src/game/forgeTalk.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/kit/kit.css
  - frontend/src/ui/forge/testing.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/kit/DialogueBox.tsx
  - docs/art/prompts/demo/MonsterRestricted.md
  - frontend/src/api/forgeData.ts
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/game/forge.ts
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/ui/kit/PictureFrame.tsx
  - frontend/src/ui/kit/Switch.stories.tsx
  - frontend/src/game/forgeCards.ts
  - docs/art/README.md
  - frontend/src/ui/forge/ItemSources.tsx
  - frontend/src/ui/forge/SmithTalk.tsx
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/ui/forge/smithSpeech.ts
  - frontend/src/ui/kit/MoneyPill.tsx
  - frontend/src/ui/kit/Amount.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/forge/tagsOf.tsx
  - frontend/src/render/forgeLedgerBook.ts
  - frontend/src/game/forgeTags.ts
  - frontend/src/api/client.ts
  - frontend/src/assets/content-manifest.json
tests:
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/forge/ForgeSources.test.tsx
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/forge.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/game/forgeSynthesis.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/forge/ForgeActions.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/ui/kit/Switch.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/game/itemSources.test.ts
  - frontend/src/game/forgePlaces.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
-->

---
### Requirement: Disabled controls look

On the new-design screens a disabled control SHALL be drawn at 0.45 opacity, its own text and icons included, and SHALL use the default cursor and no press feedback. Coloured controls (red seals, red buttons such as "轉職", the red companions buttons, and coloured picture cells such as the stable's fruits) SHALL also be greyscaled at 0.85. All other controls (light buttons, text buttons, back buttons, close buttons, quantity steppers, option buttons, mode switches, list rows and check rows) SHALL NOT be greyscaled. A disabled control SHALL NOT change its background or text colour to show it is disabled. A short note telling why a control is disabled (for example "Lv 2 起") SHALL NOT be faded with it. The forge, inn, shop and bag screens are built from UI kit components, whose disabled look is described by the `ui-kit` capability; this requirement does not apply to them.

#### Scenario: Disabled levels

- **WHEN** controls are disabled
- **THEN** they look as follows

##### Example: disabled looks

| Control | Opacity | Greyscale |
| --- | --- | --- |
| stable fruit | 0.45 | 0.85 |
| job detail "轉職" | 0.45 | 0.85 |
| companions red button | 0.45 | 0.85 |
| a light popup button | 0.45 | none |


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
### Requirement: Shared load failure popup

When loading the data a screen, a page or a sheet needs fails on any screen but the forge, the inn and the bag, the screen SHALL show the load failure popup instead of any failure layout of its own: the frame, red wax seal and red text of the failure popup (see "Shared failure popup") with the text `讀取失敗`, and two light buttons side by side, each 120 pixels wide (see "Popup button colours"). The right button SHALL read `再試一次`; pressing it SHALL close the popup and send the failed load again, and when that load fails the popup SHALL be shown again. The left button SHALL read `回城鎮` when the failed load is the one a screen makes on opening, and pressing it SHALL leave the screen for the town the same way the screen's own back control does; it SHALL read `關閉` when the failed load belongs to a page or sheet opened inside a screen, and pressing it SHALL close the popup and return to where that page or sheet was opened from. Pressing outside the popup SHALL NOT close it. While the popup is shown, and after `再試一次` until the load answers, what lies behind it SHALL look the way it does while loading. The text SHALL be the same for every screen and every cause; no NPC SHALL speak a line for a load failure, and an NPC speech bubble SHALL be hidden while the popup is shown. The forge screen SHALL NOT show this popup; its load failure is spoken by the smith (see the `forge-screen` capability, "Loading the forge screen"). The inn screen SHALL NOT show it either; its load failure is spoken by the innkeeper (see the `inn-screen` capability, "Inn load failure"). The shop screen SHALL show it only when the character or the inventory fails to load; a failed load of a shop's goods is spoken by the shopkeeper (see the `shop-screen` capability, "Loading the shop screen"). The bag screen SHALL NOT show it; its load failure is spoken by the player's character (see the `bag-screen` capability, "Loading the bag screen").

| Screen | Failed load | Left button | Left button leads to |
| --- | --- | --- | --- |
| companions | pets or mercenaries at the entrance | 回城鎮 | town |
| companions | pets on the stable page | 關閉 | the entrance |
| companions | mercenaries on the hall page | 關閉 | the entrance |
| companions | place list of the deploy sheet | 關閉 | the hall page with the deploy sheet closed |
| honour | the honour listing | 回城鎮 | town |
| missions | the mission board | 回城鎮 | town |
| character | any of the opening requests | 回城鎮 | town |
| shop | character or inventory | 回城鎮 | town |
| adventure | the world list of the map | 關閉 | the adventure screen with the map closed |

#### Scenario: Retry succeeds

- **WHEN** the honour listing request fails, the player presses `再試一次` and the second load succeeds
- **THEN** the popup closes, the honour hall shows its loading look until the answer arrives, and then the listing is shown

#### Scenario: Retry fails again

- **WHEN** the player presses `再試一次` and the load fails again
- **THEN** the popup is shown again with `讀取失敗`

#### Scenario: Leaving for the town

- **WHEN** the honour listing fails to load and the player presses `回城鎮`
- **THEN** the town is shown

#### Scenario: Closing a failed part

- **WHEN** the pets fail to load on the companions' stable page and the player presses `關閉`
- **THEN** the popup closes and the companions entrance is shown

#### Scenario: The speech bubble is hidden under the popup

- **WHEN** the honour listing fails to load
- **THEN** the load failure popup is shown and Lise's speech bubble is not shown

#### Scenario: Pressing outside does nothing

- **WHEN** the load failure popup is shown and the player presses outside it
- **THEN** the popup stays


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
### Requirement: Popup papers

On the new-design screens every popup and system note SHALL be drawn on one of two straight-edged papers, chosen by what the popup tells the player:

| Paper | Used for |
| ----- | -------- |
| Certificate paper (single line frame with gold corner flourishes) | Popups that report a success or a gain: 升級成功 and 習得成功, 轉職成功 and the 離開期間 summary. |
| Formal paper (double line frame, no flourishes) | Every other popup: action failures, the shared load failure popup, confirmations such as 登出, the title screen's load failure note, and the character creation answer box. |

A popup that reports a failure SHALL NOT use the certificate paper. A new popup SHALL use the certificate paper only when it reports a success or a gain, and the formal paper otherwise. The formal paper SHALL be the default of the shared popup.

Papers that belong to the game world SHALL keep the torn-edge parchment and are not popups under this rule: the mission slips, notes and piles of the mission board (including a completed mission's slip), the honour hall's exchange slip, the pet detail, and the mercenary roster note and contract.

Both popup papers SHALL be opaque, straight-edged and drawn as a nine-slice frame over a sheet colour that fills the whole box, so that no seam shows between the slices at any stage scale, including a stage scaled up to 1.1 times. The corner flourishes of the certificate paper SHALL NOT be covered by the popup's title, seal or buttons.

#### Scenario: A success popup

- **WHEN** a job change succeeds and the 轉職成功 popup is shown
- **THEN** the popup is on the certificate paper

#### Scenario: A confirmation

- **WHEN** the sign-out confirmation is shown
- **THEN** the popup is on the formal paper

#### Scenario: A failure never gets the flourishes

- **WHEN** an action fails or a load fails on any new-design screen
- **THEN** the popup is on the formal paper

#### Scenario: A completed mission keeps its slip

- **WHEN** a mission is completed on the mission board
- **THEN** its slip stays on the torn-edge parchment with the 完 seal


<!-- @trace
source: inn-talk-screen
updated: 2026-12-28
code:
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/kit/PanelButton.stories.tsx
  - frontend/src/ui/kit/Panel.stories.tsx
  - frontend/src/game/innTalk.ts
  - frontend/src/ui/inn/RoomsPanel.tsx
  - frontend/src/assets/inn/lobby.webp
  - frontend/src/ui/kit/PanelButton.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/game/inn.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/innThresholds.ts
  - frontend/src/ui/inn/InnScreen.tsx
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/inn/InnScreen.css
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/inn/InnAutoRest.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/kit/Slider.tsx
  - frontend/src/ui/inn/innScreenTesting.tsx
  - frontend/src/ui/inn/RestPanel.tsx
  - frontend/src/ui/inn/InnkeeperTalk.tsx
tests:
  - frontend/src/ui/inn/InnScreen.test.tsx
  - frontend/src/ui/inn/InnAutoRest.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/kit/Panel.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/ui/kit/PanelButton.test.tsx
  - frontend/src/ui/inn/RestPanel.test.tsx
  - frontend/src/game/innTalk.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/inn.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/innThresholds.test.ts
  - frontend/src/ui/inn/RoomsPanel.test.tsx
-->

---
### Requirement: Confirmation before equipment becomes inactive

Unequipping an item, equipping an item and changing job SHALL first ask the player when the action would make equipment newly inactive. An equipped item is newly inactive when it is active before the action, would be inactive after it, and would still be equipped after it; the item being unequipped or replaced is never in the list. The list SHALL be computed in `src/game` with the rules of the `job-bonuses` capability, from the inventory's equipment and the job bonuses that apply after the action (the target job's `bonuses` for a job change). When the list is empty the action SHALL be carried out directly, without asking.

Equipping and unequipping happen on the bag screen, where the question is asked by the player's character in the talk layer and not by a popup (see the `bag-screen` capability, "Question before equipment becomes inactive"). A job change SHALL ask with the shared confirmation popup.

The popup SHALL use formal paper A with the red seal "！", a question of two centred lines, the list, and two buttons. The list SHALL have one row per newly inactive item in the order 武器, 頭部, 身體, 手部, 腳部, 飾品, each with the item's picture covered by the inactive red, its name with ` +N` when refined, and its slot name. The left button SHALL be "取消" in the light colour and the right button SHALL carry the action's name in red.

| Action | First line | Second line | Right button |
| --- | --- | --- | --- |
| job change | 轉職後以下裝備會失效 | 還要轉職成<job name>嗎？ | 轉職 |

Pressing "取消" or outside the popup SHALL close it and do nothing else, leaving the screen as it was. Pressing the right button SHALL close the popup and carry out the action exactly as when no confirmation is needed; no further popup or notice about inactive equipment SHALL follow the action. Equipment that becomes active again SHALL NOT be announced.

#### Scenario: A job change asks first

- **GIVEN** a character with own strength 28 wearing an active ring that requires strength 30 and active gloves with strength 3
- **WHEN** the player presses "轉職" for a job named 術士 whose bonuses are strength −10%
- **THEN** no request is sent, and the popup reads "轉職後以下裝備會失效", "還要轉職成術士嗎？", lists the ring with 飾品, and offers "取消" and "轉職"

#### Scenario: Cancel does nothing

- **GIVEN** the popup opened by pressing "轉職"
- **WHEN** the player presses "取消"
- **THEN** the popup closes, no request is sent, and the job's page is still shown

#### Scenario: Confirm carries out the action once

- **GIVEN** the popup opened by pressing "轉職"
- **WHEN** the player presses the popup's "轉職" and the request succeeds
- **THEN** the job is changed with one request and no other popup about inactive equipment appears

#### Scenario: No newly inactive equipment, no question

- **GIVEN** a character whose equipment all stays active as the target job
- **WHEN** the player presses "轉職"
- **THEN** the request is sent without the confirmation popup

#### Scenario: Already inactive equipment is not listed

- **GIVEN** boots that are already inactive and a target job that changes no other item
- **WHEN** the player presses "轉職"
- **THEN** the request is sent without the confirmation popup

##### Example: a chain is listed in slot order

- **GIVEN** a character with own strength 28 and agility 48 as a job with no bonuses, wearing gloves (strength 3, no requirement), a ring (agility 5, requires strength 30) and boots (requires agility 50)
- **WHEN** the player presses "轉職" for a job named 術士 whose bonuses are strength −10%
- **THEN** the popup's second line is "還要轉職成術士嗎？" and the list is the boots (腳部) and then the ring (飾品)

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