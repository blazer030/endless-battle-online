## MODIFIED Requirements

### Requirement: The back key takes one step back on the topmost layer

In the game, pressing the back key SHALL do exactly what the topmost layer on screen offers for going one step back, and nothing below that layer SHALL react. The topmost layer is the one that appeared last. What each kind of layer does:

| Topmost layer | The back key does |
| --- | --- |
| A popup that closes when the player taps outside it | the same as tapping outside it |
| The load failure popup | the same as its leave button (the one that is not `再試一次`) |
| An NPC dialogue without options that closes when the player taps outside the dialogue box (a greeting, a result) | the same as tapping outside it |
| An NPC dialogue with options, one of which withdraws without doing anything (`取消`, `好了`, `收好`, `先不要`, `繼續兌換`, the `回…` option of a spoken load failure) | the same as choosing that option |
| An in-place confirmation or edit with a `取消` (abandoning a mission, the bag's batch sale) | the same as `取消` |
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

#### Scenario: A keeper's question

- **WHEN** Mira asks whether to release a pet and the player presses the back key
- **THEN** the question is withdrawn as when `取消` is chosen, the pet is kept and the pet information page is still shown

#### Scenario: A popup closes first

- **WHEN** a popup that closes when the player taps outside it is open over a screen and the player presses the back key
- **THEN** the popup closes and that screen is still shown

#### Scenario: Load failure popup leaves

- **WHEN** the missions screen shows the load failure popup with `再試一次` and `回城鎮` and the player presses the back key
- **THEN** the town is shown and no retry is sent

#### Scenario: A screen opened from the forge

- **WHEN** the forge opened the shop and the player presses the back key with nothing open in the shop
- **THEN** the forge is shown, as when the shop's back control is pressed

#### Scenario: One step per press

- **WHEN** the temple shows a job's detail opened from the job list and the player presses the back key twice
- **THEN** the first press shows the job list and the second shows the temple's entry menu

#### Scenario: A stable opened from the bag

- **WHEN** the pet list was opened from the bag's `去獸欄` and the player presses the back key
- **THEN** the bag is shown, as when `背包` is pressed

#### Scenario: The bag's full stable question

- **WHEN** the bag's character says `獸欄已滿` with `去獸欄` and `先不要` and the player presses the back key
- **THEN** the bag page is shown as when `先不要` is chosen

### Requirement: The back key does nothing when there is no step back

In the game, pressing the back key SHALL do nothing, and the screen SHALL stay as it is, in each of these cases: the town with nothing open; a topmost layer that offers no way back (a dialogue whose options all do something, or a card being stamped or sent); while a sent action is waiting for its result; while the topmost back control is disabled; and during a screen's opening or closing reveal.

#### Scenario: Town

- **WHEN** the player is in the town with nothing open and presses the back key
- **THEN** the town is still shown and no request is sent

#### Scenario: Waiting for a result

- **WHEN** the player has chosen `兌換` at the honour screen, the answer has not arrived and the player presses the back key
- **THEN** the confirmation is still shown, and when the answer arrives its result is spoken as usual

#### Scenario: Disabled back control

- **WHEN** the pet information page's back control is disabled while a request is being sent and the player presses the back key
- **THEN** the pet information page is still shown

#### Scenario: A blocked layer does not let the press through

- **WHEN** a dialogue whose options all do something is open over a screen that has a back control, and the player presses the back key
- **THEN** the dialogue is still open and the screen below has not gone back
