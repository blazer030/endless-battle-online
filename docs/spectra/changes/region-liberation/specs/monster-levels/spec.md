## MODIFIED Requirements

### Requirement: Encounters are listed in their own content file

`backend/content/encounters.json` SHALL list where each monster is met: every row SHALL have `placeId`, `monsterId`, `minimumLevel` and `maximumLevel`, and `subPlace` (the 1-based index of a sub-place) when the place has sub-places; a row MAY also have `minimumStars`, an integer from 1 to 5 that defaults to 1 (see "An encounter picks a monster and then its level"). A row with `placeId` 0 SHALL be global: it SHALL count as a row of every place and every sub-place. A monster MAY have rows in several places, each with its own levels. Loading SHALL fail with a `GameContentException` naming the row's place, sub-place and monster when the place does not exist, when `subPlace` is missing or out of range in a place with sub-places, when `subPlace` is present in a place without sub-places or in a global row, when the monster does not exist, when the levels do not satisfy 1 ≤ `minimumLevel` ≤ `maximumLevel` ≤ 200, when two rows have the same place, sub-place and monster, when `minimumStars` is outside 1 to 5, when the `minimumStars` of a row that is not global exceeds the number of stars of the area of its place (see the `region-liberation` capability, "An area defines its stars"), when a place has rows of its own (rows that are not global) but none of those is a row with `minimumStars` 1 for a monster that belongs to no mission (global rows SHALL NOT satisfy this, because a mercenary never meets a global monster), when a place has no row at all, global rows included, with `minimumStars` 1 for a monster that belongs to no mission (so a place that relies on global rows alone still has a monster at one star), or when any value of the monster scaled by level exceeds 2147483647 at `maximumLevel` plus the largest `levelBonus` of the stars of the row's area (for a global row, the largest of any area): HP, SP, physical and magic damage, physical and magic armor, the four stats, the combat values the content gives directly, experience and money, with experience counted both without and with the area's multiplier times the largest star `experienceMultiplier` of that area (for a global row, the largest such product of any area); the error SHALL also name the value.

#### Scenario: One monster in two places

- **GIVEN** rows `{ "placeId": 1, "subPlace": 1, "monsterId": "monster-1", "minimumLevel": 1, "maximumLevel": 3 }` and `{ "placeId": 5, "subPlace": 2, "monsterId": "monster-1", "minimumLevel": 30, "maximumLevel": 34 }`
- **WHEN** the content is loaded
- **THEN** `monster-1` can be met in sub-place 1 of place 1 at levels 1 to 3 and in sub-place 2 of place 5 at levels 30 to 34

#### Scenario: Broken rows are rejected

##### Example: rejected rows

| Row | Why |
| --- | --- |
| `placeId` 99 that no place has | the place does not exist |
| place 1 has four sub-places, no `subPlace` | `subPlace` is missing |
| place 1 has four sub-places, `subPlace` 5 | `subPlace` is out of range |
| `placeId` 0 with `subPlace` 1 | a global row has a sub-place |
| `monsterId` `monster-9999` that no monster has | the monster does not exist |
| `minimumLevel` 0 | below 1 |
| `minimumLevel` 5, `maximumLevel` 4 | minimum above maximum |
| `maximumLevel` 201 | above 200 |
| the same place, sub-place and monster as another row | duplicate |
| a monster with `money` 200000 and `maximumLevel` 200 | money above 2147483647 at level 200 |

- **WHEN** the content has the row of a line of the table
- **THEN** loading throws a `GameContentException` that names the row's place, sub-place and monster

#### Scenario: Rows with broken stars are rejected

##### Example: rejected rows

| Row | Why |
| --- | --- |
| `minimumStars` 0 | below 1 |
| `minimumStars` 6 | above 5 |
| `minimumStars` 3 in a place whose area has two stars | the area never reaches three stars |
| the only row of a place has `minimumStars` 2 | the place has no monster at one star |
| a place has no row of its own and every global row has `minimumStars` 2 | the place has no monster at all at one star |
| the only row of its own of a place has `minimumStars` 2, and a global row has `minimumStars` 1 | the place has no monster of its own at one star, and a mercenary never meets a global monster |
| a monster with `money` 100000000 at `maximumLevel` 1 in an area whose last star has `levelBonus` 63 | money above 2147483647 at level 64 |

