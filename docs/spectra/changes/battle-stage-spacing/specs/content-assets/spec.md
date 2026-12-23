## MODIFIED Requirements

### Requirement: Content manifest

The manifest `frontend/src/assets/content-manifest.json` SHALL contain `baseUrl` (an `https://` URL without a trailing slash) and `assets`, an object keyed by `<category>/<key>` whose entries have `file` (the R2 object key), `original` (the originals object key), for portraits imported with an override `headY`, and for the two battle sprite categories `sprite`, the sheet data of "Battle sprite sheets". The tool SHALL write `assets` keys in ascending order. Every entry's category SHALL be one of the twelve categories and its `file` SHALL match `<category>/<key>.<12 hex>.webp`. An entry of `job-battle-sprites` or `monster-battle-sprites` SHALL have a complete `sprite`, and an entry of any other category SHALL NOT have one. The manifest bundled into a production build SHALL keep, of each entry, only `file` and `sprite`.

#### Scenario: Manifest format check

- **WHEN** the frontend tests run against the committed manifest
- **THEN** they fail if any entry has an unknown category, a `file` not matching its key, a battle sprite entry without a complete `sprite`, a `sprite` on an entry of another category, or a `baseUrl` that is not `https://`

#### Scenario: Room categories are accepted

- **WHEN** the manifest contains `room-badges/apprentice-loft` with file `room-badges/apprentice-loft.0a1b2c3d4e5f.webp`
- **THEN** the format check accepts it


#### Scenario: Job categories are accepted

- **WHEN** the manifest contains `job-scenes/job-10` with file `job-scenes/job-10.0a1b2c3d4e5f.webp`
- **THEN** the format check accepts it

#### Scenario: Battle sprite entries carry their sheet data

- **WHEN** the manifest contains `monster-battle-sprites/monster-1003` with file `monster-battle-sprites/monster-1003.0a1b2c3d4e5f.webp` and `sprite` `{ "cellWidth": 265, "cellHeight": 241, "columns": 5, "frames": 5, "anchorY": 0.9048, "hover": 90, "idleHeight": 160, "frameReach": [[92, 96], [130, 120], [88, 104], [90, 98], [110, 118]] }`
- **THEN** the format check accepts it, and rejects the same entry without `sprite`

#### Scenario: The built manifest keeps the sheet data

- **WHEN** the manifest is slimmed for a production build
- **THEN** each entry has `file`, a battle sprite entry also has its `sprite`, and no entry has `original` or `headY`

#### Scenario: A job icon entry is rejected

- **WHEN** the manifest contains `job-icons/job-6` with file `job-icons/job-6.0a1b2c3d4e5f.webp`
- **THEN** the format check fails because `job-icons` is not a category

#### Scenario: A sprite without per-frame reach is incomplete

##### Example: `sprite` of a `monster-battle-sprites` entry with `frames` 5

| `frameReach` | Format check |
| --- | --- |
| absent | fails |
| 4 pairs | fails |
| 5 pairs, one of them holding one number | fails |
| 5 pairs, every right reach 0 or less | fails |
| 5 pairs of numbers, at least one right reach greater than 0 | passes |
| 5 pairs as in the row above, and also `rightReach` 120 | fails |

- **WHEN** the frontend tests run against a manifest holding that entry
- **THEN** the format check gives that result

### Requirement: Battle sprite sheets

For the categories `job-battle-sprites` and `monster-battle-sprites` the import command SHALL take a horizontal strip of equally sized frames that are already cut, anchored and outlined, together with `--frames <json>`, a file holding `cellW`, `cellH`, `anchorY`, `frames` and optionally `hover` (frame pixels). It SHALL NOT trim, scale or recompose the artwork. A job sheet SHALL be imported from an 11-frame strip and `--drink <image>`, one more frame of the same size, and SHALL be laid out as 12 frames in 6 columns and 2 rows, the drinking frame last. A monster sheet SHALL be imported from a 5-frame strip and SHALL stay one row of 5 columns.

The tool SHALL reject the import, upload nothing and leave the manifest unchanged when `--frames` is missing; when the strip is not `cellW` × `frames` wide and `cellH` tall; when `frames` is not 11 for a job or not 5 for a monster; when a job has no `--drink` or the drinking frame is not `cellW` by `cellH`; when a monster is given `--drink`; and when `--frames` or `--drink` is given for any other category.

The tool SHALL measure, with a pixel counted as opaque when its alpha is greater than 24: `idleHeight`, the distance in frame pixels from the highest opaque row of frame 0 to the row at `anchorY` × `cellH`; and `frameReach`, one pair `[left, right]` for each frame of the laid-out sheet in frame order, in frame pixels: `left` is the distance from the frame's horizontal centre to the left edge of its leftmost opaque column and `right` the distance from the centre to the right edge of its rightmost opaque column, either one negative when the artwork does not cross the centre, and `[0, 0]` for a frame with no opaque pixel. It SHALL write to the manifest entry `sprite` with `cellWidth`, `cellHeight`, `columns`, `frames`, `anchorY`, `hover` when the file has it, `idleHeight` and `frameReach`, SHALL NOT write a `rightReach`, and SHALL store the laid-out sheet as a PNG as the entry's original. When the measured `idleHeight` is not greater than 0, or no frame's `right` is greater than 0, the tool SHALL refuse the sheet with a reason, upload nothing and leave the manifest unchanged. The quality and byte limit rules of "Content image categories and output specifications" apply to the encoded sheet.

