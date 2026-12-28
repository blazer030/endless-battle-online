## MODIFIED Requirements

### Requirement: Public monster data for the information page

`GET /api/public/info/monsters` SHALL return, without a token, everything the monster section of the information page (capability `info-page`) shows, as one object with `areas`, `places` and `monsters`. Every number in it SHALL be computed by the same domain rules the game uses when the monster is met (capabilities `monster-levels`, `monster-experience`, `monster-skills`, `equipment-drops`); the response SHALL NOT leave any of those rules for the client to apply.

`areas` SHALL list the public areas in content order, each with `id` and `name`. An area is public unless its content record has `published` set to false; an area without the field is public. The flag SHALL only decide what the public information data lists and SHALL NOT change where a character can travel, fight or liberate. `places` SHALL list the places of the public areas, ordered by area and then by the place's position in its area, each with `id`, `name`, `areaId`, `subPlaces` (the names of its sub-places), `stars` and `drops`. A place's `stars` SHALL have one entry per star level of its area, each with `stars`, `minimumLevel` and `maximumLevel` — the place's recommended levels plus that star level's level bonus. A place's `drops` SHALL list the place's own drops in content order, each with `itemId`, `itemName`, `denominator`, `minimumMonsterLevel` and `maximumMonsterLevel` (null when the drop has no such limit).

`monsters` SHALL list every monster that has an encounter row in a public place and no other monster, ordered by place and then by the number in the monster id. Each SHALL carry `id`, `name`, `element`, `elementName`, `rarity`, `placeId`, `subPlaces` (the names of the sub-places its encounter rows name; empty when a row covers the whole place or the rows together name every sub-place), `drops` and `stars`. A monster's `drops` SHALL list its own drops in content order, each with `itemId`, `itemName`, `denominator`, `minimumMonsterLevel` and `maximumMonsterLevel` (null when the drop has no such limit).

A `denominator` SHALL be the denominator the drop roll uses for a player's own battle: the drop's rarity times 0.9 rounded down, and 1 when that is below 1. The drop roll and this response SHALL take it from the same domain function.

A monster's `stars` SHALL have one entry per star level of its area at which the monster is met — from the lowest `minimumStars` of its encounter rows in that place up to the area's highest star level — each with `stars`, `minimumLevel`, `maximumLevel`, `minimum`, `maximum` and `skills`. The levels SHALL be the lowest and highest level of the monster's encounter rows that are met at that star level (rows whose `minimumStars` is not above it) plus the star level's level bonus. `minimum` and `maximum` SHALL each carry the monster at that level: `healthPoints`, `manaPoints`, `physicalDamage`, `magicDamage`, `physicalArmor`, `magicArmor`, `strength`, `intelligence`, `agility`, `spirit`, `experience` (for a defeat, including the area's and the star level's experience multipliers) and `money`. `skills` SHALL list the monster's skills in content order, each with `id`, `name`, `rate` (its activation rate), `level` (the skill level the monster uses at `minimumLevel`) and `rows` — the same information rows, each with `kind` and `text`, that the skill page gives for that skill at that level.

#### Scenario: Readable without a token

- **WHEN** a client without a token requests `GET /api/public/info/monsters`
- **THEN** the response is 200 with `areas`, `places` and `monsters`

#### Scenario: Unpublished areas are left out

- **GIVEN** content with the areas `central` and `hidden`, where `hidden` has `published` false, each with one place and one monster met there
- **WHEN** a client requests `GET /api/public/info/monsters`
- **THEN** `areas` holds only `central`, `places` holds only the place of `central`, and `monsters` holds only the monster met there

#### Scenario: An area without the flag is public

- **GIVEN** content with the areas `central` and `restricted`, neither with a `published` field, each with one place and one monster met there
- **WHEN** a client requests `GET /api/public/info/monsters`
- **THEN** `areas` holds both areas in content order and `monsters` holds both monsters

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





---

#### Scenario: A monster met from star level 3

- **GIVEN** an area with 5 star levels and a monster whose only encounter row in a public place has `minimumStars` 3
- **WHEN** the monster data is requested
- **THEN** the monster's `stars` has the entries of star levels 3, 4 and 5 and no other

#### Scenario: Rows that start at different star levels

- **GIVEN** an area whose star levels all have level bonus 0, and a monster with one encounter row at levels 2 to 4 with `minimumStars` 1 and another at levels 8 to 9 with `minimumStars` 2 in the same place
- **WHEN** the monster data is requested
- **THEN** the entry of star level 1 has levels 2 to 4 and the entry of star level 2 has levels 2 to 9

#### Scenario: An area with two star levels

- **GIVEN** a public area with 2 star levels
- **WHEN** the monster data is requested
- **THEN** every place and every monster of that area has at most the entries of star levels 1 and 2

