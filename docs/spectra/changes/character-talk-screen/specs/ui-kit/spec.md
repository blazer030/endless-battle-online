## ADDED Requirements

### Requirement: Progress bar tone and height

The progress bar SHALL take a tone — gold (the default), red or blue — that sets the colour of its filled part, and a height of 4 pixels (the default) or 5 pixels. A bar given neither SHALL look as before. The tone and the height SHALL NOT change what the bar exposes: a progress bar with its label and its value from 0 to 100.

#### Scenario: A red bar keeps its value

- **WHEN** a progress bar labelled `HP` is shown with the red tone at 0.644
- **THEN** it is exposed as a progress bar named `HP` with the value 64


### Requirement: Talk layer wide card

The talk layer SHALL accept a wide card: 236 pixels wide instead of 208, with its options as wide as the card, no taller than the stage height minus 312 pixels and scrolling inside itself when its content is taller. A card not marked wide SHALL keep the width and the height limit of "Talk layer card".

#### Scenario: Options follow the wide card

- **WHEN** the talk layer is shown with a wide card and the options 升級 and 取消
- **THEN** both options are shown and pressing 取消 calls its action
