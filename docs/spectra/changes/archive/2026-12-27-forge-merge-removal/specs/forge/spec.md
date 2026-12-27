## MODIFIED Requirements

### Requirement: Item sources

The sources of an item SHALL be computed from the content and reported as `drops`, `shop`, `honour`, `recipeIds` and `boxes`:

- `drops` SHALL have one entry per place where the item can drop: the place's drop table lists it, or a monster with an encounter at the place has it among its drops. Each entry SHALL carry `placeId`, `placeName`, `areaId`, `recommendedMinimum` (the lower end of the place's recommended level range as `GET /api/world` reports it for this character, which includes the level bonus of the stars the character selected on that continent) and `subPlace`. `subPlace` SHALL be the sub place's number when the place's drop table does not list the item and every encounter at the place of the monsters that drop it is in that one sub place; otherwise it SHALL be null. The entries SHALL be ordered by `recommendedMinimum` ascending and then by the place's order in the content.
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

---

### Requirement: Refine stone catalogue

`GET /api/forge/refine-stones` SHALL list every refine stone of the content in content order as `stones`, each with `itemId`, `name`, `level`, `kind`, its stat ranges in the shape the inventory uses for a refine stone, and `sources` (all of the stone's sources as in "Item sources" for this character). An entry SHALL NOT carry `drops` outside `sources`.

#### Scenario: A level 1 stone with a drop place

- **WHEN** the player requests the catalogue and 白精鍊石LV1 is in the drop table of place 1
- **THEN** its entry has `level` 1, its `kind`, its ranges, and `sources.drops` with one entry for place 1

#### Scenario: A stone that does not drop

- **WHEN** the player requests the catalogue and 白精鍊石LV2 drops nowhere
- **THEN** its entry has an empty `sources.drops` and no `drops` field of its own

#### Scenario: A stone made by merging

- **WHEN** the player requests the catalogue and 白精鍊石LV2 has a merge recipe
- **THEN** its entry's `sources.recipeIds` holds that merge recipe's id

## REMOVED Requirements

### Requirement: Merging refine stones of one kind

**Reason**: The same merge is a refine stone recipe; a second route for it is no longer used by any screen.

**Migration**: Send `POST /api/forge/synthesize` with the recipe id `stone-merge-<itemId>` of the stone to make (see "Refine stone recipes"): 2 stones of the same kind one level lower give 1, at success rate 100 and cost 0.

### Requirement: Merging refine stones of two kinds

**Reason**: Merging two kinds into a random stone one level lower is removed from the game.

**Migration**: None. Special refine stones are made with the `stone-combine-<itemId>` recipes through `POST /api/forge/synthesize`.
