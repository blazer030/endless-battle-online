## Purpose

Region liberation gives every area of the world one to five stars. A character liberates higher stars through missions and selects, per area, how many stars to fight at; more stars raise the monster levels and the experience of that area, so a finished area stays worth returning to.

## ADDED Requirements

### Requirement: An area defines its stars

An area in `world.json` MAY have `stars`, a list of one to five entries in order from the first star, each with `levelBonus` (an integer) and `experienceMultiplier` (a number). The number of entries SHALL be the number of stars of the area. An area without `stars` SHALL have exactly one star with `levelBonus` 0 and `experienceMultiplier` 1. Loading SHALL fail with a `GameContentException` naming the area when the list is empty or longer than five, when the first entry is not `levelBonus` 0 with `experienceMultiplier` 1, when a `levelBonus` is below 0, above 200 or lower than the entry before it, or when an `experienceMultiplier` is not greater than 0 or is above 100.

#### Scenario: An area with five stars

- **GIVEN** an area whose `stars` are (0, 1), (12, 1.2), (26, 1.4), (43, 1.7), (63, 2) as (`levelBonus`, `experienceMultiplier`)
- **WHEN** the content is loaded
- **THEN** the area has five stars and its third star has `levelBonus` 26 and `experienceMultiplier` 1.4

#### Scenario: An area without stars has one

- **WHEN** the content has an area with no `stars`
- **THEN** the area has one star with `levelBonus` 0 and `experienceMultiplier` 1

#### Scenario: Broken stars are rejected

##### Example: rejected lists

| `stars` as (`levelBonus`, `experienceMultiplier`) | Why |
| --- | --- |
| empty list | no star |
| six entries | more than five |
| (5, 1), (12, 1.2) | the first star has a level bonus |
| (0, 1.5) | the first star has a multiplier |
| (0, 1), (-1, 1.2) | level bonus below 0 |
| (0, 1), (201, 1.2) | level bonus above 200 |
| (0, 1), (12, 1.2), (10, 1.4) | level bonus lower than the star before |
| (0, 1), (12, 0) | multiplier not greater than 0 |
| (0, 1), (12, 101) | multiplier above 100 |

- **WHEN** an area has the list of a line of the table
- **THEN** loading throws a `GameContentException` that names the area

### Requirement: A character has liberated and selected stars for each area

For every area a character SHALL have a number of liberated stars and a number of selected stars, stored per character and area in the database; a character with nothing stored for an area SHALL have 1 liberated star and 1 selected star there. When they are read, the liberated stars SHALL be limited to the number of stars the area has in the content and the selected stars SHALL be limited to the liberated stars, without rewriting what is stored. An area that no longer exists in the content SHALL be ignored.

#### Scenario: A new character starts at one star

- **WHEN** a character is created and the world is read
- **THEN** every area reports 1 liberated star and 1 selected star

#### Scenario: Stored stars above the content are limited

##### Example: stored values read against the content

| Stored liberated | Stored selected | Stars of the area in the content | Liberated read | Selected read |
| --- | --- | --- | --- | --- |
| 4 | 3 | 5 | 4 | 3 |
| 4 | 4 | 2 | 2 | 2 |
| 5 | 3 | 1 | 1 | 1 |

- **WHEN** the character's stars for the area are read with the content of a row
- **THEN** the liberated and selected stars are as in the row

### Requirement: Changing the selected stars settles first