#### Scenario: A job sheet is laid out in two rows

- **WHEN** an 11-frame strip of 4400×342 with `--frames` holding `cellW` 400, `cellH` 342, `anchorY` 0.9357, `frames` 11 and a 400×342 `--drink` image is imported into `job-battle-sprites` as `job-6-male`
- **THEN** the output is 2400×684 with transparency, frames 0 to 5 in the first row, frames 6 to 10 and then the drinking frame in the second, and the entry's `sprite` has `cellWidth` 400, `cellHeight` 342, `columns` 6, `frames` 12 and `anchorY` 0.9357

#### Scenario: A monster sheet keeps one row and its hover

- **WHEN** a 5-frame strip of 1325×241 with `--frames` holding `cellW` 265, `cellH` 241, `anchorY` 0.9048, `frames` 5 and `hover` 90 is imported into `monster-battle-sprites` as `monster-1003`
- **THEN** the output is 1325×241 with transparency and the entry's `sprite` has `columns` 5, `frames` 5 and `hover` 90

#### Scenario: Measured numbers

- **GIVEN** a 5-frame strip with cells 100×100 and `anchorY` 0.9, whose frame 0 has its highest opaque row at y 20, and whose opaque columns within frames 0 to 4 run from x 30 to 69, 10 to 79, 25 to 74, 35 to 59 and 5 to 94
- **WHEN** it is imported with `--dry-run`
- **THEN** the tool reports `idleHeight` 70 and `frameReach` [20, 20], [40, 30], [25, 25], [15, 10], [45, 45]

#### Scenario: Rejected imports

##### Example: what is refused

| Command | Reason |
| --- | --- |
| `import monster-battle-sprites monster-1003 strip.png` | `--frames` is missing |
| a 1300×241 strip with `cellW` 265, `frames` 5 | the strip is not 1325 wide |
| `import job-battle-sprites job-6-male strip.webp --frames f.json` | a job sheet needs `--drink` |
| `import monster-battle-sprites monster-1003 strip.png --frames f.json --drink d.png` | a monster sheet takes no `--drink` |
| a job strip whose `frames` is 12 | a job strip has 11 frames |
| `import monsters monster-1003 art.png --frames f.json` | `--frames` is only for battle sprites |

- **WHEN** the command is run without `--dry-run`
- **THEN** the tool exits with a non-zero code, prints the reason, uploads nothing and leaves the manifest unchanged

#### Scenario: Dry run

- **WHEN** a valid battle sprite import is run with `--dry-run`
- **THEN** the tool prints the output size, quality, byte count, `idleHeight` and `frameReach`, writes a preview image, uploads nothing, leaves the manifest unchanged and exits with code 0

### Requirement: Generic battle sprites

The repository SHALL hold one generic battle sprite sheet for jobs and one for monsters as design assets, `frontend/src/assets/adventure/generic-job-battle-sprite.webp` and `frontend/src/assets/adventure/generic-monster-battle-sprite.webp`, each with a JSON file of the same name holding the sheet data in the shape of the manifest's `sprite`. The `design` command SHALL produce them: given `--frames <json>` and, for a 12-frame sheet, `--drink <image>`, it SHALL lay out, measure and encode the strip by the rules of "Battle sprite sheets" with a limit of 409600 bytes, and SHALL write the WebP and the JSON file beside it. Without `--frames` the `design` command SHALL behave as before.

#### Scenario: The generic monster sheet

- **WHEN** `design adventure generic-monster-battle-sprite <strip> --frames <json>` is run with a 1475×269 strip and `cellW` 295, `cellH` 269, `anchorY` 0.9182, `frames` 5
- **THEN** it writes `frontend/src/assets/adventure/generic-monster-battle-sprite.webp` of 1475×269 and `generic-monster-battle-sprite.json` with `cellWidth` 295, `cellHeight` 269, `columns` 5, `frames` 5, `anchorY` 0.9182 and the measured `idleHeight` and a `frameReach` of 5 pairs

#### Scenario: The generic job sheet has twelve frames

- **WHEN** `design adventure generic-job-battle-sprite <strip> --frames <json> --drink <image>` is run with an 11-frame strip
- **THEN** the written sheet has 6 columns and 2 rows and the JSON file has `columns` 6, `frames` 12 and a `frameReach` of 12 pairs

#### Scenario: A design asset without frames is unchanged

