## MODIFIED Requirements

### Requirement: Confirmation before equipment becomes inactive

An equipped item is newly inactive when it is active before an action, would be inactive after it, and would still be equipped after it; the item being unequipped or replaced is never in the list. The list SHALL be computed in `src/game` with the rules of the `job-bonuses` capability, from the inventory's equipment and the job bonuses that apply after the action (the target job's `bonuses` for a job change), and SHALL be ordered 武器, 頭部, 身體, 手部, 腳部, 飾品.

Unequipping an item and equipping an item SHALL first ask the player when the list is not empty, and SHALL be carried out directly, without asking, when it is empty; the question is asked by the player's character in the talk layer (see the `bag-screen` capability, "Question before equipment becomes inactive"). A job change and a rebirth are confirmed every time, by the priestess in the talk layer, and their confirmations show the list when it is not empty (see the `temple-jobs` capability, "Job change is confirmed every time", and the `rebirth-screen` capability, "Rebirth is confirmed before it is sent"). No action SHALL ask with a popup on formal paper. No further notice about inactive equipment SHALL follow the action, and equipment that becomes active again SHALL NOT be announced.

#### Scenario: Already inactive equipment is not listed

- **GIVEN** boots that are already inactive and a target job that changes no other item
- **WHEN** the list for a change to that job is computed
- **THEN** the list is empty

##### Example: a chain is listed in slot order

- **GIVEN** a character with own strength 28 and agility 48 as a job with no bonuses, wearing gloves (strength 3, no requirement), a ring (agility 5, requires strength 30) and boots (requires agility 50)
- **WHEN** the list for a change to a job whose bonuses are strength −10% is computed
- **THEN** the list is the boots (腳部) and then the ring (飾品)

#### Scenario: A job change shows the list in its confirmation

- **GIVEN** a character with own strength 28 wearing an active ring that requires strength 30 and active gloves with strength 3
- **WHEN** the player presses "轉職" for a job named 術士 whose bonuses are strength −10%
- **THEN** no request is sent and the temple's confirmation lists the ring with 飾品

### Requirement: Popup button colours

On the new-design screens, a popup button that changes the game state (for example 登出) SHALL be red: `--seal-red` background and `--paper` text. A button that only closes, goes back or acknowledges (確定, 取消, 關閉) SHALL be light: `--paper` background, `--ink` text and a thin `--umber` border. The failure popup and a result popup with one button SHALL show a light "確定" 150 pixels wide. A popup with two buttons SHALL put the light button on the left and the single red button on the right, both the same width.

#### Scenario: Popups with one button use a light 確定

- **WHEN** the failure popup or the skill learned popup opens
- **THEN** its "確定" has the light look and no red background

#### Scenario: The red button is on the right

- **WHEN** the sign-out confirmation opens
- **THEN** the light "取消" is on the left and the red "登出" is on the right

### Requirement: Disabled controls look

On the new-design screens a disabled control SHALL be drawn at 0.45 opacity, its own text and icons included, and SHALL use the default cursor and no press feedback. Coloured controls (red seals, the red companions buttons, and coloured picture cells such as the stable's fruits) SHALL also be greyscaled at 0.85. All other controls (light buttons, text buttons, back buttons, close buttons, quantity steppers, option buttons, mode switches, list rows and check rows) SHALL NOT be greyscaled. A disabled control SHALL NOT change its background or text colour to show it is disabled. A short note telling why a control is disabled (for example "Lv 2 起") SHALL NOT be faded with it. The forge, inn, shop, bag and temple screens are built from UI kit components, whose disabled look is described by the `ui-kit` capability; this requirement does not apply to them.

#### Scenario: Disabled levels

- **WHEN** controls are disabled
- **THEN** they look as follows

##### Example: disabled looks

| Control | Opacity | Greyscale |
| --- | --- | --- |
| stable fruit | 0.45 | 0.85 |
| companions red button | 0.45 | 0.85 |
| a light popup button | 0.45 | none |

### Requirement: Popup papers

On the new-design screens every popup and system note SHALL be drawn on one of two straight-edged papers, chosen by what the popup tells the player:

| Paper | Used for |
| ----- | -------- |
| Certificate paper (single line frame with gold corner flourishes) | Popups that report a success or a gain: 升級成功, 習得成功 and the 離開期間 summary. |
| Formal paper (double line frame, no flourishes) | Every other popup: action failures, the shared load failure popup, confirmations such as 登出, the title screen's load failure note, and the character creation answer box. |

A popup that reports a failure SHALL NOT use the certificate paper. A new popup SHALL use the certificate paper only when it reports a success or a gain, and the formal paper otherwise. The formal paper SHALL be the default of the shared popup.

Papers that belong to the game world SHALL keep the torn-edge parchment and are not popups under this rule: the mission slips, notes and piles of the mission board (including a completed mission's slip), the pet detail, and the mercenary roster note and contract.

Both popup papers SHALL be opaque, straight-edged and drawn as a nine-slice frame over a sheet colour that fills the whole box, so that no seam shows between the slices at any stage scale, including a stage scaled up to 1.1 times. The corner flourishes of the certificate paper SHALL NOT be covered by the popup's title, seal or buttons.

#### Scenario: A success popup

- **WHEN** a skill is learned and the 習得成功 popup is shown
- **THEN** the popup is on the certificate paper

#### Scenario: A confirmation

- **WHEN** the sign-out confirmation is shown
- **THEN** the popup is on the formal paper

#### Scenario: A failure never gets the flourishes

- **WHEN** an action fails or a load fails on any new-design screen
- **THEN** the popup is on the formal paper

#### Scenario: A completed mission keeps its slip

- **WHEN** a mission is completed on the mission board
- **THEN** its slip stays on the torn-edge parchment with the 完 seal
