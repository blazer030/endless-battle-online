## MODIFIED Requirements

### Requirement: Pet listing

`GET /api/pets` SHALL return the character's pets with id, monster id, species name, name, personality, level, satiety, intimacy, whether carried, age, the time from which the pet can be fed again, and the activation percent; it SHALL also return the maximum of 10 pets and the fruit menu. A pet's age SHALL be the time since it was born divided by 864,000 seconds (ten days per year), rounded like PHP; age is display only and affects nothing.

#### Scenario: Listing a pet

- **WHEN** a character with one pet born 20 days ago requests its pets
- **THEN** the response lists that pet with age 2, the maximum 10 and eight fruits

#### Scenario: The stable holds ten pets

- **WHEN** a character with 9 pets obtains another pet and then one more
- **THEN** the tenth pet is kept and the eleventh is refused with `PETS_FULL`

### Requirement: Fruit menu

The fruit menu SHALL be eight fruits: small vigor, aroma, sweet and wild fruits for 20 money that add 1 point to the physical damage, magic damage, maximum HP and activation bonus and 1 intimacy, and medium ones for 50 money that add 2 points to the same bonus and 2 intimacy. Each menu entry SHALL carry its id, name, the bonus it raises, the points, the intimacy and the cost.

#### Scenario: Menu entries

- **WHEN** the fruit menu is listed
- **THEN** it holds the eight fruits with their bonus, points, intimacy and cost

##### Example: fruits

| Fruit | Bonus | Points | Intimacy | Cost |
| --- | --- | --- | --- | --- |
| 初級活力果實 | physical damage | 1 | 1 | 20 |
| 初級香氣果實 | magic damage | 1 | 1 | 20 |
| 初級甜味果實 | maximum HP | 1 | 1 | 20 |
| 初級野性果實 | activation | 1 | 1 | 20 |
| 中級活力果實 | physical damage | 2 | 2 | 50 |
| 中級野性果實 | activation | 2 | 2 | 50 |

### Requirement: Feeding a pet

Feeding SHALL be rejected, checking in this order and reporting only the first reason: `TOO_SOON` before the pet's next feed time (10 seconds after it was last fed), `FULL` when satiety is 100 or more, and `NOT_ENOUGH_MONEY` when the money is below the fruit's cost. An unknown fruit SHALL be rejected with `FOOD_UNKNOWN`. Otherwise feeding SHALL deduct the cost, add the fruit's points to its bonus (never above 100 points), add a random satiety in the fruit's range (small 10–20, medium 18–28; satiety above 100 is kept), add the fruit's intimacy (never above 100), restart the 10-second wait, and return the updated pets and character. A fruit whose bonus is already at 100 points, or fed to a pet whose intimacy is already 100, SHALL still be accepted and still cost money and add satiety. The satiety rules (the 100 gate, the ranges above and the hunger of a carried pet) are unchanged by this change.

#### Scenario: Feeding raises the bonus and intimacy

- **WHEN** a pet with 30 vigor points, intimacy 40 and satiety 40 is fed a medium vigor fruit by a character with 100 money
- **THEN** the character has 50 money, the pet has 32 vigor points and intimacy 42, and its satiety rises by 18–28

#### Scenario: Feeding still works at full intimacy

- **WHEN** a pet with intimacy 100 and 10 sweet points is fed a small sweet fruit
- **THEN** its intimacy stays 100 and it has 11 sweet points

#### Scenario: Feeding is refused

- **WHEN** feeding is attempted in each refused state
- **THEN** the first applicable reason is reported and nothing changes

##### Example: refusals

| State | Reason |
| --- | --- |
| fed 5 seconds ago | TOO_SOON |
| satiety 100 | FULL |
| 10 money, small fruit | NOT_ENOUGH_MONEY |
