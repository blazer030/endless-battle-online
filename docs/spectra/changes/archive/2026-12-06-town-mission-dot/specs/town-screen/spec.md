## ADDED Requirements

### Requirement: Mission board sign shows a dot when something needs attention

Each time the town is shown (after the character is loaded, and on returning from a facility screen or the adventure screen) the client SHALL read the mission board once with `GET /api/missions` and SHALL NOT repeat the request while the town stays shown. The 任務板 sign SHALL show a red dot when at least one active mission is ready to complete, or when at least one available mission is a daily mission and the number of active missions is below `activeLimit`; otherwise it SHALL show no dot. While the first read is in progress, and when the read fails, the sign SHALL show no dot and the town SHALL show no error. While a later read is in progress the sign SHALL keep the result of the previous read. No other sign SHALL show a dot. When the dot is shown the sign's accessible name SHALL say that missions need attention.

#### Scenario: A mission is ready to complete

- **WHEN** the town is shown and the mission board has an active mission that is ready
- **THEN** the 任務板 sign shows the dot

#### Scenario: A daily mission can be accepted

- **WHEN** the board has no ready mission, one available daily mission, 2 active missions and an `activeLimit` of 3
- **THEN** the 任務板 sign shows the dot

#### Scenario: Hands are full

- **WHEN** the board has no ready mission, one available daily mission, 3 active missions and an `activeLimit` of 3
- **THEN** the 任務板 sign shows no dot

#### Scenario: Nothing to do

- **WHEN** the board has only available regular missions and active missions that are not ready
- **THEN** the 任務板 sign shows no dot

#### Scenario: The read fails

- **WHEN** `GET /api/missions` fails while the town is shown
- **THEN** the 任務板 sign shows no dot and the town shows no error

#### Scenario: Returning from the mission board

- **WHEN** the dot is shown, the player completes the ready mission on the mission board and returns to the town, and the new read has no ready mission and no acceptable daily mission
- **THEN** the 任務板 sign shows no dot, and exactly one `GET /api/missions` was sent for that return

##### Example: dot conditions

| ready active | available daily | active / activeLimit | Dot |
| ------------ | --------------- | -------------------- | --- |
| 1            | 0               | 1 / 3                | yes |
| 0            | 1               | 2 / 3                | yes |
| 0            | 1               | 3 / 3                | no  |
| 1            | 1               | 3 / 3                | yes |
| 0            | 0               | 0 / 3                | no  |
