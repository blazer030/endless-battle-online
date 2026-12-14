## ADDED Requirements

### Requirement: A pet's level and starting intimacy are set when it is obtained

A pet SHALL get its level when it is obtained and the level SHALL NOT change afterwards. A pet hatched from an egg SHALL roll its level uniformly between the lowest `minimumLevel` and the highest `maximumLevel` of the encounter rows that list its species at the egg's place, and SHALL start with intimacy 0. A pet given by a mission SHALL have the level written in the mission's `rewards.pet.level` and SHALL start with intimacy 30. A pet egg's `amount` SHALL NOT affect the hatched pet. Every new pet SHALL start with satiety 80 and a personality rolled evenly among the four.

Content loading SHALL fail with a `GameContentException` that names the mission when `rewards.pet.level` is below 1 or above 200. The mission reward response SHALL report that level.

#### Scenario: Hatching rolls inside the place's range

- **GIVEN** an egg of a place whose encounter rows list the hatched species at levels 3–5 and 4–8
- **WHEN** the egg is hatched
- **THEN** the pet's level is between 3 and 8 and its intimacy is 0

#### Scenario: A mission pet

- **GIVEN** a mission whose reward is a pet of `monster-120` with level 1
- **WHEN** the mission is completed
- **THEN** the new pet has species `monster-120`, level 1 and intimacy 30

#### Scenario: A level outside the range is refused

- **WHEN** content is loaded with a mission whose `rewards.pet.level` is 0 or 201
- **THEN** loading fails, naming that mission

### Requirement: Winning fights with a carried pet raises intimacy

Each adventure fight the character wins while carrying a pet SHALL count one win for that pet, whether the fight was played or settled as idle time, and whether or not the pet entered the field or was still standing. At every 50 wins the pet's intimacy SHALL rise by 1, up to 100, and the count SHALL start again; the count SHALL be stored with the pet and SHALL stay with it while it is in the stable. A pet at intimacy 100 SHALL keep its count at 0. Lost fights, timeouts, escapes and mercenary fights SHALL NOT count.

#### Scenario: The fiftieth win

- **GIVEN** a carried pet with intimacy 40 and 49 counted wins
- **WHEN** the character wins a fight
- **THEN** the pet's intimacy is 41 and its count is 0

#### Scenario: Idle time counts

- **GIVEN** a carried pet with intimacy 10 and 0 counted wins
- **WHEN** a settlement of idle time reports 120 wins
- **THEN** the pet's intimacy is 12 and its count is 20

#### Scenario: A loss does not count

- **GIVEN** a carried pet with 49 counted wins
- **WHEN** the character loses a fight
- **THEN** the count stays 49

### Requirement: Hunger lowers satiety only

A carried pet whose last feeding or hunger was more than 900 seconds ago SHALL get hungry once, however long the time was: its satiety SHALL drop by a random 8–12, not below 0, and the 900 seconds SHALL start again. Hunger SHALL NOT lower intimacy, and nothing else SHALL lower intimacy either. A pet in the stable SHALL NOT get hungry.

#### Scenario: Hungry after a long absence

- **GIVEN** a carried pet with satiety 50 and intimacy 40, last fed two hours ago
- **WHEN** the pet's hunger is settled
- **THEN** its satiety is between 38 and 42 and its intimacy is still 40

### Requirement: Pets from before the ability model are removed

Every pet that existed before this change SHALL be deleted when the change is deployed, carried or not, and no ability number of the old model SHALL be converted. Characters SHALL keep everything else.

#### Scenario: A character with old pets

- **GIVEN** a character who had two pets before the migration
- **WHEN** the migration has run and the character requests its pets
- **THEN** the list is empty and the maximum is 3

## MODIFIED Requirements

### Requirement: Pet listing

`GET /api/pets` SHALL return the character's pets with id, monster id, species name, name, personality, level, satiety, intimacy, whether carried, age, the time from which the pet can be fed again, the pet's computed abilities (capability `pet-combat`: maximum HP, maximum SP, the upper ends of physical damage and magic damage, physical armor, magic armor, agility, spirit and element), and `activationPercent`, the pet's entry chance in percent against the owner's present abilities with equipment (capability `pet-combat`, at most 40, one decimal); it SHALL also return the maximum of 3 pets and the fruit menu. A pet SHALL NOT be reported with attack, magic, defense or spirit numbers of its own. A pet's age SHALL be the time since it was born divided by 864,000 seconds (ten days per year), rounded like PHP. A pet's personality SHALL be stored and listed and SHALL have no effect.

