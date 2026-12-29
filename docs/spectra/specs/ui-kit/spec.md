# ui-kit Specification

## Purpose

The UI kit is the single set of interface components every redesigned screen of the game front end is built from: colour tokens, buttons, the top bar, panels, tabs, tags, sliders, the dialogue box and the talk layer, plus a showcase that lists each component in each of its states. It exists so that screens share one look and one behaviour instead of each writing its own.

## Requirements

### Requirement: Colour tokens

The game front end SHALL define eight colour palettes named `primary`, `secondary`, `tertiary`, `grey`, `error`, `warning`, `info` and `success`, plus `black`, as tokens in `frontend/src/ui/theme.css`, with the values of the design source. Utility classes SHALL be generated only for these colours: the default colours of the utility framework SHALL NOT be available. The UI kit components SHALL take every colour from these tokens. The colour variables that existed before the UI kit SHALL stay defined with the same values.

#### Scenario: A token has the value of the design source

- **WHEN** the theme stylesheet is read
- **THEN** `--color-primary-600` is `#23518f` and `--color-secondary-50` is `#fdf9ef`

#### Scenario: Earlier variables are kept

- **WHEN** the theme stylesheet is read
- **THEN** `--paper`, `--ink` and the other earlier colour variables have the values they had before


<!-- @trace
source: ui-kit-foundation
updated: 2026-12-27
code:
  - frontend/src/ui/kit/Tabs.stories.tsx
  - frontend/src/ui/adventure/useStageMarks.ts
  - frontend/.prettierignore
  - frontend/src/ui/kit/Slider.tsx
  - frontend/src/ui/kit/ProgressBar.stories.tsx
  - frontend/src/ui/kit/BackButton.tsx
  - frontend/src/ui/kit/MoneyPill.stories.tsx
  - frontend/src/ui/kit/Button.stories.tsx
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/ui/adventure/AdventureStage.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/.storybook/storybook.lock
  - frontend/src/ui/kit/BackButton.stories.tsx
  - frontend/src/game/battlePlayback.ts
  - frontend/src/ui/kit/RoundButton.tsx
  - frontend/src/game/battleEvents.ts
  - frontend/src/ui/kit/RequirementTag.tsx
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/game/missions.ts
  - frontend/src/game/stageModel.ts
  - frontend/Dockerfile
  - frontend/src/ui/kit/LevelRow.tsx
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - frontend/src/api/adventureData.ts
  - frontend/src/ui/theme.css
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/eslint.config.js
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Api/ActiveMissionsResponseTests.cs
  - frontend/src/ui/kit/Panel.tsx
  - backend/EndlessBattle.Application/Missions/ActiveMissionsReader.cs
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - frontend/src/ui/kit/StoryStage.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/ui/adventure/MissionPlaque.css
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/kit/StatusTag.tsx
  - frontend/src/ui/kit/Panel.stories.tsx
  - frontend/src/ui/adventure/AdventureScreen.css
  - frontend/src/ui/kit/RequirementTag.stories.tsx
  - frontend/src/ui/kit/TopBar.stories.tsx
  - frontend/src/ui/kit/LevelRow.stories.tsx
  - frontend/src/ui/kit/TopBar.tsx
  - frontend/src/ui/adventure/useMissionPlaque.ts
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/kit/kit.css
  - frontend/src/game/missionPlaque.ts
  - frontend/src/ui/kit/StatTag.stories.tsx
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/kit/Tabs.tsx
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - frontend/.storybook/preview.tsx
  - frontend/vite.config.ts
  - frontend/src/ui/kit/classes.ts
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/kit/StatTag.tsx
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - frontend/.storybook/main.ts
  - frontend/package.json
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/kit/PanelButton.tsx
  - frontend/src/ui/kit/LevelTag.tsx
  - frontend/src/ui/kit/Button.tsx
  - frontend/tsconfig.app.json
  - frontend/src/ui/kit/MoneyPill.tsx
  - frontend/src/ui/kit/PanelButton.stories.tsx
  - frontend/pnpm-workspace.yaml
  - frontend/src/api/schema.ts
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - frontend/src/assets/ui/grain.webp
  - backend/EndlessBattle.Application/Missions/MissionBoardReader.cs
  - frontend/src/ui/kit/Amount.tsx
  - frontend/src/ui/kit/LevelTag.stories.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/ui/kit/RoundButton.stories.tsx
  - DESIGN.md
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/adventure/AdventureStage.css
tests:
  - frontend/src/ui/kit/PanelButton.test.tsx
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/ui/kit/Tabs.test.tsx
  - frontend/src/ui/kit/BackButton.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/ui/kit/LevelRow.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/ui/kit/Panel.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/kit/ProgressBar.test.tsx
  - frontend/src/ui/kit/RequirementTag.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/ui/kit/Button.test.tsx
  - frontend/src/game/missionPlaque.test.ts
  - frontend/src/ui/kit/RoundButton.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/kit/MoneyPill.test.tsx
  - frontend/src/ui/theme.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/api/adventureData.test.ts
-->

---
### Requirement: Existing screens keep their look

Adding the UI kit SHALL NOT change how the screens that do not use it look or behave: no global reset stylesheet SHALL be loaded, and the kit SHALL NOT add rules that select elements outside its own components.

#### Scenario: A screen that does not use the kit

- **WHEN** the title, town, bag and forge screens are shown at a 390 × 700 stage before and after the UI kit is added
- **THEN** each screen looks the same in both


<!-- @trace
source: ui-kit-foundation
updated: 2026-12-27
code:
  - frontend/src/ui/kit/Tabs.stories.tsx
  - frontend/src/ui/adventure/useStageMarks.ts
  - frontend/.prettierignore
  - frontend/src/ui/kit/Slider.tsx
  - frontend/src/ui/kit/ProgressBar.stories.tsx
  - frontend/src/ui/kit/BackButton.tsx
  - frontend/src/ui/kit/MoneyPill.stories.tsx
  - frontend/src/ui/kit/Button.stories.tsx
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/ui/adventure/AdventureStage.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/.storybook/storybook.lock
  - frontend/src/ui/kit/BackButton.stories.tsx
  - frontend/src/game/battlePlayback.ts
  - frontend/src/ui/kit/RoundButton.tsx
  - frontend/src/game/battleEvents.ts
  - frontend/src/ui/kit/RequirementTag.tsx
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/game/missions.ts
  - frontend/src/game/stageModel.ts
  - frontend/Dockerfile
  - frontend/src/ui/kit/LevelRow.tsx
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - frontend/src/api/adventureData.ts
  - frontend/src/ui/theme.css
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/eslint.config.js
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Api/ActiveMissionsResponseTests.cs
  - frontend/src/ui/kit/Panel.tsx
  - backend/EndlessBattle.Application/Missions/ActiveMissionsReader.cs
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - frontend/src/ui/kit/StoryStage.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/ui/adventure/MissionPlaque.css
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/kit/StatusTag.tsx
  - frontend/src/ui/kit/Panel.stories.tsx
  - frontend/src/ui/adventure/AdventureScreen.css
  - frontend/src/ui/kit/RequirementTag.stories.tsx
  - frontend/src/ui/kit/TopBar.stories.tsx
  - frontend/src/ui/kit/LevelRow.stories.tsx
  - frontend/src/ui/kit/TopBar.tsx
  - frontend/src/ui/adventure/useMissionPlaque.ts
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/kit/kit.css
  - frontend/src/game/missionPlaque.ts
  - frontend/src/ui/kit/StatTag.stories.tsx
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/kit/Tabs.tsx
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - frontend/.storybook/preview.tsx
  - frontend/vite.config.ts
  - frontend/src/ui/kit/classes.ts
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/kit/StatTag.tsx
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - frontend/.storybook/main.ts
  - frontend/package.json
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/kit/PanelButton.tsx
  - frontend/src/ui/kit/LevelTag.tsx
  - frontend/src/ui/kit/Button.tsx
  - frontend/tsconfig.app.json
  - frontend/src/ui/kit/MoneyPill.tsx
  - frontend/src/ui/kit/PanelButton.stories.tsx
  - frontend/pnpm-workspace.yaml
  - frontend/src/api/schema.ts
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - frontend/src/assets/ui/grain.webp
  - backend/EndlessBattle.Application/Missions/MissionBoardReader.cs
  - frontend/src/ui/kit/Amount.tsx
  - frontend/src/ui/kit/LevelTag.stories.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/ui/kit/RoundButton.stories.tsx
  - DESIGN.md
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/adventure/AdventureStage.css
tests:
  - frontend/src/ui/kit/PanelButton.test.tsx
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/ui/kit/Tabs.test.tsx
  - frontend/src/ui/kit/BackButton.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/ui/kit/LevelRow.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/ui/kit/Panel.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/kit/ProgressBar.test.tsx
  - frontend/src/ui/kit/RequirementTag.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/ui/kit/Button.test.tsx
  - frontend/src/game/missionPlaque.test.ts
  - frontend/src/ui/kit/RoundButton.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/kit/MoneyPill.test.tsx
  - frontend/src/ui/theme.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/api/adventureData.test.ts
-->

---
### Requirement: Buttons

The UI kit SHALL provide a button in the kinds `primary`, `secondary`, `gold` and `danger`, each with its own colours for rest, hover and press, and a round icon button in the colours of `secondary`. A button SHALL call its action once when pressed. A disabled button SHALL be drawn in the disabled colours whatever its kind, SHALL NOT call its action and SHALL give no hover or press feedback. A button SHALL accept an amount of money to show beside its label, written with thousands separators after the money icon. The pressable area of a button and of a round button SHALL be at least 44 px high.

#### Scenario: Pressing a button

- **WHEN** the player presses an enabled `primary` button
- **THEN** its action is called once

#### Scenario: A disabled button does nothing

- **WHEN** the player presses a disabled `danger` button
- **THEN** its action is not called and the button is exposed as disabled to assistive technology

