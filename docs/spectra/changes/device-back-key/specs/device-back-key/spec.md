## Purpose

What the device's back key, the browser's back button and the back swipe do inside the game: they take one step back on the topmost layer instead of leaving the page.

## ADDED Requirements

### Requirement: The back key stays in the game

Once the player is in the game (the town, a facility screen or the adventure screen) and has touched the page at least once, pressing the device's back key, the browser's back button or the back swipe SHALL NOT leave the page, SHALL NOT change the address, and SHALL NOT leave an entry the browser's forward button can go to. The public info pages (paths starting with `/info`) SHALL keep their own back behaviour.

#### Scenario: Back at a facility screen

- **WHEN** the player is at the honour screen and presses the device's back key
- **THEN** the game is still shown and the address is unchanged

#### Scenario: Pressing back many times

- **WHEN** the player is in the town and presses the device's back key five times
- **THEN** the town is still shown

#### Scenario: Info pages are untouched

- **WHEN** the player is on an info page with a detail open and presses the device's back key
- **THEN** the info page handles it as before

### Requirement: The back key takes one step back on the topmost layer

In the game, pressing the back key SHALL do exactly what the topmost layer on screen offers for going one step back, and nothing below that layer SHALL react. The topmost layer is the one that appeared last. What each kind of layer does:

| Topmost layer | The back key does |
| --- | --- |
| A popup that closes when the player taps outside it | the same as tapping outside it |
| The load failure popup | the same as its leave button (the one that is not `再試一次`) |
| An NPC dialogue that closes when the player taps outside the dialogue box | the same as tapping outside it |
| A sheet, a detail or a sub-page with its own close or back control | the same as that control |
| A screen with a back control and nothing open above it | the same as that back control |

#### Scenario: Back from a screen

- **WHEN** the player is at the honour screen's exchange panel with nothing open and presses the back key
- **THEN** the town is shown at the guild square segment, as when `公會前` is pressed

#### Scenario: A dialogue closes first

- **WHEN** the honour screen shows the confirmation of an exchange and the player presses the back key
- **THEN** the confirmation closes and the exchange panel is shown, and the honour screen is still open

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

- **WHEN** the character screen shows a job's detail opened from the job list and the player presses the back key twice
- **THEN** the first press shows the job list and the second closes the job list

### Requirement: The back key does nothing when there is no step back

In the game, pressing the back key SHALL do nothing, and the screen SHALL stay as it is, in each of these cases: the town with nothing open; a topmost layer that offers no way back (for example a dialogue that does not close when tapped outside); while a sent action is waiting for its result; while the topmost back control is disabled; and during a screen's opening or closing reveal.

#### Scenario: Town

- **WHEN** the player is in the town with nothing open and presses the back key
- **THEN** the town is still shown and no request is sent

#### Scenario: Waiting for a result

- **WHEN** the player has chosen `兌換` at the honour screen, the answer has not arrived and the player presses the back key
- **THEN** the confirmation is still shown, and when the answer arrives its result is spoken as usual

#### Scenario: Disabled back control

- **WHEN** the stable page's back control is disabled while a request is being sent and the player presses the back key
- **THEN** the stable page is still shown

#### Scenario: A blocked layer does not let the press through

- **WHEN** a dialogue that does not close when tapped outside is open over a screen that has a back control, and the player presses the back key
- **THEN** the dialogue is still open and the screen below has not gone back

### Requirement: Before entering the game the back key may leave

On the title screen and the character creation screen, when a layer with a step back is open the back key SHALL take that step as in the game; when there is none, the back key SHALL behave as the browser's own back.

#### Scenario: Title screen with nothing open

- **WHEN** the title screen is shown with nothing open and the player presses the back key
- **THEN** the browser goes back as it would without the game handling it

#### Scenario: A popup on the title screen

- **WHEN** a failure popup is open on the title screen and the player presses the back key
- **THEN** the popup closes and the title screen is still shown
