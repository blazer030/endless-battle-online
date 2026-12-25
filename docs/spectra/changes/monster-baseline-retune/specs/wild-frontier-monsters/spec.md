## ADDED Requirements

### Requirement: Wild frontier monsters are met at levels 33 to 46

Each of places 4, 11, 16 and 9 SHALL cover five levels starting at its base level: 33 for place 4, 36 for place 11, 39 for place 16 and 42 for place 9, so neighbouring places share two levels. Every encounter row of sub-place k (1 to 4) of such a place SHALL have `minimumLevel` base + k − 1 and `maximumLevel` base + k, so neighbouring sub-places share one level. A monster SHALL have one row for each sub-place it appears in, and every sub-place SHALL have at least three monsters. The `recommended` levels SHALL be 41 to 45 for place 4, 46 to 50 for place 11, 51 to 55 for place 16 and 56 to 60 for place 9: they are the levels of the character, and SHALL NOT be derived from the levels of the monsters. The monster records SHALL hold the values of level 1, as the `monster-levels` and `monster-baseline` capabilities define.

#### Scenario: Levels per sub-place

- **WHEN** the official content is loaded
- **THEN** every encounter row of the four places has the levels of its sub-place in the example, every sub-place has at least three rows, and the places have the recommended levels shown

##### Example: levels

| Place | Recommended | Sub-place 1 | Sub-place 2 | Sub-place 3 | Sub-place 4 |
| --- | --- | --- | --- | --- | --- |
| 4 | 41 to 45 | 33 to 34 | 34 to 35 | 35 to 36 | 36 to 37 |
| 11 | 46 to 50 | 36 to 37 | 37 to 38 | 38 to 39 | 39 to 40 |
| 16 | 51 to 55 | 39 to 40 | 40 to 41 | 41 to 42 | 42 to 43 |
| 9 | 56 to 60 | 42 to 43 | 43 to 44 | 44 to 45 | 45 to 46 |

#### Scenario: A monster is met inside the levels of its sub-place

- **GIVEN** a character adventuring in place 16, sub-place 2 while the area has one star
- **WHEN** a fight starts
- **THEN** the monster is one of `monster-1104` to `monster-1113` and its level is 40 or 41

## REMOVED Requirements

### Requirement: Wild frontier monsters are met at levels 41 to 60

**Reason**: The level 1 values of a later place may no longer be lower than those of an earlier place (capability `monster-baseline`), so the same strength is reached at lower levels; the places now sit three levels apart instead of five.

**Migration**: Replaced by the requirement "Wild frontier monsters are met at levels 33 to 46". The recommended levels of the four places keep their values and are no longer tied to the levels of the monsters.
