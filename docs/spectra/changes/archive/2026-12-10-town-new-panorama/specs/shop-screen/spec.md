## MODIFIED Requirements

### Requirement: Entering and leaving the shop screen

Clicking "商店街" in the town's market SHALL open the shop screen at the shop list with a circular reveal centred on the stage point (195 − 25kp, 375kp + 19), where kp is the stage height / 756. The list's back button "市集" SHALL close it with the reverse reveal toward the same point and SHALL show the town at the market segment with the latest character the shop screen holds. The shop screen SHALL make no adventure requests.

#### Scenario: Reveal origin follows the stage height

- **WHEN** the shop street is opened
- **THEN** the reveal is centred on the market's shop street sign

##### Example: Origins

| Stage height | Origin |
| --- | --- |
| 624 | (174.4, 328.5) |
| 700 | (171.9, 366.2) |
| 780 | (169.2, 405.9) |

#### Scenario: Back returns to the market with the latest money

- **WHEN** the player buys an item, goes back to the list and clicks "市集"
- **THEN** the town is shown at the market segment with the money after the purchase