#### Scenario: A place drop with a level limit

- **GIVEN** a public place that lists a drop limited to monster levels 10 and above
- **WHEN** the monster data is requested
- **THEN** that drop has `minimumMonsterLevel` 10 and `maximumMonsterLevel` null

### Requirement: Public item data for the information page

`GET /api/public/info/items` SHALL return, without a token, an object with `items`: the public items, ordered by category (weapon, head, body, hand, foot, accessory, consumable, stone, refine stone, material, medal, key) and then by content order, with everything the item section of the information page (capability `info-page`) shows.

An item is obtainable when any of the following holds, applied repeatedly until nothing more is added: the shop sells it; a place of a public area lists it as a drop or a monster met in a public place drops it; it is the result of a content recipe; it is the result of an honour exchange; it is a stone with a box class of 1 or more and some stone box is obtainable; it is a refine stone and a refine box whose amount equals its level is obtainable; or it is the result of a derived refine-stone recipe whose materials are all obtainable. The public items SHALL be the obtainable items, the materials of content recipes and the costs of honour exchanges, and no other item. Public areas are those of capability `public-game-data` requirement "Public monster data for the information page".

Each item SHALL carry `id`, `name`, `category`, `price`, `sellPrice` (what the shop pays for one, null when the shop does not buy it), `bonus`, `requires`, `holes`, `refineMax`, `supplyHealthPoints`, `supplyManaPoints`, `consumable`, `amount`, `elixir`, `stone`, `refineLevel`, `refineRanges`, `eggPlaceName` and `weaponSkill` (null, or `skillId`, `name`, `level`, `rate` and the information `rows` of that skill at that level), with the same meaning these fields have in the signed-in item responses.

Each item SHALL carry `sources`: `shop` (`level` and `price`, null when the shop does not sell it); `monsterDrops`, one entry per public monster that drops it with `monsterId`, `monsterName`, `placeName` and `denominator`, from the lowest denominator to the highest; `placeDrops`, one entry per public place that lists it with `placeId`, `placeName`, `areaId`, `areaName` and `denominator`, from the lowest denominator to the highest; `recipes`, the recipes that make it — content recipes first, then derived refine-stone recipes whose materials are all obtainable — each with `id`, `resultQuantity`, `successRate`, `cost`, `materials` (`itemId` and `quantity`) and `requiredMissionTitle` (the title of the mission the recipe requires, null when it requires none or is a derived recipe); `honour`, the honour exchanges that give it, each with `quantity` and `cost` (`itemId` and `quantity`); `boxes`, the `itemId` of each obtainable box that can give it; and `unreleasedDrop`, true only when every other source is empty and a place or monster outside the public areas drops it. A `denominator` SHALL be the one defined for the monster data.

Each item SHALL carry `usedIn`: the ids of the public items that a recipe makes from it, without repeats, in content order.

#### Scenario: Readable without a token

- **WHEN** a client without a token requests `GET /api/public/info/items`
- **THEN** the response is 200 with `items`

#### Scenario: Which items are public

- **GIVEN** content with the items of the example and nothing else that gives them
- **WHEN** a client requests `GET /api/public/info/items`
- **THEN** each item is listed or left out as in the example

##### Example: public or not

| Item | In the content | Listed |
| --- | --- | --- |
| 木刀 | sold by the shop | yes |
| 獸皮 | dropped by a monster met in a public place | yes |
| 祕境之牙 | dropped only by a monster met in an area whose `published` is false | no |
| 鐵劍 | result of a content recipe from 鐵礦 | yes |
| 鐵礦 | material of that recipe, no source of its own | yes |
| 勳章劍 | result of an honour exchange costing 銅勳章 | yes |
| 銅勳章 | cost of that exchange, no source of its own | yes |
| 古老之盾 | no source, not a material, not a cost | no |

#### Scenario: Boxes and derived recipes

- **GIVEN** a refine box of amount 1 sold by the shop, a refine stone 白精鍊石LV1 of level 1 and 白精鍊石LV2 of the same kind at level 2, neither with any other source, and a refine stone 黑精鍊石LV2 of another kind with no level 1 stone
- **WHEN** a client requests `GET /api/public/info/items`
- **THEN** 白精鍊石LV1 is listed with the box in `sources.boxes`, 白精鍊石LV2 is listed with a recipe of two 白精鍊石LV1 at success rate 100 and cost 0, and 黑精鍊石LV2 is not listed

#### Scenario: Sources of an item

- **GIVEN** an item sold by the shop at shop level 3 for 200, listed as a drop of rarity 112 by a public place 中央平原 of 中央大陸, and dropped at rarity 4 by 史萊姆 met in 中央平原
- **WHEN** a client requests `GET /api/public/info/items`
- **THEN** the item has `price` 200, `sellPrice` 100, `sources.shop` with level 3 and price 200, one `placeDrops` entry for 中央平原 of 中央大陸 with denominator 100, one `monsterDrops` entry for 史萊姆 at 中央平原 with denominator 3, and `unreleasedDrop` false

