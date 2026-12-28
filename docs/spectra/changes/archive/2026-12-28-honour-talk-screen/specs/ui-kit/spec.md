## ADDED Requirements

### Requirement: List row cost

The list row SHALL accept a cost in place of the text or the price at its right side: one to five entries, each a small picture, a quantity with thousands separators and a name for assistive technology. The row's accessible name SHALL include each entry as the quantity followed by the entry's name. An entry the caller marks as short SHALL be drawn in the error colour and exposed as short; the row SHALL stay pressable. When the caller asks for it, the cost SHALL be laid out on its own line under the name instead of at the right side. A row given the text, the price or nothing SHALL look as before.

#### Scenario: A cost of two medals

- **WHEN** a row named `C級傭兵` is given the cost 13 大陸勳章 and 13 王國勳章 and an action
- **THEN** it shows both pictures with `13` and is a button whose name holds `C級傭兵`, `13 大陸勳章` and `13 王國勳章`

#### Scenario: An entry the character cannot pay

- **WHEN** a row is given a cost with one entry marked short and an action
- **THEN** that entry is exposed as short and pressing the row calls the action

#### Scenario: Five entries on their own line

- **WHEN** a row is given a cost of five entries laid out under the name
- **THEN** the five entries are shown on a line below the name

### Requirement: Talk layer portrait size

The talk layer SHALL accept, for a portrait given as a picture, a height and how far its top edge is above the stage bottom; without them the portrait SHALL be 560 pixels tall with its top edge 420 pixels above the stage bottom, as before.

#### Scenario: Default size

- **WHEN** a talk layer is given a picture portrait without a size
- **THEN** the portrait is 560 pixels tall and its top edge is 420 pixels above the stage bottom

#### Scenario: A taller portrait

- **WHEN** a talk layer is given a picture portrait with the height 720 and the top edge 560 above the stage bottom
- **THEN** the portrait is 720 pixels tall and its top edge is 560 pixels above the stage bottom
