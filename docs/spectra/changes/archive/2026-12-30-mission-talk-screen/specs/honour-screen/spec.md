## MODIFIED Requirements

### Requirement: Arriving from the forge

When the forge or the missions screen opens the honour screen for an exchange, the honour screen SHALL skip the greeting and, once the honour data and the inventory have loaded, show the exchange panel on that exchange's tab with that exchange's confirmation open. While the honour screen was opened this way its back control SHALL read `鐵舖` (`任務板` when the missions screen opened it) and pressing it SHALL return to the screen that opened it with the latest character. After the confirmation is closed the player SHALL be able to browse and exchange as from the town.

#### Scenario: Opened on the exchange

- **WHEN** the forge opens the honour screen for `honour-3`
- **THEN** no greeting is spoken, the confirmation of `honour-3` is shown and the back control reads `鐵舖`

#### Scenario: Back returns to the forge

- **WHEN** the player chooses `取消` and presses `鐵舖`
- **THEN** the forge is shown

#### Scenario: Load failure from the forge

- **WHEN** the forge opens the honour screen and the honour data fails to load
- **THEN** Lise speaks the load failure with the options `再試一次` and `回鐵舖`

#### Scenario: Opened from the missions screen

- **WHEN** the missions screen opens the honour screen for `honour-3`, and the player chooses `取消` and presses `任務板`
- **THEN** no greeting was spoken in the honour screen, and the missions screen is shown

### Requirement: Loading the honour screen

Opening the honour screen SHALL request the honour data (`GET /api/honour`) and the inventory (`GET /api/inventory`) once. When either fails, Lise SHALL speak the load failure as a talk step: the failure `讀取失敗`, the line `咦，帳冊翻不到了……／我再找找看喔。` and the options `再試一次` and `回公會前`; the shared load failure popup SHALL NOT be shown. `再試一次` SHALL send the failed requests again; `回公會前` SHALL leave the screen as the back control does. When the screen was opened from the forge the second option SHALL read `回鐵舖` and return to the forge; when it was opened from the missions screen the second option SHALL read `回任務板` and return to the missions screen.

#### Scenario: The listing fails to load

- **WHEN** the honour data request fails
- **THEN** the dialogue box shows the failure `讀取失敗` and `咦，帳冊翻不到了……／我再找找看喔。` with the options `再試一次` and `回公會前`, and no popup is shown

#### Scenario: Retry succeeds

- **WHEN** the load failure is spoken, the player chooses `再試一次` and the requests succeed
- **THEN** the exchange panel is shown

#### Scenario: Leaving after a failure

- **WHEN** the load failure is spoken and the player chooses `回公會前`
- **THEN** the town is shown at the guild square segment

#### Scenario: Load failure from the missions screen

- **WHEN** the missions screen opens the honour screen and the honour data fails to load
- **THEN** Lise speaks the load failure with the options `再試一次` and `回任務板`
