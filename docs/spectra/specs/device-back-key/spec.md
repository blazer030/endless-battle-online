# device-back-key Specification

## Purpose

What the device's back key, the browser's back button and the back swipe do inside the game: they take one step back on the topmost layer instead of leaving the page.

## Requirements

### Requirement: The back key stays in the game

Once the player is in the game (the town, a facility screen or the adventure screen) and has touched the page at least once, pressing the device's back key, the browser's back button or the back swipe SHALL NOT leave the page, SHALL NOT change the address, and SHALL NOT leave an entry the browser's forward button can go to. The public info pages (paths starting with `/info`) SHALL keep their own back behaviour.

#### Scenario: Back at a facility screen

- **WHEN** the player is at the honour screen and presses the device's back key
- **THEN** the game is still shown and the address is unchanged

#### Scenario: Pressing back many times

- **WHEN** the player is in the town and presses the device's back key five times
- **THEN** the town is still shown

#### Scenario: Info pages are untouched

- **WHEN** the player is on an info page with a detail open and presses the device's back key
- **THEN** the info page handles it as before


<!-- @trace
source: device-back-key
updated: 2026-12-28
code:
  - frontend/src/ui/shop/ShopkeeperTalk.tsx
  - frontend/src/game/backSteps.ts
  - frontend/src/ui/stage/BackLayer.tsx
  - frontend/src/ui/companions/RenameField.tsx
  - docs/art/prompts/demo/MarchPlaces.md
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/inn/InnkeeperTalk.tsx
  - frontend/src/ui/feedback/ActionWait.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/stage/PutAway.tsx
  - frontend/src/ui/stage/backStep.ts
  - frontend/src/ui/adventure/AdventureMap.tsx
  - frontend/src/ui/title/TitleScreen.tsx
  - frontend/src/ui/companions/HallPage.tsx
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - frontend/src/ui/feedback/Popup.tsx
  - frontend/src/ui/bag/SortButton.tsx
  - frontend/src/ui/feedback/LoadFailurePopup.tsx
  - frontend/src/ui/App.tsx
  - frontend/src/ui/companions/StablePage.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/ui/kit/BackButton.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/ui/create/CreateScreen.tsx
  - docs/art/prompts/demo/README.md
  - frontend/src/ui/adventure/AdventureSheet.tsx
  - frontend/src/ui/stage/useDeviceBack.ts
  - frontend/src/ui/town/TownBonuses.tsx
  - frontend/src/ui/bag/BagTalkLayer.tsx
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/bag/BatchBar.tsx
  - frontend/src/ui/companions/BackButton.tsx
  - frontend/src/ui/honour/ClerkTalk.tsx
  - frontend/src/ui/missions/MissionSheet.tsx
  - frontend/src/ui/forge/SmithTalk.tsx
tests:
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/ui/create/CreateScreen.test.tsx
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/ui/title/TitleScreen.test.tsx
  - frontend/src/ui/stage/PutAway.test.tsx
  - frontend/src/ui/companions/BackButton.test.tsx
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/test/deviceBack.ts
  - frontend/src/game/backSteps.test.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/ui/stage/useDeviceBack.test.tsx
  - frontend/src/ui/town/TownScreen.test.tsx
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/companions/HallPage.test.tsx
  - frontend/src/ui/companions/StablePage.test.tsx
  - frontend/src/ui/bag/BagPage.test.tsx
  - frontend/src/ui/kit/TalkLayer.test.tsx
-->

---
### Requirement: The back key takes one step back on the topmost layer

In the game, pressing the back key SHALL do exactly what the topmost layer on screen offers for going one step back, and nothing below that layer SHALL react. The topmost layer is the one that appeared last. What each kind of layer does:

