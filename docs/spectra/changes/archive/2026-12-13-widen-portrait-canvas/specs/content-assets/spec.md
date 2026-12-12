## MODIFIED Requirements

### Requirement: Content image categories and output specifications

The import tool SHALL convert a source image into a WebP whose canvas, composition, transparency and byte limit follow its category:

| Category | Key | Canvas | Composition | Alpha | Quality | Max bytes |
|---|---|---|---|---|---|---|
| portraits | `<job id>-male` or `<job id>-female` | 1200×1200 | see "Portrait alignment" | yes | 80 | 163840 |
| job-icons | `<job id>` | 96×96 | trimmed artwork, long side 88% of canvas, centered | yes | 85 | 12288 |
| skills | `<skill id>` | 128×128 | scaled to cover, center-cropped | no | 85 | 12288 |
| items | `<item id>` | 160×160 | trimmed artwork, long side 88% of canvas, centered | yes | 85 | 20480 |
| monsters | `<monster id>` | 540×540 | trimmed artwork scaled to fit 513 wide by 486 tall, horizontally centered, lowest opaque row at y=529 | yes | 80 | 61440 |
| battlefields | `<place id>` | 1024×1024 | scaled to cover, center-cropped | no | 75 | 153600 |
| room-badges | `<inn room id>` | 128×128 | trimmed artwork, long side 88% of canvas, centered | yes | 85 | 16384 |
| room-backgrounds | `<inn room id>` | 800×450 | scaled to cover, center-cropped | no | 75 | 61440 |
| job-scenes | `<job id>` | 734×236 | scaled to cover, center-cropped | no | 75 | 40960 |
| job-backgrounds | `<job id>` | 1008×576 | scaled to cover, center-cropped | no | 75 | 122880 |
| job-seals | `<job id>` of a job without a parent | 160×160 | trimmed artwork, long side 88% of canvas, centered | yes | 85 | 16384 |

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

- **WHEN** the category is not one of the eleven categories or the key contains characters outside `a-z`, `0-9` and `-`
- **THEN** the tool exits with a non-zero code and leaves the manifest unchanged

#### Scenario: Key not defined in content

- **WHEN** `import portraits job-6 <source>` is run without `--dry-run` while `backend/content` defines job `job-6`
- **THEN** the tool exits with a non-zero code naming `portraits/job-6`, uploads nothing and leaves the manifest unchanged; with `--dry-run` it prints the same message as a warning and exits with code 0

#### Scenario: Skill icon covers its canvas

- **WHEN** a 360×360 skill icon without transparency is imported into `skills`
- **THEN** the output is 128×128 without transparency, scaled to cover and center-cropped

### Requirement: Portrait alignment

For `portraits`, the import tool SHALL scale and place the figure so that the figure top lands at y=80, the lowest opaque row lands at y=1180 and the body axis lands at x=600 on the 1200×1200 canvas. The figure top SHALL default to the topmost opaque row; when `--head-y <n>` is given, the figure top SHALL be row `n` of the source and that value SHALL be stored in the manifest entry as `headY`. The body axis SHALL be the median of the per-row midpoints of opaque pixels between 35% and 95% of the figure height measured from the figure top. The tool SHALL reject the portrait when any opaque pixel would fall outside the canvas, naming the side that overflows.

#### Scenario: Portraits share feet line and axis

- **WHEN** two portraits of different source sizes are imported without `--head-y`
- **THEN** both outputs are 1200×1200, both have their lowest opaque row at y=1180 and their body axes at x=600

##### Example: figure scaling

- **GIVEN** a source whose opaque rows span y=0 to y=999 (height 1000)
- **WHEN** it is imported into `portraits`
- **THEN** its topmost opaque row lands at y=80 and its lowest opaque row at y=1180

#### Scenario: Head position override

- **WHEN** a portrait is imported with `--head-y 40`
- **THEN** row 40 of the source is mapped to y=80, the manifest entry records `"headY": 40`, and re-importing the same source with the same value produces the same file name

#### Scenario: Weapon held out to the side fits the canvas

- **WHEN** a portrait whose opaque area reaches 550 pixels to one side of its body axis after scaling is imported
- **THEN** the import succeeds and the whole opaque area is inside the 1200×1200 canvas

#### Scenario: Figure overflows the canvas

- **WHEN** scaling and axis alignment would put opaque pixels left of x=0
- **THEN** the tool exits with a non-zero code and reports that the left side overflows

