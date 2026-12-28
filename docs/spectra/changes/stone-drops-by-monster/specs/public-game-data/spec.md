## MODIFIED Requirements

### Requirement: Public item data for the information page

`GET /api/public/info/items` SHALL return, without a token, an object with `items`: the public items, ordered by category (weapon, head, body, hand, foot, accessory, consumable, stone, refine stone, material, medal, key) and then by content order, with everything the item section of the information page (capability `info-page`) shows.

An item is obtainable when any of the following holds, applied repeatedly until nothing more is added: the shop sells it; a place of a public area lists it as a drop or a monster met in a public place drops it; it is the result of a content recipe; it is the result of an honour exchange; it is a stone with a box class of 1 or more and some stone box is obtainable; it is a refine stone and a refine box whose amount equals its level is obtainable; or it is the result of a derived refine-stone recipe whose materials are all obtainable. The public items SHALL be the obtainable items, the materials of content recipes and the costs of honour exchanges, and no other item. Public areas are those of capability `public-game-data` requirement "Public monster data for the information page".

Each item SHALL carry `id`, `name`, `category`, `price`, `sellPrice` (what the shop pays for one, null when the shop does not buy it), `bonus`, `requires`, `holes`, `refineMax`, `supplyHealthPoints`, `supplyManaPoints`, `consumable`, `amount`, `elixir`, `stone`, `refineLevel`, `refineRanges`, `eggPlaceName` and `weaponSkill` (null, or `skillId`, `name`, `level`, `rate` and the information `rows` of that skill at that level), with the same meaning these fields have in the signed-in item responses.

Each item SHALL carry `sources`: `shop` (`level` and `price`, null when the shop does not sell it); `monsterDrops`, one entry per public monster and per chance at which it drops the item, with `monsterId`, `monsterName`, `placeName`, `denominator` and `stars`, ordered by monster in content order and then by the first star; `placeDrops`, one entry per public place that lists it with `placeId`, `placeName`, `areaId`, `areaName` and `denominator`, from the lowest denominator to the highest; `recipes`, the recipes that make it — content recipes first, then derived refine-stone recipes whose materials are all obtainable — each with `id`, `resultQuantity`, `successRate`, `cost`, `materials` (`itemId` and `quantity`) and `requiredMissionTitle` (the title of the mission the recipe requires, null when it requires none or is a derived recipe); `honour`, the honour exchanges that give it, each with `quantity` and `cost` (`itemId` and `quantity`); `boxes`, the `itemId` of each obtainable box that can give it; and `unreleasedDrop`, true only when every other source is empty and a place or monster outside the public areas drops it. A `denominator` SHALL be the one defined for the monster data. The `stars` of a `monsterDrops` entry SHALL be the stars of the monster's area, ascending, at which the monster's drops at that star (capability `monster-star-settings`) include a drop of that item with that denominator whose monster level range admits some level the monster is met at at that star; a drop without a range admits every level. When the entry holds at every star of the area, `stars` SHALL be null. Drops of one monster with the same item and the same denominator SHALL be one entry with their stars together, and a drop that holds at no star SHALL give no entry.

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
- **THEN** the item has `price` 200, `sellPrice` 100, `sources.shop` with level 3 and price 200, one `placeDrops` entry for 中央平原 of 中央大陸 with denominator 100, one `monsterDrops` entry for 史萊姆 at 中央平原 with denominator 3 and `stars` null, and `unreleasedDrop` false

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

#### Scenario: A drop that changes with the star is listed once per chance

- **GIVEN** an area whose stars add 0, 12, 26, 43 and 63 levels, a monster 史萊姆 met at levels 1 to 2 at one star, and its star entries: 紫精鍊石LV1 with denominator 400 at star 1 and with denominator 300 at star 2, and other stones at stars 3 to 5
- **WHEN** a client requests `GET /api/public/info/items`
- **THEN** 紫精鍊石LV1 has two `monsterDrops` entries for 史萊姆: denominator 400 with stars 1, then denominator 300 with stars 2

