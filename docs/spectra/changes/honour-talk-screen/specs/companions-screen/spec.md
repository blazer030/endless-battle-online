## ADDED Requirements

### Requirement: Opening on the mercenary contract

The game screen SHALL be able to open the companions screen directly at the mercenary hall with the contract shown, without the entrance first; the honour screen's `去派遣` SHALL do so after a mercenary is signed. From there the companions screen SHALL behave as when the hall is opened from the entrance: the hall's back button `同伴` SHALL return to the entrance, and the entrance's back button `城門` SHALL show the town at the gate segment with the latest character.

#### Scenario: From the honour screen

- **WHEN** the player signs `C級傭兵` at the honour screen and chooses `去派遣`
- **THEN** the mercenary hall is shown with the contract of `C級傭兵` and its `派遣` button, and the companions entrance was not shown first

#### Scenario: Back goes through the entrance

- **WHEN** the hall was opened from the honour screen and the player presses `同伴` and then `城門`
- **THEN** the companions entrance is shown, and then the town at the gate segment
