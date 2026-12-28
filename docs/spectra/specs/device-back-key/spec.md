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
| An NPC dialogue with options, one of which withdraws without doing anything (`取消`, `好了`, `收好`, `繼續兌換`, the `回…` option of a spoken load failure) | the same as choosing that option |
| An in-place confirmation or edit with a `取消` (renaming, ending a contract, releasing a pet, abandoning a mission, the bag's batch sale) | the same as `取消` |
| The job book on the character creation screen | closes the book |
| The blank registration card on the title screen | returns to the player's own card |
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

#### Scenario: An in-place confirmation

- **WHEN** the stable page asks whether to release a pet and the player presses the back key
- **THEN** the question is withdrawn as when `取消` is chosen, the pet is kept and the stable page is still shown

#### Scenario: A popup closes first

- **WHEN** a failure popup is open over the mercenary hall and the player presses the back key
- **THEN** the popup closes and the mercenary hall is still shown

#### Scenario: Load failure popup leaves

- **WHEN** the companions entrance shows the load failure popup with `再試一次` and `回城鎮` and the player presses the back key
- **THEN** the town is shown and no retry is sent

#### Scenario: A screen opened from the forge

- **WHEN** the forge opened the shop and the player presses the back key with nothing open in the shop
- **THEN** the forge is shown, as when the shop's back control is pressed

#### Scenario: One step per press

- **WHEN** the temple shows a job's detail opened from the job list and the player presses the back key twice
- **THEN** the first press shows the job list and the second shows the temple's entry menu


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

- **WHEN** the stable page's back control is disabled while a request is being sent and the player presses the back key
- **THEN** the stable page is still shown

#### Scenario: A blocked layer does not let the press through

- **WHEN** a dialogue whose options all do something is open over a screen that has a back control, and the player presses the back key
- **THEN** the dialogue is still open and the screen below has not gone back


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
### Requirement: Before entering the game the back key may leave

On the title screen and the character creation screen, when a layer with a step back is open the back key SHALL take that step as in the game; when there is none, the back key SHALL behave as the browser's own back.

#### Scenario: Title screen with nothing open

- **WHEN** the title screen is shown with nothing open and the player presses the back key
- **THEN** the browser goes back as it would without the game handling it

#### Scenario: The blank registration card

- **WHEN** the title screen shows the blank registration card and the player presses the back key
- **THEN** the player's own card is shown and the title screen is still open

#### Scenario: A paper on the character creation screen

- **WHEN** the character creation screen shows the paper for the name and the player presses the back key
- **THEN** the paper closes and the character creation screen is still shown

#### Scenario: Title load failure

- **WHEN** the title screen shows only its load failure note with `重試` and the player presses the back key
- **THEN** the browser goes back as it would without the game handling it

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