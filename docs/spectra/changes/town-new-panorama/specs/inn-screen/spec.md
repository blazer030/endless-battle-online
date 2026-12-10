## MODIFIED Requirements

### Requirement: Enter and leave the inn from the market

Clicking "旅館" in the town's market SHALL open the inn screen with a circular reveal of 0.55 seconds centred on the stage point (195 − 123kp, 290kp + 19), where kp is the stage height / 756. The inn's back button "市集" SHALL close it with the reverse reveal toward the same point and SHALL show the town at the market segment with the character as last confirmed in the inn. The inn screen SHALL make no adventure requests.

#### Scenario: Reveal origin follows the stage height

- **WHEN** the inn opens on stages of different heights
- **THEN** the reveal is centred on the market's inn sign

##### Example: reveal origin

| Stage height | Origin |
| --- | --- |
| 624 | (93, 258) |
| 780 | (68, 318) |

#### Scenario: Back returns to the market

- **WHEN** the player books a room in the inn and presses "市集"
- **THEN** the town shows the market segment and the money after the booking

#### Scenario: No adventure requests in the inn

- **WHEN** the inn stays open for several polling intervals
- **THEN** no adventure advance request is made
