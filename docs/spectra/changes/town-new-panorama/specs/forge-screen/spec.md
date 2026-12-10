## MODIFIED Requirements

### Requirement: Entering and leaving the forge screen

Clicking "鐵舖" in the town's market SHALL open the forge screen with a circular reveal centred on the stage point (195 + 115kp, 435kp + 19), where kp is the stage height / 756. The back button "市集" SHALL close it with the reverse reveal toward the same point and SHALL show the town at the market segment with the latest character the forge screen holds. The forge screen SHALL make no adventure requests.

#### Scenario: Reveal origin follows the stage height

- **WHEN** the forge is opened
- **THEN** the reveal is centred on the market's forge sign

##### Example: Origins

| Stage height | Origin |
| --- | --- |
| 624 | (289.9, 378.0) |
| 700 | (301.5, 421.8) |
| 780 | (313.7, 467.8) |

#### Scenario: Back returns to the market with the latest money

- **WHEN** the player synthesizes an item and clicks "市集"
- **THEN** the town is shown at the market segment with the money after the synthesis

### Requirement: Back button while a ledger is open

While a ledger is not closed (opening, open or closing), the "市集" back button SHALL be disabled and drawn at 0.45 opacity; once the ledger is closed it SHALL be enabled again and return to the market.

#### Scenario: Back is disabled while a ledger is open

- **WHEN** the player opens the refine ledger
- **THEN** the "市集" button is disabled, and after the ledger is closed pressing it returns to the market
