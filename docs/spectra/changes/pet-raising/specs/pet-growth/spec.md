## Purpose

How a pet is raised beyond intimacy: the four fruit bonuses and the personality bonus, its level and experience, and how a pet's level-up is reported.

## ADDED Requirements

### Requirement: Fruits accumulate four bonuses

Each pet SHALL hold four fruit bonuses counted in points from 0 to 100, where one point is 0.1%: vigor fruits raise the physical damage bonus, aroma fruits the magic damage bonus, sweet fruits the maximum HP bonus and wild fruits the activation bonus. A small fruit SHALL add 1 point and a medium fruit 2 points to its bonus, and a bonus SHALL never exceed 100 points; points above 100 are discarded. A newly obtained pet SHALL start with all four bonuses at 0.

#### Scenario: A fruit raises its own bonus only

- **WHEN** a pet with 10 vigor points is fed a medium vigor fruit
- **THEN** its vigor points are 12 and the other three bonuses are unchanged

#### Scenario: A bonus stops at 100 points

- **WHEN** a pet with 99 sweet points is fed a medium sweet fruit
- **THEN** its sweet points are 100

##### Example: points per fruit

| Fruit | Bonus | Points before | Points after |
| --- | --- | --- | --- |
| 初級活力果實 | physical damage | 0 | 1 |
| 中級香氣果實 | magic damage | 40 | 42 |
| 中級甜味果實 | maximum HP | 99 | 100 |
| 初級野性果實 | activation | 100 | 100 |

### Requirement: Personality gives one fixed bonus

A pet's personality SHALL add a fixed 100 points to one of the four bonuses, on top of the fruit points and outside their 100-point limit: `Aggressive` to physical damage, `Cold` to magic damage, `Ironwall` to maximum HP and `Desperate` to activation. Personality SHALL have no other effect in battle.

#### Scenario: Personality stacks with fruits

- **WHEN** an `Aggressive` pet has 100 vigor points
- **THEN** its physical damage bonus totals 200 points, which is 20%

### Requirement: Bonuses change the pet's battle values

A pet's physical damage, magic damage and maximum HP in battle SHALL be the value it has from its species, level and intimacy, multiplied by 1 plus its total bonus for that value (fruit points plus personality points, at 0.1% per point), rounded like PHP. The pet's activation rate SHALL be raised by its total activation points as percentage points (0.1 percentage point per point). The check for a pet that is too strong for its owner SHALL use the physical and magic damage after these bonuses.

#### Scenario: Damage and HP bonuses

- **WHEN** a pet whose values before bonuses are physical damage 200, magic damage 150 and maximum HP 3000 has 50 vigor points, 0 aroma points, 100 sweet points and the `Ironwall` personality
- **THEN** its physical damage is 210, its magic damage is 150 and its maximum HP is 3600

#### Scenario: Activation bonus is added in percentage points

- **WHEN** a `Desperate` pet whose activation rate before bonuses is 30% has 40 wild points
- **THEN** its activation rate is 44%

### Requirement: A carried pet gains experience from won fights

When the character wins a fight in adventure while carrying a pet, the pet SHALL gain the same experience the character is awarded for that fight, whether or not the pet appeared or was knocked out in it. Fights fought by a deployed mercenary SHALL give the pet no experience. The experience a pet needs to go from level L to L+1 SHALL be `6 × L × L + 1080 × L` (the character's experience curve, used from level 1). When the pet's experience reaches the amount needed, the pet SHALL go up one level and keep the remainder, repeating while the remainder is still enough and the pet is below level 200. A pet at level 200 SHALL gain no experience and SHALL hold 0 experience.

#### Scenario: Gaining a level keeps the remainder

- **WHEN** a level 1 pet with 1000 experience gains 100 experience
- **THEN** it is level 2 with 14 experience

#### Scenario: Several levels from one fight

- **WHEN** a level 1 pet with 0 experience gains 4000 experience
- **THEN** it is level 3 with 730 experience

#### Scenario: A pet at level 200 gains nothing

- **WHEN** a level 200 pet wins a fight worth 500 experience
- **THEN** it stays level 200 with 0 experience

#### Scenario: Reaching level 200 discards the rest

- **WHEN** a level 199 pet with 0 experience gains 500000 experience
- **THEN** it is level 200 with 0 experience

##### Example: experience needed

| Level | Needed for the next level |
| --- | --- |
| 1 | 1086 |
| 2 | 2184 |
| 10 | 11400 |
| 50 | 69000 |
| 199 | 452526 |

### Requirement: A pet's level stops only at 200

A pet's highest level SHALL be 200, the highest level a monster can have. A pet's level SHALL NOT be limited by its owner's level: a pet whose level is equal to or above its owner's SHALL keep gaining experience and levels.

#### Scenario: A pet above its owner keeps growing

- **WHEN** a level 20 character carries a level 25 pet with 0 experience and wins a fight worth 100 experience
- **THEN** the pet is level 25 with 100 experience

#### Scenario: A pet passes its owner

- **WHEN** a level 2 character carries a level 2 pet with 2000 experience and wins a fight worth 200 experience
- **THEN** the pet is level 3 with 16 experience

### Requirement: Pet listing carries growth values

Each pet returned by `GET /api/pets` SHALL also carry its level, experience, the experience needed for the next level (0 at level 200), the highest level of 200, and its four bonuses as total points (fruit plus personality) together with the fruit points alone for each.

#### Scenario: Growth values of a pet

- **WHEN** a character lists a level 8 `Cold` pet with 300 experience and 40 aroma points
- **THEN** the pet has level 8, experience 300, next-level experience 9024, highest level 200, magic damage bonus 140 points with 40 fruit points, and the other three bonuses 0

### Requirement: A pet's level-up is reported as a battle event

When a pet goes up one or more levels from a fight, the events of that fight SHALL include one pet level-up event after the reward event, carrying the pet's name, its level before and its level after. Fights that were not played (catch-up and offline) SHALL add the levels the pet gained to their report as the pet's name with its level before and after the whole report, or nothing when it gained none.

#### Scenario: One event for several levels

- **WHEN** a pet named 小風 goes from level 1 to level 3 in one fight
- **THEN** that fight has one pet level-up event with name 小風, level before 1 and level after 3

#### Scenario: No event without a level-up

- **WHEN** a pet gains experience without reaching the next level
- **THEN** the fight has no pet level-up event