- **WHEN** the content has the row of a line of the table
- **THEN** loading throws a `GameContentException` that names the row's place, sub-place and monster

#### Scenario: A row without stars is a one-star row

- **WHEN** the content has a row with no `minimumStars`
- **THEN** the row loads with `minimumStars` 1

### Requirement: An encounter picks a monster and then its level

The monsters a character can meet SHALL be decided by the encounter rows instead of fields on the monster. Every fight SHALL use the stars selected for the area of the place where it happens (see the `region-liberation` capability); a row whose `minimumStars` is above those stars SHALL NOT count anywhere in this requirement, a global row being judged against the area of the place where the character or the mercenary is. Of the rows that count: for a character in a sub-place, the rows of that sub-place plus the global rows; for a character with no sub-place, the rows of every sub-place of the place plus the global rows; for a mercenary, the rows of every sub-place of the place without the global rows, because mercenaries SHALL NOT meet monsters of global rows. For a character with no sub-place and for a mercenary alike, a monster with several rows SHALL count once with a level range from the lowest `minimumLevel` to the highest `maximumLevel` of its rows. The encounter-rate roll, the eligibility of mission monsters, the fallback to the whole place when no monster qualifies, and the even pick among candidates SHALL stay as they were. After the monster is picked, an integer SHALL be drawn evenly from its level range; when the minimum equals the maximum no random number SHALL be drawn. The level the monster is met at SHALL be that integer plus the `levelBonus` of the selected star, and no random number SHALL be drawn for the bonus. The monster of the fight SHALL be the picked monster scaled to the level it is met at. At one star, with no row using `minimumStars`, the candidates, the levels and the random numbers consumed SHALL be the same as before stars existed.

#### Scenario: The level is drawn from the row's range

- **GIVEN** sub-place 1 of place 1 has one row, monster A at levels 3 to 5
- **WHEN** a character in that sub-place meets a monster 300 times
- **THEN** every monster met is A at level 3, 4 or 5, and each of the three levels occurs

#### Scenario: A fixed level draws nothing

- **GIVEN** every row has `minimumLevel` equal to `maximumLevel`
- **WHEN** a monster is picked
- **THEN** the pick consumes the same random numbers as it did before this capability existed

#### Scenario: A character with no sub-place merges the rows of a monster

- **GIVEN** place 1 has monster A in sub-place 1 at levels 1 to 2 and in sub-place 3 at levels 4 to 6, and monster B in sub-place 2 at level 3
- **WHEN** a mercenary fights in place 1
- **THEN** the candidates are A once, with levels 1 to 6, and B at level 3

#### Scenario: A global row is met everywhere

- **GIVEN** a row with `placeId` 0 for monster G at level 1
- **WHEN** a character stands in any sub-place of any place
- **THEN** G is among the monsters the character can meet
- **AND** a mercenary fighting in any place does not meet G

#### Scenario: The star bonus is added to the drawn level

- **GIVEN** sub-place 1 of place 1 has one row, monster A at levels 3 to 5, and the area of place 1 has a second star with `levelBonus` 12
- **WHEN** a character who selected two stars for that area meets a monster there 300 times
- **THEN** every monster met is A at level 15, 16 or 17, each of the three levels occurs, and the fights consume the same random numbers as at one star

#### Scenario: A row appears from its minimum stars

- **GIVEN** place 1 has monster A with no `minimumStars` and monster B with `minimumStars` 3, both with encounter rate 0
- **WHEN** a character meets monsters in place 1 at two stars and then at three stars
- **THEN** only A is met at two stars, and both A and B are met at three stars

#### Scenario: A mercenary follows the stars of its place

