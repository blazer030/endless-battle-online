## Purpose

How a pet is raised beyond intimacy: the four fruit bonuses and the personality bonus, its level, experience and level cap, its potential and how eggs cultivate it, and how a pet's level-up is reported.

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

When the character wins a fight in adventure while carrying a pet, the pet SHALL gain the same experience the character is awarded for that fight, whether or not the pet appeared or was knocked out in it. Fights fought by a deployed mercenary SHALL give the pet no experience. The experience a pet needs to go from level L to L+1 SHALL be `6 × L × L + 1080 × L` (the character's experience curve, used from level 1). When the pet's experience reaches the amount needed, the pet SHALL go up one level and keep the remainder, repeating while the remainder is still enough and the pet is below its level cap. A pet at its level cap SHALL gain no experience and SHALL hold 0 experience.

#### Scenario: Gaining a level keeps the remainder

- **WHEN** a level 1 pet with 1000 experience and a level cap of 10 gains 100 experience
- **THEN** it is level 2 with 14 experience

#### Scenario: Several levels from one fight

- **WHEN** a level 1 pet with 0 experience and a level cap of 10 gains 4000 experience
- **THEN** it is level 3 with 730 experience

#### Scenario: A pet at its cap gains nothing

- **WHEN** a level 10 pet whose level cap is 10 wins a fight worth 500 experience
- **THEN** it stays level 10 with 0 experience

#### Scenario: Reaching the cap discards the rest

- **WHEN** a level 9 pet with 0 experience and a level cap of 10 gains 50000 experience
- **THEN** it is level 10 with 0 experience

##### Example: experience needed

| Level | Needed for the next level |
| --- | --- |
| 1 | 1086 |
| 2 | 2184 |
| 10 | 11400 |
| 50 | 69000 |

### Requirement: A pet's level cap

A pet's level cap SHALL be the lowest of three values: its owner's level, its hatch level plus its potential, and 200. A pet whose level is already above its cap (for example one hatched above its owner's level) SHALL keep its level and gain no experience until the cap rises above its level.

#### Scenario: The cap follows the owner and the potential

- **WHEN** the level cap is worked out for each pet below
- **THEN** it is the value listed

##### Example: level caps

| Owner level | Hatch level | Potential | Level cap |
| --- | --- | --- | --- |
| 30 | 5 | 12 | 17 |
| 10 | 5 | 12 | 10 |
| 250 | 190 | 20 | 200 |
| 30 | 1 | 50 | 30 |

#### Scenario: A pet hatched above its owner

- **WHEN** a level 20 character carries a pet hatched at level 25 with potential 10 and wins a fight
- **THEN** the pet stays level 25 with 0 experience

### Requirement: Potential is rolled when a pet is obtained

A pet SHALL record its hatch level (the level it had when obtained, never changed afterwards) and a potential. A pet hatched from an egg SHALL roll its potential uniformly in the range for its species' rarity: Common 5–15, Uncommon 6–16, Rare 8–18, Legendary 10–20. A pet given by a mission SHALL have potential 20, and its hatch level SHALL be the level the mission gives it.

#### Scenario: Potential by rarity

- **WHEN** a pet of each rarity is hatched
- **THEN** its potential is within the range for that rarity

##### Example: potential ranges

| Source | Lowest | Highest |
| --- | --- | --- |
| Common egg hatch | 5 | 15 |
| Uncommon egg hatch | 6 | 16 |
| Rare egg hatch | 8 | 18 |
| Legendary egg hatch | 10 | 20 |
| Mission reward | 20 | 20 |

### Requirement: Cultivating potential with an egg

`POST /api/pets/cultivate` with a pet id and an item id SHALL consume one of that egg from the bag and raise the pet's potential by 1, up to a maximum of 50, and return the updated pets. The egg SHALL have to be a region egg of the place where the pet's species is met in adventure; a pet whose species is met in no place (a mission reward) SHALL accept a region egg of any place. The request SHALL be rejected, checking in this order and reporting only the first reason, with nothing changed: `PET_UNKNOWN` when the pet is not the character's, `ITEM_NOT_FOUND` when the character holds no such item or the item is not a region egg, `POTENTIAL_FULL` when the pet's potential is already 50, and `EGG_MISMATCH` when the egg is of another place. Cultivating SHALL NOT depend on satiety or the feeding wait and SHALL NOT change satiety, intimacy or the fruit bonuses.

#### Scenario: An egg from the pet's own place

- **WHEN** a pet with potential 12 whose species is met in place 3 is cultivated with a place 3 egg the character holds 2 of
- **THEN** the pet's potential is 13 and the character holds 1 of that egg

#### Scenario: Cultivating is refused

- **WHEN** cultivating is attempted in each refused state
- **THEN** the first applicable reason is reported and nothing changes

##### Example: refusals

| State | Reason |
| --- | --- |
| pet id of another character | PET_UNKNOWN |
| item id the character holds none of | ITEM_NOT_FOUND |
| item is a potion | ITEM_NOT_FOUND |
| potential 50, egg of the pet's place | POTENTIAL_FULL |
| potential 50, egg of another place | POTENTIAL_FULL |
| potential 12, egg of another place | EGG_MISMATCH |

#### Scenario: A mission pet accepts any egg

- **WHEN** a mission-reward pet whose species is met in no place is cultivated with a place 1 egg
- **THEN** its potential rises by 1

### Requirement: Pet listing carries growth values and eggs

Each pet returned by `GET /api/pets` SHALL also carry its level, experience, the experience needed for the next level, its level cap, hatch level, potential, the potential maximum of 50, and its four bonuses as total points (fruit plus personality) together with the fruit points alone for each, and the place id whose region eggs it accepts for cultivating (null when it accepts eggs of any place). The response SHALL also list the region eggs in the character's bag with item id, name, place id and quantity, so the screen can offer cultivating without loading the bag.

#### Scenario: Growth values of a pet

- **WHEN** a character at level 30 lists a level 8 `Cold` pet hatched at level 5 with potential 12, 300 experience and 40 aroma points
- **THEN** the pet has level 8, experience 300, next-level experience 9024, level cap 17, hatch level 5, potential 12, potential maximum 50, magic damage bonus 140 points with 40 fruit points, and the other three bonuses 0; when its species is met in place 3, its cultivation place id is 3

#### Scenario: Eggs in the bag

- **WHEN** the character holds 2 eggs of place 3 and no other egg
- **THEN** the response lists one egg entry with place id 3 and quantity 2

### Requirement: A pet's level-up is reported as a battle event

When a pet goes up one or more levels from a fight, the events of that fight SHALL include one pet level-up event after the reward event, carrying the pet's name, its level before and its level after. Fights that were not played (catch-up and offline) SHALL add the levels the pet gained to their report as the pet's name with its level before and after the whole report, or nothing when it gained none.

#### Scenario: One event for several levels

- **WHEN** a pet named 小風 goes from level 1 to level 3 in one fight
- **THEN** that fight has one pet level-up event with name 小風, level before 1 and level after 3

#### Scenario: No event without a level-up

- **WHEN** a pet gains experience without reaching the next level
- **THEN** the fight has no pet level-up event