#### Scenario: A button with an amount

- **WHEN** a button is given the label "住宿" and the amount 12500
- **THEN** it shows "住宿" and "12,500"


<!-- @trace
source: ui-kit-foundation
updated: 2026-12-27
code:
  - frontend/src/ui/kit/Tabs.stories.tsx
  - frontend/src/ui/adventure/useStageMarks.ts
  - frontend/.prettierignore
  - frontend/src/ui/kit/Slider.tsx
  - frontend/src/ui/kit/ProgressBar.stories.tsx
  - frontend/src/ui/kit/BackButton.tsx
  - frontend/src/ui/kit/MoneyPill.stories.tsx
  - frontend/src/ui/kit/Button.stories.tsx
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/ui/adventure/AdventureStage.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/.storybook/storybook.lock
  - frontend/src/ui/kit/BackButton.stories.tsx
  - frontend/src/game/battlePlayback.ts
  - frontend/src/ui/kit/RoundButton.tsx
  - frontend/src/game/battleEvents.ts
  - frontend/src/ui/kit/RequirementTag.tsx
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/game/missions.ts
  - frontend/src/game/stageModel.ts
  - frontend/Dockerfile
  - frontend/src/ui/kit/LevelRow.tsx
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - frontend/src/api/adventureData.ts
  - frontend/src/ui/theme.css
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/eslint.config.js
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Api/ActiveMissionsResponseTests.cs
  - frontend/src/ui/kit/Panel.tsx
  - backend/EndlessBattle.Application/Missions/ActiveMissionsReader.cs
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - frontend/src/ui/kit/StoryStage.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/ui/adventure/MissionPlaque.css
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/kit/StatusTag.tsx
  - frontend/src/ui/kit/Panel.stories.tsx
  - frontend/src/ui/adventure/AdventureScreen.css
  - frontend/src/ui/kit/RequirementTag.stories.tsx
  - frontend/src/ui/kit/TopBar.stories.tsx
  - frontend/src/ui/kit/LevelRow.stories.tsx
  - frontend/src/ui/kit/TopBar.tsx
  - frontend/src/ui/adventure/useMissionPlaque.ts
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/kit/kit.css
  - frontend/src/game/missionPlaque.ts
  - frontend/src/ui/kit/StatTag.stories.tsx
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/kit/Tabs.tsx
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - frontend/.storybook/preview.tsx
  - frontend/vite.config.ts
  - frontend/src/ui/kit/classes.ts
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/kit/StatTag.tsx
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - frontend/.storybook/main.ts
  - frontend/package.json
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/kit/PanelButton.tsx
  - frontend/src/ui/kit/LevelTag.tsx
  - frontend/src/ui/kit/Button.tsx
  - frontend/tsconfig.app.json
  - frontend/src/ui/kit/MoneyPill.tsx
  - frontend/src/ui/kit/PanelButton.stories.tsx
  - frontend/pnpm-workspace.yaml
  - frontend/src/api/schema.ts
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - frontend/src/assets/ui/grain.webp
  - backend/EndlessBattle.Application/Missions/MissionBoardReader.cs
  - frontend/src/ui/kit/Amount.tsx
  - frontend/src/ui/kit/LevelTag.stories.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/ui/kit/RoundButton.stories.tsx
  - DESIGN.md
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/adventure/AdventureStage.css
tests:
  - frontend/src/ui/kit/PanelButton.test.tsx
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/ui/kit/Tabs.test.tsx
  - frontend/src/ui/kit/BackButton.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/ui/kit/LevelRow.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/ui/kit/Panel.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/kit/ProgressBar.test.tsx
  - frontend/src/ui/kit/RequirementTag.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/ui/kit/Button.test.tsx
  - frontend/src/game/missionPlaque.test.ts
  - frontend/src/ui/kit/RoundButton.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/kit/MoneyPill.test.tsx
  - frontend/src/ui/theme.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/api/adventureData.test.ts
-->

---
### Requirement: Top bar

The UI kit SHALL provide a back control and a money display for the top of a screen. The back control SHALL be a text button showing an arrow and the name of where it leads, and SHALL call its action when pressed. The money display SHALL show the amount with thousands separators beside the money icon and SHALL NOT be pressable or focusable.

#### Scenario: Back shows its destination

- **WHEN** the back control is given the label "市集"
- **THEN** it is a button named "市集" and pressing it calls its action

#### Scenario: Money is only shown

- **WHEN** the money display is given 51303076
- **THEN** it shows "51,303,076" and is not a button


<!-- @trace
source: ui-kit-foundation
updated: 2026-12-27
code:
  - frontend/src/ui/kit/Tabs.stories.tsx
  - frontend/src/ui/adventure/useStageMarks.ts
  - frontend/.prettierignore
  - frontend/src/ui/kit/Slider.tsx
  - frontend/src/ui/kit/ProgressBar.stories.tsx
  - frontend/src/ui/kit/BackButton.tsx
  - frontend/src/ui/kit/MoneyPill.stories.tsx
  - frontend/src/ui/kit/Button.stories.tsx
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/ui/adventure/AdventureStage.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/.storybook/storybook.lock
  - frontend/src/ui/kit/BackButton.stories.tsx
  - frontend/src/game/battlePlayback.ts
  - frontend/src/ui/kit/RoundButton.tsx
  - frontend/src/game/battleEvents.ts
  - frontend/src/ui/kit/RequirementTag.tsx
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/game/missions.ts
  - frontend/src/game/stageModel.ts
  - frontend/Dockerfile
  - frontend/src/ui/kit/LevelRow.tsx
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - frontend/src/api/adventureData.ts
  - frontend/src/ui/theme.css
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/eslint.config.js
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Api/ActiveMissionsResponseTests.cs
  - frontend/src/ui/kit/Panel.tsx
  - backend/EndlessBattle.Application/Missions/ActiveMissionsReader.cs
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - frontend/src/ui/kit/StoryStage.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/ui/adventure/MissionPlaque.css
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/kit/StatusTag.tsx
  - frontend/src/ui/kit/Panel.stories.tsx
  - frontend/src/ui/adventure/AdventureScreen.css
  - frontend/src/ui/kit/RequirementTag.stories.tsx
  - frontend/src/ui/kit/TopBar.stories.tsx
  - frontend/src/ui/kit/LevelRow.stories.tsx
  - frontend/src/ui/kit/TopBar.tsx
  - frontend/src/ui/adventure/useMissionPlaque.ts
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/kit/kit.css
  - frontend/src/game/missionPlaque.ts
  - frontend/src/ui/kit/StatTag.stories.tsx
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/kit/Tabs.tsx
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - frontend/.storybook/preview.tsx
  - frontend/vite.config.ts
  - frontend/src/ui/kit/classes.ts
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/kit/StatTag.tsx
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - frontend/.storybook/main.ts
  - frontend/package.json
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/kit/PanelButton.tsx
  - frontend/src/ui/kit/LevelTag.tsx
  - frontend/src/ui/kit/Button.tsx
  - frontend/tsconfig.app.json
  - frontend/src/ui/kit/MoneyPill.tsx
  - frontend/src/ui/kit/PanelButton.stories.tsx
  - frontend/pnpm-workspace.yaml
  - frontend/src/api/schema.ts
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - frontend/src/assets/ui/grain.webp
  - backend/EndlessBattle.Application/Missions/MissionBoardReader.cs
  - frontend/src/ui/kit/Amount.tsx
  - frontend/src/ui/kit/LevelTag.stories.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/ui/kit/RoundButton.stories.tsx
  - DESIGN.md
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/adventure/AdventureStage.css
tests:
  - frontend/src/ui/kit/PanelButton.test.tsx
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/ui/kit/Tabs.test.tsx
  - frontend/src/ui/kit/BackButton.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/ui/kit/LevelRow.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/ui/kit/Panel.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/kit/ProgressBar.test.tsx
  - frontend/src/ui/kit/RequirementTag.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/ui/kit/Button.test.tsx
  - frontend/src/game/missionPlaque.test.ts
  - frontend/src/ui/kit/RoundButton.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/kit/MoneyPill.test.tsx
  - frontend/src/ui/theme.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/api/adventureData.test.ts
-->

---
### Requirement: Panel and action bar

The UI kit SHALL provide a panel with an optional title row, a body that scrolls inside the panel when its content is taller, and an optional action bar fixed at the bottom of the panel that does not scroll with the body. The action bar SHALL show one line of text at the left and one button at the right. When the action cannot run, the caller gives a reason: the line SHALL show the reason in the error colour in place of the text and the button SHALL be disabled. A panel given no action SHALL NOT draw the action bar. The UI kit SHALL also provide the flat panel button, in the kinds `plain` and `primary`, for use inside a panel, with the disabled behaviour of "Buttons".

#### Scenario: An action that can run

- **WHEN** a panel is given the action "合成" with the text "可以做 3 次"
- **THEN** the bar shows "可以做 3 次" and an enabled button "合成"

#### Scenario: An action that cannot run

- **WHEN** a panel is given the action "合成" with the reason "材料不足"
- **THEN** the bar shows "材料不足", marked as an error, and the button "合成" is disabled

#### Scenario: No action

- **WHEN** a panel is given no action
- **THEN** no action bar is drawn


