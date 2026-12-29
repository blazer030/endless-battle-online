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

When a player action fails on any screen but the forge, the inn, the shop, the bag, the companions screen and the character screen, the screen SHALL show the failure popup: a frame on the formal paper (see "Popup papers"), a red wax seal with a white "！", one line of red text and a light "確定" button 150 pixels wide (see "Popup button colours"). The text SHALL be `連線失敗` when the request did not reach the server or the server answered without reason codes the screen knows, and otherwise the screen's own text for the first reason code it knows; the texts of other reason codes SHALL NOT be joined to it. The popup SHALL fade in while scaling from 0.92 to 1 over 0.22 seconds and fade out over 0.15 seconds. Pressing "確定" or anywhere outside the popup SHALL close it, and the screen SHALL keep the state it had before the action. The forge screen SHALL NOT show the failure popup; its failures are spoken by the smith (see the `forge-screen` capability, "Waiting and failures"). The inn screen SHALL NOT show it either; its failures are spoken by the innkeeper (see the `inn-screen` capability, "Booking results" and "Automatic rest panel"). The shop screen SHALL NOT show it either; a failed purchase is spoken by the shopkeeper (see the `shop-screen` capability, "Purchase results"). The bag screen SHALL NOT show it either; a failed action is spoken by the player's character (see the `bag-screen` capability, "Action results"). The companions screen SHALL NOT show it either; a failed action is spoken by its keeper (see the `companions-screen` capability, "Keepers speak results"). The character screen SHALL NOT show it either; a failed learning is spoken by the player's character (see the `character-screen` capability, "Learning from the skills page").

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

#### Scenario: The bag does not use the popup

- **WHEN** a bag action is rejected
- **THEN** no failure popup is shown and the character's dialogue box shows the failure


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

#### Scenario: The character screen does not use the popup

- **WHEN** learning a skill is rejected
- **THEN** no failure popup is shown and the character's dialogue box shows the failure

---
### Requirement: Feedback timings live with the other motion constants

The waiting delay (0.45 seconds), the minimum time the ink dots stay (300 milliseconds), the ink dots' fade-in and fade-out (0.2 and 0.15 seconds) and the popup's fade-in and fade-out (0.22 and 0.15 seconds) SHALL be defined in `frontend/src/motion/timings.ts`, and the title screen SHALL use the same waiting delay for its own ink dots rather than a constant of its own.

#### Scenario: The title screen waits the same time

- **WHEN** the title screen is sending a sign-in whose answer takes 2 seconds
- **THEN** its ink dots appear after the waiting delay, 0.45 seconds


<!-- @trace
source: title-talk-screen
updated: 2026-12-29
code:
  - frontend/src/ui/create/JobPanel.tsx
  - frontend/src/ui/create/CreationHero.tsx
  - frontend/src/ui/title/TitleScreen.css
  - frontend/src/game/jobBook.ts
  - frontend/src/game/jobIntroduction.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/create/JobBook.tsx
  - frontend/src/ui/title/WarmLight.tsx
  - frontend/src/ui/confirmKey.ts
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/create/art.ts
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/game/titleScreen.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/assets/title/hall.webp
  - frontend/src/ui/title/Passage.css
  - frontend/src/assets/title/bookmark-sorcerer.webp
  - frontend/src/ui/jobs/SkillRow.tsx
  - frontend/src/ui/feedback/ActionWait.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - frontend/src/ui/feedback/WaitDots.tsx
  - frontend/src/api/schema.ts
  - frontend/src/assets/title/card-sealed.webp
  - frontend/src/ui/title/TitleBackdrop.tsx
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - frontend/src/ui/useShortenedMotion.ts
  - frontend/src/ui/title/TitleScene.css
  - frontend/src/assets/title/note.webp
  - frontend/src/ui/create/RegistryCard.tsx
  - frontend/src/ui/temple/JobDetailPanel.tsx
  - frontend/src/ui/title/TitlePanel.tsx
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/assets/title/card-blank.webp
  - frontend/src/assets/title/bookmark-thief.webp
  - frontend/src/ui/title/TitlePanel.css
  - frontend/src/assets/title/bookmark-warrior.webp
  - frontend/src/ui/title/TitleScene.tsx
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - frontend/src/ui/create/useDeparture.ts
  - frontend/src/game/creationTalk.ts
  - frontend/src/assets/title/bookmark-bard.webp
  - frontend/src/ui/title/Passage.tsx
  - frontend/src/ui/create/flavor.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - frontend/src/ui/jobs/JobIntroduction.tsx
  - frontend/src/game/departure.ts
  - frontend/src/ui/create/CreateScreen.tsx
  - frontend/src/ui/create/JobBook.css
  - frontend/src/ui/App.tsx
  - frontend/src/game/creationDraft.ts
  - docs/art/README.md
  - frontend/src/api/publicData.ts
  - frontend/src/ui/create/NameInput.tsx
  - frontend/src/assets/title/desk.webp
  - frontend/src/ui/create/CreationHero.css
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/names.ts
  - frontend/src/ui/title/TitleBackdrop.css
  - frontend/src/ui/title/WarmLight.css
  - frontend/src/ui/GameScreen.tsx
