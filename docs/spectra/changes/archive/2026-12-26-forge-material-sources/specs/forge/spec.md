## ADDED Requirements

### Requirement: Item sources

The sources of an item SHALL be computed from the content and reported as `drops`, `shop`, `honour` and `recipeId`:

- `drops` SHALL have one entry per place where the item can drop: the place's drop table lists it, or a monster with an encounter at the place has it among its drops. Each entry SHALL carry `placeId`, `placeName`, `areaId`, `recommendedMinimum` (the lower end of the place's recommended level range as `GET /api/world` reports it for this character, which includes the level bonus of the stars the character selected on that continent) and `subPlace`. `subPlace` SHALL be the sub place's number when the place's drop table does not list the item and every encounter at the place of the monsters that drop it is in that one sub place; otherwise it SHALL be null. The entries SHALL be ordered by `recommendedMinimum` ascending and then by the place's order in the content.
- `shop` SHALL carry `level` (the item's shop level) and `price` when the shop sells the item, and SHALL be null otherwise.
- `honour` SHALL carry `exchangeId` of the first honour exchange in content order that gives the item, and SHALL be null when none does.
- `recipeId` SHALL be the id of the first recipe in content order whose result is the item, and SHALL be null when none is.

An item with no drop entry, a null `shop`, a null `honour` and a null `recipeId` has no source.

#### Scenario: Sources of an item

- **WHEN** the sources in the example are computed
- **THEN** they are as the row says

##### Example: one item per row

| Item | Content | drops | shop | honour | recipeId |
| --- | --- | --- | --- | --- | --- |
| ore | in the drop table of place 2 (recommended 6 to 10) and of place 1 (recommended 1 to 5) | place 1 with minimum 1, then place 2 with minimum 6, both with a null sub place | null | null | null |
| fang | dropped by a monster met only in sub place 3 of place 2 | place 2 with sub place 3 | null | null | null |
| hide | dropped by a monster met in sub places 1 and 2 of place 2 | place 2 with a null sub place | null | null | null |
| claw | dropped by a monster met only in sub place 3 of place 2, and also in the drop table of place 2 | place 2 with a null sub place | null | null | null |
| potion | sold by the shop at level 4 for 2,000 | none | level 4, price 2,000 | null | null |
| crest | given by the honour exchange `honour-3` | none | null | `honour-3` | null |
| ingot | the result of `recipe-7` | none | null | null | `recipe-7` |
| relic | not dropped, sold, exchanged or made | none | null | null | null |

#### Scenario: The recommended level follows the selected stars

- **GIVEN** place 2 is recommended 6 to 10 and the character selected stars with level bonus 12 on its continent
- **WHEN** the sources of an item in place 2's drop table are computed for that character
- **THEN** the entry's `recommendedMinimum` is 18

### Requirement: Refine stone catalogue

`GET /api/forge/refine-stones` SHALL list every refine stone of the content in content order as `stones`, each with `itemId`, `name`, `level`, `kind`, its stat ranges in the shape the inventory uses for a refine stone, and `drops` computed as in "Item sources" for this character.

#### Scenario: A level 1 stone with a drop place

- **WHEN** the player requests the catalogue and 白精鍊石LV1 is in the drop table of place 1
- **THEN** its entry has `level` 1, its `kind`, its ranges and one drop entry for place 1

#### Scenario: A stone that does not drop

- **WHEN** the player requests the catalogue and 白精鍊石LV2 drops nowhere
- **THEN** its entry has an empty `drops`

## MODIFIED Requirements

### Requirement: Recipe list

`GET /api/forge/recipes` SHALL list every recipe in content order, including recipes whose required mission is not completed. Each entry SHALL carry `id`, `resultItemId`, `resultName`, `resultCategory` (the result item's category), `resultQuantity`, `materials` (each with `itemId`, `name`, `quantity` and `sources`, see "Item sources"), `result` (the result item's `bonus`, `requires`, `holes`, `refineMax` and `stone`, in the shapes the shop goods and the inventory use; `stone` is null unless the result is a magic stone), `successRate`, `costPerAttempt` and `requiredMission` (as described by the `recipe-prerequisites` capability, or null).

#### Scenario: Result category is reported

- **WHEN** the player requests the recipe list and a recipe makes `test-sword`
- **THEN** that entry's `resultCategory` is "Weapon"

#### Scenario: Result details are reported

- **WHEN** the player requests the recipe list and a recipe makes a weapon with physical attack 21, a strength requirement of 19, 1 hole and refine maximum 3
- **THEN** that entry's `result` carries that bonus, that requirement, `holes` 1 and `refineMax` 3, and a null `stone`

#### Scenario: Materials carry their sources

- **WHEN** the player requests the recipe list and a recipe needs a material that the level 6 shop sells for 64,348
- **THEN** that material's `sources.shop` is level 6 with price 64,348
