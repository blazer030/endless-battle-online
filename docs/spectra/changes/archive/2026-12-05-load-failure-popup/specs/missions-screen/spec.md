## MODIFIED Requirements

### Requirement: Loading, load failure and empty boards

While the board is loading, the cork SHALL show 6 blank slips that cannot be clicked, the hand SHALL show empty slots, the "進行中" count SHALL be blank, and the reset paper and the completed pile SHALL NOT be shown. When loading fails, the screen SHALL show the load failure popup with `回城鎮` (see the `action-feedback` capability, "Shared load failure popup"); behind it the board SHALL keep its loading look, Lise SHALL NOT say a line for the failure, and pressing `再試一次` SHALL reload the board. A page with no slip SHALL show only pins, with no text; when the character's level is below `firstDailyLevel`, the daily page SHALL show a small paper "Lv N" with N = `firstDailyLevel`.

#### Scenario: Retry after a failure

- **GIVEN** loading the board failed
- **WHEN** the player presses "再試一次" and the board loads
- **THEN** the slips and the hand are shown

#### Scenario: Daily missions not open yet

- **GIVEN** a level-20 character and `firstDailyLevel` 50
- **WHEN** the daily page is shown
- **THEN** the cork shows a "Lv 50" paper and no slip
