## ADDED Requirements

### Requirement: The information page is laid out outside the stage

The information page (capability `info-page`) SHALL NOT be placed on the 390-wide stage and SHALL NOT be scaled by the stage frame: it SHALL be an ordinary document that scrolls and takes the width of the viewport. The stage rules of this capability — stage size and scale, the shared background around the stage and no scrolling at phone widths — SHALL apply to every other screen and SHALL NOT apply to it. Its text SHALL still be at least 13 pixels for body text and 11 pixels for small labels.

#### Scenario: The information page scrolls as a document

- **WHEN** the job list of the information page is taller than the viewport
- **THEN** the document scrolls and no stage frame or stage backdrop is rendered

#### Scenario: Game screens keep the stage

- **WHEN** the title screen is opened at `/`
- **THEN** it is placed on the stage as before