<!-- @trace
source: ui-kit-foundation
updated: 2026-12-27
code:
  - frontend/src/ui/kit/Tabs.stories.tsx
  - frontend/src/ui/adventure/useStageMarks.ts
  - frontend/.prettierignore
  - frontend/src/ui/kit/Slider.tsx
  - frontend/src/ui/kit/ProgressBar.stories.tsx
  - frontend/src/ui/kit/BackButton.tsx
  - frontend/src/ui/kit/MoneyPill.stories.tsx
  - frontend/src/ui/kit/Button.stories.tsx
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/ui/adventure/AdventureStage.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/.storybook/storybook.lock
  - frontend/src/ui/kit/BackButton.stories.tsx
  - frontend/src/game/battlePlayback.ts
  - frontend/src/ui/kit/RoundButton.tsx
  - frontend/src/game/battleEvents.ts
  - frontend/src/ui/kit/RequirementTag.tsx
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/game/missions.ts
  - frontend/src/game/stageModel.ts
  - frontend/Dockerfile
  - frontend/src/ui/kit/LevelRow.tsx
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - frontend/src/api/adventureData.ts
  - frontend/src/ui/theme.css
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/eslint.config.js
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Api/ActiveMissionsResponseTests.cs
  - frontend/src/ui/kit/Panel.tsx
  - backend/EndlessBattle.Application/Missions/ActiveMissionsReader.cs
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - frontend/src/ui/kit/StoryStage.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/ui/adventure/MissionPlaque.css
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/kit/StatusTag.tsx
  - frontend/src/ui/kit/Panel.stories.tsx
  - frontend/src/ui/adventure/AdventureScreen.css
  - frontend/src/ui/kit/RequirementTag.stories.tsx
  - frontend/src/ui/kit/TopBar.stories.tsx
  - frontend/src/ui/kit/LevelRow.stories.tsx
  - frontend/src/ui/kit/TopBar.tsx
  - frontend/src/ui/adventure/useMissionPlaque.ts
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/kit/kit.css
  - frontend/src/game/missionPlaque.ts
  - frontend/src/ui/kit/StatTag.stories.tsx
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/kit/Tabs.tsx
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - frontend/.storybook/preview.tsx
  - frontend/vite.config.ts
  - frontend/src/ui/kit/classes.ts
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/kit/StatTag.tsx
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - frontend/.storybook/main.ts
  - frontend/package.json
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/kit/PanelButton.tsx
  - frontend/src/ui/kit/LevelTag.tsx
  - frontend/src/ui/kit/Button.tsx
  - frontend/tsconfig.app.json
  - frontend/src/ui/kit/MoneyPill.tsx
  - frontend/src/ui/kit/PanelButton.stories.tsx
  - frontend/pnpm-workspace.yaml
  - frontend/src/api/schema.ts
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - frontend/src/assets/ui/grain.webp
  - backend/EndlessBattle.Application/Missions/MissionBoardReader.cs
  - frontend/src/ui/kit/Amount.tsx
  - frontend/src/ui/kit/LevelTag.stories.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/ui/kit/RoundButton.stories.tsx
  - DESIGN.md
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/adventure/AdventureStage.css
tests:
  - frontend/src/ui/kit/PanelButton.test.tsx
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/ui/kit/Tabs.test.tsx
  - frontend/src/ui/kit/BackButton.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/ui/kit/LevelRow.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/ui/kit/Panel.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/kit/ProgressBar.test.tsx
  - frontend/src/ui/kit/RequirementTag.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/ui/kit/Button.test.tsx
  - frontend/src/game/missionPlaque.test.ts
  - frontend/src/ui/kit/RoundButton.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/kit/MoneyPill.test.tsx
  - frontend/src/ui/theme.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/api/adventureData.test.ts
-->

---
### Requirement: Tabs and level row

The UI kit SHALL provide tabs: one row of labelled tabs of which exactly one is selected, exposed as a tab list to assistive technology. Pressing an enabled tab SHALL select it and report the selection to the caller. A tab the caller marks as empty SHALL be disabled. When the selected tab becomes empty, the tabs SHALL report the first tab that is not empty as the new selection; when every tab is empty the selection SHALL stay.

The UI kit SHALL also provide a level row: a single-choice row of numbered cells, used as a second level of filtering under the tabs. Pressing a cell SHALL select it and report the selection.

#### Scenario: Selecting a tab

- **WHEN** the tabs 武器, 頭部, 身體 are shown with 武器 selected and the player presses 身體
- **THEN** the caller is told 身體 is selected

#### Scenario: An empty tab is disabled

- **WHEN** 頭部 is marked empty and the player presses it
- **THEN** nothing is reported and 頭部 is exposed as disabled

#### Scenario: The selected tab becomes empty

- **WHEN** 武器 is selected and becomes empty while 頭部 is empty and 身體 is not
- **THEN** the caller is told 身體 is selected

#### Scenario: Selecting a level

- **WHEN** the level row shows 1 to 10 with 1 selected and the player presses 4
- **THEN** the caller is told 4 is selected


<!-- @trace
source: ui-kit-foundation
updated: 2026-12-27
code:
  - frontend/src/ui/kit/Tabs.stories.tsx
  - frontend/src/ui/adventure/useStageMarks.ts
  - frontend/.prettierignore
  - frontend/src/ui/kit/Slider.tsx
  - frontend/src/ui/kit/ProgressBar.stories.tsx
  - frontend/src/ui/kit/BackButton.tsx
  - frontend/src/ui/kit/MoneyPill.stories.tsx
  - frontend/src/ui/kit/Button.stories.tsx
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/ui/adventure/AdventureStage.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/.storybook/storybook.lock
  - frontend/src/ui/kit/BackButton.stories.tsx
  - frontend/src/game/battlePlayback.ts
  - frontend/src/ui/kit/RoundButton.tsx
  - frontend/src/game/battleEvents.ts
  - frontend/src/ui/kit/RequirementTag.tsx
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/game/missions.ts
  - frontend/src/game/stageModel.ts
  - frontend/Dockerfile
  - frontend/src/ui/kit/LevelRow.tsx
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - frontend/src/api/adventureData.ts
  - frontend/src/ui/theme.css
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/eslint.config.js
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Api/ActiveMissionsResponseTests.cs
  - frontend/src/ui/kit/Panel.tsx
  - backend/EndlessBattle.Application/Missions/ActiveMissionsReader.cs
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - frontend/src/ui/kit/StoryStage.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/ui/adventure/MissionPlaque.css
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/kit/StatusTag.tsx
  - frontend/src/ui/kit/Panel.stories.tsx
  - frontend/src/ui/adventure/AdventureScreen.css
  - frontend/src/ui/kit/RequirementTag.stories.tsx
  - frontend/src/ui/kit/TopBar.stories.tsx
  - frontend/src/ui/kit/LevelRow.stories.tsx
  - frontend/src/ui/kit/TopBar.tsx
  - frontend/src/ui/adventure/useMissionPlaque.ts
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/kit/kit.css
  - frontend/src/game/missionPlaque.ts
  - frontend/src/ui/kit/StatTag.stories.tsx
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/kit/Tabs.tsx
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - frontend/.storybook/preview.tsx
  - frontend/vite.config.ts
  - frontend/src/ui/kit/classes.ts
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/kit/StatTag.tsx
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - frontend/.storybook/main.ts
  - frontend/package.json
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/kit/PanelButton.tsx
  - frontend/src/ui/kit/LevelTag.tsx
  - frontend/src/ui/kit/Button.tsx
  - frontend/tsconfig.app.json
  - frontend/src/ui/kit/MoneyPill.tsx
  - frontend/src/ui/kit/PanelButton.stories.tsx
  - frontend/pnpm-workspace.yaml
  - frontend/src/api/schema.ts
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - frontend/src/assets/ui/grain.webp
  - backend/EndlessBattle.Application/Missions/MissionBoardReader.cs
  - frontend/src/ui/kit/Amount.tsx
  - frontend/src/ui/kit/LevelTag.stories.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/ui/kit/RoundButton.stories.tsx
  - DESIGN.md
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/adventure/AdventureStage.css
tests:
  - frontend/src/ui/kit/PanelButton.test.tsx
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/ui/kit/Tabs.test.tsx
  - frontend/src/ui/kit/BackButton.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/ui/kit/LevelRow.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/ui/kit/Panel.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/kit/ProgressBar.test.tsx
  - frontend/src/ui/kit/RequirementTag.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/ui/kit/Button.test.tsx
  - frontend/src/game/missionPlaque.test.ts
  - frontend/src/ui/kit/RoundButton.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/kit/MoneyPill.test.tsx
  - frontend/src/ui/theme.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/api/adventureData.test.ts
-->

---
### Requirement: Tags

The UI kit SHALL provide four tags: a level tag (a level number), a status tag (a short word), a stat tag (a stat name and its value on a filled background) and a requirement tag (a stat name and the required value in an outline). A requirement tag marked as unmet SHALL be drawn in the error colour and exposed as unmet; the tags beside it SHALL NOT change.

#### Scenario: An unmet requirement

- **WHEN** the requirement tags 力量 19 and 敏捷 12 are shown and only 力量 is marked unmet
- **THEN** only the 力量 tag is marked unmet


