## MODIFIED Requirements

### Requirement: Critical chance follows the ratio of agility or spirit

The critical chance of a physical part SHALL be computed from the attacker's physical critical rating and the defender's physical critical resistance rating, and of a magic part from the magic critical rating and the magic critical resistance rating, in two straight segments that meet at 20% when the two ratings are equal:

- when the rating is at least the resistance: 20% + 40% × (rating ÷ resistance − 1), which reaches 100% when the rating is three times the resistance;
- when the rating is lower than the resistance: 20% − 10% × (resistance ÷ rating − 1), which reaches 0% when the resistance is three times the rating;
- when the rating is 0, whatever the resistance: 0%;
- when the resistance is 0 and the rating is greater than 0: 100%.

The chance of the list above SHALL first be limited to 0% through 100%. Skills MAY then add or remove percentage points, in every case of the list including a rating of 0 and a resistance of 0; the total SHALL again be limited to 0% through 100%. The chance SHALL NOT be rounded. Each part SHALL roll its own critical.

#### Scenario: Critical chance by ratio

##### Example: critical chance table

| Attacker's critical rating | Defender's critical resistance rating | Skill points | Critical chance |
| --- | --- | --- | --- |
| 1000 | 1000 | 0 | 20% |
| 1500 | 1000 | 0 | 40% |
| 2000 | 1000 | 0 | 60% |
| 2500 | 1000 | 0 | 80% |
| 3000 | 1000 | 0 | 100% |
| 5000 | 1000 | 0 | 100% |
| 750 | 1000 | 0 | 16.67% |
| 500 | 1000 | 0 | 10% |
| 1000 | 3000 | 0 | 0% |
| 1000 | 5000 | 0 | 0% |
| 0 | 1000 | 0 | 0% |
| 1000 | 1000 | 30 | 50% |
| 1000 | 1000 | 90 | 100% |
| 500 | 1000 | −20 | 0% |
| 0 | 1000 | 30 | 30% |
| 20 | 100 | 50 | 50% |
| 5000 | 1000 | −20 | 80% |
| 1000 | 0 | −20 | 80% |

- **WHEN** a part is rolled with the values of a row
- **THEN** its critical chance is as in the row, to two decimal places

#### Scenario: A defender without resistance is always critically hit

- **WHEN** a part is rolled by an attacker whose critical rating is 1 against a defender whose critical resistance rating of the same kind is 0
- **THEN** its critical chance is 100%

#### Scenario: A rating of zero never crits on its own

- **WHEN** a part is rolled by an attacker whose critical rating is 0 against a defender whose critical resistance rating of the same kind is 0
- **THEN** its critical chance is 0%
