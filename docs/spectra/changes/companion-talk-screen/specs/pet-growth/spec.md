## MODIFIED Requirements

### Requirement: Pet levels and the experience they need

The experience a pet needs to go from level L to L+1 SHALL be `100 × L`. When a pet's experience reaches the amount needed, the pet SHALL go up one level and keep the remainder, repeating while the remainder is still enough and the pet is below level 150. A pet's highest level SHALL be 150, below the highest level a monster can have (200); a pet that reaches level 150 SHALL hold 0 experience and the rest SHALL be discarded. A pet's level SHALL NOT be limited by its owner's level.

#### Scenario: Gaining a level keeps the remainder

- **WHEN** a level 2 pet with 150 experience gains 100 experience
- **THEN** it is level 3 with 50 experience

#### Scenario: Several levels from one absorbed pet

- **WHEN** a level 1 pet with 0 experience absorbs a level 5 Uncommon pet
- **THEN** it is level 5 with 0 experience

#### Scenario: Reaching level 150 discards the rest

- **WHEN** a level 149 pet with 0 experience gains 50000 experience
- **THEN** it is level 150 with 0 experience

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
| 149 | 14900 |

### Requirement: Pet listing carries growth values

Each pet returned by `GET /api/pets` SHALL also carry its level, experience, the experience needed for the next level (0 at level 150), the highest level of 150, the experience it would give when absorbed, and its four bonuses — physical damage, magic damage, maximum HP and entry — each as total points (fruit plus personality) together with the fruit points alone. These values SHALL be computed in the domain; the client SHALL NOT recompute them, except for the level and experience a pet would reach after absorbing the pets chosen for it, which the client previews with the rule of requirement "Pet levels and the experience they need".

#### Scenario: Growth values of a pet

- **WHEN** a character lists a level 8 `Cold` pet of an Uncommon species with 300 experience and 40 aroma points
- **THEN** the pet has level 8, experience 300, next-level experience 800, highest level 150, absorb worth 1600, magic damage bonus 140 points with 40 fruit points, and the other three bonuses 0

### Requirement: A pet gains experience only by absorbing another pet

A pet SHALL gain experience only when other pets of the same character are fed to it, one or several in one request. Fights (played, catch-up, offline or a mercenary's) SHALL NOT change a pet's level or experience. Every pet that is fed SHALL be removed from the stable for good, and for each of them the pet that absorbs it SHALL gain `100 × the absorbed pet's level × its rarity multiplier` experience, where the multiplier is 1 for Common, 2 for Uncommon, 4 for Rare and 10 for Legendary, taken from the rarity of the absorbed pet's species. The absorbed pet's own experience, bonuses, intimacy and personality SHALL NOT carry over. Absorbing SHALL NOT depend on satiety, SHALL have no wait, SHALL cost no money and SHALL NOT change intimacy.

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
| 150 | Legendary | 150000 |

#### Scenario: Several pets in one feeding

- **WHEN** a level 1 pet with 0 experience absorbs a level 1 Common pet and a level 2 Common pet in one request
- **THEN** both absorbed pets are gone and the absorbing pet is level 3 with 0 experience

### Requirement: Absorbing a pet is refused in four cases

`POST /api/pets/absorb` SHALL take the absorbing pet's id and `absorbedPetIds`, the ids of the pets fed to it; an id repeated in the list SHALL count once, and a request without any absorbed id SHALL be an invalid request. The request SHALL be rejected, checking in this order and reporting only the first reason: `PET_UNKNOWN` when the absorbing id or any absorbed id is not a pet of the character, `SAME_PET` when the absorbing pet is among the absorbed ones, `PET_CARRIED` when any absorbed pet is the carried one, and `MAX_LEVEL` when the absorbing pet is already level 150. A rejected request SHALL change nothing: no pet is removed and no experience is gained. A carried pet SHALL be allowed to absorb other pets. On success every absorbed pet is removed, the absorbing pet gains the sum of their worths (what is left over at level 150 is discarded), and the response SHALL be the updated pet listing.

#### Scenario: A carried pet cannot be fed away

- **WHEN** a character asks its stored pet to absorb its carried pet
- **THEN** the request is rejected with `PET_CARRIED` and both pets are unchanged

#### Scenario: A level 150 pet absorbs nothing

- **WHEN** a level 150 pet is asked to absorb a level 1 pet
- **THEN** the request is rejected with `MAX_LEVEL` and the level 1 pet is still in the stable

#### Scenario: One bad pet refuses the whole feeding

- **WHEN** a character asks stored pet A to absorb stored pet B and the carried pet in one request
- **THEN** the request is rejected with `PET_CARRIED`, B is still in the stable and A has gained no experience

#### Scenario: A repeated id counts once

- **WHEN** a level 1 pet with 0 experience is asked to absorb the same level 1 Common pet listed twice
- **THEN** the absorbed pet is gone and the absorbing pet is level 2 with 0 experience

##### Example: refusals

| Absorbing pet | Absorbed pets | Reason |
| --- | --- | --- |
| not the character's | stored pet | PET_UNKNOWN |
| stored pet A | stored pet B and one that is not the character's | PET_UNKNOWN |
| stored pet A | the same pet A | SAME_PET |
| stored pet A | stored pet B and the carried pet | PET_CARRIED |
| level 150 pet | stored pet B | MAX_LEVEL |
