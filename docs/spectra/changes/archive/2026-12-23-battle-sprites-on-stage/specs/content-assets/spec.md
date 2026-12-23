## MODIFIED Requirements

### Requirement: Content image categories and output specifications

The import tool SHALL convert a source image into a WebP whose canvas, composition, transparency and byte limit follow its category:

| Category | Key | Canvas | Composition | Alpha | Quality | Max bytes |
|---|---|---|---|---|---|---|
| portraits | `<job id>-male` or `<job id>-female` | 1200×1200 | see "Portrait alignment" | yes | 80 | 163840 |
| skills | `<skill id>` | 128×128 | scaled to cover, center-cropped | no | 85 | 12288 |
| items | `<item id>` | 160×160 | trimmed artwork, long side 88% of canvas, centered | yes | 85 | 20480 |
| monsters | `<monster id>` | 540×540 | trimmed artwork scaled to fit 513 wide by 486 tall, horizontally centered, lowest opaque row at y=529 | yes | 80 | 61440 |
| battlefields | `<place id>` | 1024×1024 | scaled to cover, center-cropped | no | 75 | 153600 |
| room-badges | `<inn room id>` | 128×128 | trimmed artwork, long side 88% of canvas, centered | yes | 85 | 16384 |
| room-backgrounds | `<inn room id>` | 800×450 | scaled to cover, center-cropped | no | 75 | 61440 |
| job-scenes | `<job id>` | 734×236 | scaled to cover, center-cropped | no | 75 | 40960 |
| job-backgrounds | `<job id>` | 1008×576 | scaled to cover, center-cropped | no | 75 | 122880 |
| job-seals | `<job id>` of a job without a parent | 160×160 | trimmed artwork, long side 88% of canvas, centered | yes | 85 | 16384 |
| job-battle-sprites | `<job id>-male` or `<job id>-female` | 6 cells wide by 2 cells tall | see "Battle sprite sheets" | yes | 80 | 409600 |
| monster-battle-sprites | `<monster id>` | 5 cells wide by 1 cell tall | see "Battle sprite sheets" | yes | 80 | 307200 |

A pixel SHALL count as opaque when its alpha is greater than 24. Keys SHALL match `^[a-z0-9-]+$` and SHALL be one of the category's expected keys derived from `backend/content` (see "Missing image report"); with `--dry-run` an unknown key SHALL only print a warning. When the encoded file exceeds the limit, the tool SHALL retry with quality lowered by 5 each time and SHALL reject the image when quality 60 still exceeds the limit. When the source must be enlarged to reach the composition size, the tool SHALL still produce the output and SHALL print a warning.

#### Scenario: Item icon is centered on a square canvas

- **WHEN** an item source image whose opaque area is 152×546 is imported into `items`
- **THEN** the output is 160×160 with transparency, the opaque area's long side is 141 pixels (88% of 160, rounded) and the opaque area is centered

#### Scenario: Room badge is centered on a square canvas

- **WHEN** a room badge source image whose opaque area is 273×272 is imported into `room-badges`
- **THEN** the output is 128×128 with transparency and the opaque area's long side is 113 pixels (88% of 128, rounded), centered

#### Scenario: Room background covers its canvas

- **WHEN** a 1280×720 room background is imported into `room-backgrounds`
- **THEN** the output is 800×450 without transparency, scaled to cover and center-cropped

#### Scenario: Job scene covers its canvas

- **WHEN** a 1468×472 job scene is imported into `job-scenes`
- **THEN** the output is 734×236 without transparency, scaled to cover and center-cropped

#### Scenario: Seal only for a first-tier job

- **WHEN** `import job-seals job-10 <source>` is run without `--dry-run` while `job-10` has parent `job-6`
- **THEN** the tool exits with a non-zero code naming `job-seals/job-10`, uploads nothing and leaves the manifest unchanged

#### Scenario: Oversized output is rejected

- **WHEN** a battlefield image still exceeds 153600 bytes at quality 60
- **THEN** the tool exits with a non-zero code, prints the reason, uploads nothing and leaves the manifest unchanged

#### Scenario: Unknown category or invalid key

