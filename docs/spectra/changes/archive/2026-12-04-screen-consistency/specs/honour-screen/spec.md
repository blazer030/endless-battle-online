## MODIFIED Requirements

### Requirement: Exchanging from the sheet

Pressing an enabled seal SHALL send the exchange with the shared waiting ink dots (see the `action-feedback` capability): the stage blocks every click at once, so the close button, the tags and the medal case do not respond, and the ink dots appear when the answer takes longer than 0.45 seconds. The seal SHALL keep its look while waiting and SHALL NOT look pressed or blink. After the waiting layer is removed: on success the sheet SHALL stay open on the same exchange and the whole screen SHALL use the returned listing, so owned counts, dimming and the seal's state are recalculated, and the character SHALL be reloaded; on failure the screen SHALL reload the honour listing and keep the sheet open.

#### Scenario: Exchanging twice in a row

- **WHEN** the player with 2 silver medals exchanges 90000HP回復劑 ×10 and the sheet stays open
- **THEN** the sheet shows `持有 1／需要 1`, the seal is still enabled, and a second exchange leaves `持有 0／需要 1` with the seal disabled

#### Scenario: Slow exchange shows the waiting ink dots

- **WHEN** the player presses `兌換` and the exchange has not answered after 0.45 seconds
- **THEN** the waiting ink dots named `等待中` are shown, the seal is not drawn pressed, and Lise's line appears only after the answer arrives and the ink dots are removed
