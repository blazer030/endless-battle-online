## MODIFIED Requirements

### Requirement: Pet listing

`GET /api/pets` SHALL return the character's pets with id, monster id, species name, name, personality, level, satiety, intimacy, whether carried, age, the time from which the pet can be fed again, the pet's computed abilities (capability `pet-combat`: maximum HP, maximum SP, the upper ends of physical damage and magic damage, physical armor, magic armor, strength, intelligence, agility, spirit, element and the eight battle ratings — hit, evasion, physical critical, magic critical, physical critical resistance, magic critical resistance, magic resistance and status resistance — as the pet enters a fight with them), and `activationPercent`, the pet's entry chance in percent against the owner's present abilities with equipment (capability `pet-combat`, at most 60, one decimal); it SHALL also return the maximum of 10 pets and the fruit menu. The growth values of each pet are set by capability `pet-growth`. A pet SHALL NOT be reported with attack, magic, defense or spirit numbers of its own. A pet's age SHALL be the time since it was born divided by 864,000 seconds (ten days per year), rounded like PHP. A pet's personality SHALL be stored and listed; its effect is set by capability `pet-growth`.

#### Scenario: Listing a pet

- **WHEN** a character with one pet born 20 days ago requests its pets
- **THEN** the response lists that pet with age 2, the maximum 10 and eight fruits

#### Scenario: Abilities follow level and intimacy

- **GIVEN** a species with HP 200 and physical damage 40 at level 1
- **WHEN** the owner lists a pet of that species with level 11, intimacy 40, no fruit points and the `Cold` personality
- **THEN** the pet is listed with level 11, maximum HP 228 and physical damage 46

#### Scenario: Entry chance of a pet no stronger than its owner

- **WHEN** the owner lists a pet with intimacy 35 whose six compared abilities are all below the owner's
- **THEN** its `activationPercent` is 26

#### Scenario: The stable holds ten pets

- **WHEN** a character with 9 pets obtains another pet and then one more
- **THEN** the tenth pet is kept and the eleventh is refused with `PETS_FULL`

#### Scenario: Strength and battle ratings are listed

- **GIVEN** a species with strength 30 and a hit rating of 120 at the pet's level
- **WHEN** the owner lists a pet of that species with intimacy 100
- **THEN** the pet is listed with strength 30 and hit 120

### Requirement: Fruit menu

The fruit menu SHALL be eight fruits: small vigor, aroma, sweet and wild fruits for 20 money, each adding 1 point to its bonus and raising intimacy by 1, and medium ones for 50 money, each adding 2 points to its bonus and raising intimacy by 2. Vigor fruits SHALL raise the physical damage bonus, aroma fruits the magic damage bonus, sweet fruits the maximum HP bonus and wild fruits the entry bonus (capability `pet-growth`). A menu entry SHALL carry its id, name, cost, `intimacy`, `bonus` (`PhysicalDamage`, `MagicDamage`, `HealthPoints` or `Entry`) and `points`.

#### Scenario: Menu entries

- **WHEN** the fruit menu is listed
- **THEN** it holds the eight fruits with their bonus, points, intimacy and cost

##### Example: fruits

| Fruit | Bonus | Points | Intimacy | Cost |
| --- | --- | --- | --- | --- |
| 初級活力果實 | PhysicalDamage | 1 | 1 | 20 |
| 初級香氣果實 | MagicDamage | 1 | 1 | 20 |
| 初級甜味果實 | HealthPoints | 1 | 1 | 20 |
| 初級野性果實 | Entry | 1 | 1 | 20 |
| 中級活力果實 | PhysicalDamage | 2 | 2 | 50 |
| 中級香氣果實 | MagicDamage | 2 | 2 | 50 |
| 中級甜味果實 | HealthPoints | 2 | 2 | 50 |
| 中級野性果實 | Entry | 2 | 2 | 50 |

### Requirement: Feeding a pet

Feeding SHALL be rejected, checking in this order and reporting only the first reason: `TOO_SOON` before the pet's next feed time (10 seconds after it was last fed), `NOTHING_TO_GAIN` when the fruit's bonus already holds 100 fruit points and the pet's intimacy is 100, `FULL` when satiety is 100 or more, and `NOT_ENOUGH_MONEY` when the money is below the fruit's cost. An unknown fruit SHALL be rejected with `FOOD_UNKNOWN`. Feeding SHALL NOT be rejected because of the owner's abilities, and the reason `OVER_OWNER` SHALL NOT exist. Otherwise feeding SHALL deduct the cost, add a random satiety in the fruit's range (small 10–20, medium 18–28; satiety above 100 is kept), add the fruit's points to its bonus up to the limit of 100 fruit points, add the fruit's intimacy up to the limit of 100, restart the 10-second wait, and return the updated pets and character. A fruit of which only one part can still rise — the bonus is at 100 points or the intimacy is 100, not both — SHALL be accepted, cost its full price and add satiety. Feeding SHALL NOT change any ability directly: the pet's abilities change only through the intimacy ratio and the bonuses (capability `pet-growth`).

#### Scenario: Feeding raises intimacy

- **WHEN** a pet with 30 vigor points, intimacy 40 and satiety 40 is fed a medium vigor fruit by a character with 100 money
- **THEN** the character has 50 money, the pet has 32 vigor points and intimacy 42, and its satiety rises by 18–28

#### Scenario: Feeding still works at full intimacy

- **WHEN** a pet with intimacy 100, 10 sweet points and satiety 40 is fed a small sweet fruit
- **THEN** its intimacy stays 100, it has 11 sweet points and the cost is deducted

#### Scenario: Feeding still works at a full bonus

- **WHEN** a pet with intimacy 60, 100 wild points and satiety 40 is fed a medium wild fruit
- **THEN** its intimacy is 62, it still has 100 wild points and the cost is deducted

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
| intimacy 100, 100 vigor points, vigor fruit, satiety 40 | NOTHING_TO_GAIN |
| intimacy 100, 100 vigor points, vigor fruit, satiety 100 | NOTHING_TO_GAIN |
| intimacy 100, 100 vigor points, aroma fruit with 99 aroma points, satiety 100 | FULL |
| satiety 100 | FULL |
| 10 money, small fruit | NOT_ENOUGH_MONEY |

#### Scenario: A pet stronger than its owner can be fed

- **WHEN** a pet whose physical damage is above its owner's is fed with enough money, satiety below 100 and the wait over
- **THEN** the feeding succeeds
