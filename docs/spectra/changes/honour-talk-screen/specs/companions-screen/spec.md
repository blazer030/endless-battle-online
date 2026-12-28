## ADDED Requirements

### Requirement: Opening on the mercenary contract

The game screen SHALL be able to open the companions screen directly at the mercenary hall with the contract shown, without the entrance first; the honour screen's `去派遣` SHALL do so after a mercenary is signed. While the hall was opened this way its back button SHALL read `勳章所` instead of `同伴`, and pressing it SHALL show the honour screen with the latest character (see the `honour-screen` capability, "Coming back from the mercenary hall") instead of the companions entrance; when the roster fails to load there, the load failure popup's `關閉` SHALL likewise show the honour screen. Everything else in the hall SHALL behave as when it is opened from the entrance.

#### Scenario: From the honour screen

- **WHEN** the player signs `C級傭兵` at the honour screen and chooses `去派遣`
- **THEN** the mercenary hall is shown with the contract of `C級傭兵` and its `派遣` button, the back button reads `勳章所`, and the companions entrance was not shown first

#### Scenario: Back returns to the honour screen

- **WHEN** the hall was opened from the honour screen and the player presses `勳章所`
- **THEN** the honour screen is shown and the companions entrance is not

#### Scenario: Opened from the entrance

- **WHEN** the player opens the hall from the companions entrance
- **THEN** the back button reads `同伴` and pressing it shows the entrance

#### Scenario: Roster fails to load after coming from the honour screen

- **WHEN** the hall was opened from the honour screen, the roster fails to load and the player presses `關閉`
- **THEN** the honour screen is shown and the companions entrance is not