- **GIVEN** the character selected three stars for the area of place 1, whose third star has `levelBonus` 26, and a mercenary fights in place 1 where monster A has a row at level 2
- **WHEN** the mercenary's fights are settled
- **THEN** the mercenary meets A at level 28

### Requirement: An area multiplies the experience of its places

An area in `world.json` MAY have `experienceMultiplier`, a number greater than 0 and at most 100 that defaults to 1; loading SHALL fail naming the area when it is out of that range. The base experience of a fight SHALL be the monster's `experience` × the level multiplier of the level it was met at × the multiplier of the area of the place where the fight happens × the `experienceMultiplier` of the star selected for that area, rounded half away from zero once.

#### Scenario: A stronger area gives more

- **GIVEN** a monster with `experience` 100 met at level 1 in a place whose area has `experienceMultiplier` 1.5
- **WHEN** the character defeats it with no other multiplier active
- **THEN** the reward event has `experience` 150

#### Scenario: Level and area multiply together

- **GIVEN** a monster with `experience` 13 met at level 10 in a place whose area has `experienceMultiplier` 1.5
- **WHEN** the character defeats it with no other multiplier active
- **THEN** the reward event has `experience` 30 (13 × 1.5513 × 1.5 = 30.25)

#### Scenario: A star multiplies the experience

- **GIVEN** a monster with `experience` 100 whose row has level 1, in an area with no `experienceMultiplier` whose third star has `levelBonus` 26 and `experienceMultiplier` 1.4
- **WHEN** a character who selected three stars for that area defeats it with no other multiplier active
- **THEN** the monster is met at level 27 and the reward event has `experience` 498 (100 × 3.5557 × 1.4 = 497.79)

## ADDED Requirements

### Requirement: A drop can be limited to a range of monster levels

Every entry of a monster's `drops` and of a place's `drops` MAY have `minimumMonsterLevel` and `maximumMonsterLevel`, integers of at least 1; loading SHALL fail with a `GameContentException` naming the monster or the place when either is below 1 or when both are present and the minimum is above the maximum. After a won fight, an entry SHALL be skipped without drawing a random number when the level the monster was met at, star bonus included, is below its `minimumMonsterLevel` or above its `maximumMonsterLevel`; an absent bound SHALL NOT limit that side. The same rule SHALL apply to a mercenary's fights. Entries without either field SHALL be rolled exactly as before, consuming the same random numbers.

#### Scenario: Drops by the level the monster was met at

##### Example: a monster with three drops that always drop when rolled

| Entry | `minimumMonsterLevel` | `maximumMonsterLevel` | Met at level 5 | Met at level 17 | Met at level 40 |
| --- | --- | --- | --- | --- | --- |
| item A | (none) | 10 | drops | skipped | skipped |
| item B | 15 | (none) | skipped | drops | drops |
| item C | 15 | 30 | skipped | drops | skipped |

- **WHEN** a character defeats the monster met at the level of a column
- **THEN** the reward event's drops are the items marked "drops" in that column, in entry order

#### Scenario: The star bonus counts toward the level

- **GIVEN** a place drop with `minimumMonsterLevel` 15 that always drops when rolled, a monster whose row has level 3, and an area whose second star has `levelBonus` 12
- **WHEN** the character defeats the monster at one star and then at two stars
- **THEN** the item does not drop at one star and drops at two stars

#### Scenario: A skipped entry draws nothing

- **GIVEN** a monster whose first drop has `minimumMonsterLevel` 50 and whose second drop has no bounds
- **WHEN** the monster is defeated at level 1 with a seeded random source
- **THEN** the second drop is rolled with the same random number it would get if the first entry did not exist

#### Scenario: Broken bounds are rejected

##### Example: rejected entries

| Entry | Why |
| --- | --- |
| `minimumMonsterLevel` 0 | below 1 |
| `maximumMonsterLevel` 0 | below 1 |
| `minimumMonsterLevel` 20, `maximumMonsterLevel` 10 | minimum above maximum |

- **WHEN** a monster's or a place's `drops` has the entry of a line of the table
- **THEN** loading throws a `GameContentException` that names the monster or the place