tests:
  - frontend/src/game/creationTalk.test.ts
  - frontend/src/api/publicData.test.ts
  - frontend/src/game/names.test.ts
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/create/CreateSubmit.test.tsx
  - frontend/src/ui/create/CreateScreen.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/create/JobBook.test.tsx
  - frontend/src/game/departure.test.ts
  - frontend/src/ui/title/TitleBackdrop.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/motion/timings.test.ts
  - frontend/src/game/jobIntroduction.test.ts
  - frontend/src/ui/title/TitleScene.test.tsx
  - frontend/src/ui/title/TitleScreen.test.tsx
  - frontend/src/game/creationDraft.test.ts
  - frontend/src/game/titleScreen.test.ts
-->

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

On the inn, companions, honour, missions, character, bag, shop and forge screens, an NPC line marked failed SHALL be announced as an alert (`role="alert"`) and other NPC lines SHALL stay polite status messages; on every one of these screens but the forge, the inn, the bag, the companions screen, the honour screen and the character screen a load failure SHALL be announced by the load failure popup, an alert dialog (`role="alertdialog"`) named `讀取失敗`, and SHALL NOT also be announced by a line in the page. On the forge, inn, bag, companions, honour and character screens a failure result of the dialogue box, a load failure included, SHALL be announced as an alert (`role="alert"`) and no alert dialog SHALL be shown, except on the character screen's stat detail page, whose failed load is announced by the load failure popup. On the shop screen a failure result of the dialogue box SHALL be announced the same way, the failed load of a shop's goods included, while a failed load of the character or the inventory SHALL be announced by the load failure popup. While a screen, a shop's goods or a page is loading, it SHALL expose exactly one status (`role="status"`) named `讀取中`, which is not visible and is removed when loading ends.

#### Scenario: Loading is announced

- **WHEN** the bag screen is opened and the inventory has not arrived
- **THEN** one status named `讀取中` exists, and it is gone once the inventory and the character have arrived

#### Scenario: A failed keeper line is an alert

- **WHEN** Mira says a line marked failed
- **THEN** the line is exposed with `role="alert"`

#### Scenario: A load failure is announced by the popup

- **WHEN** the mission board request fails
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

#### Scenario: A bag load failure is announced by the dialogue box

- **WHEN** the bag screen's inventory request fails
- **THEN** one alert holding `讀取失敗` exists and no alert dialog is shown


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

#### Scenario: An honour load failure is announced by the dialogue box

- **WHEN** the honour listing request fails
- **THEN** one alert holding `讀取失敗` exists and no alert dialog is shown

#### Scenario: A character screen load failure is announced by the dialogue box

- **WHEN** one of the character screen's opening requests fails
- **THEN** one alert holding `讀取失敗` exists and no alert dialog is shown

---
### Requirement: Popup button colours

On the new-design screens, a popup button that changes the game state SHALL be red: `--seal-red` background and `--paper` text. A button that only closes, goes back or acknowledges (確定, 取消, 關閉) SHALL be light: `--paper` background, `--ink` text and a thin `--umber` border. The failure popup and a result popup with one button SHALL show a light "確定" 150 pixels wide. A popup with two buttons SHALL put the light button on the left and the single red button on the right, both the same width.

