## ADDED Requirements

### Requirement: List rows

The UI kit SHALL provide a list row for use inside a panel: a picture frame, a name, optional status tags beside the name, optional tags under the name, optional content under those (for example the sources of a material) and an optional text at the right side. A row given an action SHALL be a button named with the row's name and SHALL call the action when pressed; a row given no action SHALL NOT be a button. A row the caller marks as unavailable SHALL be dimmed, and when it is also given no action it SHALL NOT be pressable. A row the caller marks as unmet SHALL draw its picture frame in the error colour. The caller SHALL be able to draw over the picture frame (for example an item's holes).

The UI kit SHALL also provide the pinned row, a list row drawn with the pinned look that stays at the top of the panel's body and does not scroll with the rows under it, and a section heading with an optional text beside it and an optional line under it for when the section has nothing to list.

#### Scenario: Pressing a row

- **WHEN** a row named "木杖 +1" is given an action and the player presses it
- **THEN** it is a button named "木杖 +1" and the action is called once

#### Scenario: A row without an action

- **WHEN** a row is given no action
- **THEN** it is not a button

#### Scenario: An unavailable row can still open

- **WHEN** a row is marked unavailable and given an action
- **THEN** it is dimmed and pressing it calls the action

#### Scenario: An empty section

- **WHEN** a section heading "第 2 孔" is given the line "背包裡沒有魔石"
- **THEN** the heading and the line are shown

---

### Requirement: Talk layer card

The talk layer SHALL accept a card: content shown on a dark card above the dialogue box, at the side of the speaker's portrait, appearing and disappearing with the rest of the layer. With a card the options SHALL be as wide as the card and placed between the card and the dialogue box. The card SHALL be no taller than the stage height minus 334 pixels and SHALL scroll inside itself when its content is taller. A talk layer given no card SHALL show its options as before.

#### Scenario: A card with options

- **WHEN** the talk layer is shown with a card holding "成功率 81%" and the options 精鍊 and 取消
- **THEN** "成功率 81%" is shown and pressing 取消 calls its action

#### Scenario: No card

- **WHEN** the talk layer is shown with the options 精鍊, 鑲嵌, 合成 and no card
- **THEN** no card is drawn

---

### Requirement: Result note

The dialogue box's result line SHALL accept a short note shown after the result's text (for example `第 2 次`). A result given no note SHALL show its text alone.

#### Scenario: A counted result

- **WHEN** the dialogue box is given the success result "精鍊成功" with the note "第 2 次"
- **THEN** it shows "精鍊成功" followed by "第 2 次"

---

### Requirement: Switch

The UI kit SHALL provide a switch row: a name, an optional note under it and a switch at the right, exposed as a switch (`role="switch"`) named with the row's name and carrying its on or off state. Pressing anywhere on the row SHALL report the opposite state to the caller. A disabled switch SHALL NOT report anything when pressed.

#### Scenario: Turning a switch on

- **WHEN** a switch named "安全精鍊石" is off and the player presses its row
- **THEN** it reports on

#### Scenario: A disabled switch

- **WHEN** a disabled switch is pressed
- **THEN** nothing is reported