<!-- @trace
source: ui-kit-foundation
updated: 2026-12-27
code:
  - frontend/src/ui/kit/Tabs.stories.tsx
  - frontend/src/ui/adventure/useStageMarks.ts
  - frontend/.prettierignore
  - frontend/src/ui/kit/Slider.tsx
  - frontend/src/ui/kit/ProgressBar.stories.tsx
  - frontend/src/ui/kit/BackButton.tsx
  - frontend/src/ui/kit/MoneyPill.stories.tsx
  - frontend/src/ui/kit/Button.stories.tsx
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/ui/adventure/AdventureStage.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/.storybook/storybook.lock
  - frontend/src/ui/kit/BackButton.stories.tsx
  - frontend/src/game/battlePlayback.ts
  - frontend/src/ui/kit/RoundButton.tsx
  - frontend/src/game/battleEvents.ts
  - frontend/src/ui/kit/RequirementTag.tsx
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/game/missions.ts
  - frontend/src/game/stageModel.ts
  - frontend/Dockerfile
  - frontend/src/ui/kit/LevelRow.tsx
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - frontend/src/api/adventureData.ts
  - frontend/src/ui/theme.css
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/eslint.config.js
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Api/ActiveMissionsResponseTests.cs
  - frontend/src/ui/kit/Panel.tsx
  - backend/EndlessBattle.Application/Missions/ActiveMissionsReader.cs
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - frontend/src/ui/kit/StoryStage.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/ui/adventure/MissionPlaque.css
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/kit/StatusTag.tsx
  - frontend/src/ui/kit/Panel.stories.tsx
  - frontend/src/ui/adventure/AdventureScreen.css
  - frontend/src/ui/kit/RequirementTag.stories.tsx
  - frontend/src/ui/kit/TopBar.stories.tsx
  - frontend/src/ui/kit/LevelRow.stories.tsx
  - frontend/src/ui/kit/TopBar.tsx
  - frontend/src/ui/adventure/useMissionPlaque.ts
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/kit/kit.css
  - frontend/src/game/missionPlaque.ts
  - frontend/src/ui/kit/StatTag.stories.tsx
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/kit/Tabs.tsx
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - frontend/.storybook/preview.tsx
  - frontend/vite.config.ts
  - frontend/src/ui/kit/classes.ts
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/kit/StatTag.tsx
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - frontend/.storybook/main.ts
  - frontend/package.json
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/kit/PanelButton.tsx
  - frontend/src/ui/kit/LevelTag.tsx
  - frontend/src/ui/kit/Button.tsx
  - frontend/tsconfig.app.json
  - frontend/src/ui/kit/MoneyPill.tsx
  - frontend/src/ui/kit/PanelButton.stories.tsx
  - frontend/pnpm-workspace.yaml
  - frontend/src/api/schema.ts
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - frontend/src/assets/ui/grain.webp
  - backend/EndlessBattle.Application/Missions/MissionBoardReader.cs
  - frontend/src/ui/kit/Amount.tsx
  - frontend/src/ui/kit/LevelTag.stories.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/ui/kit/RoundButton.stories.tsx
  - DESIGN.md
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/adventure/AdventureStage.css
tests:
  - frontend/src/ui/kit/PanelButton.test.tsx
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/ui/kit/Tabs.test.tsx
  - frontend/src/ui/kit/BackButton.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/ui/kit/LevelRow.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/ui/kit/Panel.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/kit/ProgressBar.test.tsx
  - frontend/src/ui/kit/RequirementTag.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/ui/kit/Button.test.tsx
  - frontend/src/game/missionPlaque.test.ts
  - frontend/src/ui/kit/RoundButton.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/kit/MoneyPill.test.tsx
  - frontend/src/ui/theme.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/api/adventureData.test.ts
-->

---
### Requirement: Slider and progress bar

The UI kit SHALL provide a slider for an integer between a minimum and a maximum in steps the caller gives. Dragging the handle, pressing the left and right arrow keys while it is focused, and pressing the "−" and "+" buttons beside it SHALL each change the value by whole steps and report the new value; the value SHALL NOT leave the range. Pressing or dragging on the track SHALL pick the whole step nearest to the pointer on the scale the handle is drawn on, so that pressing on the handle of a value that lies on a step changes nothing, also when the step does not divide the range evenly; a pointer beyond the last whole step SHALL pick that last step. A value that does not lie on a step moves to the nearest step when its handle is pressed. The slider SHALL be exposed as a slider with its minimum, maximum and current value. A disabled slider SHALL NOT change. The UI kit SHALL also provide a progress bar that shows a fraction between 0 and 1 and is not interactive.

#### Scenario: Stepping with the buttons and the keys

- **WHEN** a slider from 1 to 9 in steps of 1 is at 4
- **THEN** each action in the example reports the value shown

##### Example: Steps

| Value before | Action | Reported value |
| --- | --- | --- |
| 4 | press "+" | 5 |
| 4 | press "−" | 4 − 1 = 3 |
| 4 | press the right arrow key | 5 |
| 9 | press "+" | nothing is reported |
| 1 | press "−" | nothing is reported |

#### Scenario: Steps larger than one

- **WHEN** a slider from 0 to 100 in steps of 5 is at 20 and the player presses "+"
- **THEN** 25 is reported

#### Scenario: A step that does not divide the range

- **WHEN** a slider from 0 to 11 in steps of 4 is pressed on its track
- **THEN** each press in the example reports the value shown

##### Example: Presses on the track

| Value before | Pointer at (fraction of the track) | Value it points at | Reported value |
| --- | --- | --- | --- |
| 8 | 8 / 11, the middle of the handle | 8 | nothing is reported |
| 8 | 5 / 11 | 5, nearest step 4 | 4 |
| 8 | 1, the right end | 11, last whole step 8 | nothing is reported |
| 4 | 1, the right end | 11, last whole step 8 | 8 |


<!-- @trace
source: ui-kit-foundation
updated: 2026-12-27
code:
  - frontend/src/ui/kit/Tabs.stories.tsx
  - frontend/src/ui/adventure/useStageMarks.ts
  - frontend/.prettierignore
  - frontend/src/ui/kit/Slider.tsx
  - frontend/src/ui/kit/ProgressBar.stories.tsx
  - frontend/src/ui/kit/BackButton.tsx
  - frontend/src/ui/kit/MoneyPill.stories.tsx
  - frontend/src/ui/kit/Button.stories.tsx
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/ui/adventure/AdventureStage.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/.storybook/storybook.lock
  - frontend/src/ui/kit/BackButton.stories.tsx
  - frontend/src/game/battlePlayback.ts
  - frontend/src/ui/kit/RoundButton.tsx
  - frontend/src/game/battleEvents.ts
  - frontend/src/ui/kit/RequirementTag.tsx
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/game/missions.ts
  - frontend/src/game/stageModel.ts
  - frontend/Dockerfile
  - frontend/src/ui/kit/LevelRow.tsx
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - frontend/src/api/adventureData.ts
  - frontend/src/ui/theme.css
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/eslint.config.js
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Api/ActiveMissionsResponseTests.cs
  - frontend/src/ui/kit/Panel.tsx
  - backend/EndlessBattle.Application/Missions/ActiveMissionsReader.cs
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - frontend/src/ui/kit/StoryStage.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/ui/adventure/MissionPlaque.css
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/kit/StatusTag.tsx
  - frontend/src/ui/kit/Panel.stories.tsx
  - frontend/src/ui/adventure/AdventureScreen.css
  - frontend/src/ui/kit/RequirementTag.stories.tsx
  - frontend/src/ui/kit/TopBar.stories.tsx
  - frontend/src/ui/kit/LevelRow.stories.tsx
  - frontend/src/ui/kit/TopBar.tsx
  - frontend/src/ui/adventure/useMissionPlaque.ts
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/kit/kit.css
  - frontend/src/game/missionPlaque.ts
  - frontend/src/ui/kit/StatTag.stories.tsx
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/kit/Tabs.tsx
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - frontend/.storybook/preview.tsx
  - frontend/vite.config.ts
  - frontend/src/ui/kit/classes.ts
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/kit/StatTag.tsx
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - frontend/.storybook/main.ts
  - frontend/package.json
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/kit/PanelButton.tsx
  - frontend/src/ui/kit/LevelTag.tsx
  - frontend/src/ui/kit/Button.tsx
  - frontend/tsconfig.app.json
  - frontend/src/ui/kit/MoneyPill.tsx
  - frontend/src/ui/kit/PanelButton.stories.tsx
  - frontend/pnpm-workspace.yaml
  - frontend/src/api/schema.ts
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - frontend/src/assets/ui/grain.webp
  - backend/EndlessBattle.Application/Missions/MissionBoardReader.cs
  - frontend/src/ui/kit/Amount.tsx
  - frontend/src/ui/kit/LevelTag.stories.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/ui/kit/RoundButton.stories.tsx
  - DESIGN.md
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/adventure/AdventureStage.css
tests:
  - frontend/src/ui/kit/PanelButton.test.tsx
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/ui/kit/Tabs.test.tsx
  - frontend/src/ui/kit/BackButton.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/ui/kit/LevelRow.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/ui/kit/Panel.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/kit/ProgressBar.test.tsx
  - frontend/src/ui/kit/RequirementTag.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/ui/kit/Button.test.tsx
  - frontend/src/game/missionPlaque.test.ts
  - frontend/src/ui/kit/RoundButton.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/kit/MoneyPill.test.tsx
  - frontend/src/ui/theme.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/api/adventureData.test.ts
-->

---
### Requirement: Dialogue box

The UI kit SHALL provide a dialogue box that shows a speaker's name plate, an optional result line and the speaker's line. The result line SHALL be one of success, failure or warning, each with its own icon and colour, and is shown above the speaker's line. Each time a failure result appears the dialogue box SHALL shake once, also when the result before it was a failure too; a success or a warning SHALL NOT shake. The caller tells one result from the next: a result given again unchanged by a re-render SHALL NOT shake again.

A dialogue box SHALL be shown either with options or without. Without options it SHALL show a marker that there is more, and pressing the dialogue box or the background behind it SHALL call the advance action once. With options it SHALL show the options as buttons beside it, pressing an option SHALL call that option's action, and pressing the dialogue box or the background SHALL do nothing. Each option takes a row of its own unless the caller marks it to share a row: two neighbouring options marked so SHALL be laid side by side in one row, each half as wide, and an option marked so with no marked neighbour SHALL take a row of its own.

#### Scenario: Advancing a line

- **WHEN** a dialogue box without options is shown and the player presses the background
- **THEN** the advance action is called once

#### Scenario: Options block the background

- **WHEN** a dialogue box is shown with the options 精鍊, 鑲嵌, 合成 and the player presses the background
- **THEN** nothing is called, and pressing 鑲嵌 calls its action

#### Scenario: A failure result

- **WHEN** the dialogue box is given the failure result "精鍊失敗" and the line "唔，石頭碎了。"
- **THEN** it shows "精鍊失敗" marked as a failure above the line and shakes once

#### Scenario: Two failures in a row

- **WHEN** the dialogue box shows the failure result "精鍊失敗", and the player tries again and the next result is also the failure "精鍊失敗"
- **THEN** the dialogue box shakes once more for the second failure

