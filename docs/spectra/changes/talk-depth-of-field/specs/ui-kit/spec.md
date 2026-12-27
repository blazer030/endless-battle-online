## MODIFIED Requirements

### Requirement: Talk layer

The UI kit SHALL provide a talk layer that puts a speaker's portrait, the dialogue box and its options in front of the screen and sets what is behind it back. The portrait SHALL be given either as a picture or as a job portrait — a portrait key, a figure height and a left position — which the talk layer SHALL draw with the game's job portrait figure, so that a missing or failed picture shows the portrait placeholder in the same place and with the same motion. The portrait, the dialogue box and the options SHALL appear and disappear together as one layer. While the talk layer is shown, the controls behind it SHALL NOT be pressable. While the talk layer is shown, the scene behind it SHALL be out of focus so that the speaker and the dialogue box read as standing in front: the page's background picture SHALL be blurred by 4px, at 0.8 brightness and 0.92 saturation, and enlarged to 1.05 times about its centre; panels behind the talk layer SHALL be blurred by 3px; and where the talk layer dims what is behind it, the dimming SHALL be the darkest secondary colour at 42%. A talk layer that is told not to dim SHALL still put the background picture out of focus. The speaker's portrait, the dialogue box, its options and cards, and anything the talk layer shows enlarged in the middle SHALL stay sharp, and so SHALL the page's back button and money behind it. The change into and out of focus SHALL take 0.2 seconds. When the player's system asks for reduced motion, the talk layer SHALL appear without moving its parts, the dialogue box SHALL NOT shake, and the scene behind SHALL go out of focus at once instead of over 0.2 seconds.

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

#### Scenario: The scene behind goes out of focus

- **WHEN** the talk layer is shown over a page with a background picture and a panel
- **THEN** the background picture is blurred, darker and slightly enlarged, the panel is blurred, and the portrait, the dialogue box and the page's back button are sharp

#### Scenario: A talk layer that does not dim

- **WHEN** the talk layer is shown and told not to dim
- **THEN** nothing is darkened by the dimming layer and the background picture is still out of focus

#### Scenario: Closing the talk layer

- **WHEN** the talk layer is closed
- **THEN** the background picture and the panel are sharp again
