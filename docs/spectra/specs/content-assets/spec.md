# content-assets Specification

## Purpose

Content images (items, monsters and pets, skills, job portraits, battlefields) are converted to fixed WebP specifications, stored in Cloudflare R2 under immutable content-hashed names, and referenced from a manifest kept in git. The game frontend resolves every content image through that manifest and shows a per-category placeholder when an image is missing.

## Requirements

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

---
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


<!-- @trace
source: widen-portrait-canvas
updated: 2026-12-13
code:
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Domain/Content/CombatWeights.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - backend/EndlessBattle.Tests/Support/TestJobs.cs
  - docs/art/prompts/demo/JobTierTwoManual.md
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - frontend/src/game/skillOverview.ts
  - frontend/src/ui/create/JobBook.css
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - tools/assets/src/preview.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - admin/src/content/skills/SkillConverter.ts
  - docs/art/prompts/demo/JobTierTwo.md
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/DerivedStatsTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - frontend/src/render/portraitFigure.ts
  - backend/content/skills.json
  - admin/src/content/skills/skillFormValues.ts
  - frontend/src/assets/placeholders/portraits.svg
  - admin/src/api/schema.ts
  - docs/art/README.md
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/assets/content-manifest.json
  - tools/assets/src/process.ts
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - admin/src/content/jobs/jobCombatWeights.ts
tests:
  - frontend/src/api/skillData.test.ts
  - tools/assets/src/portrait.test.ts
  - frontend/src/render/portraitFigure.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/api/client.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/game/stageModel.test.ts
-->

---
### Requirement: Immutable content-hashed upload

The import tool SHALL name each output `<category>/<key>.<hash>.webp`, where `<hash>` is the first 12 lowercase hexadecimal characters of the SHA-256 of the WebP bytes, and SHALL upload it to the `ebo-content` bucket with `Content-Type: image/webp` and `Cache-Control: public, max-age=31536000, immutable`. It SHALL upload the source file unchanged to the `ebo-originals` bucket as `<category>/<key>.<source hash>.<source extension>`. It SHALL skip uploading an object that already exists and SHALL never overwrite or delete objects. It SHALL write the manifest only after both uploads succeed. With `--dry-run` it SHALL produce the output and preview without uploading or changing the manifest.

#### Scenario: Replacing an image

- **WHEN** a new source is imported for a key that already has a manifest entry
- **THEN** the new file is uploaded under a new hashed name, the old object stays in the bucket, and the manifest entry points to the new file

#### Scenario: Upload failure keeps the manifest

- **WHEN** the upload to `ebo-content` fails
- **THEN** the tool exits with a non-zero code and the manifest file is byte-for-byte unchanged

#### Scenario: Re-import of identical output

- **WHEN** the same source is imported again with the same options
- **THEN** no upload is performed and the manifest is unchanged


<!-- @trace
source: content-asset-pipeline
updated: 2026-11-09
code:
  - docs/art/README.md
  - docs/superpowers/specs/2026-10-22-wog-remake-rulings.md
  - tools/assets/src/cli.ts
  - frontend/src/assets/placeholders/items.svg
  - tools/assets/src/process.ts
  - frontend/src/assets/placeholders/skills.svg
  - tools/assets/src/design.ts
  - docs/art/prompts.md
  - frontend/src/render/contentAssets.ts
  - tools/assets/src/main.ts
  - tools/assets/src/r2Storage.ts
  - frontend/src/assets/content-manifest.json
  - scripts/import-art.sh
  - frontend/src/assets/placeholders/monsters.svg
  - frontend/src/assets/placeholders/battlefields.svg
  - frontend/src/assets/art/.gitkeep
  - tools/assets/src/missing.ts
  - frontend/src/render/artIndex.ts
  - tools/assets/src/testing/images.ts
  - tools/assets/src/publish.ts
  - frontend/src/render/StageRenderer.ts
  - tools/assets/src/storage.ts
  - frontend/tsconfig.app.json
  - tools/assets/src/credentials.ts
  - CLAUDE.md
  - tools/assets/src/manifest.ts
  - tools/assets/src/testing/fakeStorage.ts
  - docs/superpowers/specs/2026-10-23-deferred-backlog.md
  - frontend/src/assets/placeholders/portraits.svg
  - tools/assets/src/preview.ts
  - frontend/src/assets/placeholders/job-icons.svg
tests:
  - tools/assets/src/cli.test.ts
  - frontend/src/render/artIndex.test.ts
  - tools/assets/src/publish.test.ts
  - tools/assets/src/r2Storage.test.ts
  - tools/assets/src/design.test.ts
  - frontend/src/render/artAssets.test.ts
  - frontend/src/test/artRules.ts
  - frontend/src/render/contentAssets.test.ts
  - tools/assets/src/portrait.test.ts
  - tools/assets/src/process.test.ts
  - tools/assets/src/credentials.test.ts
  - tools/assets/src/missing.test.ts