#### Scenario: A success result

- **WHEN** the dialogue box is given the success result "精鍊成功"
- **THEN** it shows "精鍊成功" marked as a success and does not shake

#### Scenario: Two options share a row

- **WHEN** a dialogue box is shown with the options 裝備, 賣出 and 取消, and 賣出 and 取消 are marked to share a row
- **THEN** 裝備 takes the first row, 賣出 and 取消 lie side by side in the second, and pressing 取消 calls only its action

#### Scenario: A lone marked option

- **WHEN** a dialogue box is shown with only 取消, marked to share a row
- **THEN** 取消 takes the full width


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
### Requirement: Talk layer

The UI kit SHALL provide a talk layer that puts a speaker's portrait, the dialogue box and its options in front of the screen and sets what is behind it back. The portrait SHALL be given either as a picture or as a job portrait — a portrait key, a figure height and a left position — which the talk layer SHALL draw with the game's job portrait figure, so that a missing or failed picture shows the portrait placeholder in the same place and with the same motion. The portrait, the dialogue box and the options SHALL appear and disappear together as one layer. While the talk layer is shown, the controls behind it SHALL NOT be pressable. While the talk layer is shown, the scene behind it SHALL be out of focus so that the speaker and the dialogue box read as standing in front: the page's background picture SHALL be blurred by 4px, at 0.8 brightness and 0.92 saturation, and enlarged to 1.05 times about its centre; panels behind the talk layer SHALL be blurred by 3px; and where the talk layer dims what is behind it, the dimming SHALL be the darkest secondary colour at 42%. A talk layer that is told not to dim SHALL still put the background picture out of focus. The speaker's portrait, the dialogue box, its options and cards, and anything the talk layer shows enlarged in the middle SHALL stay sharp, and so SHALL the page's back button and money behind it. The change into and out of focus SHALL take 0.2 seconds. When the player's system asks for reduced motion, the talk layer SHALL appear without moving its parts, the dialogue box SHALL NOT shake, and the scene behind SHALL go out of focus at once instead of over 0.2 seconds.

#### Scenario: Controls behind are blocked

- **WHEN** the talk layer is shown over a panel with a button
- **THEN** pressing where the button is does not call the button's action

#### Scenario: Reduced motion

- **WHEN** the system asks for reduced motion and a failure result appears
- **THEN** the dialogue box does not shake

#### Scenario: A job portrait

- **WHEN** the talk layer is given the job portrait of a male warrior at height 560
- **THEN** it shows that job's portrait picture at that height

#### Scenario: A job portrait without a picture

- **WHEN** the talk layer is given a job portrait whose picture is missing
- **THEN** it shows the portrait placeholder and the dialogue box and options are shown as usual

#### Scenario: The scene behind goes out of focus

- **WHEN** the talk layer is shown over a page with a background picture and a panel
- **THEN** the background picture is blurred, darker and slightly enlarged, the panel is blurred, and the portrait, the dialogue box and the page's back button are sharp

#### Scenario: A talk layer that does not dim

- **WHEN** the talk layer is shown and told not to dim
- **THEN** nothing is darkened by the dimming layer and the background picture is still out of focus

#### Scenario: Closing the talk layer

- **WHEN** the talk layer is closed
- **THEN** the background picture and the panel are sharp again


<!-- @trace
source: talk-depth-of-field
updated: 2026-12-28
code:
  - docs/art/prompts/demo/README.md
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/shop/shop-6-card.webp
  - frontend/src/ui/ContentImage.tsx
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/kit/SceneBackground.tsx
  - frontend/src/assets/forge/workshop.webp
  - frontend/src/assets/shop/shop-4-card.webp
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - docs/art/README.md
  - DESIGN.md
  - frontend/src/assets/shop/shop-2.webp
  - frontend/src/assets/shop/shop-3.webp
  - frontend/src/assets/shop/shop-6.webp
  - frontend/src/ui/kit/kit.css
  - frontend/src/assets/shop/shop-3-card.webp
  - frontend/src/assets/shop/shop-5-card.webp
  - frontend/src/ui/PortraitFigure.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/assets/bag/armory.webp
  - frontend/src/ui/bag/EquipmentPage.tsx
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/assets/shop/shop-1-card.webp
  - frontend/src/assets/shop/shop-5.webp
  - frontend/src/assets/shop/shop-7-card.webp
  - frontend/src/assets/shop/shop-4.webp
  - frontend/src/assets/shop/shop-1.webp
  - frontend/src/assets/shop/street.webp
  - frontend/src/ui/shop/shopImages.ts
  - docs/art/prompts/demo/SceneSquare.md
  - frontend/src/ui/kit/StoryStage.tsx
  - frontend/src/assets/inn/lobby.webp
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/kit/behindTalk.ts
  - frontend/src/ui/shop/ShopScreen.tsx
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/inn/InnScreen.tsx
  - frontend/src/assets/shop/shop-2-card.webp
  - frontend/src/assets/shop/shop-7.webp
  - frontend/src/ui/shop/StreetPanel.tsx
tests:
  - frontend/src/ui/town/TownScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/ContentImage.test.tsx
-->

---
### Requirement: Component showcase

The front end SHALL have a component showcase, run with `pnpm storybook` in `frontend`, that lists every component of the UI kit with each of its kinds and states (rest, disabled, selected, empty, unmet, each result kind, with and without options). The showcase SHALL use the same theme stylesheet and fonts as the game. `pnpm build-storybook` SHALL finish without errors. The showcase SHALL NOT be part of the game build or of the Docker images.

#### Scenario: A component's states are listed

- **WHEN** the showcase is opened at the button's page
- **THEN** the four kinds and the disabled state are each shown

#### Scenario: The game build leaves the showcase out

- **WHEN** `pnpm build` is run in `frontend`
- **THEN** the output contains no showcase page

<!-- @trace
source: ui-kit-foundation
updated: 2026-12-27
code:
  - frontend/src/ui/kit/Tabs.stories.tsx
  - frontend/src/ui/adventure/useStageMarks.ts
  - frontend/.prettierignore
  - frontend/src/ui/kit/Slider.tsx
  - frontend/src/ui/kit/ProgressBar.stories.tsx
  - frontend/src/ui/kit/BackButton.tsx
  - frontend/src/ui/kit/MoneyPill.stories.tsx
  - frontend/src/ui/kit/Button.stories.tsx
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/ui/adventure/AdventureStage.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/.storybook/storybook.lock
  - frontend/src/ui/kit/BackButton.stories.tsx
  - frontend/src/game/battlePlayback.ts
  - frontend/src/ui/kit/RoundButton.tsx
  - frontend/src/game/battleEvents.ts
  - frontend/src/ui/kit/RequirementTag.tsx
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/game/missions.ts
  - frontend/src/game/stageModel.ts
  - frontend/Dockerfile
  - frontend/src/ui/kit/LevelRow.tsx
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - frontend/src/api/adventureData.ts
  - frontend/src/ui/theme.css
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/eslint.config.js
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Api/ActiveMissionsResponseTests.cs
  - frontend/src/ui/kit/Panel.tsx
  - backend/EndlessBattle.Application/Missions/ActiveMissionsReader.cs
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - frontend/src/ui/kit/StoryStage.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/ui/adventure/MissionPlaque.css
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/kit/StatusTag.tsx
  - frontend/src/ui/kit/Panel.stories.tsx
  - frontend/src/ui/adventure/AdventureScreen.css
  - frontend/src/ui/kit/RequirementTag.stories.tsx
  - frontend/src/ui/kit/TopBar.stories.tsx
  - frontend/src/ui/kit/LevelRow.stories.tsx
  - frontend/src/ui/kit/TopBar.tsx
  - frontend/src/ui/adventure/useMissionPlaque.ts
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/kit/kit.css
  - frontend/src/game/missionPlaque.ts
  - frontend/src/ui/kit/StatTag.stories.tsx
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/kit/Tabs.tsx
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - frontend/.storybook/preview.tsx
  - frontend/vite.config.ts
  - frontend/src/ui/kit/classes.ts
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/kit/StatTag.tsx
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - frontend/.storybook/main.ts
  - frontend/package.json
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/kit/PanelButton.tsx
  - frontend/src/ui/kit/LevelTag.tsx
  - frontend/src/ui/kit/Button.tsx
  - frontend/tsconfig.app.json
  - frontend/src/ui/kit/MoneyPill.tsx
  - frontend/src/ui/kit/PanelButton.stories.tsx
  - frontend/pnpm-workspace.yaml
  - frontend/src/api/schema.ts
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - frontend/src/assets/ui/grain.webp
  - backend/EndlessBattle.Application/Missions/MissionBoardReader.cs
  - frontend/src/ui/kit/Amount.tsx
  - frontend/src/ui/kit/LevelTag.stories.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/ui/kit/RoundButton.stories.tsx
  - DESIGN.md
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/adventure/AdventureStage.css
tests:
  - frontend/src/ui/kit/PanelButton.test.tsx
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/ui/kit/Tabs.test.tsx
  - frontend/src/ui/kit/BackButton.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/ui/kit/LevelRow.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/ui/kit/Panel.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/kit/ProgressBar.test.tsx
  - frontend/src/ui/kit/RequirementTag.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/ui/kit/Button.test.tsx
  - frontend/src/game/missionPlaque.test.ts
  - frontend/src/ui/kit/RoundButton.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/kit/MoneyPill.test.tsx
  - frontend/src/ui/theme.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/api/adventureData.test.ts
-->

---
### Requirement: List rows

The UI kit SHALL provide a list row for use inside a panel: a picture frame, a name, optional status tags beside the name, optional tags under the name, optional content under those (for example the sources of a material) and an optional text at the right side. A row given an action SHALL be a button named with the row's name and SHALL call the action when pressed; a row given no action SHALL NOT be a button. A row the caller marks as unavailable SHALL be dimmed, and when it is also given no action it SHALL NOT be pressable. A row the caller marks as unmet SHALL draw its picture frame in the error colour. The caller SHALL be able to draw over the picture frame (for example an item's holes).

