## MODIFIED Requirements

### Requirement: The back key takes one step back on the topmost layer

In the game, pressing the back key SHALL do exactly what the topmost layer on screen offers for going one step back, and nothing below that layer SHALL react. The topmost layer is the one that appeared last. What each kind of layer does:

| Topmost layer | The back key does |
| --- | --- |
| A popup that closes when the player taps outside it | the same as tapping outside it |
| The load failure popup | the same as its leave button (the one that is not `再試一次`) |
| An NPC dialogue without options that closes when the player taps outside the dialogue box (a greeting, a result) | the same as tapping outside it |
| An NPC dialogue with options, one of which withdraws without doing anything (`取消`, `好了`, `收好`, `繼續兌換`, the `回…` option of a spoken load failure) | the same as choosing that option |
| An in-place confirmation or edit with a `取消` (renaming, ending a contract, releasing a pet, abandoning a mission, the bag's batch sale) | the same as `取消` |
| The job introduction panel on the character creation screen | the same as its back button `登記證` |
| Registering on the title screen's panel | changes the panel to signing in |
| A sheet, a detail or a sub-page with its own close or back control | the same as that control |
| A screen with a back control and nothing open above it | the same as that back control |

An entrance menu (the option list a facility shows on arrival, as at the forge, the inn and the bag) SHALL NOT count as a layer: while it is shown the back key SHALL do the same as the screen's back control.

#### Scenario: Back from a screen

- **WHEN** the player is at the honour screen's exchange panel with nothing open and presses the back key
- **THEN** the town is shown at the guild square segment, as when `公會前` is pressed

#### Scenario: A dialogue closes first

- **WHEN** the honour screen shows the confirmation of an exchange and the player presses the back key
- **THEN** the exchange panel is shown as when `取消` is chosen, no exchange is sent, and the honour screen is still open

#### Scenario: A result with options

- **WHEN** the honour screen says a mercenary was signed with the options `去派遣` and `繼續兌換` and the player presses the back key
- **THEN** the exchange panel is shown as when `繼續兌換` is chosen

#### Scenario: An entrance menu is not a layer

- **WHEN** the forge shows its entrance menu and the player presses the back key
- **THEN** the town is shown, as when the forge's back control is pressed

#### Scenario: An in-place confirmation

- **WHEN** the stable page asks whether to release a pet and the player presses the back key
- **THEN** the question is withdrawn as when `取消` is chosen, the pet is kept and the stable page is still shown

#### Scenario: A popup closes first

- **WHEN** a failure popup is open over the mercenary hall and the player presses the back key
- **THEN** the popup closes and the mercenary hall is still shown

#### Scenario: Load failure popup leaves

- **WHEN** the companions entrance shows the load failure popup with `再試一次` and `回城鎮` and the player presses the back key
- **THEN** the town is shown and no retry is sent

#### Scenario: A screen opened from the forge

- **WHEN** the forge opened the shop and the player presses the back key with nothing open in the shop
- **THEN** the forge is shown, as when the shop's back control is pressed

#### Scenario: One step per press

- **WHEN** the temple shows a job's detail opened from the job list and the player presses the back key twice
- **THEN** the first press shows the job list and the second shows the temple's entry menu

### Requirement: Before entering the game the back key may leave

On the title screen and the character creation screen the back key SHALL take the steps of capability `title-and-character-creation`, "Device back key on the title and in character creation"; where that gives no step — `Touch to Start`, the sign-in panel while signing in, the load failure of the title, the welcome and the departure — the back key SHALL behave as the browser's own back.

#### Scenario: Title screen with nothing open

- **WHEN** the title screen is shown with nothing open and the player presses the back key
- **THEN** the browser goes back as it would without the game handling it

#### Scenario: Registering on the panel

- **WHEN** the title screen's panel shows registering and the player presses the back key
- **THEN** the panel shows signing in and the title screen is still open

#### Scenario: A question on the character creation screen

- **WHEN** the character creation screen asks for the name and the player presses the back key
- **THEN** 莉瑟 asks whether to leave, as when `標題` is pressed, and the character creation screen is still shown

#### Scenario: Title load failure

- **WHEN** the title screen shows only its load failure dialogue with `重試` and the player presses the back key
- **THEN** the browser goes back as it would without the game handling it
