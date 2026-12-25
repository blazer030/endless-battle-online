## ADDED Requirements

### Requirement: The title screen links to the information page

The title screen SHALL show a small sign reading 遊戲資訊 hanging below the game's signboard and swaying with it. Selecting it SHALL open `/info` in the same tab. The sign SHALL be hidden and not selectable while the character is being loaded, while the player is entering the town and during character creation.

#### Scenario: Opening the information page from the title

- **GIVEN** the title screen with nobody signed in
- **WHEN** the visitor selects 遊戲資訊
- **THEN** the address becomes `/info/jobs` and the job list is shown

#### Scenario: Hidden while entering

- **WHEN** the player presses 入城 and the character is being loaded
- **THEN** the 遊戲資訊 sign is not shown and cannot be selected
