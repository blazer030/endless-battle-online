## MODIFIED Requirements

### Requirement: Item sources

The sources of an item SHALL be computed from the content and reported as `drops`, `shop`, `honour`, `recipeIds` and `boxes`:

- `drops` SHALL have one entry per place where the item can drop: the place's drop table lists it, or a monster with an encounter at the place has it among its drops at some star of the area at which the monster is met, with a monster level range that reaches into the monster's levels at that star (capability `monster-star-settings`). Each entry SHALL carry `placeId`, `placeName`, `areaId`, `recommendedMinimum` (the lower end of the place's recommended level range as `GET /api/world` reports it for this character, which includes the level bonus of the stars the character selected on that continent) and `subPlace`. `subPlace` SHALL be the sub place's number when the place's drop table does not list the item and every encounter at the place that can give it is in that one sub place; otherwise it SHALL be null. An encounter of a monster that drops the item can give it when, at some star at which the encounter is met and the monster drops the item, the encounter's own levels with the levels the star adds reach into the drop's monster level range; when no single encounter of that monster does so, each of its encounters met at a star at which the monster drops the item counts. The entries SHALL be ordered by `recommendedMinimum` ascending and then by the place's order in the content.
- `shop` SHALL carry `level` (the item's shop level) and `price` when the shop sells the item, and SHALL be null otherwise.
- `honour` SHALL carry `exchangeId` of the first honour exchange in content order that gives the item, and SHALL be null when none does.
- `recipeIds` SHALL list the id of every recipe whose result is the item: the recipes of the content in content order, then the item's merge recipe, then its combination recipe (see "Refine stone recipes"). It SHALL be empty when nothing makes the item.
- `boxes` SHALL list, for a refine stone, every refine box of the content whose level is the stone's level, in content order, each with `itemId`, `name` and `honour` (the `exchangeId` of the first honour exchange in content order that gives the box, or null). It SHALL be empty for any other item.

An item with no drop entry, a null `shop`, a null `honour`, an empty `recipeIds` and an empty `boxes` has no source.

#### Scenario: Sources of an item

- **WHEN** the sources in the example are computed
- **THEN** they are as the row says

##### Example: one item per row

| Item | Content | drops | shop | honour | recipeIds | boxes |
| --- | --- | --- | --- | --- | --- | --- |
| ore | in the drop table of place 2 (recommended 6 to 10) and of place 1 (recommended 1 to 5) | place 1 with minimum 1, then place 2 with minimum 6, both with a null sub place | null | null | empty | empty |
| fang | dropped by a monster met only in sub place 3 of place 2 | place 2 with sub place 3 | null | null | empty | empty |
| hide | dropped by a monster met in sub places 1 and 2 of place 2 | place 2 with a null sub place | null | null | empty | empty |
| claw | dropped by a monster met only in sub place 3 of place 2, and also in the drop table of place 2 | place 2 with a null sub place | null | null | empty | empty |
| potion | sold by the shop at level 4 for 2,000 | none | level 4, price 2,000 | null | empty | empty |
| crest | given by the honour exchange `honour-3` | none | null | `honour-3` | empty | empty |
| ingot | the result of `recipe-7` and of the later `recipe-9` | none | null | null | `recipe-7`, `recipe-9` | empty |
| relic | not dropped, sold, exchanged, made or opened from a box | none | null | null | empty | empty |

#### Scenario: The recommended level follows the selected stars

- **GIVEN** place 2 is recommended 6 to 10 and the character selected stars with level bonus 12 on its continent
- **WHEN** the sources of an item in place 2's drop table are computed for that character
- **THEN** the entry's `recommendedMinimum` is 18

#### Scenario: A refine stone made two ways

- **GIVEN** the refine stones and the combination of the example in "Refine stone recipes"
- **WHEN** the sources of `sun-2` are computed
- **THEN** `recipeIds` is `stone-merge-sun-2`, `stone-combine-sun-2`

#### Scenario: No single recipe field

- **WHEN** the sources of an item made by `recipe-7` are reported by the API
- **THEN** they carry `recipeIds` with `recipe-7` and no `recipeId` field

#### Scenario: A refine stone of a box's level

- **GIVEN** a refine box `refine-box` of level 3 that the honour exchange `honour-refine-box` gives, and refine stones `white-3` (level 3) and `white-2` (level 2)
- **WHEN** their sources are computed
- **THEN** `white-3` has `boxes` with one entry (`itemId` `refine-box`, its name, `honour.exchangeId` `honour-refine-box`) and `white-2` has an empty `boxes`

#### Scenario: A box nothing gives

- **GIVEN** a refine box of level 1 that no honour exchange gives, and a level 1 refine stone
- **WHEN** the stone's sources are computed
- **THEN** its `boxes` entry for that box has a null `honour`

#### Scenario: A drop limited to the levels of one sub place

- **GIVEN** a monster met in sub place 1 of place 2 at levels 1 to 3 and in sub place 2 at levels 10 to 12, on a continent whose only star adds no levels, that drops an item only at monster levels 10 to 12
- **WHEN** the sources of the item are computed
- **THEN** `drops` has one entry for place 2 with sub place 2