#### Scenario: Popups with one button use a light 確定

- **WHEN** the failure popup or the level-up popup opens
- **THEN** its "確定" has the light look and no red background

#### Scenario: The red button is on the right

- **WHEN** a popup with a closing button and a button that changes the game state opens
- **THEN** the light button is on the left and the red button is on the right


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
### Requirement: Disabled controls look

On the new-design screens a disabled control SHALL be drawn at 0.45 opacity, its own text and icons included, and SHALL use the default cursor and no press feedback. Coloured controls (red seals and coloured picture cells) SHALL also be greyscaled at 0.85. All other controls (light buttons, text buttons, back buttons, close buttons, quantity steppers, option buttons, mode switches, list rows and check rows) SHALL NOT be greyscaled. A disabled control SHALL NOT change its background or text colour to show it is disabled. A short note telling why a control is disabled (for example "Lv 2 起") SHALL NOT be faded with it. The forge, inn, shop, bag, temple, companions and character screens are built from UI kit components, whose disabled look is described by the `ui-kit` capability; this requirement does not apply to them.

#### Scenario: Disabled levels

- **WHEN** controls are disabled
- **THEN** they look as follows

##### Example: disabled looks

| Control | Opacity | Greyscale |
| --- | --- | --- |
| a red seal | 0.45 | 0.85 |
| a light popup button | 0.45 | none |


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
### Requirement: Shared load failure popup

When loading the data a screen, a page or a sheet needs fails on any screen but the forge, the inn, the bag, the companions screen, the honour screen and the character screen, the screen SHALL show the load failure popup instead of any failure layout of its own: the frame, red wax seal and red text of the failure popup (see "Shared failure popup") with the text `讀取失敗`, and two light buttons side by side, each 120 pixels wide (see "Popup button colours"). The right button SHALL read `再試一次`; pressing it SHALL close the popup and send the failed load again, and when that load fails the popup SHALL be shown again. The left button SHALL read `回城鎮` when the failed load is the one a screen makes on opening, and pressing it SHALL leave the screen for the town the same way the screen's own back control does; it SHALL read `關閉` when the failed load belongs to a page or sheet opened inside a screen, and pressing it SHALL close the popup and return to where that page or sheet was opened from. Pressing outside the popup SHALL NOT close it. While the popup is shown, and after `再試一次` until the load answers, what lies behind it SHALL look the way it does while loading. The text SHALL be the same for every screen and every cause; no NPC SHALL speak a line for a load failure, and an NPC speech bubble SHALL be hidden while the popup is shown. The forge screen SHALL NOT show this popup; its load failure is spoken by the smith (see the `forge-screen` capability, "Loading the forge screen"). The inn screen SHALL NOT show it either; its load failure is spoken by the innkeeper (see the `inn-screen` capability, "Inn load failure"). The shop screen SHALL show it only when the character or the inventory fails to load; a failed load of a shop's goods is spoken by the shopkeeper (see the `shop-screen` capability, "Loading the shop screen"). The bag screen SHALL NOT show it; its load failure is spoken by the player's character (see the `bag-screen` capability, "Loading the bag screen"). The companions screen SHALL NOT show it; its load failures are spoken by its keepers (see the `companions-screen` capability, "Keepers speak load failures"). The honour screen SHALL NOT show it; its load failure is spoken by Lise (see the `honour-screen` capability, "Loading the honour screen"). The character screen SHALL NOT show it; its load failure is spoken by the player's character (see the `character-screen` capability, "Loading and load failure"); its stat detail page, which is reachable only with the `debug` parameter, is the one exception and SHALL show this popup with `關閉` when its breakdown fails to load.

| Screen | Failed load | Left button | Left button leads to |
| --- | --- | --- | --- |
| missions | the mission board | 回城鎮 | town |
| shop | character or inventory | 回城鎮 | town |
| character | the breakdown of the stat detail page | 關閉 | the abilities page |
| adventure | the world list of the map | 關閉 | the adventure screen with the map closed |

#### Scenario: Retry succeeds

- **WHEN** the mission board request fails, the player presses `再試一次` and the second load succeeds
- **THEN** the popup closes and the mission board is shown once the answer arrives

