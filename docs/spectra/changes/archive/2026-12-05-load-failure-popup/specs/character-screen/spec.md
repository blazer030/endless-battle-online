## MODIFIED Requirements

### Requirement: Loading and load failure

Each time the character screen opens, it SHALL request `GET /api/characters/me`, `GET /api/accounts/me`, `GET /api/characters/me/buffs`, `GET /api/inn`, `GET /api/skills`, `GET /api/public/settings` and `GET /api/jobs`. While any of them is loading, the registration card SHALL keep the place of every name and number as a faint block with empty bars, the portrait SHALL not be shown, the wallet number SHALL be a faint block, and the journal SHALL show blank lines. When any of them fails, the screen SHALL show the load failure popup with `回城鎮` (see the `action-feedback` capability, "Shared load failure popup"); behind it the card and the journal SHALL keep their loading look, and pressing `再試一次` SHALL request all seven again.

#### Scenario: Loading

- **WHEN** the character screen opens and the requests have not answered
- **THEN** the card shows faint blocks instead of text and the journal shows blank lines

#### Scenario: Retry after a failure

- **WHEN** `GET /api/jobs` fails and the player presses "再試一次"
- **THEN** the seven requests are sent again and the screen shows the loaded character when they succeed