-->

---
### Requirement: Upload credentials

The import tool SHALL read `R2_ENDPOINT`, `R2_ACCESS_KEY_ID` and `R2_SECRET_ACCESS_KEY` from `.env.r2` at the repository root, a file ignored by git, and SHALL NOT print their values. When the file or a field is missing and the run is not `--dry-run`, the tool SHALL exit with a non-zero code naming the missing field.

#### Scenario: Missing credentials

- **WHEN** `.env.r2` lacks `R2_SECRET_ACCESS_KEY` and an import without `--dry-run` is run
- **THEN** the tool exits with a non-zero code, names `R2_SECRET_ACCESS_KEY` as missing, and uploads nothing

#### Scenario: Dry run needs no credentials

- **WHEN** `.env.r2` does not exist and an import with `--dry-run` is run
- **THEN** the output and preview are produced and the tool exits with code 0


<!-- @trace
source: content-asset-pipeline
updated: 2026-11-09
code:
  - docs/art/README.md
  - docs/superpowers/specs/2026-10-22-wog-remake-rulings.md
  - tools/assets/src/cli.ts
  - frontend/src/assets/placeholders/items.svg
  - tools/assets/src/process.ts
  - frontend/src/assets/placeholders/skills.svg
  - tools/assets/src/design.ts
  - docs/art/prompts.md
  - frontend/src/render/contentAssets.ts
  - tools/assets/src/main.ts
  - tools/assets/src/r2Storage.ts
  - frontend/src/assets/content-manifest.json
  - scripts/import-art.sh
  - frontend/src/assets/placeholders/monsters.svg
  - frontend/src/assets/placeholders/battlefields.svg
  - frontend/src/assets/art/.gitkeep
  - tools/assets/src/missing.ts
  - frontend/src/render/artIndex.ts
  - tools/assets/src/testing/images.ts
  - tools/assets/src/publish.ts
  - frontend/src/render/StageRenderer.ts
  - tools/assets/src/storage.ts
  - frontend/tsconfig.app.json
  - tools/assets/src/credentials.ts
  - CLAUDE.md
  - tools/assets/src/manifest.ts
  - tools/assets/src/testing/fakeStorage.ts
  - docs/superpowers/specs/2026-10-23-deferred-backlog.md
  - frontend/src/assets/placeholders/portraits.svg
  - tools/assets/src/preview.ts
  - frontend/src/assets/placeholders/job-icons.svg
tests:
  - tools/assets/src/cli.test.ts
  - frontend/src/render/artIndex.test.ts
  - tools/assets/src/publish.test.ts
  - tools/assets/src/r2Storage.test.ts
  - tools/assets/src/design.test.ts
  - frontend/src/render/artAssets.test.ts
  - frontend/src/test/artRules.ts
  - frontend/src/render/contentAssets.test.ts
  - tools/assets/src/portrait.test.ts
  - tools/assets/src/process.test.ts
  - tools/assets/src/credentials.test.ts
  - tools/assets/src/missing.test.ts
-->

---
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

---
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

---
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

---
### Requirement: Design asset import

The import tool SHALL provide a `design <group> <name> <source> [--max-width <n>]` command that writes `frontend/src/assets/<group>/<name>.webp` at quality 85, keeping transparency and without trimming, resizing proportionally when `--max-width` is smaller than the source width. Group and name SHALL match `^[a-z0-9-]+$`. The command SHALL reject outputs larger than 307200 bytes without writing the file.

#### Scenario: Design asset written

- **WHEN** `design ui paper-strip ./strip.png --max-width 600` is run with a 1200-pixel-wide source
- **THEN** `frontend/src/assets/ui/paper-strip.webp` is written 600 pixels wide

#### Scenario: Design asset too large

- **WHEN** the encoded output exceeds 307200 bytes
- **THEN** the command exits with a non-zero code and no file is written

<!-- @trace
source: content-asset-pipeline
updated: 2026-11-09
code:
  - docs/art/README.md
  - docs/superpowers/specs/2026-10-22-wog-remake-rulings.md
  - tools/assets/src/cli.ts
  - frontend/src/assets/placeholders/items.svg
  - tools/assets/src/process.ts
  - frontend/src/assets/placeholders/skills.svg
  - tools/assets/src/design.ts
  - docs/art/prompts.md
  - frontend/src/render/contentAssets.ts
  - tools/assets/src/main.ts
  - tools/assets/src/r2Storage.ts
  - frontend/src/assets/content-manifest.json
  - scripts/import-art.sh
  - frontend/src/assets/placeholders/monsters.svg
  - frontend/src/assets/placeholders/battlefields.svg
  - frontend/src/assets/art/.gitkeep
  - tools/assets/src/missing.ts
  - frontend/src/render/artIndex.ts
  - tools/assets/src/testing/images.ts
  - tools/assets/src/publish.ts
  - frontend/src/render/StageRenderer.ts
  - tools/assets/src/storage.ts
  - frontend/tsconfig.app.json
  - tools/assets/src/credentials.ts
  - CLAUDE.md
  - tools/assets/src/manifest.ts
  - tools/assets/src/testing/fakeStorage.ts
  - docs/superpowers/specs/2026-10-23-deferred-backlog.md
  - frontend/src/assets/placeholders/portraits.svg
  - tools/assets/src/preview.ts
  - frontend/src/assets/placeholders/job-icons.svg
