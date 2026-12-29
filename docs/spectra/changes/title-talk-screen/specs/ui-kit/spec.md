## ADDED Requirements

### Requirement: Dialogue box without a name plate

The dialogue box SHALL accept having no speaker: it SHALL then show no name plate and no empty space for one, and everything else — the result line, the line, the options, the marker and the shake — SHALL be as with a speaker. The talk layer SHALL accept the same, with or without a portrait.

#### Scenario: A line nobody says

- **GIVEN** a dialogue box given no speaker, the failure result 讀取失敗 and one option
- **WHEN** it is shown
- **THEN** no name plate is shown, 讀取失敗 and the line are shown, and the option can be pressed

### Requirement: Dialogue box input area

The dialogue box SHALL accept an input area that the caller supplies, shown above the dialogue box across its width, in the place the options take. A dialogue box with an input area SHALL behave as one with options: it SHALL show no marker, and pressing the dialogue box or the background SHALL NOT call the advance action and SHALL NOT take the focus away from the input. The input area and options SHALL NOT be given together. The showcase SHALL have a story of each of the two additions.

#### Scenario: Pressing the background keeps the input

- **GIVEN** a dialogue box with an input area holding a focused text input
- **WHEN** the background is pressed
- **THEN** the advance action is not called and the dialogue box shows no marker
