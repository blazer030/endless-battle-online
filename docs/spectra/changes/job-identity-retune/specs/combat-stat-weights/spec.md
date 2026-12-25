## MODIFIED Requirements

### Requirement: Jobs define combat weights

Every job in the content SHALL define `combatWeights` with exactly these ten keys: `hit`, `evasion`, `physicalCritical`, `magicCritical`, `physicalCriticalResistance`, `magicCriticalResistance`, `magicResistance`, `statusResistance`, `physicalArmor` and `magicArmor`. The value of each key SHALL be an object that MAY carry `strength`, `intelligence`, `agility` and `spirit`; a stat that is left out has weight 0. Every weight SHALL be a number from 0 to 5 with at most two decimals. Each of the eight rating keys SHALL have at least one weight above 0. `physicalArmor` SHALL use only `strength` and `agility`, `magicArmor` SHALL use only `intelligence` and `spirit`, and each of the two SHALL have at least one weight above 0. Loading the content and saving a job in the admin API SHALL apply the same check, implemented once in the Domain, and SHALL fail naming the job and the key when a rule is broken.

#### Scenario: A complete set of weights loads

- **WHEN** a job defines all ten keys, `hit` as `{"strength": 0.3, "agility": 0.7}`, `physicalArmor` as `{"strength": 0.2}` and `magicArmor` as `{"spirit": 0.1}`
- **THEN** the content loads and the job's hit weights are strength 0.3, intelligence 0, agility 0.7 and spirit 0

##### Example: weights that are rejected

| `combatWeights` | Result |
| --- | --- |
| `evasion` is missing | rejected, naming the job and `evasion` |
| an extra key `armor` | rejected, naming the job and `armor` |
| `hit` is `{"agility": 0}` | rejected (no weight above 0) |
| `hit` is `{"agility": 5.5}` | rejected (above 5) |
| `hit` is `{"agility": -0.1}` | rejected (below 0) |
| `hit` is `{"agility": 0.123}` | rejected (more than two decimals) |
| `physicalArmor` is `{"spirit": 0.2}` | rejected (physical armor uses only strength and agility) |
| `magicArmor` is `{"strength": 0.2}` | rejected (magic armor uses only intelligence and spirit) |
| `magicArmor` is `{}` | rejected (no weight above 0) |

- **WHEN** a job with the `combatWeights` of a row is loaded, or saved in the admin API
- **THEN** the result is as in the row