tests:
  - tools/assets/src/cli.test.ts
  - frontend/src/render/artIndex.test.ts
  - tools/assets/src/publish.test.ts
  - tools/assets/src/r2Storage.test.ts
  - tools/assets/src/design.test.ts
  - frontend/src/render/artAssets.test.ts
  - frontend/src/test/artRules.ts
  - frontend/src/render/contentAssets.test.ts
  - tools/assets/src/portrait.test.ts
  - tools/assets/src/process.test.ts
  - tools/assets/src/credentials.test.ts
  - tools/assets/src/missing.test.ts
-->

---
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

---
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

---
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

---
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

---
### Requirement: March background images

In addition to the categories of "Content image categories and output specifications", the import tool SHALL accept the category `march-backgrounds`, the three scrolling layers of a place's adventure stage. Its keys SHALL be `<place id>-far`, `<place id>-mid` and `<place id>-ground` for every place in `backend/content/world.json`.

The tool SHALL NOT convert, resize or re-encode a `march-backgrounds` source: the uploaded image SHALL be the source file's bytes unchanged, named by its content hash as "Immutable content-hashed upload" says, and the manifest entry's `file` and `original` SHALL name that same object. The tool SHALL reject the source, upload nothing and leave the manifest unchanged, when the source is not a WebP image, when its height is less than 821 or more than 823, when its width is less than 1024 or more than 2048, or when it is larger than 204800 bytes. A key that is not one of the expected keys SHALL be rejected, and with `--dry-run` SHALL only print a warning, as for the other categories.

The missing image report SHALL list `march-backgrounds` with its expected keys, three per place.

The game SHALL NOT have a placeholder image for this category: the adventure stage falls back to the generic layers bundled with the game (see the `adventure-screen` capability, "The stage background is three layers that scroll with the march").

#### Scenario: A layer is uploaded as it is

- **WHEN** a 1900×822 WebP of 150000 bytes is imported as `march-backgrounds` `7-far`
- **THEN** the uploaded object has exactly the source's bytes, and the manifest entry `march-backgrounds/7-far` names it as both `file` and `original`

#### Scenario: Sources that are rejected

##### Example: rejected sources

| Source | Reason |
| --- | --- |
| a 1900×822 PNG | not a WebP |
| a 1900×800 WebP | height is outside 821 to 823 |
| a 900×822 WebP | narrower than 1024 |
| a 1900×822 WebP of 250000 bytes | larger than 204800 bytes |

- **WHEN** that source is imported as `march-backgrounds` `7-far`
- **THEN** the tool reports the reason, uploads nothing and leaves the manifest unchanged

#### Scenario: Unknown key

- **WHEN** a valid source is imported as `march-backgrounds` `7-sky`, or as `99-far` when no place has id 99
- **THEN** the tool rejects it; with `--dry-run` it only prints a warning

#### Scenario: Missing report

- **WHEN** the manifest has `march-backgrounds/1-far` and `march-backgrounds/1-mid` only and `world.json` has places 1 and 2
- **THEN** the missing report for `march-backgrounds` lists `1-ground`, `2-far`, `2-mid` and `2-ground`

<!-- @trace
source: march-backgrounds-per-place
updated: 2026-12-28
code:
  - docs/art/README.md
  - frontend/src/game/stageModel.ts
  - tools/assets/src/preview.ts
  - frontend/src/render/marchLayers.ts
  - frontend/src/assets/adventure/march-central-plain-far.webp
  - tools/assets/src/process.ts
  - frontend/src/ui/adventure/AdventureStage.css
  - frontend/src/render/contentAssets.ts
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - tools/assets/src/missing.ts
  - frontend/src/assets/adventure/march-central-plain-ground.webp
  - frontend/src/ui/adventure/AdventureStage.tsx
  - tools/assets/src/cli.ts
  - frontend/src/game/battlePlayback.ts
  - frontend/src/ui/adventure/MarchBackground.tsx
  - frontend/src/assets/content-manifest.json
  - tools/assets/src/marchBackground.ts
  - frontend/src/assets/adventure/march-central-plain-mid.webp
  - frontend/src/motion/timings.ts
tests:
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - tools/assets/src/cli.test.ts
  - frontend/src/render/marchLayers.test.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/adventure/MarchBackground.test.tsx
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - tools/assets/src/marchBackground.test.ts
-->