#### Scenario: An item that only unreleased places drop

- **GIVEN** an item that is the material of a content recipe and is dropped only by a monster met in an area whose `published` is false
- **WHEN** a client requests `GET /api/public/info/items`
- **THEN** the item is listed with empty `monsterDrops` and `placeDrops` and `unreleasedDrop` true

#### Scenario: A medal has no sell price

- **GIVEN** a public item of category medal
- **WHEN** a client requests `GET /api/public/info/items`
- **THEN** its `sellPrice` is null

#### Scenario: What an item is used for

- **GIVEN** 鐵礦, which is a material of the recipes of 鐵劍 and 鐵盾, both public
- **WHEN** a client requests `GET /api/public/info/items`
- **THEN** the `usedIn` of 鐵礦 holds the ids of 鐵劍 and 鐵盾

#### Scenario: A weapon skill carries its rows

- **GIVEN** a public weapon with a weapon skill at level 2 and rate 10
- **WHEN** a client requests `GET /api/public/info/items`
- **THEN** its `weaponSkill` has that level and rate, the skill's name, and the rows the skill page gives for that skill at level 2





---

#### Scenario: A recipe that requires a mission

- **GIVEN** a content recipe that requires the mission titled 鐵匠的請託 and another that requires none
- **WHEN** the item data is requested
- **THEN** the first recipe has `requiredMissionTitle` 鐵匠的請託 and the second has null

### Requirement: Public rule data for the information page

`GET /api/public/info/guide` SHALL return, without a token, the numbers of the guide section of the information page (capability `info-page`) that come from the game content:

- `areaStars`: one entry per public area in content order (public as defined for the monster data) with `areaId`, `areaName` and `stars`, one entry per star level with `stars`, `levelBonus`, `experienceMultiplier` (the star level's own multiplier, not multiplied by the area's) and `liberationKills` — the total number of kills its liberation mission asks for, null for a star level without one;
- `inn`: `seconds`, how long one stay lasts, and `rooms` in content order, each with `name`, `kind`, `multiplier` and `pricePerLevel` — the inn's price per level times the room's price rate;
- `mercenaries`: every mercenary in content order with `name`, `fights`, `experiencePercent`, `moneyPercent`, `dropPercent` and `deathCost`;
- `proficiencyLevelTotals`: the cumulative proficiency needed for each of the five proficiency levels when every job has the same level costs, and null otherwise.

#### Scenario: Readable without a token

- **WHEN** a client without a token requests `GET /api/public/info/guide`
- **THEN** the response is 200 with `areaStars`, `inn`, `mercenaries` and `proficiencyLevelTotals`

#### Scenario: Star levels of the public areas

- **GIVEN** content with the areas `central` and `hidden`, where `hidden` has `published` false and the star levels of `central` are level bonus 0 with experience multiplier 1 and no liberation, and level bonus 12 with experience multiplier 1.2 and a liberation mission of 30 kills of one monster and 5 of another, and `central` itself has an experience multiplier of 2
- **WHEN** a client requests `GET /api/public/info/guide`
- **THEN** `areaStars` has one entry, for `central`, whose stars are `{ stars: 1, levelBonus: 0, experienceMultiplier: 1, liberationKills: null }` and `{ stars: 2, levelBonus: 12, experienceMultiplier: 1.2, liberationKills: 35 }`

#### Scenario: Inn rooms carry the price per level

- **GIVEN** an inn whose stay lasts 28800 seconds and whose price per level is 50, with a room 學徒閣樓 of kind experience, multiplier 1.1 and price rate 2 and a room 鬥士通鋪 of kind attack, multiplier 1.05 and price rate 1
- **WHEN** a client requests `GET /api/public/info/guide`
- **THEN** `inn.seconds` is 28800 and the rooms carry `pricePerLevel` 100 and 50 in that order

#### Scenario: Mercenaries

- **GIVEN** a mercenary F級傭兵 with 850 fights, experience 65, money 30, drops 30 and a death cost of 5
- **WHEN** a client requests `GET /api/public/info/guide`
- **THEN** `mercenaries` holds F級傭兵 with those six values

#### Scenario: Proficiency totals

- **WHEN** a client requests `GET /api/public/info/guide` for the job contents of the example
- **THEN** `proficiencyLevelTotals` is as in the example

##### Example: totals from level costs

| Level costs of the jobs | proficiencyLevelTotals |
| --- | --- |
| every job 100, 200, 400, 800, 1600 | 100, 300, 700, 1500, 3100 |
| one job 100, 200, 400, 800, 1600 and another 100, 200, 400, 800, 2000 | null |