- **WHEN** the category is not one of the twelve categories or the key contains characters outside `a-z`, `0-9` and `-`
- **THEN** the tool exits with a non-zero code and leaves the manifest unchanged

#### Scenario: Key not defined in content

- **WHEN** `import portraits job-6 <source>` is run without `--dry-run` while `backend/content` defines job `job-6`
- **THEN** the tool exits with a non-zero code naming `portraits/job-6`, uploads nothing and leaves the manifest unchanged; with `--dry-run` it prints the same message as a warning and exits with code 0

#### Scenario: Skill icon covers its canvas

- **WHEN** a 360×360 skill icon without transparency is imported into `skills`
- **THEN** the output is 128×128 without transparency, scaled to cover and center-cropped

#### Scenario: Job icons are no longer a category

- **WHEN** `pnpm cli import job-icons job-6 warrior.png` is run
- **THEN** the tool exits with a non-zero code, uploads nothing and leaves the manifest unchanged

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

- **WHEN** the manifest contains `monster-battle-sprites/monster-1003` with file `monster-battle-sprites/monster-1003.0a1b2c3d4e5f.webp` and `sprite` `{ "cellWidth": 265, "cellHeight": 241, "columns": 5, "frames": 5, "anchorY": 0.9048, "hover": 90, "idleHeight": 160, "rightReach": 120 }`
- **THEN** the format check accepts it, and rejects the same entry without `sprite`

#### Scenario: The built manifest keeps the sheet data

- **WHEN** the manifest is slimmed for a production build
- **THEN** each entry has `file`, a battle sprite entry also has its `sprite`, and no entry has `original` or `headY`

#### Scenario: A job icon entry is rejected

- **WHEN** the manifest contains `job-icons/job-6` with file `job-icons/job-6.0a1b2c3d4e5f.webp`
- **THEN** the format check fails because `job-icons` is not a category

### Requirement: Frontend content image lookup

The game frontend SHALL obtain every content image through a single lookup that takes a category and a key and returns a URL and whether it is a placeholder. When the manifest has the entry, the URL SHALL be `baseUrl + "/" + file`. When the manifest lacks the entry, the URL SHALL be the bundled placeholder for that category. When an image fails to load, the frontend SHALL display the category placeholder instead.

#### Scenario: Image present

- **WHEN** the manifest contains `monsters/monster-1` with file `monsters/monster-1.3fa2c1d04e5b.webp` and base URL `https://ebo-assets.blazer030.dev`
- **THEN** the lookup for (`monsters`, `monster-1`) returns `https://ebo-assets.blazer030.dev/monsters/monster-1.3fa2c1d04e5b.webp` and not a placeholder

#### Scenario: Image missing

- **WHEN** the manifest has no entry for (`items`, `item-9999`)
- **THEN** the lookup returns the items placeholder and marks it as a placeholder

#### Scenario: Battle stage without a battle sprite sheet

- **WHEN** the adventure stage shows a hero or a monster whose battle sprite sheet is not in the manifest
- **THEN** the stage draws it with the generic battle sprite sheet of its category, as "Battle sprite lookup" says, and the monster's name stays in its name plate

### Requirement: Missing image report

The import tool SHALL provide a `missing [<category>]` command that derives the expected keys from `backend/content` (portraits: every job id with `-male` and `-female`; skills: skill ids; items: item ids; monsters: monster ids; battlefields: place ids; room-badges and room-backgrounds: the room ids in `inn.json`; job-scenes and job-backgrounds: job ids; job-seals: the ids of jobs without a parent; job-battle-sprites: every job id with `-male` and `-female`; monster-battle-sprites: monster ids), compares them with the manifest, and prints per category the count with images, the expected count, the missing keys and any manifest keys the content does not define. It SHALL exit with code 0.

#### Scenario: Report counts

- **WHEN** the manifest holds 8 portraits and `backend/content/jobs.json` defines 12 jobs
- **THEN** the report shows portraits as 8 of 24 and lists the 16 missing keys

#### Scenario: Room keys come from the inn

