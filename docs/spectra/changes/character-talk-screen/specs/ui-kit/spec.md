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


### Requirement: Job row caption, chevron and inert state

The job row SHALL accept a caption: one line of text shown in place of the proficiency line, with no progress bar. It SHALL accept a chevron drawn at its right end, and an inert state in which the row cannot be pressed, shows no chevron and no hover or press change, and is not exposed as a button while keeping its look otherwise. A row given none of these SHALL be as "Job row" describes.

#### Scenario: A caption replaces the proficiency line

- **WHEN** a job row named 劍士 with the tag `現職` is given the caption `二階・已學 2 / 3 招`
- **THEN** it shows the caption, no `熟練度` text and no progress bar

#### Scenario: An inert row

- **WHEN** a job row is drawn inert and the player presses it
- **THEN** its action is not called and it is not exposed as a button


### Requirement: Talk layer job portrait top edge

The talk layer SHALL accept, for a portrait given as a job portrait, how far its top edge is above the stage bottom; without it the top edge SHALL be 420 pixels above the stage bottom, as before.

#### Scenario: A job portrait placed higher

- **WHEN** a talk layer is given a job portrait with the figure height 640 and the top edge 470 above the stage bottom
- **THEN** the portrait's top edge is 470 pixels above the stage bottom

#### Scenario: Default top edge

- **WHEN** a talk layer is given a job portrait without a top edge
- **THEN** its top edge is 420 pixels above the stage bottom