- **WHEN** `design ui paper-strip <source> --max-width 600` is run
- **THEN** it writes only `frontend/src/assets/ui/paper-strip.webp`, as before

### Requirement: Battle sprite lookup

The game frontend SHALL obtain every battle sprite sheet through one lookup that takes one of the two battle sprite categories and a key and returns the sheet's URL, its sheet data (`cellWidth`, `cellHeight`, `columns`, `frames`, `anchorY`, `hover` as 0 when absent, `idleHeight`, `frameReach`) and whether it is the generic sheet. When the manifest has the entry, the URL SHALL be `baseUrl + "/" + file` and the data the entry's `sprite`. When the manifest lacks the entry, the lookup SHALL return the bundled generic sheet of that category with the generic sheet's own data. The frontend SHALL provide the generic sheet of a category on its own as well, for a sheet that fails to load.

#### Scenario: Sheet present

- **WHEN** the manifest contains `monster-battle-sprites/monster-1003` with file `monster-battle-sprites/monster-1003.0a1b2c3d4e5f.webp`, base URL `https://ebo-assets.blazer030.dev` and `sprite` with `cellWidth` 265 and `hover` 90
- **THEN** the lookup for (`monster-battle-sprites`, `monster-1003`) returns `https://ebo-assets.blazer030.dev/monster-battle-sprites/monster-1003.0a1b2c3d4e5f.webp`, `cellWidth` 265, `hover` 90 and not generic

#### Scenario: Sheet missing

- **WHEN** the manifest has no entry for (`job-battle-sprites`, `job-13-male`)
- **THEN** the lookup returns the bundled generic job sheet, the generic job sheet's data with `frames` 12, and marks it as generic

#### Scenario: Hover defaults to zero

- **WHEN** the manifest entry's `sprite` has no `hover`
- **THEN** the lookup returns `hover` 0

## ADDED Requirements

### Requirement: Re-measuring uploaded battle sprite sheets

The tool SHALL provide `remeasure <category> [<key>] [--dry-run]` for the two battle sprite categories. For the named entry, or for every entry of the category when no key is given, it SHALL read the laid-out sheet stored as the entry's `original` from the originals storage with the upload credentials, measure `idleHeight` and `frameReach` by the rules of "Battle sprite sheets" using the entry's own `cellWidth`, `cellHeight`, `columns`, `frames` and `anchorY`, and rewrite the entry's `sprite` with the measured numbers and without `rightReach`. It SHALL NOT upload anything and SHALL NOT change the entry's `file`, `original`, `cellWidth`, `cellHeight`, `columns`, `frames`, `anchorY` or `hover`. With `--dry-run` it SHALL print the numbers and leave the manifest unchanged. It SHALL exit with a non-zero code, print the reason and leave the manifest unchanged — for every entry, also those already measured in the same run — when the category is not a battle sprite category, when the key is not in the manifest, when an original cannot be read, when an original's size is not `cellWidth` × `columns` wide and `cellHeight` × its number of rows high, or when a measured sheet would be refused by "Battle sprite sheets".

#### Scenario: One entry is re-measured

- **GIVEN** the manifest has `monster-battle-sprites/monster-1003` with file `monster-battle-sprites/monster-1003.0a1b2c3d4e5f.webp`, `sprite` with `cellWidth` 100, `cellHeight` 100, `columns` 5, `frames` 5, `anchorY` 0.9, `hover` 90, `idleHeight` 70 and `rightReach` 45, and its stored original has opaque columns within frames 0 to 4 running from x 30 to 69, 10 to 79, 25 to 74, 35 to 59 and 5 to 94
- **WHEN** `remeasure monster-battle-sprites monster-1003` is run
- **THEN** the entry's `sprite` has `frameReach` [20, 20], [40, 30], [25, 25], [15, 10], [45, 45], keeps `hover` 90 and `idleHeight` 70, has no `rightReach`, the entry's `file` and `original` are unchanged, and nothing is uploaded

#### Scenario: A whole category

- **WHEN** `remeasure job-battle-sprites` is run
- **THEN** every `job-battle-sprites` entry's `sprite` has a `frameReach` of 12 pairs and no `rightReach`, and entries of other categories are unchanged

#### Scenario: Refused re-measures

##### Example: what is refused

| Command or state | Reason |
| --- | --- |
| `remeasure monsters monster-1003` | `monsters` is not a battle sprite category |
| `remeasure monster-battle-sprites monster-9999` | the key is not in the manifest |
| the stored original of one entry of the category cannot be read | the original cannot be read |
| an original of 1300×241 for `cellWidth` 265, `columns` 5 | the original is not 1325 wide |

- **WHEN** the command is run
- **THEN** the tool exits with a non-zero code, prints the reason and leaves the manifest unchanged

#### Scenario: Dry run

- **WHEN** `remeasure monster-battle-sprites --dry-run` is run
- **THEN** the tool prints each key with its `idleHeight` and `frameReach`, leaves the manifest unchanged and exits with code 0
