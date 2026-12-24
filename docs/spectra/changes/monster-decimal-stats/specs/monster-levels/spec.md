## MODIFIED Requirements

### Requirement: A monster is defined at level 1 and scaled by its level

A monster record in the content SHALL describe the monster at level 1, with the values listed below written as numbers with at most one decimal place, and SHALL NOT have `level`, `placeId` or `subPlaces`; loading SHALL fail, naming the monster and the field, when one of them is present. A monster met at level L SHALL have every one of the following multiplied by 1.05 raised to the power (L − 1) and rounded half away from zero, each on its own: maximum HP, maximum SP, physical damage, magic damage, physical armor, magic armor, strength, intelligence, agility, spirit, every battle rating the content gives directly, `experience` and `money`. Element, encounter rate, stability, armor penetration and critical damage SHALL NOT be multiplied. The rounding SHALL apply at level 1 too, so a value met in a fight, a reward or a pet is always a whole number; a content value that is a whole number SHALL be met unchanged at level 1. Loading SHALL fail with a `GameContentException` naming the monster and the field when one of these values has more than one decimal place. The rule SHALL live in the Domain layer and be the only place that scales a monster.

#### Scenario: Values by level

##### Example: a monster with HP 100, physical damage 20, agility 7 and experience 13

| Level | Multiplier | HP | Physical damage | Agility | Experience |
| --- | --- | --- | --- | --- | --- |
| 1 | 1 | 100 | 20 | 7 | 13 |
| 2 | 1.05 | 105 | 21 | 7 | 14 |
| 10 | 1.5513 | 155 | 31 | 11 | 20 |
| 20 | 2.5270 | 253 | 51 | 18 | 33 |
| 100 | 125.2393 | 12524 | 2505 | 877 | 1628 |

- **WHEN** the monster is met at the level of a row
- **THEN** its values are as in the row

#### Scenario: Values with one decimal place

##### Example: a monster with HP 13.9, physical damage 3.5, physical armor 2.1, agility 2.7 and experience 7.6

| Level | Multiplier | HP | Physical damage | Physical armor | Agility | Experience |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 1 | 14 | 4 | 2 | 3 | 8 |
| 2 | 1.05 | 15 | 4 | 2 | 3 | 8 |
| 61 | 18.6792 | 260 | 65 | 39 | 50 | 142 |
| 83 | 54.6415 | 760 | 191 | 115 | 148 | 415 |

- **WHEN** the monster is met at the level of a row
- **THEN** its values are as in the row

#### Scenario: The decimal is kept until the level is applied

- **GIVEN** one monster with physical damage 3.5 and another with physical damage 4
- **WHEN** both are met at level 83
- **THEN** the first has physical damage 191 and the second 219

#### Scenario: More than one decimal place is rejected

- **WHEN** the content has a monster whose `physicalDamage` is 3.25
- **THEN** loading throws a `GameContentException` that names the monster and `physicalDamage`

#### Scenario: Ratios are not scaled

- **WHEN** a monster with element 3, stability 70 and physical critical damage 150 is met at level 50
- **THEN** its element is 3, its stability 70 and its physical critical damage 150

#### Scenario: Old placement fields are rejected

- **WHEN** the content has a monster with a `level`, `placeId` or `subPlaces` field
- **THEN** loading throws a `GameContentException` that names the monster and the field

### Requirement: Money is the monster's base money times its level multiplier

Every monster in the content SHALL have `money`, a non-negative number with at most one decimal place; loading SHALL fail, naming the monster and the field, when it is missing or negative. Winning a fight SHALL give the monster's `money` scaled to the level it was met at, with no random roll; the formula that rolled money from the monster's level, damage and HP SHALL no longer be used. A mercenary's money percentage SHALL apply to this amount as before.

#### Scenario: Money by level

##### Example: a monster with `money` 40

| Level | Money |
| --- | --- |
| 1 | 40 |
| 10 | 62 |
| 20 | 101 |

- **WHEN** a character defeats the monster at the level of a row
- **THEN** the reward event has the `money` of the row, the same in every fight

#### Scenario: A monster without money is rejected

- **WHEN** the content has a monster with no `money` field
- **THEN** loading throws a `GameContentException` that names the monster and `money`