#### Scenario: Retry fails again

- **WHEN** the player presses `再試一次` and the load fails again
- **THEN** the popup is shown again with `讀取失敗`

#### Scenario: Leaving for the town

- **WHEN** the mission board fails to load and the player presses `回城鎮`
- **THEN** the town is shown

#### Scenario: Closing a failed part

- **WHEN** the world list fails to load on the adventure screen's map and the player presses `關閉`
- **THEN** the popup closes and the adventure screen is shown with the map closed

#### Scenario: The honour screen does not use the popup

- **WHEN** the honour data fails to load
- **THEN** no load failure popup is shown and Lise speaks the load failure

#### Scenario: Pressing outside does nothing

- **WHEN** the load failure popup is shown and the player presses outside it
- **THEN** the popup stays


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

#### Scenario: The character screen does not use the popup

- **WHEN** one of the character screen's opening requests fails
- **THEN** no load failure popup is shown and the character speaks the load failure

---
### Requirement: Popup papers

On the new-design screens every popup and system note SHALL be drawn on one of two straight-edged papers, chosen by what the popup tells the player:

| Paper | Used for |
| ----- | -------- |
| Certificate paper (single line frame with gold corner flourishes) | Popups that report a success or a gain: the level-up popup (升級) and the 離開期間 summary. |
| Formal paper (double line frame, no flourishes) | Every other popup: action failures, the shared load failure popup, confirmations, the title screen's load failure note, and the character creation answer box. |

A popup that reports a failure SHALL NOT use the certificate paper. A new popup SHALL use the certificate paper only when it reports a success or a gain, and the formal paper otherwise. The formal paper SHALL be the default of the shared popup.

Papers that belong to the game world SHALL keep the torn-edge parchment and are not popups under this rule: the mission slips, notes and piles of the mission board (including a completed mission's slip).

Both popup papers SHALL be opaque, straight-edged and drawn as a nine-slice frame over a sheet colour that fills the whole box, so that no seam shows between the slices at any stage scale, including a stage scaled up to 1.1 times. The corner flourishes of the certificate paper SHALL NOT be covered by the popup's title, seal or buttons.

#### Scenario: A success popup

- **WHEN** the character gains a level and the 升級 popup is shown
- **THEN** the popup is on the certificate paper

#### Scenario: A confirmation

- **WHEN** a confirmation popup is shown
- **THEN** the popup is on the formal paper

#### Scenario: A failure never gets the flourishes

- **WHEN** an action fails or a load fails on any new-design screen
- **THEN** the popup is on the formal paper

#### Scenario: A completed mission keeps its slip

- **WHEN** a mission is completed on the mission board
- **THEN** its slip stays on the torn-edge parchment with the 完 seal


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
### Requirement: Confirmation before equipment becomes inactive

An equipped item is newly inactive when it is active before an action, would be inactive after it, and would still be equipped after it; the item being unequipped or replaced is never in the list. The list SHALL be computed in `src/game` with the rules of the `job-bonuses` capability, from the inventory's equipment and the job bonuses that apply after the action (the target job's `bonuses` for a job change), and SHALL be ordered 武器, 頭部, 身體, 手部, 腳部, 飾品.

Unequipping an item and equipping an item SHALL first ask the player when the list is not empty, and SHALL be carried out directly, without asking, when it is empty; the question is asked by the player's character in the talk layer (see the `bag-screen` capability, "Question before equipment becomes inactive"). A job change and a rebirth are confirmed every time, by the priestess in the talk layer, and their confirmations show the list when it is not empty (see the `temple-jobs` capability, "Job change is confirmed every time", and the `rebirth-screen` capability, "Rebirth is confirmed before it is sent"). No action SHALL ask with a popup on formal paper. No further notice about inactive equipment SHALL follow the action, and equipment that becomes active again SHALL NOT be announced.

#### Scenario: Already inactive equipment is not listed

- **GIVEN** boots that are already inactive and a target job that changes no other item
- **WHEN** the list for a change to that job is computed
- **THEN** the list is empty

##### Example: a chain is listed in slot order

