## MODIFIED Requirements

### Requirement: Pet listing

`GET /api/pets` SHALL return the character's pets with id, monster id, species name, name, personality, level, satiety, intimacy, whether carried, age, `rarity` (the rarity of its species, `Common` when the species is no longer in the content), the time from which the pet can be fed again, the pet's computed abilities (capability `pet-combat`: maximum HP, maximum SP, the upper ends of physical damage and magic damage, physical armor, magic armor, strength, intelligence, agility, spirit, element and the eight battle ratings — hit, evasion, physical critical, magic critical, physical critical resistance, magic critical resistance, magic resistance and status resistance — as the pet enters a fight with them), and `activationPercent`, the pet's entry chance in percent against the owner's present abilities with equipment (capability `pet-combat`, at most 60, one decimal); it SHALL also return the maximum of 50 pets and the fruit menu. The growth values of each pet are set by capability `pet-growth`. A pet SHALL NOT be reported with attack, magic, defense or spirit numbers of its own. A pet's age SHALL be the time since it was born divided by 864,000 seconds (ten days per year), rounded like PHP. A pet's personality SHALL be stored and listed; its effect is set by capability `pet-growth`.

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

### Requirement: A pet's level and starting intimacy are set when it is obtained

A pet SHALL get its level when it is obtained; afterwards the level SHALL change only when the pet absorbs another pet (capability `pet-growth`). A pet hatched from an egg SHALL roll its level uniformly between the lowest `minimumLevel` and the highest `maximumLevel` of the encounter rows that list its species at the egg's place, and SHALL start with intimacy 0; a roll above 150, the highest level a pet can have (capability `pet-growth`), SHALL give a level 150 pet. A pet given by a mission SHALL have the level written in the mission's `rewards.pet.level` and SHALL start with intimacy 30. A pet egg's `amount` SHALL NOT affect the hatched pet. Every new pet SHALL start with satiety 80 and a personality rolled evenly among the four.

Content loading SHALL fail with a `GameContentException` that names the mission when `rewards.pet.level` is below 1 or above 150. The mission reward response SHALL report that level.

#### Scenario: Hatching rolls inside the place's range

- **GIVEN** an egg of a place whose encounter rows list the hatched species at levels 3–5 and 4–8
- **WHEN** the egg is hatched
- **THEN** the pet's level is between 3 and 8 and its intimacy is 0

#### Scenario: A mission pet

- **GIVEN** a mission whose reward is a pet of `monster-120` with level 1
- **WHEN** the mission is completed
- **THEN** the new pet has species `monster-120`, level 1 and intimacy 30

#### Scenario: A level outside the range is refused

- **WHEN** content is loaded with a mission whose `rewards.pet.level` is 0 or 151
- **THEN** loading fails, naming that mission

#### Scenario: A roll above the highest level

- **GIVEN** an egg of a place whose encounter rows list the hatched species at levels 160–180
- **WHEN** the egg is hatched
- **THEN** the pet's level is 150