The UI kit SHALL also provide the pinned row, a list row drawn with the pinned look that stays at the top of the panel's body and does not scroll with the rows under it, and a section heading with an optional text beside it and an optional line under it for when the section has nothing to list.

#### Scenario: Pressing a row

- **WHEN** a row named "木杖 +1" is given an action and the player presses it
- **THEN** it is a button named "木杖 +1" and the action is called once

#### Scenario: A row without an action

- **WHEN** a row is given no action
- **THEN** it is not a button

#### Scenario: An unavailable row can still open

- **WHEN** a row is marked unavailable and given an action
- **THEN** it is dimmed and pressing it calls the action

#### Scenario: An empty section

- **WHEN** a section heading "第 2 孔" is given the line "背包裡沒有魔石"
- **THEN** the heading and the line are shown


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
### Requirement: Talk layer card

The talk layer SHALL accept a card: content shown on a dark card above the dialogue box, at the side of the speaker's portrait, appearing and disappearing with the rest of the layer. With a card the options SHALL be as wide as the card and placed between the card and the dialogue box. The card SHALL be no taller than the stage height minus 334 pixels and SHALL scroll inside itself when its content is taller. A talk layer given no card SHALL show its options as before.

#### Scenario: A card with options

- **WHEN** the talk layer is shown with a card holding "成功率 81%" and the options 精鍊 and 取消
- **THEN** "成功率 81%" is shown and pressing 取消 calls its action

#### Scenario: No card

- **WHEN** the talk layer is shown with the options 精鍊, 鑲嵌, 合成 and no card
- **THEN** no card is drawn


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
### Requirement: Result note

The dialogue box's result line SHALL accept a short note shown after the result's text (for example `第 2 次`). A result given no note SHALL show its text alone.

#### Scenario: A counted result

- **WHEN** the dialogue box is given the success result "精鍊成功" with the note "第 2 次"
- **THEN** it shows "精鍊成功" followed by "第 2 次"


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
### Requirement: Switch

The UI kit SHALL provide a switch row: a name, an optional note under it and a switch at the right, exposed as a switch (`role="switch"`) named with the row's name and carrying its on or off state. Pressing anywhere on the row SHALL report the opposite state to the caller. A disabled switch SHALL NOT report anything when pressed.

#### Scenario: Turning a switch on

- **WHEN** a switch named "安全精鍊石" is off and the player presses its row
- **THEN** it reports on

#### Scenario: A disabled switch

- **WHEN** a disabled switch is pressed
- **THEN** nothing is reported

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
### Requirement: Dialogue subject line

The dialogue box SHALL accept an optional subject: a name and a note shown on one line above the speaker's line, the name first. It is for a confirmation that names what is being confirmed (for example a room and its effect). A dialogue box given no subject SHALL show no such line. A dialogue box SHALL NOT be given a subject and a result at the same time.

#### Scenario: A confirmation names its subject

- **WHEN** a dialogue box is given the subject name `學徒閣樓` with the note `經驗 ×1.10・8 小時` and the line `床已經鋪好囉，／要住下來嗎？`
- **THEN** `學徒閣樓` and `經驗 ×1.10・8 小時` are shown above the line

#### Scenario: No subject

- **WHEN** a dialogue box is given only a line
- **THEN** only the name plate and the line are shown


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
### Requirement: Panel title aside

A panel with a title SHALL accept optional content shown at the right end of its title row, on the same line as the title. A panel given none SHALL show the title alone.

#### Scenario: A title with an aside

- **WHEN** a panel titled `客房` is given the aside `一次 8 小時`
- **THEN** the title row shows `客房` and `一次 8 小時`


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
### Requirement: Slider off position

A slider SHALL accept an option that treats its minimum as off. With that option and the value at the minimum, the handle SHALL be drawn in grey and the track SHALL show no fill; at any other value, and without the option, the slider SHALL look as described in "Slider and progress bar". The option SHALL NOT change which values the slider reports.

#### Scenario: Off at the minimum

- **WHEN** a slider from 0 to 100 in steps of 5 that treats its minimum as off is at 0 and the player presses "+"
- **THEN** 5 is reported, as it is without the option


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
### Requirement: Large panel button

The flat panel button SHALL accept a large size for the main action of a panel: 44 pixels high with the serif button lettering, its width given by the caller, in the same kinds and with the same disabled behaviour as the flat panel button of "Panel and action bar". A flat panel button given no size SHALL look as before.

#### Scenario: A large primary action

- **WHEN** a large flat panel button of kind `primary` reading `確認` is disabled
- **THEN** it is exposed as a disabled button named `確認` and pressing it calls nothing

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
### Requirement: List row price

The list row SHALL accept a price in place of the text at its right side: the amount with thousands separators beside the money icon. The row's accessible name SHALL include the amount followed by `金錢`. A price the caller marks as short SHALL be drawn in the error colour and exposed as short; the row SHALL stay pressable. A row given the text at the right side, or nothing, SHALL look as before.

#### Scenario: A price on a row

- **WHEN** a row named `靈爪` is given the price 14366 and an action
- **THEN** it shows `14,366` beside the money icon and is a button whose name holds `靈爪` and `14,366 金錢`

#### Scenario: A price the character cannot pay

- **WHEN** a row is given a price marked short and an action
- **THEN** the price is exposed as short and pressing the row calls the action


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
### Requirement: Stat comparison lines

The UI kit SHALL provide stat comparison lines for a card: one line per stat with the stat's name, its signed value with thousands separators and, when the caller gives a difference, the difference in a column at the right — `▲N` in the success colour when positive, `▼N` in the error colour when negative and `—` when zero, N with thousands separators and without a sign. A line given no difference SHALL show none. A line given a resulting value and a direction instead of a signed value SHALL show the value with thousands separators and without a sign, followed by `▲` in the success colour when the direction is up or `▼` in the error colour when it is down, and no difference. When the caller marks the lines as struck through, every name and value SHALL be drawn struck through and faded.

#### Scenario: Higher, lower and equal

- **WHEN** the lines 物理攻擊 +280 with difference 243, 魔法護甲 +10 with difference −1200 and 敏捷 +5 with difference 0 are shown
- **THEN** they read `物理攻擊` `+280` `▲243`, `魔法護甲` `+10` `▼1,200` and `敏捷` `+5` `—`

#### Scenario: No difference given

- **WHEN** a line 物理攻擊 +50 is shown without a difference
- **THEN** it reads `物理攻擊` `+50` and shows no difference

#### Scenario: A resulting value with its direction

- **WHEN** the lines 物理傷害 with the resulting value 1280 going up and 迴避 with the resulting value 66 going down are shown
- **THEN** they read `物理傷害` `1,280` `▲` and `迴避` `66` `▼`

#### Scenario: Struck through lines

- **WHEN** the line 物理攻擊 +30 is shown marked as struck through
- **THEN** `物理攻擊` and `+30` are struck through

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
### Requirement: List row cost

The list row SHALL accept a cost in place of the text or the price at its right side: one to five entries, each a small picture, a quantity with thousands separators and a name for assistive technology. The row's accessible name SHALL include each entry as the quantity followed by the entry's name. An entry the caller marks as short SHALL be drawn in the error colour and exposed as short; the row SHALL stay pressable. When the caller asks for it, the cost SHALL be laid out on its own line under the name instead of at the right side. A row given the text, the price or nothing SHALL look as before.

#### Scenario: A cost of two medals

- **WHEN** a row named `C級傭兵` is given the cost 13 大陸勳章 and 13 王國勳章 and an action
- **THEN** it shows both pictures with `13` and is a button whose name holds `C級傭兵`, `13 大陸勳章` and `13 王國勳章`

#### Scenario: An entry the character cannot pay

- **WHEN** a row is given a cost with one entry marked short and an action
- **THEN** that entry is exposed as short and pressing the row calls the action

#### Scenario: Five entries on their own line

- **WHEN** a row is given a cost of five entries laid out under the name
- **THEN** the five entries are shown on a line below the name


<!-- @trace
source: honour-talk-screen
updated: 2026-12-28
code:
  - frontend/src/game/shopGoods.ts
  - frontend/src/ui/items/RequirementLines.tsx
  - frontend/src/ui/honour/HonourScreen.css
  - frontend/src/ui/feedback/useLoad.ts
  - frontend/src/ui/honour/RepeatCard.css
  - frontend/src/ui/theme.css
  - frontend/src/ui/honour/HonourRack.tsx
  - frontend/src/ui/honour/honourScreenTesting.tsx
  - frontend/src/assets/honour/mercenary-helmet.webp
  - frontend/src/assets/honour/felt.webp
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/honour/HonourSheet.tsx
  - frontend/src/ui/honour/RewardPicture.tsx
  - frontend/src/ui/stage/screenImages.ts
  - docs/art/README.md
  - frontend/src/assets/honour/tag.webp
  - frontend/src/motion/timings.ts
  - frontend/src/ui/shop/PurchaseConfirmationCard.tsx
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/ui/shop/GoodsPanel.tsx
  - frontend/src/game/honour.ts
  - frontend/src/assets/honour/rack-frame.webp
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/honour/MedalCosts.tsx
  - frontend/src/ui/honour/HonourScreen.tsx
  - frontend/src/ui/honour/ExchangePanel.tsx
  - frontend/src/assets/honour/medal-case.webp
  - frontend/src/ui/kit/CardHeading.tsx
  - frontend/src/assets/honour/hall.webp
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - frontend/src/ui/honour/RepeatCard.tsx
  - frontend/src/ui/honour/MedalFilter.tsx
  - frontend/src/ui/honour/ClerkTalk.tsx
  - frontend/src/ui/honour/testing.ts
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/game/bagText.ts
  - frontend/src/ui/items/requirementTagsOf.tsx
  - frontend/src/ui/companions/HallPage.tsx
  - frontend/src/game/honourTalk.ts
  - frontend/src/ui/honour/ExchangeCard.tsx
  - frontend/src/ui/kit/StatLines.tsx
