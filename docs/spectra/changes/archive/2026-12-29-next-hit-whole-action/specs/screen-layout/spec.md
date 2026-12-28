## MODIFIED Requirements

### Requirement: One shared background fills spare space

The spare space around a scaled stage SHALL show one background shared by every new-design screen, defined in a single place; it SHALL be the solid color `#2A1A0C` until a static background image is chosen. A screen SHALL NOT draw outside its stage: anything a screen places beyond the stage edges SHALL be clipped, and interactive content SHALL stay inside the stage. The one exception is the debug-only battle simulation, whose two side panels (see the `battle-simulation` capability) are drawn on the shared background beside the stage; they SHALL hold nothing the player needs in order to play.

#### Scenario: Tall phone shows the shared background

- **WHEN** the title screen is shown in a 412×880 window
- **THEN** the 28.0 px above and below the stage show the shared background, the title screen's sky and desk end at the stage edges, and no button or field lies outside the stage

#### Scenario: The simulation's side panels are the only content beside the stage

- **WHEN** the battle simulation is shown in a 1440×720 window, and then the adventure screen is shown in the same window
- **THEN** the simulation shows its two panels on the shared background beside the stage, and the adventure screen shows nothing but the shared background there
