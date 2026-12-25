## ADDED Requirements

### Requirement: Wild frontier monsters are met at levels 26 to 33

Each of places 4, 11, 16 and 9 SHALL cover five levels starting at its base level: 26 for place 4, 27 for place 11, 28 for place 16 and 29 for place 9, so neighbouring places share four levels. Every encounter row of sub-place k (1 to 4) of such a place SHALL have `minimumLevel` base + k − 1 and `maximumLevel` base + k, so neighbouring sub-places share one level. A monster SHALL have one row for each sub-place it appears in, and every sub-place SHALL have at least three monsters. The `recommended` levels SHALL be 41 to 45 for place 4, 46 to 50 for place 11, 51 to 55 for place 16 and 56 to 60 for place 9: they are the levels of the character, and SHALL NOT be derived from the levels of the monsters. The monster records SHALL hold the values of level 1, as the `monster-levels` and `monster-baseline` capabilities define.

#### Scenario: Levels per sub-place

- **WHEN** the official content is loaded
- **THEN** every encounter row of the four places has the levels of its sub-place in the example, every sub-place has at least three rows, and the places have the recommended levels shown

##### Example: levels

| Place | Recommended | Sub-place 1 | Sub-place 2 | Sub-place 3 | Sub-place 4 |
| --- | --- | --- | --- | --- | --- |
| 4 | 41 to 45 | 26 to 27 | 27 to 28 | 28 to 29 | 29 to 30 |
| 11 | 46 to 50 | 27 to 28 | 28 to 29 | 29 to 30 | 30 to 31 |
| 16 | 51 to 55 | 28 to 29 | 29 to 30 | 30 to 31 | 31 to 32 |
| 9 | 56 to 60 | 29 to 30 | 30 to 31 | 31 to 32 | 32 to 33 |

#### Scenario: A monster is met inside the levels of its sub-place

- **GIVEN** a character adventuring in place 16, sub-place 2 while the area has one star
- **WHEN** a fight starts
- **THEN** the monster is one of `monster-1104` to `monster-1113` and its level is 29 or 30

## MODIFIED Requirements

### Requirement: Wild frontier monster skills are monster-only

The 15 skills `skill-1031` to `skill-1045` SHALL exist in the official `skills.json` for monsters only: no job SHALL teach them, no item SHALL carry one as its weapon skill, and their learning cost SHALL be 0 at every level. Each SHALL have slot type `Active`, timing `BeforeAttack`, 8 levels, a `Chance` condition of 100 and a skill point cost at every level, and the same cooldown and cost at every level. A skill of role `Attack` among them SHALL have strikes at every level and an empty `effects` list; a skill of role `Support` SHALL have effects and no strikes. Every row of `monster-skills.json` for `monster-1084` to `monster-1123` SHALL have `level` 1, a `rate` from 1 to 100 and a skill that no job teaches and whose id number is 1001 or above, so the level the monster uses follows its own level (capability `monster-levels`).

#### Scenario: The skills are written the same way

- **WHEN** the official content is loaded
- **THEN** each of `skill-1031` to `skill-1045` is `Active` with timing `BeforeAttack` and 8 levels, every level costs 0 to learn and has a `Chance` condition of 100, a skill point cost and the cooldown of its level 1, the `Attack` ones have strikes and no effects at every level and the `Support` ones have effects and no strikes

#### Scenario: No job or weapon uses them

- **WHEN** the official content is loaded
- **THEN** no job–skill pair and no weapon skill names a skill from `skill-1031` to `skill-1045`

#### Scenario: Rows of the wild frontier monsters

- **WHEN** the official content is loaded
- **THEN** every `monster-skills.json` row of `monster-1084` to `monster-1123` has `level` 1 and a `rate` from 1 to 100, and names a skill whose id number is 1001 or above

#### Scenario: The skill level follows the monster's level

- **GIVEN** a wild frontier monster met at level 31 whose row names a skill of 8 levels at `level` 1
- **WHEN** it casts the skill
- **THEN** the skill event carries skill level 4


## REMOVED Requirements

### Requirement: Wild frontier monsters are met at levels 41 to 60

**Reason**: The level 1 values of a later place may no longer be lower than those of an earlier place (capability `monster-baseline`), so the same strength is reached at lower levels; the places of an area now sit one level apart instead of five.

**Migration**: Replaced by the requirement "Wild frontier monsters are met at levels 26 to 33". The recommended levels of the four places keep their values and are no longer tied to the levels of the monsters.