`PUT /api/world/areas/{areaId}/stars` with `{ "stars": N }` SHALL change the selected stars of that area for the character. It SHALL check in this order and fail with HTTP 400 and the first failing reason code, changing nothing: `AREA_UNKNOWN` (the content has no such area), `STARS_OUT_OF_RANGE` (N is missing, below 1 or above the number of stars of the area), `STARS_NOT_LIBERATED` (N is above the character's liberated stars for the area). On success it SHALL first settle the time up to the request exactly as moving to another place does (see the `adventure-screen` capability, "Map and moving", and `adventure-catch-up`), with the stars selected before the request, then store N, in one unit with the character's version check; a concurrent change of the character SHALL give HTTP 409 with `CONCURRENT_UPDATE` and change nothing. The response SHALL have the same fields as the response of moving: the settled character, `waitSecondsLeft` and `waitEvent`. Selecting the stars already selected SHALL succeed in the same way. The request SHALL be accepted whether or not the character is in that area.

#### Scenario: Time before the change is settled at the old stars

- **GIVEN** a character in an area at one star whose settled time is 30 minutes ago, and the area's second star has `levelBonus` 12
- **WHEN** the player selects two stars for that area and 10 minutes later the adventure is settled
- **THEN** every fight of the first 30 minutes met its monster at the level of its row, and every fight after the change met it 12 levels higher

#### Scenario: Lowering the stars again

- **GIVEN** a character with 3 liberated stars and 3 selected stars in an area
- **WHEN** the player selects one star for that area
- **THEN** the request succeeds, the area reports 3 liberated stars and 1 selected star, and the next monster met there is at the level of its row

#### Scenario: Requests that are refused

##### Example: an area with five stars and a character with 2 liberated stars there

| Request | Result |
| --- | --- |
| area id `nowhere`, stars 1 | 400 `AREA_UNKNOWN` |
| stars 0 | 400 `STARS_OUT_OF_RANGE` |
| stars 6 | 400 `STARS_OUT_OF_RANGE` |
| no `stars` field | 400 `STARS_OUT_OF_RANGE` |
| stars 3 | 400 `STARS_NOT_LIBERATED` |
| stars 2 | 200 |

- **WHEN** the player sends the request of a row
- **THEN** the response is as in the row, and after a refused request the selected stars are unchanged

### Requirement: The selected stars apply to every fight in the area

The stars of a fight SHALL be the stars the character has selected, at the time the fight is settled, for the area of the place where the fight happens. This SHALL hold for the character's fights opened by `POST /api/adventure/advance`, for fights settled at the idle pace by `POST /api/adventure/advance` and `POST /api/adventure/offline`, and for the fights of a mercenary in the place of its contract. The selected stars of other areas SHALL have no effect on the fight. What the stars change SHALL be only what the `monster-levels` capability states: which encounter rows count, the level the monster is met at, the experience multiplier, and through the level the drops that are limited by monster level.

#### Scenario: Time away uses the stars selected when leaving

- **GIVEN** a character who selected two stars for the area it is in, whose second star has `levelBonus` 12, and then closed the game for 3 hours
- **WHEN** the player enters the adventure and `POST /api/adventure/offline` settles the time away
- **THEN** every fight of those 3 hours met its monster 12 levels above the level drawn from its row

#### Scenario: Another area's stars do not matter

- **GIVEN** a character with three stars selected for area A and one star selected for area B
- **WHEN** the character fights in a place of area B
- **THEN** every monster is met at the level drawn from its row and the experience has no star multiplier

### Requirement: The world reports the stars of each area

Every area returned by `GET /api/world` SHALL have `stars` with `selected` and `unlocked` (the character's selected and liberated stars for the area as read against the content) and `levels`, one entry per star of the area in order with `stars` (1 for the first), `levelBonus` and `experienceMultiplier`.

#### Scenario: An area with five stars and two liberated

- **GIVEN** an area whose `stars` are (0, 1), (12, 1.2), (26, 1.4), (43, 1.7), (63, 2) and a character with 2 liberated stars and 1 selected star there
- **WHEN** the player requests `GET /api/world`
- **THEN** the area's `stars` has `selected` 1, `unlocked` 2 and five `levels`, the second being `stars` 2, `levelBonus` 12, `experienceMultiplier` 1.2

#### Scenario: An area with one star

- **WHEN** the player requests `GET /api/world` with an area that has no `stars` in the content
- **THEN** that area's `stars` has `selected` 1, `unlocked` 1 and one `levels` entry with `levelBonus` 0 and `experienceMultiplier` 1

### Requirement: The recommended levels of a place follow the selected stars

The recommended level range `GET /api/world` returns for a place SHALL be the place's `recommended` range from the content with the `levelBonus` of the star selected for the place's area added to both ends, and the place's recommendation label SHALL compare the character's level with that shifted range. The rule SHALL live in the Domain layer. The content SHALL NOT carry a recommended range per star.

#### Scenario: Recommended range and label by stars

##### Example: a place with `recommended` 1 to 5 in an area whose stars have level bonuses 0, 12 and 26

| Selected stars | Character level | `recommended` | `recommendation` |
| --- | --- | --- | --- |
| 1 | 3 | 1 to 5 | `Recommended` |
| 1 | 20 | 1 to 5 | `TooEasy` |
| 2 | 3 | 13 to 17 | `TooHard` |
| 2 | 15 | 13 to 17 | `Recommended` |
| 3 | 20 | 27 to 31 | `TooHard` |
| 3 | 40 | 27 to 31 | `TooEasy` |

- **WHEN** the player requests `GET /api/world` with the stars and level of a row
- **THEN** the place has the `recommended` range and the `recommendation` of the row

### Requirement: The balance report fights at one star

The balance report SHALL fight every place at one star whatever the content's `stars` are: its monsters SHALL be met at the levels the `monster-levels` capability gives without a level bonus, its experience SHALL have no star multiplier, encounter rows with `minimumStars` above 1 SHALL NOT be fought, and the reference character's level SHALL come from the place's `recommended` range of the content.

#### Scenario: Stars in the content do not change the report

- **GIVEN** content for which the report was produced, to which `stars` with level bonuses 0 and 12 are added on every area and one encounter row is given `minimumStars` 2
- **WHEN** the report is produced again
- **THEN** every matchup of every row without `minimumStars` is the same as before, and the row with `minimumStars` 2 has no matchup

### Requirement: The official content carries draft stars and demonstration liberation missions

Every area of the official `world.json` SHALL have five stars with level bonuses 0, 12, 26, 43 and 63 and experience multipliers 1, 1.2, 1.4, 1.7 and 2. The official `missions.json` SHALL have exactly one liberation mission (see the `missions` capability, "A mission can liberate a star of an area") for each area and each of its stars 2 to 5, twenty in all, each a regular mission whose only objective is 30 kills of one monster that can be met at one star in the first place of the area's `placeIds`. The official `encounters.json` and `monsters.json` SHALL NOT use `minimumStars`, `minimumMonsterLevel` or `maximumMonsterLevel`.

#### Scenario: Stars and missions of the official content

- **WHEN** the official content is loaded
- **THEN** each of the five areas has five stars with the level bonuses 0, 12, 26, 43, 63, and for each area there are four liberation missions, one for each of the stars 2, 3, 4 and 5

#### Scenario: Every demonstration mission can be finished at one star

- **WHEN** the kill target of each liberation mission of the official content is looked up in the encounter rows
- **THEN** it has a row with `minimumStars` 1 in the first place of that mission's area and belongs to no other mission
