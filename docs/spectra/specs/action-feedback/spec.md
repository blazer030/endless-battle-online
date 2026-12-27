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

When a player action fails on any screen but the forge, the screen SHALL show the failure popup: a parchment frame like the logout confirmation, a red wax seal with a white "！", one line of red text and a light "確定" button 150 pixels wide (see "Popup button colours"). The text SHALL be `連線失敗` when the request did not reach the server or the server answered without reason codes the screen knows, and otherwise the screen's own text for the first reason code it knows; the texts of other reason codes SHALL NOT be joined to it. The popup SHALL fade in while scaling from 0.92 to 1 over 0.22 seconds and fade out over 0.15 seconds. Pressing "確定" or anywhere outside the popup SHALL close it, and the screen SHALL keep the state it had before the action. The forge screen SHALL NOT show the failure popup; its failures are spoken by the smith (see the `forge-screen` capability, "Waiting and failures").

#### Scenario: Connection failure

- **WHEN** an action's request fails without reaching the server
- **THEN** the failure popup shows `連線失敗`

#### Scenario: Server rejection

- **WHEN** an action's request fails with reason codes the screen knows
- **THEN** the failure popup shows the screen's text for the first known reason

#### Scenario: Several or unknown reasons

- **WHEN** a bag action is rejected with an unknown code followed by `BAG_FULL` and `NOT_ENOUGH_MONEY`, and another with only an unknown code
- **THEN** the first popup shows only `背包已滿` and the second shows `連線失敗`

#### Scenario: Closing the popup

- **WHEN** the player presses outside the failure popup
- **THEN** the popup closes and the screen is unchanged

#### Scenario: The forge does not use the popup

- **WHEN** a forge action is rejected
- **THEN** no failure popup is shown and the smith's dialogue box shows the failure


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
- **THEN** the failure popup is shown and the money tag changes to `800`


<!-- @trace
source: screen-consistency
updated: 2026-12-04
code:
  - frontend/src/ui/companions/useKeeperPage.ts
  - frontend/src/ui/missions/MissionSheet.tsx
  - frontend/src/ui/companions/PenButton.tsx
  - frontend/src/ui/companions/StablePage.tsx
  - frontend/src/ui/character/JobPages.css
  - frontend/src/ui/honour/HonourScreen.tsx
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/game/shop.ts
  - frontend/src/game/forgeScreen.ts
  - frontend/src/ui/missions/MissionsScreen.css
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/ui/honour/HonourScreen.css
  - frontend/src/ui/companions/CompanionsScreen.css
  - frontend/src/ui/feedback/Popup.css
  - frontend/src/ui/honour/HonourSheet.tsx
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/feedback/LoadingStatus.tsx
  - frontend/src/ui/missions/MissionsScreen.tsx
  - frontend/src/ui/shop/ShopScreen.tsx
  - frontend/src/ui/inn/InnScreen.css
  - frontend/src/ui/bag/BagScreen.css
  - frontend/src/ui/feedback/LoadingStatus.css
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/feedback/reloadCharacter.ts
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/shop/ShopInterior.tsx
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - frontend/src/ui/companions/HallPage.tsx
  - frontend/src/ui/companions/RenameField.tsx
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/inn/InnScreen.tsx
  - frontend/src/game/companions.ts
  - frontend/src/ui/feedback/HiddenAlert.tsx
  - frontend/src/ui/theme.css
  - frontend/src/game/inventory.ts
  - frontend/src/game/forgeResults.ts
  - frontend/src/game/inn.ts
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/ui/companions/KeeperSay.tsx
  - frontend/src/ui/missions/MissionBoard.tsx
  - frontend/src/game/errorText.ts
  - frontend/src/ui/feedback/useActionFeedback.ts
tests:
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/ui/shop/ShopMenu.test.tsx
  - frontend/src/ui/companions/KeeperSay.test.tsx
  - frontend/src/game/companions.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/ui/inn/InnScreen.test.tsx
  - frontend/src/ui/companions/CompanionsScreen.test.tsx
  - frontend/src/ui/shop/ShopPurchase.test.tsx
  - frontend/src/ui/companions/HallPage.test.tsx
  - frontend/src/ui/companions/RenameField.test.tsx
  - frontend/src/ui/companions/StablePage.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/shop/ShopScreen.test.tsx
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/inventory.test.ts
-->

---
### Requirement: Loading and failures are announced