#### Scenario: Listing a pet

- **WHEN** a character with one pet born 20 days ago requests its pets
- **THEN** the response lists that pet with age 2, the maximum 3 and eight fruits

#### Scenario: Abilities follow level and intimacy

- **GIVEN** a species with HP 200 and physical damage 40 at level 1
- **WHEN** the owner lists a pet of that species with level 11 and intimacy 40
- **THEN** the pet is listed with level 11, maximum HP 228 and physical damage 46

#### Scenario: Entry chance of a pet no stronger than its owner

- **WHEN** the owner lists a pet with intimacy 35 whose six compared abilities are all below the owner's
- **THEN** its `activationPercent` is 26

### Requirement: Fruit menu

The fruit menu SHALL be eight fruits: small vigor, aroma, sweet and wild fruits for 20 money, each raising intimacy by 1, and medium ones for 50 money, each raising intimacy by 2. A menu entry SHALL carry its id, name, cost and `intimacy`, and SHALL NOT carry a stat or an amount. The four kinds of one size SHALL have the same effect.

#### Scenario: Menu entries

- **WHEN** the fruit menu is listed
- **THEN** it holds the eight fruits with their intimacy and cost

##### Example: fruits

| Fruit | Intimacy | Cost |
| --- | --- | --- |
| 初級活力果實 | 1 | 20 |
| 初級香氣果實 | 1 | 20 |
| 初級甜味果實 | 1 | 20 |
| 初級野性果實 | 1 | 20 |
| 中級活力果實 | 2 | 50 |
| 中級野性果實 | 2 | 50 |

### Requirement: Feeding a pet

Feeding SHALL be rejected, checking in this order and reporting only the first reason: `TOO_SOON` before the pet's next feed time (10 seconds after it was last fed), `FULL` when satiety is 100 or more, and `NOT_ENOUGH_MONEY` when the money is below the fruit's cost. An unknown fruit SHALL be rejected with `FOOD_UNKNOWN`. Feeding SHALL NOT be rejected because of the owner's abilities, and the reason `OVER_OWNER` SHALL NOT exist. Otherwise feeding SHALL deduct the cost, add a random satiety in the fruit's range (small 10–20, medium 18–28; satiety above 100 is kept), add the fruit's intimacy up to the limit of 100, restart the 10-second wait, and return the updated pets and character. Feeding SHALL NOT change any ability directly: the pet's abilities change only through the intimacy ratio.

#### Scenario: Feeding raises intimacy

- **WHEN** a pet with intimacy 40 and satiety 40 is fed a medium vigor fruit by a character with 100 money
- **THEN** the character has 50 money, the pet's intimacy is 42 and its satiety rises by 18–28

#### Scenario: Intimacy stops at 100

- **WHEN** a pet with intimacy 99 and satiety 40 is fed a medium fruit
- **THEN** its intimacy is 100, the cost is deducted and its satiety rises

#### Scenario: Feeding is refused

- **WHEN** feeding is attempted in each refused state
- **THEN** the first applicable reason is reported and nothing changes

##### Example: refusals

| State | Reason |
| --- | --- |
| fed 5 seconds ago | TOO_SOON |
| satiety 100 | FULL |
| 10 money, small fruit | NOT_ENOUGH_MONEY |

#### Scenario: A pet stronger than its owner can be fed

- **WHEN** a pet whose physical damage is above its owner's is fed with enough money, satiety below 100 and the wait over
- **THEN** the feeding succeeds

## REMOVED Requirements

### Requirement: Encounter events carry the pet's guard for the fight

**Reason**: A pet no longer has a guard amount; it has HP of its own and takes the monster's hits as a combatant.

**Migration**: The encounter event reports the pet with `petLevel`, `petMaxHealthPoints` and `petOnField`, and the pet's HP is followed through attack events whose `target` is `Pet` (capability `pet-combat`, requirement "Battle events report the pet").