| Topmost layer | The back key does |
| --- | --- |
| A popup that closes when the player taps outside it | the same as tapping outside it |
| The load failure popup | the same as its leave button (the one that is not `再試一次`) |
| An NPC dialogue without options that closes when the player taps outside the dialogue box (a greeting, a result) | the same as tapping outside it |
| An NPC dialogue with options, one of which withdraws without doing anything (`取消`, `好了`, `收好`, `先不要`, `繼續兌換`, the `回…` option of a spoken load failure) | the same as choosing that option |
| An in-place confirmation or edit with a `取消` (abandoning a mission, the bag's batch sale) | the same as `取消` |
| The job introduction panel on the character creation screen | the same as its back button `登記證` |
| Registering on the title screen's panel | changes the panel to signing in |
| A sheet, a detail or a sub-page with its own close or back control | the same as that control |
| A screen with a back control and nothing open above it | the same as that back control |

An entrance menu (the option list a facility shows on arrival, as at the forge, the inn and the bag) SHALL NOT count as a layer: while it is shown the back key SHALL do the same as the screen's back control.

#### Scenario: Back from a screen

- **WHEN** the player is at the honour screen's exchange panel with nothing open and presses the back key
- **THEN** the town is shown at the guild square segment, as when `公會前` is pressed

#### Scenario: A dialogue closes first

- **WHEN** the honour screen shows the confirmation of an exchange and the player presses the back key
- **THEN** the exchange panel is shown as when `取消` is chosen, no exchange is sent, and the honour screen is still open

#### Scenario: A result with options

- **WHEN** the honour screen says a mercenary was signed with the options `去派遣` and `繼續兌換` and the player presses the back key
- **THEN** the exchange panel is shown as when `繼續兌換` is chosen

#### Scenario: An entrance menu is not a layer

- **WHEN** the forge shows its entrance menu and the player presses the back key
- **THEN** the town is shown, as when the forge's back control is pressed

#### Scenario: A keeper's question

- **WHEN** Mira asks whether to release a pet and the player presses the back key
- **THEN** the question is withdrawn as when `取消` is chosen, the pet is kept and the pet information page is still shown

#### Scenario: A popup closes first

- **WHEN** a popup that closes when the player taps outside it is open over a screen and the player presses the back key
- **THEN** the popup closes and that screen is still shown

#### Scenario: Load failure popup leaves

- **WHEN** the missions screen shows the load failure popup with `再試一次` and `回城鎮` and the player presses the back key
- **THEN** the town is shown and no retry is sent

#### Scenario: A screen opened from the forge

- **WHEN** the forge opened the shop and the player presses the back key with nothing open in the shop
- **THEN** the forge is shown, as when the shop's back control is pressed

#### Scenario: One step per press

- **WHEN** the temple shows a job's detail opened from the job list and the player presses the back key twice
- **THEN** the first press shows the job list and the second shows the temple's entry menu

#### Scenario: A stable opened from the bag

- **WHEN** the pet list was opened from the bag's `去獸欄` and the player presses the back key
- **THEN** the bag is shown, as when `背包` is pressed

#### Scenario: The bag's full stable question

- **WHEN** the bag's character says `獸欄已滿` with `去獸欄` and `先不要` and the player presses the back key
- **THEN** the bag page is shown as when `先不要` is chosen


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
### Requirement: The back key does nothing when there is no step back

In the game, pressing the back key SHALL do nothing, and the screen SHALL stay as it is, in each of these cases: the town with nothing open; a topmost layer that offers no way back (a dialogue whose options all do something, or a card being stamped or sent); while a sent action is waiting for its result; while the topmost back control is disabled; and during a screen's opening or closing reveal.

#### Scenario: Town

- **WHEN** the player is in the town with nothing open and presses the back key
- **THEN** the town is still shown and no request is sent

#### Scenario: Waiting for a result

- **WHEN** the player has chosen `兌換` at the honour screen, the answer has not arrived and the player presses the back key
- **THEN** the confirmation is still shown, and when the answer arrives its result is spoken as usual

#### Scenario: Disabled back control

- **WHEN** the pet information page's back control is disabled while a request is being sent and the player presses the back key
- **THEN** the pet information page is still shown

#### Scenario: A blocked layer does not let the press through

- **WHEN** a dialogue whose options all do something is open over a screen that has a back control, and the player presses the back key
- **THEN** the dialogue is still open and the screen below has not gone back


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
### Requirement: Before entering the game the back key may leave

On the title screen and the character creation screen the back key SHALL take the steps of capability `title-and-character-creation`, "Device back key on the title and in character creation"; where that gives no step — `Touch to Start`, the sign-in panel while signing in, the load failure of the title, the welcome and the departure — the back key SHALL behave as the browser's own back.

#### Scenario: Title screen with nothing open

- **WHEN** the title screen is shown with nothing open and the player presses the back key
- **THEN** the browser goes back as it would without the game handling it

#### Scenario: Registering on the panel

- **WHEN** the title screen's panel shows registering and the player presses the back key
- **THEN** the panel shows signing in and the title screen is still open

#### Scenario: A question on the character creation screen

- **WHEN** the character creation screen asks for the name and the player presses the back key
- **THEN** 莉瑟 asks whether to leave, as when `標題` is pressed, and the character creation screen is still shown

#### Scenario: Title load failure

- **WHEN** the title screen shows only its load failure dialogue with `重試` and the player presses the back key
- **THEN** the browser goes back as it would without the game handling it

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