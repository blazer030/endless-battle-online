## ADDED Requirements

### Requirement: Records carry the liberation fields

An area record SHALL have `stars`, a list of entries with `levelBonus`, `experienceMultiplier` and `liberation`, holding one entry (0, 1 and a null `liberation`) for an area whose file has no `stars`. A star's `liberation` SHALL be null or have `title`, `kills` (entries with `monsterId`, `count` and `minimumMonsterLevel`, null when the target has none) and `deliver` (entries with `itemId` and `quantity`), both lists empty when the file has none. An encounter record SHALL have `minimumStars`, 1 when the row has none. Every drop of a monster record and of a place record SHALL have `minimumMonsterLevel` and `maximumMonsterLevel`, each null when the entry has none. Writing a record SHALL leave a field out of the file when it has its default: `stars` when it is the single entry 0 and 1, a star's `liberation` when it is null, a liberation's `kills` or `deliver` when it is empty and the file did not have it, `minimumStars` when it is 1, and a level bound when it is null; so a record saved without edits leaves its file byte-identical. An encounter record's `id` SHALL NOT include `minimumStars`. A place record SHALL NOT have `restricted` and an item record SHALL NOT have `key`; a request that sends either SHALL be refused as any unknown field is. A draft write that breaks the rules of the `region-liberation` and `monster-levels` capabilities for these fields SHALL be refused with HTTP 400 like any other invalid draft.

#### Scenario: Reading records of content without the fields

- **WHEN** the admin reads an area, an encounter row and a monster of content that uses none of the new fields
- **THEN** the area record has `stars` with one entry of `levelBonus` 0 and `experienceMultiplier` 1, the encounter record has `minimumStars` 1, and every drop of the monster record has `minimumMonsterLevel` null and `maximumMonsterLevel` null

#### Scenario: Saving without edits changes nothing

- **WHEN** each of those records is saved back unchanged
- **THEN** the draft files are byte-identical to the content files

#### Scenario: Saving the new fields

- **WHEN** the admin saves an area with a second star of `levelBonus` 12 and `experienceMultiplier` 1.2, an encounter row with `minimumStars` 2 in that area, and a monster drop with `minimumMonsterLevel` 15
- **THEN** the draft `world.json` has the two `stars` entries on that area, the draft `encounters.json` row has `"minimumStars": 2`, and the draft `monsters.json` drop has `"minimumMonsterLevel": 15` and no `maximumMonsterLevel`

#### Scenario: Saving a liberation mission

- **WHEN** the admin saves an area whose second star has a `liberation` with `title` "解放中央大陸・2 星", one kill target of 30 `monster-1` with `minimumMonsterLevel` null and no delivery
- **THEN** the draft `world.json` has on that star `"liberation": { "title": "解放中央大陸・2 星", "kills": [{ "monsterId": "monster-1", "count": 30 }] }` with no `deliver` and no `minimumMonsterLevel`

#### Scenario: A second star without a liberation mission is refused

- **WHEN** the admin saves an area whose second star has a null `liberation`
- **THEN** the response is HTTP 400 and the draft is unchanged

#### Scenario: The removed fields are refused

- **WHEN** the admin saves a place record that sends `restricted`, or an item record that sends `key`
- **THEN** the response is HTTP 400 and the draft is unchanged

#### Scenario: A broken value is refused

- **WHEN** the admin saves an area whose second star has `levelBonus` -1
- **THEN** the response is HTTP 400 and the draft is unchanged

### Requirement: The content sheet carries the liberation fields

`tools/content-sheet` SHALL export an area's `stars` as a child sheet of the areas sheet with `levelBonus`, `experienceMultiplier` and the liberation's `title` as columns, a liberation's `kills` and `deliver` as child sheets of that stars sheet, `minimumStars` as a column of the encounters sheet, and `minimumMonsterLevel` and `maximumMonsterLevel` as columns of the drop sheets of monsters and of places, and SHALL write them back on import, leaving a field out of a record whose cells are empty. The places sheet SHALL have no `restricted` column and the items sheet no `key` columns.

#### Scenario: Export and import without edits

- **WHEN** the official content is exported to a workbook and imported back without edits
- **THEN** every content file is byte-identical to before

#### Scenario: A value typed in the sheet

- **WHEN** the `minimumStars` cell of one encounter row is set to 3 and the workbook is imported
- **THEN** that row in `encounters.json` gains `"minimumStars": 3` and no other record changes
