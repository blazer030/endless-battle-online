## Purpose

How a pet is raised beyond intimacy: the four fruit bonuses and the personality bonus, and how a pet gains levels by absorbing other pets.

## ADDED Requirements

### Requirement: Fruits accumulate four bonuses

Each pet SHALL hold four fruit bonuses counted in points from 0 to 100, where one point is 0.1%: vigor fruits raise the physical damage bonus, aroma fruits the magic damage bonus, sweet fruits the maximum HP bonus and wild fruits the entry bonus. A small fruit SHALL add 1 point and a medium fruit 2 points to its bonus, and a bonus SHALL never exceed 100 points; points above 100 are discarded. A newly obtained pet SHALL start with all four bonuses at 0.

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
| 初級野性果實 | entry | 100 | 100 |

### Requirement: Personality gives one fixed bonus

A pet's personality SHALL add a fixed 100 points to one of the four bonuses, on top of the fruit points and outside their 100-point limit: `Aggressive` to physical damage, `Cold` to magic damage, `Ironwall` to maximum HP and `Desperate` to entry. Personality SHALL have no other effect in battle.

#### Scenario: Personality stacks with fruits

- **WHEN** an `Aggressive` pet has 100 vigor points
- **THEN** its physical damage bonus totals 200 points, which is 20%

### Requirement: Bonuses change the pet's battle values

A pet's total bonus for a value SHALL be its fruit points plus its personality points for that value, 0 to 200, at 0.1% per point. The physical damage, magic damage and maximum HP bonuses SHALL multiply the pet's computed abilities, and the entry bonus SHALL be added to the pet's entry chance before the strength factor, both as capability `pet-combat` sets. The strength factor SHALL use the physical and magic damage after these bonuses.

#### Scenario: Damage and HP bonuses

- **WHEN** a pet whose values before bonuses are physical damage 200, magic damage 150 and maximum HP 3000 has 50 vigor points, 0 aroma points, 100 sweet points and the `Ironwall` personality
- **THEN** its physical damage is 210, its magic damage is 150 and its maximum HP is 3600

#### Scenario: Entry bonus is added in percentage points

- **WHEN** a `Desperate` pet with intimacy 50 and 40 wild points is no stronger than its owner
- **THEN** its entry chance is 44%

### Requirement: A pet gains experience only by absorbing another pet

A pet SHALL gain experience only when another pet of the same character is fed to it. Fights (played, catch-up, offline or a mercenary's) SHALL NOT change a pet's level or experience. The pet that is fed SHALL be removed from the stable for good, and the pet that absorbs it SHALL gain `100 × the absorbed pet's level × its rarity multiplier` experience, where the multiplier is 1 for Common, 2 for Uncommon, 4 for Rare and 10 for Legendary, taken from the rarity of the absorbed pet's species. The absorbed pet's own experience, bonuses, intimacy and personality SHALL NOT carry over. Absorbing SHALL NOT depend on satiety, SHALL have no wait, SHALL cost no money and SHALL NOT change intimacy.

#### Scenario: Absorbing removes the other pet and gives its worth

- **WHEN** a level 1 pet with 0 experience absorbs a level 1 Common pet
- **THEN** the absorbed pet is gone and the absorbing pet is level 2 with 0 experience

#### Scenario: Fights give a pet no experience

- **WHEN** a character wins a fight while carrying a level 3 pet with 50 experience
- **THEN** the pet is still level 3 with 50 experience

##### Example: worth of an absorbed pet

| Absorbed pet's level | Species rarity | Experience given |
| --- | --- | --- |
| 1 | Common | 100 |
| 5 | Common | 500 |
| 5 | Uncommon | 1000 |
| 30 | Rare | 12000 |
| 200 | Legendary | 200000 |

### Requirement: Pet levels and the experience they need

The experience a pet needs to go from level L to L+1 SHALL be `100 × L`. When a pet's experience reaches the amount needed, the pet SHALL go up one level and keep the remainder, repeating while the remainder is still enough and the pet is below level 200. A pet's highest level SHALL be 200, the highest level a monster can have; a pet that reaches level 200 SHALL hold 0 experience and the rest SHALL be discarded. A pet's level SHALL NOT be limited by its owner's level.

#### Scenario: Gaining a level keeps the remainder

- **WHEN** a level 2 pet with 150 experience gains 100 experience
- **THEN** it is level 3 with 50 experience

#### Scenario: Several levels from one absorbed pet

- **WHEN** a level 1 pet with 0 experience absorbs a level 5 Uncommon pet
- **THEN** it is level 5 with 0 experience

#### Scenario: Reaching level 200 discards the rest

- **WHEN** a level 199 pet with 0 experience gains 50000 experience
- **THEN** it is level 200 with 0 experience

#### Scenario: A pet may pass its owner

- **WHEN** a level 2 character's level 2 pet with 0 experience absorbs a level 3 Common pet
- **THEN** the pet is level 3 with 100 experience

##### Example: experience needed

| Level | Needed for the next level |
| --- | --- |
| 1 | 100 |
| 2 | 200 |
| 10 | 1000 |
| 50 | 5000 |
| 199 | 19900 |

### Requirement: Absorbing a pet is refused in four cases

`POST /api/pets/absorb` SHALL take the absorbing pet's id and the absorbed pet's id and SHALL be rejected, checking in this order and reporting only the first reason: `PET_UNKNOWN` when either id is not a pet of the character, `SAME_PET` when both ids are the same pet, `PET_CARRIED` when the absorbed pet is the carried one, and `MAX_LEVEL` when the absorbing pet is level 200. A rejected request SHALL change nothing. A carried pet SHALL be allowed to absorb another pet. On success the response SHALL be the updated pet listing.

#### Scenario: A carried pet cannot be fed away

- **WHEN** a character asks its stored pet to absorb its carried pet
- **THEN** the request is rejected with `PET_CARRIED` and both pets are unchanged

#### Scenario: A level 200 pet absorbs nothing

- **WHEN** a level 200 pet is asked to absorb a level 1 pet
- **THEN** the request is rejected with `MAX_LEVEL` and the level 1 pet is still in the stable

##### Example: refusals

| Absorbing pet | Absorbed pet | Reason |
| --- | --- | --- |
| not the character's | stored pet | PET_UNKNOWN |
| stored pet A | not the character's | PET_UNKNOWN |
| stored pet A | the same pet A | SAME_PET |
| stored pet A | the carried pet | PET_CARRIED |
| level 200 pet | stored pet B | MAX_LEVEL |

### Requirement: Pet listing carries growth values

Each pet returned by `GET /api/pets` SHALL also carry its level, experience, the experience needed for the next level (0 at level 200), the highest level of 200, the experience it would give when absorbed, and its four bonuses — physical damage, magic damage, maximum HP and entry — each as total points (fruit plus personality) together with the fruit points alone. These values SHALL be computed in the domain; the client SHALL NOT recompute them, except for the level a pet would reach after absorbing another, which the client previews with the rule of requirement "Pet levels and the experience they need".

#### Scenario: Growth values of a pet

- **WHEN** a character lists a level 8 `Cold` pet of an Uncommon species with 300 experience and 40 aroma points
- **THEN** the pet has level 8, experience 300, next-level experience 800, highest level 200, absorb worth 1600, magic damage bonus 140 points with 40 fruit points, and the other three bonuses 0