- **GIVEN** a character with own strength 28 and agility 48 as a job with no bonuses, wearing gloves (strength 3, no requirement), a ring (agility 5, requires strength 30) and boots (requires agility 50)
- **WHEN** the list for a change to a job whose bonuses are strength −10% is computed
- **THEN** the list is the boots (腳部) and then the ring (飾品)

#### Scenario: A job change shows the list in its confirmation

- **GIVEN** a character with own strength 28 wearing an active ring that requires strength 30 and active gloves with strength 3
- **WHEN** the player presses "轉職" for a job named 術士 whose bonuses are strength −10%
- **THEN** no request is sent and the temple's confirmation lists the ring with 飾品

<!-- @trace
source: temple-talk-screen
updated: 2026-12-28
code:
  - frontend/src/assets/temple/hall.webp
  - frontend/src/ui/character/StatDetailPage.tsx
  - frontend/src/ui/temple/PriestessTalk.tsx
  - frontend/src/ui/temple/TempleScreen.tsx
  - frontend/src/ui/feedback/InactiveConfirmPopup.tsx
  - frontend/src/render/portraitPoints.ts
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/game/jobPages.ts
  - frontend/src/ui/feedback/useLoad.ts
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - frontend/src/ui/character/JobList.tsx
  - docs/art/README.md
  - frontend/src/ui/skills/SkillLevelSlider.css
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - frontend/src/ui/kit/Slider.tsx
  - frontend/src/ui/kit/LevelSlider.stories.tsx
  - frontend/src/ui/character/JobRowButton.tsx
  - frontend/src/ui/temple/JobRows.tsx
  - frontend/src/ui/feedback/InactiveConfirmPopup.css
  - frontend/src/ui/ContentImage.tsx
  - frontend/src/ui/kit/LevelSlider.tsx
  - frontend/src/ui/skills/SkillLevelSlider.tsx
  - frontend/src/assets/temple/oath-paper.webp
  - frontend/src/ui/character/JobPages.css
  - frontend/src/game/inactiveConfirm.ts
  - frontend/src/game/templeJobs.ts
  - frontend/src/ui/temple/JobListPanel.tsx
  - frontend/src/ui/kit/sliderKeys.ts
  - frontend/src/ui/temple/RebirthCeremony.tsx
  - frontend/src/ui/kit/JobRow.stories.tsx
  - frontend/src/game/skillInformation.ts
  - frontend/src/ui/character/JobChangedPopup.tsx
  - frontend/src/ui/character/testing.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/temple/JobDetailPanel.tsx
  - frontend/src/render/portraitFigure.ts
  - frontend/src/game/templeTalk.ts
  - frontend/src/assets/temple/quill.webp
  - frontend/src/ui/kit/StatusTag.tsx
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/assets/temple/interior.webp
  - frontend/src/ui/temple/RebirthConfirmPopup.tsx
  - frontend/src/ui/temple/RebirthDonePopup.tsx
  - frontend/src/ui/temple/RebirthPanel.tsx
  - frontend/src/assets/temple/stamp.webp
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/bag/EquipmentPage.tsx
  - frontend/src/ui/temple/ConfirmationCard.tsx
  - frontend/src/ui/temple/TempleScreen.css
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/ui/kit/JobRow.tsx
  - frontend/src/ui/temple/JobChangedScene.tsx
  - frontend/src/ui/character/JobDetail.tsx
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/ui/theme.css
  - frontend/src/game/town.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/character/StatDetailPage.css
  - frontend/src/game/rebirth.ts
tests:
  - frontend/src/ui/kit/Panel.test.tsx
  - frontend/src/ui/town/TownScreen.test.tsx
  - frontend/src/ui/kit/JobRow.test.tsx
  - frontend/src/ui/temple/TempleScreen.test.tsx
  - frontend/src/game/skillInformation.test.ts
  - frontend/src/game/town.test.ts
  - frontend/src/ui/feedback/useLoad.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/templeTalk.test.ts
  - frontend/src/game/jobPages.test.ts
  - frontend/src/ui/temple/ChangingJob.test.tsx
  - frontend/src/game/templeJobs.test.ts
  - frontend/src/render/portraitPoints.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/rebirth.test.ts
  - frontend/src/ui/kit/LevelSlider.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/temple/Rebirth.test.tsx
-->