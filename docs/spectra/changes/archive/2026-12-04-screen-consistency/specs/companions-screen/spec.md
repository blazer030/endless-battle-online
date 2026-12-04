## ADDED Requirements

### Requirement: Companion actions use the shared waiting

Every companion action that sends a request SHALL use the shared waiting ink dots (see the `action-feedback` capability): in the stable, feeding a fruit, renaming, releasing, storing and carrying a pet; in the mercenary hall, hiring, deploying, renaming, dismissing and resting the mercenary. The stage SHALL block every click at once, the ink dots SHALL appear when the answer takes longer than 0.45 seconds, and the pressed button SHALL keep its look while waiting. The page's new data and the keeper's line, for success or failure, SHALL appear only after the waiting layer is removed. Failures SHALL still be spoken by the keeper and SHALL NOT use the shared failure popup. Loading the deploy place list and reloading the character after `NOT_ENOUGH_MONEY` SHALL NOT show the waiting ink dots.

#### Scenario: Slow feeding shows the waiting ink dots

- **WHEN** the player feeds a fruit to a pet and the request has not answered after 0.45 seconds
- **THEN** the waiting ink dots named `等待中` are shown, and the feeding effect floats up only after the answer arrives and the ink dots are removed

#### Scenario: Quick hiring shows no ink dots

- **WHEN** the player hires a mercenary and the request answers within 0.45 seconds
- **THEN** the waiting ink dots never appear and Barton's hiring line is shown

### Requirement: Deploy place list load failure

When the deploy sheet's place list cannot be loaded, Barton SHALL say `嘖，冒險地的清單一時翻不到……`, marked failed, inside the sheet, the list SHALL stay empty with `出發` disabled, and a `再試一次` seal SHALL be shown in the sheet; pressing it SHALL clear the line and load the list again. The generic mercenary failure line SHALL NOT be used for this case.

#### Scenario: Place list fails and retry succeeds

- **WHEN** the player opens the deploy sheet, the place list request fails, and the player presses `再試一次` and the second request succeeds
- **THEN** Barton first says `嘖，冒險地的清單一時翻不到……` with a `再試一次` seal, and then the places are listed under their continents

## MODIFIED Requirements

### Requirement: Companions load failure

When the pets or the mercenaries cannot be loaded at the entrance, Mira SHALL say `咦，獸欄的名簿一下子找不到了……`, Barton SHALL say `嘖，名冊一時翻不到……`, the chips SHALL be hidden and a `再試一次` seal SHALL sit on the beam; the doors SHALL stay usable and each page SHALL load again. When the stable or the hall cannot load, its scene SHALL show only empty stalls or the empty roster board, the keeper SHALL say the same line as at the entrance, `咦，獸欄的名簿一下子找不到了……` or `嘖，名冊一時翻不到……`, in the header, and the counter SHALL show only a `再試一次` seal; pressing it SHALL load again.

#### Scenario: Retry at the entrance

- **WHEN** loading the mercenaries fails once and the player presses `再試一次`
- **THEN** both lines return to the greetings and the chips are shown

#### Scenario: Stable load failure uses the entrance line

- **WHEN** the stable page cannot load the pets
- **THEN** Mira says `咦，獸欄的名簿一下子找不到了……` in the header and the counter shows a `再試一次` seal
