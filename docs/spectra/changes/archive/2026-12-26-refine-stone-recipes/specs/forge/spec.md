## ADDED Requirements

### Requirement: Refine stone recipes

The content SHALL be able to declare, for a refine stone kind, the kinds it is combined from: a combination with `resultKind` and `materialKinds`. From the refine stones and the combinations of the content, the rules SHALL derive the refine stone recipes; they are not written one by one in the content.

- A merge recipe SHALL exist for every refine stone of level 2 or above whose kind also has a stone one level lower: its result is 1 of that stone, its materials are 2 of the same-kind stone one level lower, its success rate is 100 and its cost is 0. Its id SHALL be `stone-merge-` followed by the result item's id.
- A combination recipe SHALL exist for every refine stone whose kind has a combination: its result is 1 of that stone, its materials are 1 stone of each material kind at the result's level, in the order the combination lists the kinds; its success rate SHALL follow the number of material kinds (2 → 90, 3 → 80, 4 → 70, 5 → 60) and its cost SHALL be 100 × the result's level. Its id SHALL be `stone-combine-` followed by the result item's id.

A refine stone recipe SHALL have no required mission. The refine stone recipes SHALL be ordered by the result's level ascending, then by the result's kind ascending, with a stone's merge recipe before its combination recipe.

Loading the content SHALL fail when a combination's `resultKind` has no refine stone, when a kind has more than one combination, when `materialKinds` holds fewer than 2 or more than 5 kinds, repeats a kind or contains the `resultKind`, when a material kind has no stone at a level at which the result kind has one, or when a recipe of the content has an id starting with `stone-merge-` or `stone-combine-`.

#### Scenario: Recipes derived from two levels of three kinds

- **WHEN** the refine stone recipes of the example content are derived
- **THEN** they are the rows of the example, in that order

##### Example: kinds 1 and 6 combined into kind 8

- **GIVEN** refine stones `white-1`, `white-2` (kind 1, levels 1 and 2), `yellow-1`, `yellow-2` (kind 6), `sun-1`, `sun-2` (kind 8), and a combination with `resultKind` 8 and `materialKinds` [1, 6]

| Order | Id | Result | Materials | Success rate | Cost |
| --- | --- | --- | --- | --- | --- |
| 1 | `stone-combine-sun-1` | `sun-1` ×1 | `white-1` ×1, `yellow-1` ×1 | 90 | 100 |
| 2 | `stone-merge-white-2` | `white-2` ×1 | `white-1` ×2 | 100 | 0 |
| 3 | `stone-merge-yellow-2` | `yellow-2` ×1 | `yellow-1` ×2 | 100 | 0 |
| 4 | `stone-merge-sun-2` | `sun-2` ×1 | `sun-1` ×2 | 100 | 0 |
| 5 | `stone-combine-sun-2` | `sun-2` ×1 | `white-2` ×1, `yellow-2` ×1 | 90 | 200 |

#### Scenario: Success rate follows the number of material kinds

- **WHEN** a combination lists 2, 3, 4 or 5 material kinds
- **THEN** its recipes have success rate 90, 80, 70 or 60

#### Scenario: Cost follows the level

- **WHEN** a combination recipe makes a level 10 stone
- **THEN** its cost is 1,000

#### Scenario: A stone without a lower level has no merge recipe

- **WHEN** a kind has stones of level 1 and level 3 only
- **THEN** neither stone has a merge recipe

#### Scenario: A broken combination stops the content from loading

- **WHEN** the content is loaded with one of the combinations of the example
- **THEN** loading fails

##### Example: rejected combinations

| Combination | Why |
| --- | --- |
| `resultKind` 99 with no refine stone of kind 99 | the result kind has no stone |
| two combinations with `resultKind` 8 | more than one for a kind |
| `materialKinds` [1] | fewer than 2 kinds |
| `materialKinds` [1, 2, 3, 4, 5, 6] | more than 5 kinds |
| `materialKinds` [1, 1] | a repeated kind |
| `resultKind` 8 with `materialKinds` [1, 8] | contains the result kind |
| `resultKind` 8 with stones at levels 1 and 2, `materialKinds` [1, 6], and no level 2 stone of kind 6 | a material stone is missing |

