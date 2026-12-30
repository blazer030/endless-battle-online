## ADDED Requirements

### Requirement: The time away is reported on arriving in the town

When the town opens after the 歡迎回來 passage with a catch-up report that meets the conditions of the offline summary popup (see the `adventure-screen` capability, "Offline summary popup": `offline.awaySeconds` 600 or more, with at least one battle or a mercenary report), the hero SHALL report the time away as a talk step over the town, with the same line, card and sections as on the adventure screen, and, when the report's `levelUp` is not null, SHALL go on to the level-up talk step under the same rules (see the `level-up-popup` capability, "Level-up popup follows the offline summary"). The report SHALL be shown once. A report that does not meet the conditions SHALL show nothing. Showing it SHALL send no adventure request (see "Town makes no adventure requests").

#### Scenario: Eight hours away

- **GIVEN** the catch-up on opening the game reported `offline.awaySeconds` 28800 and 2,400 battles
- **WHEN** the town opens after 歡迎回來
- **THEN** the hero reports the time away over the town with "8 小時" and 2,400 battles, and after it is passed the town is as usual

#### Scenario: A short absence

- **WHEN** the catch-up on opening the game reported `offline.awaySeconds` 120
- **THEN** the town opens with no talk step

#### Scenario: Not shown again in the adventure

- **GIVEN** the time away was reported over the town
- **WHEN** the player then opens the adventure screen at once
- **THEN** the adventure screen's offline settlement reports only the time since the catch-up, and the earlier report does not appear again