tests:
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/ui/honour/ExchangeList.test.tsx
  - frontend/src/ui/kit/StatLines.test.tsx
-->

---
### Requirement: Talk layer portrait size

The talk layer SHALL accept, for a portrait given as a picture, a height and how far its top edge is above the stage bottom; without them the portrait SHALL be 560 pixels tall with its top edge 420 pixels above the stage bottom, as before.

#### Scenario: Default size

- **WHEN** a talk layer is given a picture portrait without a size
- **THEN** the portrait is 560 pixels tall and its top edge is 420 pixels above the stage bottom

#### Scenario: A taller portrait

- **WHEN** a talk layer is given a picture portrait with the height 720 and the top edge 560 above the stage bottom
- **THEN** the portrait is 720 pixels tall and its top edge is 560 pixels above the stage bottom

<!-- @trace
source: honour-talk-screen
updated: 2026-12-28
code:
  - frontend/src/game/shopGoods.ts
  - frontend/src/ui/items/RequirementLines.tsx
  - frontend/src/ui/honour/HonourScreen.css
  - frontend/src/ui/feedback/useLoad.ts
  - frontend/src/ui/honour/RepeatCard.css
  - frontend/src/ui/theme.css
  - frontend/src/ui/honour/HonourRack.tsx
  - frontend/src/ui/honour/honourScreenTesting.tsx
  - frontend/src/assets/honour/mercenary-helmet.webp
  - frontend/src/assets/honour/felt.webp
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/honour/HonourSheet.tsx
  - frontend/src/ui/honour/RewardPicture.tsx
  - frontend/src/ui/stage/screenImages.ts
  - docs/art/README.md
  - frontend/src/assets/honour/tag.webp
  - frontend/src/motion/timings.ts
  - frontend/src/ui/shop/PurchaseConfirmationCard.tsx
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/ui/shop/GoodsPanel.tsx
  - frontend/src/game/honour.ts
  - frontend/src/assets/honour/rack-frame.webp
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/honour/MedalCosts.tsx
  - frontend/src/ui/honour/HonourScreen.tsx
  - frontend/src/ui/honour/ExchangePanel.tsx
  - frontend/src/assets/honour/medal-case.webp
  - frontend/src/ui/kit/CardHeading.tsx
  - frontend/src/assets/honour/hall.webp
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - frontend/src/ui/honour/RepeatCard.tsx
  - frontend/src/ui/honour/MedalFilter.tsx
  - frontend/src/ui/honour/ClerkTalk.tsx
  - frontend/src/ui/honour/testing.ts
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/game/bagText.ts
  - frontend/src/ui/items/requirementTagsOf.tsx
  - frontend/src/ui/companions/HallPage.tsx
  - frontend/src/game/honourTalk.ts
  - frontend/src/ui/honour/ExchangeCard.tsx
  - frontend/src/ui/kit/StatLines.tsx
tests:
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/ui/honour/ExchangeList.test.tsx
  - frontend/src/ui/kit/StatLines.test.tsx
-->

---
### Requirement: Job row

The kit SHALL have a job row: a pressable row with the job's scene image as its background at 55% opacity (75% while hovered, 85% while pressed), a bust of a job portrait in an 88-wide area at the left with the head centre at x 44 of that area, the job name, optional status tags after the name, a proficiency line (`熟練度 Lv N` and a progress bar; `Lv Max` and a full bar at level 5), and optional requirement tags below. It SHALL take a height (84 by default; the character screen will use 64), a dimmed state that darkens the bust and the scene (`brightness(.45) saturate(.6)`) and leaves every text as it is, and a selected state drawn as a 1.5 gold frame. When no portrait is given it SHALL show `立繪待補` alone in the bust area, without any image in its place. The row's accessible name SHALL be the job name followed by its tags.

#### Scenario: A dimmed row keeps its text

- **WHEN** a job row is drawn dimmed with the name 騎士 and the requirement tags `戰士 Lv 3` (met) and `樂手 Lv 3` (unmet)
- **THEN** the bust and the scene are darkened, the name and both tags keep their colours, and the row can be pressed

#### Scenario: A row without a portrait

- **WHEN** a job row is given no portrait
- **THEN** it shows `立繪待補` and no image in the bust area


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
### Requirement: Level slider

The kit SHALL have a level slider for a level from 1 to M without plus and minus buttons: a 6-high track, a 22 handle, a 44-high pressable area, one dot per level, and a larger dot at each level given as marked. It SHALL be moved by dragging, by pressing a position on it and by the arrow keys, and SHALL report the level it is on. It SHALL be exposed to assistive technology as a slider with its minimum, maximum and current level.

#### Scenario: Marked levels

- **WHEN** a level slider from 1 to 10 is given the marked levels 5 and 10
- **THEN** the dots at 5 and 10 are larger than the others

#### Scenario: Moving with the keyboard

- **WHEN** the slider is on level 4 and the right arrow key is pressed
- **THEN** it reports level 5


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
### Requirement: Success status tag and plain panel reason

`StatusTag` SHALL have a success tone (green, `success-700`) besides its existing tones. The panel's action bar SHALL be able to show its reason text in the plain text colour as well as in the error colour; the default SHALL stay the error colour.

#### Scenario: Plain reason

- **WHEN** a panel's action bar is given the reason `目前的職業` in the plain tone
- **THEN** the reason is shown in the plain text colour and the button is disabled as before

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
### Requirement: Progress bar tone and height

The progress bar SHALL take a tone — gold (the default), red or blue — that sets the colour of its filled part, and a height of 4 pixels (the default) or 5 pixels. A bar given neither SHALL look as before. The tone and the height SHALL NOT change what the bar exposes: a progress bar with its label and its value from 0 to 100.

#### Scenario: A red bar keeps its value

- **WHEN** a progress bar labelled `HP` is shown with the red tone at 0.644
- **THEN** it is exposed as a progress bar named `HP` with the value 64


<!-- @trace
source: character-talk-screen
updated: 2026-12-28
code:
  - frontend/src/assets/character/tier-shield-selected.webp
  - frontend/src/ui/character/CharacterSummary.tsx
  - frontend/src/ui/character/RegistrationCard.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/character/room.webp
  - frontend/src/game/characterSkills.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/game/characterScreen.ts
  - frontend/src/game/journalSlide.ts
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/ui/character/StatDetailPage.tsx
  - frontend/src/ui/character/characterScreenTesting.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/character/useJournalSlide.ts
  - frontend/src/ui/character/SkillCard.tsx
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/ui/kit/Tabs.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/TopBar.tsx
  - frontend/src/ui/skills/SkillInformation.css
  - frontend/src/ui/character/usePanelSlide.ts
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/character/AbilitiesPage.tsx
  - frontend/src/ui/character/SkillCard.css
  - frontend/src/ui/skills/SkillInformation.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/character/tier-shield.webp
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - frontend/src/ui/temple/JobListPanel.tsx
  - frontend/src/ui/kit/JobRow.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/ui/character/panelBox.ts
  - frontend/src/game/panelSlide.ts
  - frontend/src/assets/character/level-pip.webp
  - frontend/src/game/characterStage.ts
  - frontend/src/render/portraitFigure.ts
  - frontend/src/ui/character/CharacterPortrait.tsx
  - frontend/src/ui/character/LearnedPopup.tsx
  - frontend/src/ui/skills/SkillPicture.tsx
  - frontend/src/ui/character/CharacterTalkLayer.tsx
  - frontend/src/game/templeJobs.ts
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/assets/character/guild-hall.webp
  - frontend/src/assets/character/job-button.webp
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/assets/character/journal.webp
  - frontend/src/game/jobTiers.ts
  - frontend/src/ui/kit/JobRow.stories.tsx
  - frontend/src/game/town.ts
  - frontend/src/ui/kit/ProgressBar.stories.tsx
  - frontend/src/assets/character/level-pip-lit.webp
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/ui/kit/ChevronIcon.tsx
  - frontend/src/render/portraitPoints.ts
  - frontend/src/ui/character/CharacterPanel.tsx
  - frontend/src/ui/character/JobListPanel.tsx
  - frontend/src/assets/character/tab.webp
  - frontend/src/game/characterTalk.ts
tests:
  - frontend/src/game/panelSlide.test.ts
  - frontend/src/ui/kit/JobRow.test.tsx
  - frontend/src/render/portraitPoints.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/characterStage.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/kit/ProgressBar.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/ui/character/CharacterSkills.test.tsx
  - frontend/src/game/characterSkills.test.ts
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/game/characterTalk.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/journalSlide.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Talk layer wide card

The talk layer SHALL accept a wide card: 236 pixels wide instead of 208, with its options as wide as the card, no taller than the stage height minus 312 pixels and scrolling inside itself when its content is taller. A card not marked wide SHALL keep the width and the height limit of "Talk layer card".

#### Scenario: Options follow the wide card

- **WHEN** the talk layer is shown with a wide card and the options 升級 and 取消
- **THEN** both options are shown and pressing 取消 calls its action


