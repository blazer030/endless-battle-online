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

### Requirement: Hit compares a hit value with an evasion value

A physical part SHALL roll its hit; a magic part SHALL always hit. The hit chance of a physical part SHALL be computed from the attacker's hit rating (the hit value) and the defender's evasion rating (the evasion value), in two straight segments that meet at 70% when the two values are equal:

- when the hit value is at least the evasion value: 70% + 30% × (hit value ÷ evasion value − 1), which reaches 100% when the hit value is twice the evasion value;
- when the hit value is lower than the evasion value: 70% − 20% × (evasion value ÷ hit value − 1), which reaches 10% when the evasion value is four times the hit value;
- when the hit value is 0 and the evasion value is greater than 0: 10%;
- when the evasion value is 0 and the hit value is greater than 0: 100%;
- when both are 0: 70%.

The chance of the list above SHALL first be limited to 10% through 100%. The percentage points that skills add to the attacker's hit rate SHALL then be added and those that skills add to the defender's evasion subtracted, in every case of the list, and the total SHALL again be limited to 10% through 100%. The chance SHALL NOT be rounded. Hit-rate and evasion changes from skills SHALL NOT affect magic parts.

#### Scenario: Hit chance by ratio

##### Example: hit chance table

| Hit value | Evasion value | Skill points | Hit chance |
| --- | --- | --- | --- |
| 100 | 2000 | 0 | 10% |
| 100 | 400 | 0 | 10% |
| 100 | 300 | 0 | 30% |
| 100 | 200 | 0 | 50% |
| 100 | 150 | 0 | 60% |
| 100 | 100 | 0 | 70% |
| 125 | 100 | 0 | 77.5% |
| 150 | 100 | 0 | 85% |
| 200 | 100 | 0 | 100% |
| 300 | 100 | 0 | 100% |
| 100 | 100 | −40 | 30% |
| 100 | 100 | −90 | 10% |
| 100 | 2000 | 30 | 40% |
| 300 | 100 | −20 | 80% |
| 0 | 100 | 0 | 10% |
| 100 | 0 | 0 | 100% |
| 0 | 0 | 0 | 70% |

- **WHEN** a physical part is rolled with the values of a row
- **THEN** its hit chance is as in the row, to one decimal place

#### Scenario: A magic part always hits

- **GIVEN** a 術士 with spirit 1 striking a monster whose evasion value is 100000
- **WHEN** the magic part is resolved
- **THEN** it hits and no hit roll is made

#### Scenario: A mixed strike can hit with one part only

- **GIVEN** a 舞者 whose physical part misses
- **WHEN** the strike is resolved
- **THEN** the target loses only the magic part's damage and the strike reports one missed part and one hit part
