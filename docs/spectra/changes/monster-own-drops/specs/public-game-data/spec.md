## MODIFIED Requirements

### Requirement: Public item data for the information page

`GET /api/public/info/items` SHALL return, without a token, an object with `items`: the public items, ordered by category (weapon, head, body, hand, foot, accessory, consumable, stone, refine stone, material, medal, key) and then by content order, with everything the item section of the information page (capability `info-page`) shows.

An item is obtainable when any of the following holds, applied repeatedly until nothing more is added: the shop sells it; a place of a public area lists it as a drop or a monster met in a public place drops it; it is the result of a content recipe; it is the result of an honour exchange; it is a stone with a box class of 1 or more and some stone box is obtainable; it is a refine stone and a refine box whose amount equals its level is obtainable; or it is the result of a derived refine-stone recipe whose materials are all obtainable. The public items SHALL be the obtainable items, the materials of content recipes and the costs of honour exchanges, and no other item. Public areas are those of capability `public-game-data` requirement "Public monster data for the information page".

Each item SHALL carry `id`, `name`, `category`, `price`, `sellPrice` (what the shop pays for one, null when the shop does not buy it), `bonus`, `requires`, `holes`, `refineMax`, `supplyHealthPoints`, `supplyManaPoints`, `consumable`, `amount`, `elixir`, `stone`, `refineLevel`, `refineRanges`, `eggPlaceName` and `weaponSkill` (null, or `skillId`, `name`, `level`, `rate` and the information `rows` of that skill at that level), with the same meaning these fields have in the signed-in item responses.

Each item SHALL carry `sources`: `shop` (`level` and `price`, null when the shop does not sell it); `monsterDrops`, one entry per public monster that drops it with `monsterId`, `monsterName`, `placeName`, `starLevels` and `chances`; `placeDrops`, one entry per public place that lists it with `placeId`, `placeName`, `areaId`, `areaName`, `starLevels` and `chances`; `recipes`, the recipes that make it — content recipes first, then derived refine-stone recipes whose materials are all obtainable — each with `id`, `resultQuantity`, `successRate`, `cost`, `materials` (`itemId` and `quantity`) and `requiredMissionTitle` (the title of the mission the recipe requires, null when it requires none or is a derived recipe); `honour`, the honour exchanges that give it, each with `quantity` and `cost` (`itemId` and `quantity`); `boxes`, the `itemId` of each obtainable box that can give it; and `unreleasedDrop`, true only when every other source is empty and a place or monster outside the public areas drops it. A `denominator` SHALL be the one defined for the monster data.

`starLevels` SHALL be the number of star levels of the area. `chances` SHALL have one entry, with `stars` and `denominator`, for each star level at which the source can give the item, from the lowest star to the highest. A monster gives an item at a star level when it is met there and the monster level range of one of its drops of the item touches the levels it is met at; a place does when the range of one of its drops of the item touches the levels at which any monster is met in the place at that star level. The place's recommended levels SHALL NOT decide it. When several drops of the item qualify at one star level, `denominator` SHALL be the lowest of theirs. A source that gives the item at no star level SHALL NOT be listed. `monsterDrops` and `placeDrops` SHALL each be ordered by the lowest `denominator` among the entry's `chances`, lowest first, and then as in the monster data.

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
- **THEN** the item has `price` 200, `sellPrice` 100, `sources.shop` with level 3 and price 200, one `placeDrops` entry for 中央平原 of 中央大陸 with denominator 100 at every star level, one `monsterDrops` entry for 史萊姆 at 中央平原 with denominator 3 at every star level, and `unreleasedDrop` false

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

#### Scenario: Chances that differ by star

- **GIVEN** an area with star level bonuses 0, 12 and 26, a place recommended for levels 31 to 35 whose only monster is met there at levels 1 to 5
- **WHEN** a client requests `GET /api/public/info/items`
- **THEN** each source has `starLevels` 3 and the `chances` of the example

##### Example: drops and chances

| Source | Drops of the item | `chances` as star: denominator |
| --- | --- | --- |
| monster | `dropRarity` 28 up to level 12; 23 for levels 13 to 26; 17 from level 27 | 1: 25, 2: 20, 3: 15 |
| place | `dropRarity` 223 from level 27 | 3: 200 |
| place | `dropRarity` 112 without limits | 1: 100, 2: 100, 3: 100 |
| monster | `dropRarity` 28 without limits; 12 from level 13 | 1: 25, 2: 10, 3: 10 |
| monster | `dropRarity` 28 from level 90 | the monster is not listed |
