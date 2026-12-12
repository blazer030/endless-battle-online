## MODIFIED Requirements

### Requirement: Battle ratings come from weighted stats

Every combatant SHALL have eight battle ratings: hit, evasion, physical critical, magic critical, physical critical resistance, magic critical resistance, magic resistance and status resistance. A character's rating SHALL start from the sum of its four adjusted base stats (as the `job-bonuses` capability defines them) each multiplied by its current job's weight for that rating, the whole sum rounded half away from zero once; the sum of that rating from its active equipment (item bonuses, socketed stones and refinement) SHALL then be added, and the job bonuses and reached level bonuses for that rating SHALL be applied as the `job-bonuses` capability orders them. No coefficient SHALL multiply a rating. A combatant without a job SHALL use the default weights: agility 1 for hit, evasion and physical critical, strength 1 for physical critical resistance, intelligence 1 for magic critical, and spirit 1 for magic critical resistance, magic resistance and status resistance. A monster SHALL use the rating in its content when present and the default weights otherwise. The attacker's side of the magic resistance check SHALL be the attacker's adjusted intelligence and the attacker's side of the status resistance check SHALL be its adjusted spirit (a monster's content intelligence and spirit); no weight, equipment bonus to a rating, rating bonus or other content field adds to either. A weighted sum of 0 SHALL give a rating of 0; no stat or rating SHALL be raised to 1. A rating SHALL never be below 0 in a fight. In every formula of the `combat-formulas` capability that compares two combatants' values (hit, critical, magic resistance, status resistance, initiative and escape), when both values are 0 the chance SHALL be computed as if both were 1, so that nothing is divided by zero. Base stats SHALL NOT change during a fight, so the weighted sums are computed when the fight starts; skills change ratings directly (see "Skills change battle ratings, not base stats"). Initiative and escape SHALL compare agility itself, not a rating.

#### Scenario: Ratings of a character

##### Example: ratings with and without equipment

- **GIVEN** a job without bonuses whose hit weights are strength 0.3 and agility 0.7, whose evasion, physical critical and physical critical resistance weights are agility 1, and whose other four rating weights are spirit 1

| Adjusted strength | Adjusted agility | Adjusted spirit | Equipment bonus | hit | evasion | physical critical | physical critical resistance | magic critical | magic critical resistance | magic resistance | status resistance |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 79 | 13 | 13 | none | 33 (23.7 + 9.1 = 32.8) | 13 | 13 | 13 | 13 | 13 | 13 | 13 |
| 79 | 13 | 13 | physical critical 40, status resistance 25 | 33 | 13 | 53 | 13 | 13 | 13 | 13 | 38 |
| 15 | 15 | 12 | none | 15 (4.5 + 10.5) | 15 | 15 | 15 | 12 | 12 | 12 | 12 |

- **WHEN** the ratings of a character of that job with the values of a row are computed
- **THEN** they are as in the row

#### Scenario: Default weights give the same chances as before

- **GIVEN** an attacker with agility 15 and a defender with strength 6 and agility 6, both using the default weights, neither with equipment or content ratings
- **WHEN** the physical critical chance and the hit chance are computed
- **THEN** the critical chance is 26.4% (5% + 15 ÷ (15 + 6) × 30%) and the hit chance is 100%, the same as when both ratings were multiplied by 10

#### Scenario: A monster uses the default weights

- **GIVEN** a monster with strength 9, intelligence 4, agility 6 and spirit 12 and no ratings in its content
- **WHEN** its ratings are computed
- **THEN** its hit, evasion and physical critical are 6, its physical critical resistance is 9, its magic critical is 4 and its magic critical resistance, magic resistance and status resistance are 12

#### Scenario: A stat of 0 stays 0

- **GIVEN** a monster whose four base stats are 0 and that has no ratings in its content, fighting a character whose physical critical rating is 10
- **WHEN** the ratings and the physical critical chances are computed
- **THEN** each of the monster's eight ratings is 0, the character's critical chance against it is 35% and the monster's critical chance against the character is 5%

#### Scenario: Two zeros do not divide by zero

- **WHEN** a physical critical chance, a status resistance and an initiative chance are computed between two combatants whose four base stats are 0
- **THEN** they are 20%, 30% and 50%

#### Scenario: An equipment rating shifts the chance

- **GIVEN** an attacker with physical critical rating 15 from its stats wearing equipment that adds physical critical 4, against a defender whose physical critical resistance is 6
- **WHEN** the physical critical chance is computed
- **THEN** it is 27.8% (5% + 19 ÷ (19 + 6) × 30%)