On the inn, companions, honour, missions, character, bag, shop and forge screens, an NPC line marked failed SHALL be announced as an alert (`role="alert"`) and other NPC lines SHALL stay polite status messages; on every one of these screens but the forge a load failure SHALL be announced by the load failure popup, an alert dialog (`role="alertdialog"`) named `讀取失敗`, and SHALL NOT also be announced by a line in the page. On the forge screen a failure result of the dialogue box, a load failure included, SHALL be announced as an alert (`role="alert"`) and no alert dialog SHALL be shown. While a screen, a shop's goods or a page is loading, it SHALL expose exactly one status (`role="status"`) named `讀取中`, which is not visible and is removed when loading ends.

#### Scenario: Loading is announced

- **WHEN** the bag screen is opened and the inventory has not arrived
- **THEN** one status named `讀取中` exists, and it is gone once the bag is shown

#### Scenario: A failed keeper line is an alert

- **WHEN** Mira says a line marked failed
- **THEN** the line is exposed with `role="alert"`

#### Scenario: A load failure is announced by the popup

- **WHEN** the bag screen's inventory request fails
- **THEN** one alert dialog named `讀取失敗` exists and the page holds no other alert

#### Scenario: A forge load failure is announced by the dialogue box

- **WHEN** the forge screen's inventory request fails
- **THEN** one alert holding `讀取失敗` exists and no alert dialog is shown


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

On the new-design screens a disabled control SHALL be drawn at 0.45 opacity, its own text and icons included, and SHALL use the default cursor and no press feedback. Coloured controls (red seals, red buttons such as "轉職", the red companions buttons, the bag's primary button, and coloured picture cells such as the stable's fruits) SHALL also be greyscaled at 0.85. All other controls (light buttons, text buttons, back buttons, close buttons, quantity steppers, option buttons, mode switches, list rows and check rows) SHALL NOT be greyscaled. A disabled control SHALL NOT change its background or text colour to show it is disabled. A short note telling why a control is disabled (for example "Lv 2 起") SHALL NOT be faded with it. The forge screen is built from UI kit components, whose disabled look is described by the `ui-kit` capability; this requirement does not apply to it.

#### Scenario: Disabled levels

- **WHEN** controls are disabled
- **THEN** they look as follows

##### Example: disabled looks

| Control | Opacity | Greyscale |
| --- | --- | --- |
| stable fruit | 0.45 | 0.85 |
| job detail "轉職" | 0.45 | 0.85 |
| bag primary button | 0.45 | 0.85 |
| bag plain button | 0.45 | none |
| shop quantity stepper | 0.45 | none |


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
### Requirement: Shared load failure popup

When loading the data a screen, a page or a sheet needs fails on any screen but the forge, the screen SHALL show the load failure popup instead of any failure layout of its own: the frame, red wax seal and red text of the failure popup (see "Shared failure popup") with the text `讀取失敗`, and two light buttons side by side, each 120 pixels wide (see "Popup button colours"). The right button SHALL read `再試一次`; pressing it SHALL close the popup and send the failed load again, and when that load fails the popup SHALL be shown again. The left button SHALL read `回城鎮` when the failed load is the one a screen makes on opening, and pressing it SHALL leave the screen for the town the same way the screen's own back control does; it SHALL read `關閉` when the failed load belongs to a page or sheet opened inside a screen, and pressing it SHALL close the popup and return to where that page or sheet was opened from. Pressing outside the popup SHALL NOT close it. While the popup is shown, and after `再試一次` until the load answers, what lies behind it SHALL look the way it does while loading. The text SHALL be the same for every screen and every cause; no NPC SHALL speak a line for a load failure, and an NPC speech bubble SHALL be hidden while the popup is shown. The forge screen SHALL NOT show this popup; its load failure is spoken by the smith (see the `forge-screen` capability, "Loading the forge screen").

| Screen | Failed load | Left button | Left button leads to |
| --- | --- | --- | --- |
| inn | opening the inn | 回城鎮 | town |
| companions | pets or mercenaries at the entrance | 回城鎮 | town |
| companions | pets on the stable page | 關閉 | the entrance |
| companions | mercenaries on the hall page | 關閉 | the entrance |
| companions | place list of the deploy sheet | 關閉 | the hall page with the deploy sheet closed |
| honour | the honour listing | 回城鎮 | town |
| missions | the mission board | 回城鎮 | town |
| character | any of the opening requests | 回城鎮 | town |
| bag | inventory or character | 回城鎮 | town |
| shop | character or inventory | 回城鎮 | town |
| shop | a shop's goods | 關閉 | the shop list |
| adventure | the world list of the map | 關閉 | the adventure screen with the map closed |

