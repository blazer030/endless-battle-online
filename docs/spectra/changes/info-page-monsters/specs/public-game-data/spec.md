## ADDED Requirements

### Requirement: Public monster data for the information page

`GET /api/public/info/monsters` SHALL return, without a token, everything the monster section of the information page (capability `info-page`) shows, as one object with `areas`, `places` and `monsters`. Every number in it SHALL be computed by the same domain rules the game uses when the monster is met (capabilities `monster-levels`, `monster-experience`, `monster-skills`, `equipment-drops`); the response SHALL NOT leave any of those rules for the client to apply.

`areas` SHALL list the public areas in content order, each with `id` and `name`. An area is public unless its id is in the set of unpublished areas, which holds `restricted`. `places` SHALL list the places of the public areas, ordered by area and then by the place's position in its area, each with `id`, `name`, `areaId`, `subPlaces` (the names of its sub-places), `stars` and `drops`. A place's `stars` SHALL have one entry per star level of its area, each with `stars`, `minimumLevel` and `maximumLevel` — the place's recommended levels plus that star level's level bonus. A place's `drops` SHALL list the place's own drops in content order, each with `itemId`, `itemName` and `denominator`.

`monsters` SHALL list every monster that has an encounter row in a public place and no other monster, ordered by place and then by the number in the monster id. Each SHALL carry `id`, `name`, `element`, `elementName`, `rarity`, `placeId`, `subPlaces` (the names of the sub-places its encounter rows name; empty when a row covers the whole place or the rows together name every sub-place), `drops` and `stars`. A monster's `drops` SHALL list its own drops in content order, each with `itemId`, `itemName`, `denominator`, `minimumMonsterLevel` and `maximumMonsterLevel` (null when the drop has no such limit).

A `denominator` SHALL be the denominator the drop roll uses for a player's own battle: the drop's rarity times 0.9 rounded down, and 1 when that is below 1. The drop roll and this response SHALL take it from the same domain function.

A monster's `stars` SHALL have one entry per star level of its area, each with `stars`, `minimumLevel`, `maximumLevel`, `minimum`, `maximum` and `skills`. The levels SHALL be the lowest and highest level of the monster's encounter rows plus the star level's level bonus. `minimum` and `maximum` SHALL each carry the monster at that level: `healthPoints`, `manaPoints`, `physicalDamage`, `magicDamage`, `physicalArmor`, `magicArmor`, `strength`, `intelligence`, `agility`, `spirit`, `experience` (for a defeat, including the area's and the star level's experience multipliers) and `money`. `skills` SHALL list the monster's skills in content order, each with `id`, `name`, `rate` (its activation rate), `level` (the skill level the monster uses at `minimumLevel`) and `rows` — the same information rows, each with `kind` and `text`, that the skill page gives for that skill at that level.

#### Scenario: Readable without a token

- **WHEN** a client without a token requests `GET /api/public/info/monsters`
- **THEN** the response is 200 with `areas`, `places` and `monsters`

#### Scenario: Unpublished areas are left out

- **GIVEN** content with the areas `central` and `restricted`, each with one place and one monster met there
- **WHEN** a client requests `GET /api/public/info/monsters`
- **THEN** `areas` holds only `central`, `places` holds only the place of `central`, and `monsters` holds only the monster met there

#### Scenario: A monster that is met nowhere is left out

- **GIVEN** content with a monster that no encounter row names
- **WHEN** a client requests `GET /api/public/info/monsters`
- **THEN** `monsters` does not contain it

#### Scenario: Levels and numbers per star level

- **GIVEN** an area with an experience multiplier of 1 whose star levels are level bonus 0 with experience multiplier 1 and level bonus 12 with experience multiplier 1.2, and a monster with 100 health points, 50 experience and 20 money at level 1 whose encounter rows in a place of that area span levels 3 to 4
- **WHEN** a client requests `GET /api/public/info/monsters`
- **THEN** the monster's `stars` are as in the example

##### Example: the monster at each star level

| stars | minimumLevel | maximumLevel | minimum.healthPoints | maximum.healthPoints | minimum.experience | maximum.experience | minimum.money | maximum.money |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 3 | 4 | 110 | 116 | 55 | 58 | 22 | 23 |
| 2 | 15 | 16 | 198 | 208 | 119 | 125 | 40 | 42 |

#### Scenario: Encounter rows are merged

- **GIVEN** a monster with one encounter row for sub-place 1 at levels 1 to 2 and another for sub-place 2 at levels 2 to 3, in a place with three sub-places named 甲, 乙 and 丙
- **WHEN** a client requests `GET /api/public/info/monsters`
- **THEN** the monster's first star level has `minimumLevel` 1 and `maximumLevel` 3, and its `subPlaces` are 甲 and 乙

#### Scenario: A monster met in the whole place names no sub-place

- **GIVEN** a monster whose encounter row names no sub-place
- **WHEN** a client requests `GET /api/public/info/monsters`
- **THEN** its `subPlaces` is empty

#### Scenario: Skill level follows the monster's level

- **GIVEN** the area of the earlier scenario, and a monster met at levels 3 to 4 with a skill configured at level 1 and an activation rate of 15, whose skill has at least two levels
- **WHEN** a client requests `GET /api/public/info/monsters`
- **THEN** the skill has `rate` 15 at both star levels, `level` 1 with the rows of level 1 at star level 1, and `level` 2 with the rows of level 2 at star level 2

#### Scenario: Drop denominators

- **WHEN** a client requests `GET /api/public/info/monsters` for content whose drops have the rarities in the example
- **THEN** each drop carries the denominator in the example and the item's name

##### Example: rarity to denominator

| dropRarity | denominator |
| --- | --- |
| 1 | 1 |
| 4 | 3 |
| 112 | 100 |
| 1440 | 1296 |

#### Scenario: Place drops are listed with the place

- **GIVEN** a place with a drop of item 甲 at rarity 112 and a monster met there with a drop of item 乙 at rarity 4
- **WHEN** a client requests `GET /api/public/info/monsters`
- **THEN** the place's `drops` holds 甲 with denominator 100 and the monster's `drops` holds only 乙 with denominator 3

#### Scenario: The job data is unchanged

- **WHEN** a client requests `GET /api/public/info/jobs`
- **THEN** the response is the same as before this endpoint existed
