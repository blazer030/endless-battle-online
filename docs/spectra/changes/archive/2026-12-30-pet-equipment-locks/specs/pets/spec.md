## MODIFIED Requirements

### Requirement: Pet listing

`GET /api/pets` SHALL return the character's pets with id, monster id, species name, name, personality, level, satiety, intimacy, whether carried, its individual boolean `locked` flag, age, `rarity` (the rarity of its species, `Common` when the species is no longer in the content), the time from which the pet can be fed again, the pet's computed abilities (capability `pet-combat`: maximum HP, maximum SP, the upper ends of physical damage and magic damage, physical armor, magic armor, strength, intelligence, agility, spirit, element and the eight battle ratings — hit, evasion, physical critical, magic critical, physical critical resistance, magic critical resistance, magic resistance and status resistance — as the pet enters a fight with them), and `activationPercent`, the pet's entry chance in percent against the owner's present abilities with equipment (capability `pet-combat`, at most 60, one decimal); it SHALL also return the maximum of 50 pets and the fruit menu. The growth values of each pet are set by capability `pet-growth`. A pet SHALL NOT be reported with attack, magic, defense or spirit numbers of its own. A pet's age SHALL be the time since it was born divided by 864,000 seconds (ten days per year), rounded like PHP. A pet's personality SHALL be stored and listed; its effect is set by capability `pet-growth`.

#### Scenario: Listing a pet

- **WHEN** a character with one pet born 20 days ago requests its pets
- **THEN** the response lists that pet with age 2, the maximum 50 and eight fruits

#### Scenario: Abilities follow level and intimacy

- **GIVEN** a species with HP 200 and physical damage 40 at level 1
- **WHEN** the owner lists a pet of that species with level 11, intimacy 40, no fruit points and the `Cold` personality
- **THEN** the pet is listed with level 11, maximum HP 228 and physical damage 46

#### Scenario: Entry chance of a pet no stronger than its owner

- **WHEN** the owner lists a pet with intimacy 35 whose six compared abilities are all below the owner's
- **THEN** its `activationPercent` is 26

#### Scenario: The stable holds fifty pets

- **WHEN** a character with 49 pets obtains another pet and then one more
- **THEN** the fiftieth pet is kept and the fifty-first is refused with `PETS_FULL`

#### Scenario: Strength and battle ratings are listed

- **GIVEN** a species with strength 30 and a hit rating of 120 at the pet's level
- **WHEN** the owner lists a pet of that species with intimacy 100
- **THEN** the pet is listed with strength 30 and hit 120

#### Scenario: Rarity of a listed pet

- **WHEN** a character lists a pet of a `Rare` species and a pet whose species is no longer in the content
- **THEN** the first is listed with `rarity` `Rare` and the second with `rarity` `Common`

#### Scenario: Locks are independent of carrying

- **WHEN** the player requests their two pets after locking only the stored one
- **THEN** both pets are listed and only the stored one has `locked: true`

### Requirement: Renaming and releasing pets

Renaming a pet SHALL trim surrounding spaces and accept 1 to 12 characters counted as Unicode code points, otherwise reject with `NAME_INVALID`. Renaming SHALL preserve the lock. Releasing an unlocked pet SHALL remove it. Releasing an owned locked pet SHALL fail with HTTP 400 and `PET_LOCKED` without changing the pet or its carried status.

#### Scenario: Name length

- **WHEN** a pet is renamed
- **THEN** the trimmed name is accepted only when it has 1 to 12 characters

##### Example: names

| Name | Result |
| --- | --- |
| `  小風  ` | 小風 |
| (empty) | NAME_INVALID |
| 13 characters | NAME_INVALID |

#### Scenario: Releasing

- **WHEN** unlocked pet 4 is released
- **THEN** it is no longer listed

#### Scenario: Release requires an explicit unlock

- **WHEN** the owner requests release of a locked carried pet
- **THEN** the refusal is `PET_LOCKED` and the pet is still carried