#### Scenario: Retry succeeds

- **WHEN** the bag screen's inventory request fails, the player presses `再試一次` and the second load succeeds
- **THEN** the popup closes, the bag shows its loading look until the answer arrives, and then the bag is shown

#### Scenario: Retry fails again

- **WHEN** the player presses `再試一次` and the load fails again
- **THEN** the popup is shown again with `讀取失敗`

#### Scenario: Leaving for the town

- **WHEN** the inn fails to load and the player presses `回城鎮`
- **THEN** the town is shown

#### Scenario: Closing a failed part

- **WHEN** a shop's goods fail to load and the player presses `關閉`
- **THEN** the popup closes and the shop list is shown

#### Scenario: The speech bubble is hidden under the popup

- **WHEN** the inn fails to load
- **THEN** the load failure popup is shown and the innkeeper's speech bubble is not shown

#### Scenario: Pressing outside does nothing

- **WHEN** the load failure popup is shown and the player presses outside it
- **THEN** the popup stays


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
### Requirement: Popup papers

On the new-design screens every popup and system note SHALL be drawn on one of two straight-edged papers, chosen by what the popup tells the player:

| Paper | Used for |
| ----- | -------- |
| Certificate paper (single line frame with gold corner flourishes) | Popups that report a success or a gain: 升級成功 and 習得成功, 轉職成功 and the 離開期間 summary. |
| Formal paper (double line frame, no flourishes) | Every other popup: action failures, the shared load failure popup, confirmations such as 登出, the title screen's load failure note, and the character creation answer box. |

A popup that reports a failure SHALL NOT use the certificate paper. A new popup SHALL use the certificate paper only when it reports a success or a gain, and the formal paper otherwise. The formal paper SHALL be the default of the shared popup.

Papers that belong to the game world SHALL keep the torn-edge parchment and are not popups under this rule: the mission slips, notes and piles of the mission board (including a completed mission's slip), the honour hall's exchange slip, the inn's room detail, the pet detail, and the mercenary roster note and contract.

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
### Requirement: Confirmation before equipment becomes inactive

Unequipping an item, equipping an item and changing job SHALL first ask the player when the action would make equipment newly inactive, with one shared confirmation popup. An equipped item is newly inactive when it is active before the action, would be inactive after it, and would still be equipped after it; the item being unequipped or replaced is never in the list. The list SHALL be computed in `src/game` with the rules of the `job-bonuses` capability, from the inventory's equipment and the job bonuses that apply after the action (the target job's `bonuses` for a job change). When the list is empty the action SHALL be carried out directly, without the popup.

The popup SHALL use formal paper A with the red seal "！", a question of two centred lines, the list, and two buttons. The list SHALL have one row per newly inactive item in the order 武器, 頭部, 身體, 手部, 腳部, 飾品, each with the item's picture covered by the inactive red, its name with ` +N` when refined, and its slot name. The left button SHALL be "取消" in the light colour and the right button SHALL carry the action's name in red.

| Action | First line | Second line | Right button |
| --- | --- | --- | --- |
| unequip | 卸下後以下裝備會失效 | 還要卸下嗎？ | 卸下 |
| equip | 換上後以下裝備會失效 | 還要裝備嗎？ | 裝備 |
| job change | 轉職後以下裝備會失效 | 還要轉職成<job name>嗎？ | 轉職 |

Pressing "取消" or outside the popup SHALL close it and do nothing else, leaving the screen as it was. Pressing the right button SHALL close the popup and carry out the action exactly as when no confirmation is needed; no further popup or notice about inactive equipment SHALL follow the action. Equipment that becomes active again SHALL NOT be announced.

#### Scenario: Unequipping asks first

- **GIVEN** a character with own agility 48 wearing an active ring with agility 5 and active boots that require agility 50
- **WHEN** the player presses "卸下" on the ring
- **THEN** no request is sent, and the popup reads "卸下後以下裝備會失效", "還要卸下嗎？", lists the boots with 腳部, and offers "取消" and "卸下"

#### Scenario: Cancel does nothing

- **GIVEN** the popup opened by pressing "卸下" on the ring
- **WHEN** the player presses "取消"
- **THEN** the popup closes, no request is sent, and the ring's details card is still open