- **WHEN** `backend/content/inn.json` defines 6 rooms and the manifest holds no room images
- **THEN** the report shows room-badges and room-backgrounds each as 0 of 6 and lists the 6 room ids

#### Scenario: Manifest key not in content

- **WHEN** the manifest holds `monsters/monster-l` and `backend/content/monsters.json` has no monster with that id
- **THEN** the monsters line of the report is followed by a line listing `monster-l` as extra


#### Scenario: Seal keys are first-tier jobs

- **WHEN** `backend/content/jobs.json` defines 4 jobs without a parent and 8 with one, and the manifest holds no seals
- **THEN** the report shows job-seals as 0 of 4 and lists `job-6`, `job-7`, `job-8` and `job-9`

#### Scenario: Battle sprite lines

- **WHEN** `backend/content` defines 14 jobs and 402 monsters and the manifest holds 20 job battle sprite sheets and 43 monster battle sprite sheets
- **THEN** the report shows job-battle-sprites as 20 of 28 and monster-battle-sprites as 43 of 402, each followed by its missing keys

#### Scenario: The report has no job icon line

- **WHEN** `pnpm cli missing` is run without a category
- **THEN** the report has one line per category of the table in "Content image categories and output specifications" and no `job-icons` line

## ADDED Requirements

### Requirement: Battle sprite sheets

For the categories `job-battle-sprites` and `monster-battle-sprites` the import command SHALL take a horizontal strip of equally sized frames that are already cut, anchored and outlined, together with `--frames <json>`, a file holding `cellW`, `cellH`, `anchorY`, `frames` and optionally `hover` (frame pixels). It SHALL NOT trim, scale or recompose the artwork. A job sheet SHALL be imported from an 11-frame strip and `--drink <image>`, one more frame of the same size, and SHALL be laid out as 12 frames in 6 columns and 2 rows, the drinking frame last. A monster sheet SHALL be imported from a 5-frame strip and SHALL stay one row of 5 columns.

The tool SHALL reject the import, upload nothing and leave the manifest unchanged when `--frames` is missing; when the strip is not `cellW` × `frames` wide and `cellH` tall; when `frames` is not 11 for a job or not 5 for a monster; when a job has no `--drink` or the drinking frame is not `cellW` by `cellH`; when a monster is given `--drink`; and when `--frames` or `--drink` is given for any other category.

The tool SHALL measure, with a pixel counted as opaque when its alpha is greater than 24: `idleHeight`, the distance in frame pixels from the highest opaque row of frame 0 to the row at `anchorY` × `cellH`; and `rightReach`, the largest distance over all frames from the frame's horizontal centre to the right edge of its rightmost opaque column. It SHALL write to the manifest entry `sprite` with `cellWidth`, `cellHeight`, `columns`, `frames`, `anchorY`, `hover` when the file has it, `idleHeight` and `rightReach`, and SHALL store the laid-out sheet as a PNG as the entry's original. When the measured `idleHeight` or `rightReach` is not greater than 0, the tool SHALL refuse the sheet with a reason, upload nothing and leave the manifest unchanged. The quality and byte limit rules of "Content image categories and output specifications" apply to the encoded sheet.

#### Scenario: A job sheet is laid out in two rows

- **WHEN** an 11-frame strip of 4400×342 with `--frames` holding `cellW` 400, `cellH` 342, `anchorY` 0.9357, `frames` 11 and a 400×342 `--drink` image is imported into `job-battle-sprites` as `job-6-male`
- **THEN** the output is 2400×684 with transparency, frames 0 to 5 in the first row, frames 6 to 10 and then the drinking frame in the second, and the entry's `sprite` has `cellWidth` 400, `cellHeight` 342, `columns` 6, `frames` 12 and `anchorY` 0.9357

#### Scenario: A monster sheet keeps one row and its hover

- **WHEN** a 5-frame strip of 1325×241 with `--frames` holding `cellW` 265, `cellH` 241, `anchorY` 0.9048, `frames` 5 and `hover` 90 is imported into `monster-battle-sprites` as `monster-1003`
- **THEN** the output is 1325×241 with transparency and the entry's `sprite` has `columns` 5, `frames` 5 and `hover` 90

