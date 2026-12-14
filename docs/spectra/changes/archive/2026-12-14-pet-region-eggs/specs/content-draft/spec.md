## ADDED Requirements

### Requirement: Monster records carry rarity and the hatchable flag

The admin monster record SHALL carry `rarity` (one of `Common`, `Uncommon`, `Rare`, `Legendary`, or null when the content does not state it) and `hatchable` (true, false, or null when the content does not state it), next to the effective rarity and hatchable flag that the game uses. Saving a draft SHALL write `rarity` and `hatchable` to `monsters.json` only when they are not null, so a monster that never stated them keeps a byte-identical record. Saving SHALL be refused, with the same error path as other invalid monster drafts, when a monster with a mission id has `hatchable` true or when the draft leaves a region egg's place without a hatchable monster.

#### Scenario: Untouched monsters keep their records

- **WHEN** the official monsters are read into a draft and saved without edits
- **THEN** the draft `monsters.json` is byte-identical to the official file

#### Scenario: Stating a rarity

- **WHEN** an editor sets `monster-2` to `rarity` "Rare" and `hatchable` false and saves
- **THEN** the draft record of `monster-2` has `"rarity": "Rare"` and `"hatchable": false`, and reading it back reports the effective rarity Rare and not hatchable

#### Scenario: A mission monster cannot be made hatchable

- **WHEN** an editor sets `hatchable` true on a monster whose mission id is `mission-267` and saves
- **THEN** the save is refused and the draft is unchanged

### Requirement: Item records carry the egg place

The admin item record SHALL carry `eggPlaceId` (a place id, or null). Saving a draft SHALL write `eggPlaceId` only for items whose consumable kind is `PetEgg`, and SHALL be refused when a `PetEgg` item has no `eggPlaceId`, when another item has one, or when two eggs name the same place. The consumable kind `Capture` SHALL NOT be offered or accepted.

#### Scenario: A region egg round-trips

- **WHEN** the official items are read into a draft and saved without edits
- **THEN** the draft `items.json` is byte-identical to the official file, and `region-egg-3` reads back with `eggPlaceId` 3

#### Scenario: An egg without a place is refused

- **WHEN** an editor clears `eggPlaceId` on `region-egg-3` and saves
- **THEN** the save is refused and the draft is unchanged

### Requirement: The content sheet carries the new fields

`tools/content-sheet` SHALL export `rarity` and `hatchable` as columns of the monsters sheet and `eggPlaceId` as a column of the items sheet, and SHALL write them back on import, leaving the field out of a record whose cell is empty.

#### Scenario: Export and import without edits

- **WHEN** the official content is exported to a workbook and imported back without edits
- **THEN** every content file is byte-identical to before

#### Scenario: A rarity typed in the sheet

- **WHEN** the `rarity` cell of `monster-2` is set to Rare and the workbook is imported
- **THEN** the record of `monster-2` in `monsters.json` gains `"rarity": "Rare"` and no other record changes