#### Scenario: Confirm carries out the action once

- **GIVEN** the popup opened by pressing "卸下" on the ring
- **WHEN** the player presses the popup's "卸下" and the request succeeds
- **THEN** the ring is unequipped, the notice reads "已卸下 {name}", and no other popup appears

#### Scenario: No newly inactive equipment, no question

- **GIVEN** a character whose equipment all stays active without the helmet
- **WHEN** the player presses "卸下" on the helmet
- **THEN** the request is sent without a popup

#### Scenario: Already inactive equipment is not listed

- **GIVEN** boots that are already inactive and a helmet whose removal changes no other item
- **WHEN** the player presses "卸下" on the helmet
- **THEN** the request is sent without a popup

##### Example: a chain is listed in doll order

- **GIVEN** a character with own strength 28 and agility 48 as a job with no bonuses, wearing gloves (strength 3, no requirement), a ring (agility 5, requires strength 30) and boots (requires agility 50)
- **WHEN** the player presses "轉職" for a job named 術士 whose bonuses are strength −10%
- **THEN** the popup's second line is "還要轉職成術士嗎？" and the list is the boots (腳部) and then the ring (飾品)

<!-- @trace
source: job-bonuses
updated: 2026-12-08
code:
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Application/Inventory/HealthPointsCap.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Domain/Items/Buffs.cs
  - frontend/src/game/jobPages.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/ui/theme.css
  - frontend/src/game/forgeScreen.ts
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Application/Honour/HonourService.cs
  - frontend/src/ui/character/JobDetail.tsx
  - backend/EndlessBattle.Domain/Equipment/EquipmentRules.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - frontend/src/ui/feedback/InactiveConfirmPopup.tsx
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Application/Inventory/EquipmentBonusLoader.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - frontend/src/game/honour.ts
  - frontend/src/ui/shop/testing.ts
  - frontend/src/ui/bag/BagScreen.css
  - admin/src/content/jobs/JobVo.ts
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/DerivedStatsTests.cs
  - backend/EndlessBattle.Application/Jobs/JobService.cs
  - admin/src/content/jobs/jobBonuses.ts
  - backend/EndlessBattle.Application/Skills/EquippedSkills.cs
  - backend/EndlessBattle.Domain/Characters/DerivedStats.cs
  - frontend/src/ui/feedback/InactiveConfirmPopup.css
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - backend/EndlessBattle.Domain/Characters/JobBonusRules.cs
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - frontend/src/ui/create/JobBook.css
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - frontend/src/ui/create/JobBook.tsx
  - frontend/src/ui/forge/ForgePage.css
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Domain/VitalsTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/character/JobPages.css
  - backend/EndlessBattle.Api/Endpoints/JobEndpoints.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - frontend/src/api/publicData.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - backend/EndlessBattle.Domain/Characters/Vitals.cs
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/RestRulesTests.cs
  - backend/EndlessBattle.Domain/Content/JobBonus.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentRulesTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Forge/Socket.cs
  - frontend/src/game/jobBonus.ts
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/game/character.ts
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Support/TestJobs.cs
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/game/bagStats.ts
  - frontend/src/game/shop.ts
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Application/Admin/Content/JobBonusCheck.cs
  - frontend/src/ui/bag/testing.ts
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - docs/superpowers/specs/2026-10-23-deferred-backlog.md
  - frontend/src/game/skillOverview.ts
  - admin/src/content/jobs/JobListPage.tsx
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Domain/Equipment/Loadout.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/game/equipmentStats.ts
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/game/inactiveConfirm.ts
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/game/jobBook.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleRatings.cs
  - backend/openapi/EndlessBattle.Api.json
  - admin/src/api/schema.ts
  - frontend/src/ui/bag/ItemDetails.tsx
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/BuffsTests.cs
  - frontend/src/ui/forge/testing.ts
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/ui/shop/PurchaseCard.tsx
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
tests:
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/game/shop.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/ui/create/JobBook.test.tsx
  - frontend/src/game/jobBonus.test.ts
  - frontend/src/api/skillData.test.ts
  - frontend/src/game/forge.test.ts
  - frontend/src/ui/bag/BagInactiveMarks.test.tsx
  - frontend/src/ui/shop/ShopPurchase.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/api/publicData.test.ts
  - frontend/src/ui/bag/BagInactiveConfirm.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
-->