#### Scenario: Measured numbers

- **GIVEN** a 5-frame strip with cells 100×100 and `anchorY` 0.9, whose frame 0 has its highest opaque row at y 20 and whose frame 4 has its rightmost opaque column at x 94 within that frame (right edge at 95)
- **WHEN** it is imported with `--dry-run`
- **THEN** the tool reports `idleHeight` 70 and `rightReach` 45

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
- **THEN** the tool prints the output size, quality, byte count, `idleHeight` and `rightReach`, writes a preview image, uploads nothing, leaves the manifest unchanged and exits with code 0

### Requirement: Generic battle sprites

The repository SHALL hold one generic battle sprite sheet for jobs and one for monsters as design assets, `frontend/src/assets/adventure/generic-job-battle-sprite.webp` and `frontend/src/assets/adventure/generic-monster-battle-sprite.webp`, each with a JSON file of the same name holding the sheet data in the shape of the manifest's `sprite`. The `design` command SHALL produce them: given `--frames <json>` and, for a 12-frame sheet, `--drink <image>`, it SHALL lay out, measure and encode the strip by the rules of "Battle sprite sheets" with a limit of 409600 bytes, and SHALL write the WebP and the JSON file beside it. Without `--frames` the `design` command SHALL behave as before.

#### Scenario: The generic monster sheet

- **WHEN** `design adventure generic-monster-battle-sprite <strip> --frames <json>` is run with a 1475×269 strip and `cellW` 295, `cellH` 269, `anchorY` 0.9182, `frames` 5
- **THEN** it writes `frontend/src/assets/adventure/generic-monster-battle-sprite.webp` of 1475×269 and `generic-monster-battle-sprite.json` with `cellWidth` 295, `cellHeight` 269, `columns` 5, `frames` 5, `anchorY` 0.9182 and the measured `idleHeight` and `rightReach`

#### Scenario: The generic job sheet has twelve frames

- **WHEN** `design adventure generic-job-battle-sprite <strip> --frames <json> --drink <image>` is run with an 11-frame strip
- **THEN** the written sheet has 6 columns and 2 rows and the JSON file has `columns` 6 and `frames` 12

#### Scenario: A design asset without frames is unchanged

- **WHEN** `design ui paper-strip <source> --max-width 600` is run
- **THEN** it writes only `frontend/src/assets/ui/paper-strip.webp`, as before

### Requirement: Battle sprite lookup

The game frontend SHALL obtain every battle sprite sheet through one lookup that takes one of the two battle sprite categories and a key and returns the sheet's URL, its sheet data (`cellWidth`, `cellHeight`, `columns`, `frames`, `anchorY`, `hover` as 0 when absent, `idleHeight`, `rightReach`) and whether it is the generic sheet. When the manifest has the entry, the URL SHALL be `baseUrl + "/" + file` and the data the entry's `sprite`. When the manifest lacks the entry, the lookup SHALL return the bundled generic sheet of that category with the generic sheet's own data. The frontend SHALL provide the generic sheet of a category on its own as well, for a sheet that fails to load.

#### Scenario: Sheet present

- **WHEN** the manifest contains `monster-battle-sprites/monster-1003` with file `monster-battle-sprites/monster-1003.0a1b2c3d4e5f.webp`, base URL `https://ebo-assets.blazer030.dev` and `sprite` with `cellWidth` 265 and `hover` 90
- **THEN** the lookup for (`monster-battle-sprites`, `monster-1003`) returns `https://ebo-assets.blazer030.dev/monster-battle-sprites/monster-1003.0a1b2c3d4e5f.webp`, `cellWidth` 265, `hover` 90 and not generic

#### Scenario: Sheet missing

- **WHEN** the manifest has no entry for (`job-battle-sprites`, `job-13-male`)
- **THEN** the lookup returns the bundled generic job sheet, the generic job sheet's data with `frames` 12, and marks it as generic

#### Scenario: Hover defaults to zero

- **WHEN** the manifest entry's `sprite` has no `hover`
- **THEN** the lookup returns `hover` 0