<!-- @trace
source: character-talk-screen
updated: 2026-12-28
code:
  - frontend/src/assets/character/tier-shield-selected.webp
  - frontend/src/ui/character/CharacterSummary.tsx
  - frontend/src/ui/character/RegistrationCard.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/character/room.webp
  - frontend/src/game/characterSkills.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/game/characterScreen.ts
  - frontend/src/game/journalSlide.ts
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/ui/character/StatDetailPage.tsx
  - frontend/src/ui/character/characterScreenTesting.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/character/useJournalSlide.ts
  - frontend/src/ui/character/SkillCard.tsx
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/ui/kit/Tabs.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/TopBar.tsx
  - frontend/src/ui/skills/SkillInformation.css
  - frontend/src/ui/character/usePanelSlide.ts
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/character/AbilitiesPage.tsx
  - frontend/src/ui/character/SkillCard.css
  - frontend/src/ui/skills/SkillInformation.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/character/tier-shield.webp
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - frontend/src/ui/temple/JobListPanel.tsx
  - frontend/src/ui/kit/JobRow.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/ui/character/panelBox.ts
  - frontend/src/game/panelSlide.ts
  - frontend/src/assets/character/level-pip.webp
  - frontend/src/game/characterStage.ts
  - frontend/src/render/portraitFigure.ts
  - frontend/src/ui/character/CharacterPortrait.tsx
  - frontend/src/ui/character/LearnedPopup.tsx
  - frontend/src/ui/skills/SkillPicture.tsx
  - frontend/src/ui/character/CharacterTalkLayer.tsx
  - frontend/src/game/templeJobs.ts
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/assets/character/guild-hall.webp
  - frontend/src/assets/character/job-button.webp
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/assets/character/journal.webp
  - frontend/src/game/jobTiers.ts
  - frontend/src/ui/kit/JobRow.stories.tsx
  - frontend/src/game/town.ts
  - frontend/src/ui/kit/ProgressBar.stories.tsx
  - frontend/src/assets/character/level-pip-lit.webp
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/ui/kit/ChevronIcon.tsx
  - frontend/src/render/portraitPoints.ts
  - frontend/src/ui/character/CharacterPanel.tsx
  - frontend/src/ui/character/JobListPanel.tsx
  - frontend/src/assets/character/tab.webp
  - frontend/src/game/characterTalk.ts
tests:
  - frontend/src/game/panelSlide.test.ts
  - frontend/src/ui/kit/JobRow.test.tsx
  - frontend/src/render/portraitPoints.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/characterStage.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/kit/ProgressBar.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/ui/character/CharacterSkills.test.tsx
  - frontend/src/game/characterSkills.test.ts
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/game/characterTalk.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/journalSlide.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Job row caption, chevron and inert state

The job row SHALL accept a caption: one line of text shown in place of the proficiency line, with no progress bar. It SHALL accept a chevron drawn at its right end, and an inert state in which the row cannot be pressed, shows no chevron and no hover or press change, and is not exposed as a button while keeping its look otherwise. A row given none of these SHALL be as "Job row" describes.

#### Scenario: A caption replaces the proficiency line

- **WHEN** a job row named 劍士 with the tag `現職` is given the caption `二階・已學 2 / 3 招`
- **THEN** it shows the caption, no `熟練度` text and no progress bar

#### Scenario: An inert row

- **WHEN** a job row is drawn inert and the player presses it
- **THEN** its action is not called and it is not exposed as a button


<!-- @trace
source: character-talk-screen
updated: 2026-12-28
code:
  - frontend/src/assets/character/tier-shield-selected.webp
  - frontend/src/ui/character/CharacterSummary.tsx
  - frontend/src/ui/character/RegistrationCard.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/character/room.webp
  - frontend/src/game/characterSkills.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/game/characterScreen.ts
  - frontend/src/game/journalSlide.ts
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/ui/character/StatDetailPage.tsx
  - frontend/src/ui/character/characterScreenTesting.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/character/useJournalSlide.ts
  - frontend/src/ui/character/SkillCard.tsx
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/ui/kit/Tabs.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/TopBar.tsx
  - frontend/src/ui/skills/SkillInformation.css
  - frontend/src/ui/character/usePanelSlide.ts
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/character/AbilitiesPage.tsx
  - frontend/src/ui/character/SkillCard.css
  - frontend/src/ui/skills/SkillInformation.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/character/tier-shield.webp
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - frontend/src/ui/temple/JobListPanel.tsx
  - frontend/src/ui/kit/JobRow.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/ui/character/panelBox.ts
  - frontend/src/game/panelSlide.ts
  - frontend/src/assets/character/level-pip.webp
  - frontend/src/game/characterStage.ts
  - frontend/src/render/portraitFigure.ts
  - frontend/src/ui/character/CharacterPortrait.tsx
  - frontend/src/ui/character/LearnedPopup.tsx
  - frontend/src/ui/skills/SkillPicture.tsx
  - frontend/src/ui/character/CharacterTalkLayer.tsx
  - frontend/src/game/templeJobs.ts
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/assets/character/guild-hall.webp
  - frontend/src/assets/character/job-button.webp
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/assets/character/journal.webp
  - frontend/src/game/jobTiers.ts
  - frontend/src/ui/kit/JobRow.stories.tsx
  - frontend/src/game/town.ts
  - frontend/src/ui/kit/ProgressBar.stories.tsx
  - frontend/src/assets/character/level-pip-lit.webp
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/ui/kit/ChevronIcon.tsx
  - frontend/src/render/portraitPoints.ts
  - frontend/src/ui/character/CharacterPanel.tsx
  - frontend/src/ui/character/JobListPanel.tsx
  - frontend/src/assets/character/tab.webp
  - frontend/src/game/characterTalk.ts
tests:
  - frontend/src/game/panelSlide.test.ts
  - frontend/src/ui/kit/JobRow.test.tsx
  - frontend/src/render/portraitPoints.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/characterStage.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/kit/ProgressBar.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/ui/character/CharacterSkills.test.tsx
  - frontend/src/game/characterSkills.test.ts
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/game/characterTalk.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/journalSlide.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Talk layer job portrait top edge

The talk layer SHALL accept, for a portrait given as a job portrait, how far its top edge is above the stage bottom; without it the top edge SHALL be 420 pixels above the stage bottom, as before.

#### Scenario: A job portrait placed higher

- **WHEN** a talk layer is given a job portrait with the figure height 640 and the top edge 470 above the stage bottom
- **THEN** the portrait's top edge is 470 pixels above the stage bottom

#### Scenario: Default top edge

- **WHEN** a talk layer is given a job portrait without a top edge
- **THEN** its top edge is 420 pixels above the stage bottom

<!-- @trace
source: character-talk-screen
updated: 2026-12-28
code:
  - frontend/src/assets/character/tier-shield-selected.webp
  - frontend/src/ui/character/CharacterSummary.tsx
  - frontend/src/ui/character/RegistrationCard.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/character/room.webp
  - frontend/src/game/characterSkills.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/game/characterScreen.ts
  - frontend/src/game/journalSlide.ts
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/ui/character/StatDetailPage.tsx
  - frontend/src/ui/character/characterScreenTesting.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/character/useJournalSlide.ts
  - frontend/src/ui/character/SkillCard.tsx
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/ui/kit/Tabs.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/TopBar.tsx
  - frontend/src/ui/skills/SkillInformation.css
  - frontend/src/ui/character/usePanelSlide.ts
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/character/AbilitiesPage.tsx
  - frontend/src/ui/character/SkillCard.css
  - frontend/src/ui/skills/SkillInformation.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/character/tier-shield.webp
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - frontend/src/ui/temple/JobListPanel.tsx
  - frontend/src/ui/kit/JobRow.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/ui/character/panelBox.ts
  - frontend/src/game/panelSlide.ts
  - frontend/src/assets/character/level-pip.webp
  - frontend/src/game/characterStage.ts
  - frontend/src/render/portraitFigure.ts
  - frontend/src/ui/character/CharacterPortrait.tsx
  - frontend/src/ui/character/LearnedPopup.tsx
  - frontend/src/ui/skills/SkillPicture.tsx
  - frontend/src/ui/character/CharacterTalkLayer.tsx
  - frontend/src/game/templeJobs.ts
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/assets/character/guild-hall.webp
  - frontend/src/assets/character/job-button.webp
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/assets/character/journal.webp
  - frontend/src/game/jobTiers.ts
  - frontend/src/ui/kit/JobRow.stories.tsx
  - frontend/src/game/town.ts
  - frontend/src/ui/kit/ProgressBar.stories.tsx
  - frontend/src/assets/character/level-pip-lit.webp
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/ui/kit/ChevronIcon.tsx
  - frontend/src/render/portraitPoints.ts
  - frontend/src/ui/character/CharacterPanel.tsx
  - frontend/src/ui/character/JobListPanel.tsx
  - frontend/src/assets/character/tab.webp
  - frontend/src/game/characterTalk.ts
tests:
  - frontend/src/game/panelSlide.test.ts
  - frontend/src/ui/kit/JobRow.test.tsx
  - frontend/src/render/portraitPoints.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/characterStage.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/kit/ProgressBar.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/ui/character/CharacterSkills.test.tsx
  - frontend/src/game/characterSkills.test.ts
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/game/characterTalk.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/journalSlide.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Dialogue box without a name plate

The dialogue box SHALL accept having no speaker: it SHALL then show no name plate and no empty space for one, and everything else — the result line, the line, the options, the marker and the shake — SHALL be as with a speaker. The talk layer SHALL accept the same, with or without a portrait.

#### Scenario: A line nobody says

- **GIVEN** a dialogue box given no speaker, the failure result 讀取失敗 and one option
- **WHEN** it is shown
- **THEN** no name plate is shown, 讀取失敗 and the line are shown, and the option can be pressed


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
### Requirement: Dialogue box input area

The dialogue box SHALL accept an input area that the caller supplies, shown above the dialogue box across its width, in the place the options take. A dialogue box with an input area SHALL behave as one with options: it SHALL show no marker, and pressing the dialogue box or the background SHALL NOT call the advance action and SHALL NOT take the focus away from the input. The input area and options SHALL NOT be given together. The showcase SHALL have a story of each of the two additions.

#### Scenario: Pressing the background keeps the input

- **GIVEN** a dialogue box with an input area holding a focused text input
- **WHEN** the background is pressed
- **THEN** the advance action is not called and the dialogue box shows no marker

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