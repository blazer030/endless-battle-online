## MODIFIED Requirements

### Requirement: Battle ratings come from weighted stats

Every combatant SHALL have eight battle ratings: hit, evasion, physical critical, magic critical, physical critical resistance, magic critical resistance, magic resistance and status resistance. A character's rating SHALL start from the sum of its four adjusted base stats (as the `job-bonuses` capability defines them) each multiplied by its current job's weight for that rating, the whole sum rounded half away from zero once; the sum of that rating from its active equipment (item bonuses, socketed stones and refinement) SHALL then be added, and the job bonuses and reached level bonuses for that rating SHALL be applied as the `job-bonuses` capability orders them. No coefficient SHALL multiply a rating. A combatant without a job SHALL use the default weights: agility 1 for hit, evasion and physical critical, strength 1 for physical critical resistance, intelligence 1 for magic critical, and spirit 1 for magic critical resistance, magic resistance and status resistance. A monster SHALL use the rating in its content when present and the default weights otherwise. The attacker's side of the magic resistance check SHALL be the attacker's adjusted intelligence and the attacker's side of the status resistance check SHALL be its adjusted spirit (a monster's content intelligence and spirit); no weight, equipment bonus to a rating, rating bonus or other content field adds to either. A weighted sum of 0 SHALL give a rating of 0; no stat or rating SHALL be raised to 1. A rating SHALL never be below 0 in a fight. In every formula of the `combat-formulas` capability that compares two combatants' values (hit, magic resistance, status resistance, initiative and escape), when both values are 0 the chance SHALL be computed as if both were 1, so that nothing is divided by zero; the critical chance is the exception: a critical rating of 0 SHALL give a critical chance of 0% whatever the resistance is. Base stats SHALL NOT change during a fight, so the weighted sums are computed when the fight starts; skills change ratings directly (see "Skills change battle ratings, not base stats"). Initiative and escape SHALL compare agility itself, not a rating.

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

#### Scenario: Default weights turn stats into ratings one for one

- **GIVEN** an attacker with agility 15 and a defender with strength 6 and agility 6, both using the default weights, neither with equipment or content ratings
- **WHEN** the physical critical chance and the hit chance are computed
- **THEN** the critical chance is 80% (physical critical rating 15 against physical critical resistance 6, a ratio of 2.5) and the hit chance is 100%

#### Scenario: A monster uses the default weights

- **GIVEN** a monster with strength 9, intelligence 4, agility 6 and spirit 12 and no ratings in its content
- **WHEN** its ratings are computed
- **THEN** its hit, evasion and physical critical are 6, its physical critical resistance is 9, its magic critical is 4 and its magic critical resistance, magic resistance and status resistance are 12

#### Scenario: A stat of 0 stays 0

- **GIVEN** a monster whose four base stats are 0 and that has no ratings in its content, fighting a character whose physical critical rating is 10
- **WHEN** the ratings and the physical critical chances are computed
- **THEN** each of the monster's eight ratings is 0, the character's critical chance against it is 100% and the monster's critical chance against the character is 0%

#### Scenario: Two zeros do not divide by zero

- **WHEN** a physical critical chance, a status resistance and an initiative chance are computed between two combatants whose four base stats are 0
- **THEN** they are 0%, 30% and 50%

#### Scenario: An equipment rating shifts the chance

- **GIVEN** an attacker with physical critical rating 15 from its stats wearing equipment that adds physical critical 4, against a defender whose physical critical resistance is 12
- **WHEN** the physical critical chance is computed
- **THEN** it is 43.33% (a ratio of 19 ÷ 12), where it would be 30% without the equipment

### Requirement: Skills change battle ratings, not base stats

A skill's `StatChange` effect SHALL NOT name a base stat: loading SHALL fail, naming the skill, when its `stat` is `Agility`, `Spirit`, `Strength` or `Intelligence`. `StatChange` SHALL accept the eight rating stats `HitRating`, `EvasionRating`, `PhysicalCriticalRating`, `MagicCriticalRating`, `PhysicalCriticalResistanceRating`, `MagicCriticalResistanceRating`, `MagicResistanceRating` and `StatusResistanceRating`, each with `percent`, `amount` or `scaling`, on the caster or the opponent. The changes to one rating of one combatant SHALL combine like the changes to damage and armor: the percents are summed and applied to the rating the combatant entered the fight with, the amounts and scaled amounts are added, and the result is at least 0: a rating SHALL never be negative, however large the reductions are, and the chance formulas SHALL treat a rating of 0 as they treat any other value (for the hit, magic resistance and status resistance chances two zeros give the middle of the range, and a critical rating of 0 gives a critical chance of 0%, as in "Two zeros do not divide by zero" of the `combat-formulas` capability). The rating changes SHALL apply to players and monsters alike, including a rating a monster's content gives directly. Initiative and escape SHALL NOT be changed by a rating change. The existing `HitRate`, `Evasion` and critical chance stats, which add percentage points to a chance, SHALL stay as they are. The generated effect text of a rating change SHALL use the rating's name and the percent or amount (for example `迴避 +10%`), distinct from the text of the percentage-point stats. The official skills SHALL contain no `StatChange` on a base stat.

#### Scenario: A rating percent raises the caster's rating

- **GIVEN** a caster who entered the fight with evasion 200 and a skill with `StatChange` caster `EvasionRating` percent 10 for 3 rounds
- **WHEN** the skill takes effect
- **THEN** the caster's evasion is 220 for those rounds and its hit, which the skill does not name, is unchanged

##### Example: combining changes to one rating

| Rating on entering the fight | Changes in effect | Rating |
| --- | --- | --- |
| 200 | percent 10 and percent 5 | 230 |
| 200 | percent −30 from the opponent | 140 |
| 200 | percent 10 and amount 40 | 260 |
| 20 | percent −150 | 0 |
| 200 | amount −490 | 0 |
| 200 | amount −490 and percent 50 | 0 |
| 0 | percent 50 | 0 |
| 0 | amount 30 | 30 |

- **WHEN** the changes of a row are in effect on a combatant
- **THEN** its rating is as in the row

#### Scenario: A rating reduced to 0 leaves no chance

- **GIVEN** an attacker whose physical critical rating is 300 under an opponent's effect of `PhysicalCriticalRating` amount −490, and a defender whose physical critical resistance is 300
- **WHEN** the attacker's physical critical chance is computed
- **THEN** the rating used is 0 and the chance is 0%

#### Scenario: Critical damage does not go below 100

- **GIVEN** an attacker whose physical critical damage is 140 under an effect of `PhysicalCriticalDamage` −60
- **WHEN** it lands a critical physical part whose maximum is 200
- **THEN** the part's damage before armor is 200

#### Scenario: A base stat is rejected

- **WHEN** a skill whose effect is `StatChange` caster `Agility` percent 10 is loaded
- **THEN** loading fails naming the skill

#### Scenario: Initiative ignores rating changes

- **GIVEN** two combatants with agility 100 each, one of them under an effect that raises its evasion rating by 30%
- **WHEN** the initiative chance is computed
- **THEN** it is 50%
