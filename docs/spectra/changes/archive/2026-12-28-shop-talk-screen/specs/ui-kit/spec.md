## ADDED Requirements

### Requirement: List row price

The list row SHALL accept a price in place of the text at its right side: the amount with thousands separators beside the money icon. The row's accessible name SHALL include the amount followed by `金錢`. A price the caller marks as short SHALL be drawn in the error colour and exposed as short; the row SHALL stay pressable. A row given the text at the right side, or nothing, SHALL look as before.

#### Scenario: A price on a row

- **WHEN** a row named `靈爪` is given the price 14366 and an action
- **THEN** it shows `14,366` beside the money icon and is a button whose name holds `靈爪` and `14,366 金錢`

#### Scenario: A price the character cannot pay

- **WHEN** a row is given a price marked short and an action
- **THEN** the price is exposed as short and pressing the row calls the action

### Requirement: Stat comparison lines

The UI kit SHALL provide stat comparison lines for a card: one line per stat with the stat's name, its signed value with thousands separators and, when the caller gives a difference, the difference in a column at the right — `▲N` in the success colour when positive, `▼N` in the error colour when negative and `—` when zero, N with thousands separators and without a sign. A line given no difference SHALL show none.

#### Scenario: Higher, lower and equal

- **WHEN** the lines 物理攻擊 +280 with difference 243, 魔法護甲 +10 with difference −1200 and 敏捷 +5 with difference 0 are shown
- **THEN** they read `物理攻擊` `+280` `▲243`, `魔法護甲` `+10` `▼1,200` and `敏捷` `+5` `—`

#### Scenario: No difference given

- **WHEN** a line 物理攻擊 +50 is shown without a difference
- **THEN** it reads `物理攻擊` `+50` and shows no difference
