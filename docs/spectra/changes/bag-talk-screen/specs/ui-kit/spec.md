## MODIFIED Requirements


### Requirement: Dialogue box

The UI kit SHALL provide a dialogue box that shows a speaker's name plate, an optional result line and the speaker's line. The result line SHALL be one of success, failure or warning, each with its own icon and colour, and is shown above the speaker's line. Each time a failure result appears the dialogue box SHALL shake once, also when the result before it was a failure too; a success or a warning SHALL NOT shake. The caller tells one result from the next: a result given again unchanged by a re-render SHALL NOT shake again.

A dialogue box SHALL be shown either with options or without. Without options it SHALL show a marker that there is more, and pressing the dialogue box or the background behind it SHALL call the advance action once. With options it SHALL show the options as buttons beside it, pressing an option SHALL call that option's action, and pressing the dialogue box or the background SHALL do nothing. Each option takes a row of its own unless the caller marks it to share a row: two neighbouring options marked so SHALL be laid side by side in one row, each half as wide, and an option marked so with no marked neighbour SHALL take a row of its own.

#### Scenario: Advancing a line

- **WHEN** a dialogue box without options is shown and the player presses the background
- **THEN** the advance action is called once

#### Scenario: Options block the background

- **WHEN** a dialogue box is shown with the options 精鍊, 鑲嵌, 合成 and the player presses the background
- **THEN** nothing is called, and pressing 鑲嵌 calls its action

#### Scenario: A failure result

- **WHEN** the dialogue box is given the failure result "精鍊失敗" and the line "唔，石頭碎了。"
- **THEN** it shows "精鍊失敗" marked as a failure above the line and shakes once

#### Scenario: Two failures in a row

- **WHEN** the dialogue box shows the failure result "精鍊失敗", and the player tries again and the next result is also the failure "精鍊失敗"
- **THEN** the dialogue box shakes once more for the second failure

#### Scenario: A success result

- **WHEN** the dialogue box is given the success result "精鍊成功"
- **THEN** it shows "精鍊成功" marked as a success and does not shake

#### Scenario: Two options share a row

- **WHEN** a dialogue box is shown with the options 裝備, 賣出 and 取消, and 賣出 and 取消 are marked to share a row
- **THEN** 裝備 takes the first row, 賣出 and 取消 lie side by side in the second, and pressing 取消 calls only its action

#### Scenario: A lone marked option

- **WHEN** a dialogue box is shown with only 取消, marked to share a row
- **THEN** 取消 takes the full width

### Requirement: Talk layer

The UI kit SHALL provide a talk layer that puts a speaker's portrait, the dialogue box and its options in front of the screen and dims everything behind it. The portrait SHALL be given either as a picture or as a job portrait — a portrait key, a figure height and a left position — which the talk layer SHALL draw with the game's job portrait figure, so that a missing or failed picture shows the portrait placeholder in the same place and with the same motion. The portrait, the dialogue box and the options SHALL appear and disappear together as one layer. While the talk layer is shown, the controls behind it SHALL NOT be pressable. When the player's system asks for reduced motion, the talk layer SHALL appear without moving its parts and the dialogue box SHALL NOT shake.

#### Scenario: Controls behind are blocked

- **WHEN** the talk layer is shown over a panel with a button
- **THEN** pressing where the button is does not call the button's action

#### Scenario: Reduced motion

- **WHEN** the system asks for reduced motion and a failure result appears
- **THEN** the dialogue box does not shake

#### Scenario: A job portrait

- **WHEN** the talk layer is given the job portrait of a male warrior at height 560
- **THEN** it shows that job's portrait picture at that height

#### Scenario: A job portrait without a picture

- **WHEN** the talk layer is given a job portrait whose picture is missing
- **THEN** it shows the portrait placeholder and the dialogue box and options are shown as usual

### Requirement: Stat comparison lines

The UI kit SHALL provide stat comparison lines for a card: one line per stat with the stat's name, its signed value with thousands separators and, when the caller gives a difference, the difference in a column at the right — `▲N` in the success colour when positive, `▼N` in the error colour when negative and `—` when zero, N with thousands separators and without a sign. A line given no difference SHALL show none. A line given a resulting value and a direction instead of a signed value SHALL show the value with thousands separators and without a sign, followed by `▲` in the success colour when the direction is up or `▼` in the error colour when it is down, and no difference. When the caller marks the lines as struck through, every name and value SHALL be drawn struck through and faded.

#### Scenario: Higher, lower and equal

- **WHEN** the lines 物理攻擊 +280 with difference 243, 魔法護甲 +10 with difference −1200 and 敏捷 +5 with difference 0 are shown
- **THEN** they read `物理攻擊` `+280` `▲243`, `魔法護甲` `+10` `▼1,200` and `敏捷` `+5` `—`

#### Scenario: No difference given

- **WHEN** a line 物理攻擊 +50 is shown without a difference
- **THEN** it reads `物理攻擊` `+50` and shows no difference

#### Scenario: A resulting value with its direction

- **WHEN** the lines 物理傷害 with the resulting value 1280 going up and 迴避 with the resulting value 66 going down are shown
- **THEN** they read `物理傷害` `1,280` `▲` and `迴避` `66` `▼`

#### Scenario: Struck through lines

- **WHEN** the line 物理攻擊 +30 is shown marked as struck through
- **THEN** `物理攻擊` and `+30` are struck through
