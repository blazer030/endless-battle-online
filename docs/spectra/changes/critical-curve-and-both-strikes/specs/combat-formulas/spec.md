## MODIFIED Requirements

### Requirement: Critical chance follows the ratio of agility or spirit

The critical chance of a physical part SHALL be 20% × 5 raised to the power ((ratio − 1) ÷ 2), where ratio is the attacker's physical critical rating ÷ the defender's physical critical resistance rating, and of a magic part the same with the magic critical rating and the magic critical resistance rating. When the defender's resistance rating is 0 and the attacker's rating is greater than 0, the chance SHALL be 100%; when both are 0, the ratio SHALL be taken as 1. Skills MAY add or remove percentage points; the total SHALL be limited to 0% through 100%. The chance SHALL NOT be rounded. Each part SHALL roll its own critical.

#### Scenario: Critical chance by ratio

##### Example: critical chance table

| Attacker's critical rating | Defender's critical resistance rating | Skill points | Critical chance |
| --- | --- | --- | --- |
| 1000 | 1000 | 0 | 20% |
| 1500 | 1000 | 0 | 29.91% |
| 2000 | 1000 | 0 | 44.72% |
| 2500 | 1000 | 0 | 66.87% |
| 3000 | 1000 | 0 | 100% |
| 5000 | 1000 | 0 | 100% |
| 1000 | 3000 | 0 | 11.70% |
| 0 | 1000 | 0 | 8.94% |
| 1000 | 1000 | 30 | 50% |
| 1000 | 1000 | 90 | 100% |
| 1000 | 3000 | −20 | 0% |

- **WHEN** a part is rolled with the values of a row
- **THEN** its critical chance is as in the row, to two decimal places

#### Scenario: A defender without resistance is always critically hit

- **WHEN** a part is rolled by an attacker whose critical rating is 1 against a defender whose critical resistance rating of the same kind is 0
- **THEN** its critical chance is 100%

#### Scenario: Both ratings at zero count as equal

- **WHEN** a part is rolled by an attacker whose critical rating is 0 against a defender whose critical resistance rating of the same kind is 0
- **THEN** its critical chance is 20%