### Requirement: Refine stone recipe list

`GET /api/forge/stone-recipes` SHALL list every refine stone recipe in the order "Refine stone recipes" gives, each entry in the shape of a recipe list entry (see "Recipe list"): `resultCategory` is the refine stone category, `result.refine` carries the result stone's data, `successRate` and `costPerAttempt` are the recipe's, `requiredMission` is null, and each material carries its `sources` for this character.

#### Scenario: A combination recipe in the list

- **WHEN** the player requests the list and `stone-combine-sun-2` makes a level 2 stone of kind 8 from `white-2` and `yellow-2`
- **THEN** that entry has `resultItemId` `sun-2`, `resultQuantity` 1, two materials with quantity 1, `successRate` 90, `costPerAttempt` 200, a null `requiredMission`, and `result.refine` with `level` 2 and `kind` 8

#### Scenario: A merge recipe in the list

- **WHEN** the player requests the list and `white-2` has a merge recipe
- **THEN** the entry `stone-merge-white-2` has one material `white-1` with quantity 2, `successRate` 100 and `costPerAttempt` 0

## MODIFIED Requirements

### Requirement: Recipe list

`GET /api/forge/recipes` SHALL list every recipe of the content in content order, including recipes whose required mission is not completed; it SHALL NOT list the refine stone recipes. Each entry SHALL carry `id`, `resultItemId`, `resultName`, `resultCategory` (the result item's category), `resultQuantity`, `materials` (each with `itemId`, `name`, `quantity` and `sources`, see "Item sources"), `result` (the result item's `bonus`, `requires`, `holes`, `refineMax`, `stone` and `refine`, in the shapes the shop goods and the inventory use; `stone` is null unless the result is a magic stone; `refine` is null unless the result is a refine stone, and then carries its `level`, `kind` and `refineRanges` as the refine stone catalogue does), `successRate`, `costPerAttempt` (the recipe's cost for each successful attempt: 1,000 for a recipe of the content) and `requiredMission` (as described by the `recipe-prerequisites` capability, or null).

#### Scenario: Result category is reported

- **WHEN** the player requests the recipe list and a recipe makes `test-sword`
- **THEN** that entry's `resultCategory` is "Weapon"

#### Scenario: Result details are reported

- **WHEN** the player requests the recipe list and a recipe makes a weapon with physical attack 21, a strength requirement of 19, 1 hole and refine maximum 3
- **THEN** that entry's `result` carries that bonus, that requirement, `holes` 1 and `refineMax` 3, a null `stone` and a null `refine`

#### Scenario: Materials carry their sources

- **WHEN** the player requests the recipe list and a recipe needs a material that the level 6 shop sells for 64,348
- **THEN** that material's `sources.shop` is level 6 with price 64,348

#### Scenario: Refine stone recipes are left out

- **WHEN** the player requests the recipe list and the content has refine stones with merge recipes
- **THEN** no entry's id starts with `stone-merge-` or `stone-combine-`

### Requirement: Synthesizing from a recipe

`POST /api/forge/synthesize` with `recipeId` and `attempts` SHALL attempt the recipe `attempts` times; `recipeId` SHALL be the id of a recipe of the content or of a refine stone recipe. An unknown recipe SHALL be answered with 404 and reason `RECIPE_UNKNOWN`. The checks SHALL report only the first failing reason, in this order: `MISSION_INCOMPLETE`, `INVALID_QUANTITY` (`attempts` below 1), `MISSING_MATERIALS` (the bag, not counting equipped items, has fewer than each material's quantity × `attempts`), `NOT_ENOUGH_MONEY` (money below the recipe's cost × `attempts`), `BAG_FULL` (the result category has no room for the result quantity × `attempts` after the materials are taken). Money and room SHALL be checked as if every attempt succeeds.

Each attempt SHALL succeed when an integer roll from 1 to 100 is at most the recipe's success rate. The materials SHALL be taken for every attempt, from bag entries in bag order, whether it succeeds or not; the recipe's cost SHALL be charged only for each successful attempt; the bag SHALL gain the result quantity for each success. The cost of a recipe of the content is 1,000; the cost of a refine stone recipe is given by "Refine stone recipes". The response SHALL carry `successes`, `attempts`, `cost` and the updated inventory.

#### Scenario: Materials for every attempt, money for successes

- **WHEN** the player attempts a 70% recipe of the content needing 3 ore 3 times, and 2 attempts succeed
- **THEN** 9 ore are taken, 2,000 money is charged, the bag gains 2 results, and the response reports `successes` 2, `attempts` 3, `cost` 2000

#### Scenario: Money must cover every attempt

- **WHEN** the player has 2,500 money and attempts a recipe of the content 3 times
- **THEN** the response is 400 with reason `NOT_ENOUGH_MONEY` and nothing is taken

#### Scenario: Merging through a refine stone recipe

- **GIVEN** the bag holds 5 `white-1` and the player has 0 money
- **WHEN** the player synthesizes `stone-merge-white-2` with `attempts` 2
- **THEN** the bag has 1 `white-1` and 2 `white-2`, and the response reports `successes` 2, `attempts` 2, `cost` 0

#### Scenario: A failed combination loses the materials

- **GIVEN** the bag holds 1 `white-2` and 1 `yellow-2`, the player has 500 money, and the roll is above 90
- **WHEN** the player synthesizes `stone-combine-sun-2` with `attempts` 1
- **THEN** both stones are taken, the bag gains nothing, no money is charged, and the response reports `successes` 0, `attempts` 1, `cost` 0

#### Scenario: A successful combination charges by level

- **GIVEN** the bag holds 1 `white-2` and 1 `yellow-2`, the player has 500 money, and the roll is at most 90
- **WHEN** the player synthesizes `stone-combine-sun-2` with `attempts` 1
- **THEN** both stones are taken, the bag gains 1 `sun-2`, the player has 300 money, and the response reports `successes` 1, `cost` 200

#### Scenario: Money for a combination must cover every attempt

- **GIVEN** the bag holds 2 `white-2` and 2 `yellow-2` and the player has 300 money
- **WHEN** the player synthesizes `stone-combine-sun-2` with `attempts` 2
- **THEN** the response is 400 with reason `NOT_ENOUGH_MONEY` and nothing is taken

### Requirement: Item sources

The sources of an item SHALL be computed from the content and reported as `drops`, `shop`, `honour`, `recipeId`, `recipeIds` and `boxes`:

- `drops` SHALL have one entry per place where the item can drop: the place's drop table lists it, or a monster with an encounter at the place has it among its drops. Each entry SHALL carry `placeId`, `placeName`, `areaId`, `recommendedMinimum` (the lower end of the place's recommended level range as `GET /api/world` reports it for this character, which includes the level bonus of the stars the character selected on that continent) and `subPlace`. `subPlace` SHALL be the sub place's number when the place's drop table does not list the item and every encounter at the place of the monsters that drop it is in that one sub place; otherwise it SHALL be null. The entries SHALL be ordered by `recommendedMinimum` ascending and then by the place's order in the content.
- `shop` SHALL carry `level` (the item's shop level) and `price` when the shop sells the item, and SHALL be null otherwise.
- `honour` SHALL carry `exchangeId` of the first honour exchange in content order that gives the item, and SHALL be null when none does.
- `recipeId` SHALL be the id of the first recipe of the content, in content order, whose result is the item, and SHALL be null when none is.
- `recipeIds` SHALL list the id of every recipe whose result is the item: the recipes of the content in content order, then the item's merge recipe, then its combination recipe (see "Refine stone recipes"). It SHALL be empty when nothing makes the item.
- `boxes` SHALL list, for a refine stone, every refine box of the content whose level is the stone's level, in content order, each with `itemId`, `name` and `honour` (the `exchangeId` of the first honour exchange in content order that gives the box, or null). It SHALL be empty for any other item.

An item with no drop entry, a null `shop`, a null `honour`, an empty `recipeIds` and an empty `boxes` has no source.

#### Scenario: Sources of an item

- **WHEN** the sources in the example are computed
- **THEN** they are as the row says

##### Example: one item per row

| Item | Content | drops | shop | honour | recipeId | recipeIds | boxes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ore | in the drop table of place 2 (recommended 6 to 10) and of place 1 (recommended 1 to 5) | place 1 with minimum 1, then place 2 with minimum 6, both with a null sub place | null | null | null | empty | empty |
| fang | dropped by a monster met only in sub place 3 of place 2 | place 2 with sub place 3 | null | null | null | empty | empty |
| hide | dropped by a monster met in sub places 1 and 2 of place 2 | place 2 with a null sub place | null | null | null | empty | empty |
| claw | dropped by a monster met only in sub place 3 of place 2, and also in the drop table of place 2 | place 2 with a null sub place | null | null | null | empty | empty |
| potion | sold by the shop at level 4 for 2,000 | none | level 4, price 2,000 | null | null | empty | empty |
| crest | given by the honour exchange `honour-3` | none | null | `honour-3` | null | empty | empty |
| ingot | the result of `recipe-7` and of the later `recipe-9` | none | null | null | `recipe-7` | `recipe-7`, `recipe-9` | empty |
| relic | not dropped, sold, exchanged, made or opened from a box | none | null | null | null | empty | empty |

#### Scenario: The recommended level follows the selected stars

- **GIVEN** place 2 is recommended 6 to 10 and the character selected stars with level bonus 12 on its continent
- **WHEN** the sources of an item in place 2's drop table are computed for that character
- **THEN** the entry's `recommendedMinimum` is 18

#### Scenario: A refine stone made two ways

- **GIVEN** the refine stones and the combination of the example in "Refine stone recipes"
- **WHEN** the sources of `sun-2` are computed
- **THEN** `recipeId` is null and `recipeIds` is `stone-merge-sun-2`, `stone-combine-sun-2`

#### Scenario: A refine stone of a box's level

- **GIVEN** a refine box `refine-box` of level 3 that the honour exchange `honour-refine-box` gives, and refine stones `white-3` (level 3) and `white-2` (level 2)
- **WHEN** their sources are computed
- **THEN** `white-3` has `boxes` with one entry (`itemId` `refine-box`, its name, `honour.exchangeId` `honour-refine-box`) and `white-2` has an empty `boxes`

#### Scenario: A box nothing gives

- **GIVEN** a refine box of level 1 that no honour exchange gives, and a level 1 refine stone
- **WHEN** the stone's sources are computed
- **THEN** its `boxes` entry for that box has a null `honour`

### Requirement: Refine stone catalogue

`GET /api/forge/refine-stones` SHALL list every refine stone of the content in content order as `stones`, each with `itemId`, `name`, `level`, `kind`, its stat ranges in the shape the inventory uses for a refine stone, `drops` computed as in "Item sources" for this character, and `sources` (all of the stone's sources as in "Item sources" for this character; its `drops` equals the entry's `drops`).

#### Scenario: A level 1 stone with a drop place

- **WHEN** the player requests the catalogue and 白精鍊石LV1 is in the drop table of place 1
- **THEN** its entry has `level` 1, its `kind`, its ranges, one drop entry for place 1, and `sources.drops` with that same entry

#### Scenario: A stone that does not drop

- **WHEN** the player requests the catalogue and 白精鍊石LV2 drops nowhere
- **THEN** its entry has an empty `drops`

#### Scenario: A stone made by merging

- **WHEN** the player requests the catalogue and 白精鍊石LV2 has a merge recipe
- **THEN** its entry's `sources.recipeIds` holds that merge recipe's id
