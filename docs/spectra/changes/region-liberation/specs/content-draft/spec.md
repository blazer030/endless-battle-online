## ADDED Requirements

### Requirement: Records carry the liberation fields

An area record SHALL have `stars`, a list of entries with `levelBonus` and `experienceMultiplier`, holding one entry (0 and 1) for an area whose file has no `stars`. An encounter record SHALL have `minimumStars`, 1 when the row has none. Every drop of a monster record and of a place record SHALL have `minimumMonsterLevel` and `maximumMonsterLevel`, each null when the entry has none. Writing a record SHALL leave a field out of the file when it has its default: `stars` when it is the single entry 0 and 1, `minimumStars` when it is 1, and a level bound when it is null; so a record saved without edits leaves its file byte-identical. An encounter record's `id` SHALL NOT include `minimumStars`. A draft write that breaks the rules of the `region-liberation` and `monster-levels` capabilities for these fields SHALL be refused with HTTP 400 like any other invalid draft.

#### Scenario: Reading records of content without the fields

- **WHEN** the admin reads an area, an encounter row and a monster of content that uses none of the new fields
- **THEN** the area record has `stars` with one entry of `levelBonus` 0 and `experienceMultiplier` 1, the encounter record has `minimumStars` 1, and every drop of the monster record has `minimumMonsterLevel` null and `maximumMonsterLevel` null

#### Scenario: Saving without edits changes nothing

- **WHEN** each of those records is saved back unchanged
- **THEN** the draft files are byte-identical to the content files

#### Scenario: Saving the new fields

- **WHEN** the admin saves an area with a second star of `levelBonus` 12 and `experienceMultiplier` 1.2, an encounter row with `minimumStars` 2 in that area, and a monster drop with `minimumMonsterLevel` 15
- **THEN** the draft `world.json` has the two `stars` entries on that area, the draft `encounters.json` row has `"minimumStars": 2`, and the draft `monsters.json` drop has `"minimumMonsterLevel": 15` and no `maximumMonsterLevel`

#### Scenario: A broken value is refused

- **WHEN** the admin saves an area whose second star has `levelBonus` -1
- **THEN** the response is HTTP 400 and the draft is unchanged

### Requirement: The content sheet carries the liberation fields

`tools/content-sheet` SHALL export an area's `stars` as a child sheet of the areas sheet with `levelBonus` and `experienceMultiplier` columns, `minimumStars` as a column of the encounters sheet, `minimumMonsterLevel` and `maximumMonsterLevel` as columns of the drop sheets of monsters and of places, and a mission's `liberation` as `areaId` and `stars` columns of the missions sheet, and SHALL write them back on import, leaving a field out of a record whose cells are empty.

#### Scenario: Export and import without edits

- **WHEN** the official content is exported to a workbook and imported back without edits
- **THEN** every content file is byte-identical to before

#### Scenario: A value typed in the sheet

- **WHEN** the `minimumStars` cell of one encounter row is set to 3 and the workbook is imported
- **THEN** that row in `encounters.json` gains `"minimumStars": 3` and no other record changes
