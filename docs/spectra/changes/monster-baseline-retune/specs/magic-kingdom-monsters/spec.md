## MODIFIED Requirements

### Requirement: Level 1 values of the magic kingdom monsters

Each of the 40 monsters SHALL hold its level 1 values in its monster record, derived as the `monster-baseline` capability defines. `physicalDamage`, `magicDamage`, `physicalArmor`, `magicArmor`, `strength`, `intelligence`, `agility` and `spirit` MAY carry one decimal place; `healthPoints`, `manaPoints`, `experience`, `money` and any written `hit`, `evasion` or `physicalCritical` SHALL be whole numbers. `hit`, `evasion` and `physicalCritical` SHALL be written only for the monsters whose role raises them, so for the others that value is derived from the monster's stats by the default weights. `stability` and `armorPenetration` SHALL NOT be written for any of them. A monster whose physical damage is at least its magic damage attacks physically, and the others attack mostly with magic, by the existing rule; no field is added for it. This specification SHALL NOT list the values of the 40 monsters; they are content.

#### Scenario: Level 1 values are well formed

- **WHEN** the official content is loaded
- **THEN** every one of the 40 monster records has `healthPoints`, `manaPoints`, `experience` and `money` as whole numbers greater than 0, the two damages, the two armours and the four stats with at most one decimal place, and neither `stability` nor `armorPenetration`

#### Scenario: Values grow with the level met

- **GIVEN** a magic kingdom monster with 124 HP and 126 experience at level 1
- **WHEN** it is met at level 22
- **THEN** its HP is 345 and its experience is 351, the level 1 values multiplied by 1.05 to the power of 21 by the existing level rule, with no rule specific to these monsters

### Requirement: Encounter rows and recommended levels of the magic kingdom

Each of places 2, 8, 12 and 15 SHALL cover five levels starting at its base level: 21 for place 2, 22 for place 8, 23 for place 12 and 24 for place 15, so neighbouring places share four levels. Every encounter row of sub-place k (1 to 4) of such a place SHALL have `minimumLevel` base + k − 1 and `maximumLevel` base + k, so neighbouring sub-places share one level. A monster SHALL have one row for each sub-place it appears in, and every sub-place SHALL have at least three monsters. The `recommended` levels in `world.json` SHALL stay 21 to 25 for place 2, 26 to 30 for place 8, 31 to 35 for place 12 and 36 to 40 for place 15: they are the levels of the character, and SHALL NOT be derived from the levels of the monsters. The names and order of the sub-places and every other place SHALL stay as they are. This specification SHALL NOT list the encounter rows; which monster is met in which sub-place is content.

#### Scenario: Levels per sub-place

- **WHEN** the official content is loaded
- **THEN** every encounter row of the four places has the levels of its sub-place in the example, and every sub-place has at least three rows

##### Example: levels

| Place | Recommended | Sub-place 1 | Sub-place 2 | Sub-place 3 | Sub-place 4 |
| --- | --- | --- | --- | --- | --- |
| 2 | 21 to 25 | 21 to 22 | 22 to 23 | 23 to 24 | 24 to 25 |
| 8 | 26 to 30 | 22 to 23 | 23 to 24 | 24 to 25 | 25 to 26 |
| 12 | 31 to 35 | 23 to 24 | 24 to 25 | 25 to 26 | 26 to 27 |
| 15 | 36 to 40 | 24 to 25 | 25 to 26 | 26 to 27 | 27 to 28 |

#### Scenario: A monster in two sub-places is stronger in the later one

- **GIVEN** `monster-1044` 燈影蝙蝠 with rows in sub-places 1 and 3 of place 2
- **WHEN** the encounter rows are read
- **THEN** its row in sub-place 1 has levels 21 to 22 and its row in sub-place 3 has levels 23 to 24

#### Scenario: Recommended levels

- **WHEN** `GET /api/world` is requested with the official content
- **THEN** places 2, 8, 12 and 15 report the recommended levels 21 to 25, 26 to 30, 31 to 35 and 36 to 40
