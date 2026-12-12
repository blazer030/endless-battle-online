# content-assets Specification

## Purpose

Content images (items, monsters and pets, skills, job portraits, job icons, battlefields) are converted to fixed WebP specifications, stored in Cloudflare R2 under immutable content-hashed names, and referenced from a manifest kept in git. The game frontend resolves every content image through that manifest and shows a per-category placeholder when an image is missing.

## Requirements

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
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - docs/art/prompts/demo/JobTierTwo.md
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/DerivedStatsTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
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
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - docs/art/prompts/demo/JobTierTwo.md
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/DerivedStatsTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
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

The manifest `frontend/src/assets/content-manifest.json` SHALL contain `baseUrl` (an `https://` URL without a trailing slash) and `assets`, an object keyed by `<category>/<key>` whose entries have `file` (the R2 object key), `original` (the originals object key) and, for portraits imported with an override, `headY`. The tool SHALL write `assets` keys in ascending order. Every entry's category SHALL be one of the eleven categories and its `file` SHALL match `<category>/<key>.<12 hex>.webp`.

#### Scenario: Manifest format check

- **WHEN** the frontend tests run against the committed manifest
- **THEN** they fail if any entry has an unknown category, a `file` not matching its key, or a `baseUrl` that is not `https://`

#### Scenario: Room categories are accepted

- **WHEN** the manifest contains `room-badges/apprentice-loft` with file `room-badges/apprentice-loft.0a1b2c3d4e5f.webp`
- **THEN** the format check accepts it


#### Scenario: Job categories are accepted

- **WHEN** the manifest contains `job-scenes/job-10` with file `job-scenes/job-10.0a1b2c3d4e5f.webp`
- **THEN** the format check accepts it


<!-- @trace
source: character-jobs
updated: 2026-12-02
code:
  - tools/assets/src/process.ts
  - frontend/src/assets/character/guild-hall.webp
  - frontend/src/ui/character/testing.ts
  - frontend/src/ui/character/RegistrationCard.tsx
  - frontend/src/assets/character/tier-shield.webp
  - frontend/src/game/jobTexts.ts
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/ui/character/JobChangedPopup.tsx
  - tools/assets/src/preview.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/assets/placeholders/job-seals.svg
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/character/JobRowButton.tsx
  - docs/art/README.md
  - frontend/src/ui/SkillsScreen.tsx
  - frontend/src/render/portraitFigure.ts
  - frontend/src/game/jobPages.ts
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - frontend/src/ui/character/JobDetail.tsx
  - frontend/src/assets/placeholders/job-scenes.svg
  - frontend/src/assets/character/sheet.webp
  - frontend/src/game/skills.ts
  - frontend/src/ui/PortraitFigure.css
  - backend/EndlessBattle.Domain/Equipment/Unequipping.cs
  - frontend/src/ui/character/JobList.tsx
  - frontend/src/assets/character/sheet-top.webp
  - frontend/src/ui/create/JobBook.tsx
  - frontend/src/assets/placeholders/job-backgrounds.svg
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Domain/Equipment/UnequippingTests.cs
  - frontend/src/assets/character/info-frame.webp
  - frontend/src/ui/create/flavor.ts
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/JobPages.css
  - frontend/src/game/characterScreen.ts
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Api/Endpoints/JobEndpoints.cs
  - docs/superpowers/specs/2026-10-21-wog-remake-design.md
  - tools/assets/src/missing.ts
  - backend/EndlessBattle.Application/Jobs/JobService.cs
  - frontend/src/game/skillOverview.ts
  - frontend/src/ui/PortraitFigure.tsx
  - frontend/src/render/contentAssets.ts
  - frontend/src/ui/SkillsScreen.css
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/assets/character/tier-shield-selected.webp
tests:
  - tools/assets/src/missing.test.ts
  - frontend/src/render/contentAssets.test.ts
  - tools/assets/src/process.test.ts
  - frontend/src/ui/SkillsScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/api/skillData.test.ts
  - frontend/src/game/jobPages.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/skills.test.ts
  - tools/assets/src/cli.test.ts
  - frontend/src/test/fixtures.ts
-->

---
### Requirement: Frontend content image lookup

The game frontend SHALL obtain every content image through a single lookup that takes a category and a key and returns a URL and whether it is a placeholder. When the manifest has the entry, the URL SHALL be `baseUrl + "/" + file`. When the manifest lacks the entry, the URL SHALL be the bundled placeholder for that category. When an image fails to load, the frontend SHALL display the category placeholder instead.

#### Scenario: Image present

- **WHEN** the manifest contains `monsters/monster-1` with file `monsters/monster-1.3fa2c1d04e5b.webp` and base URL `https://ebo-assets.blazer030.dev`
- **THEN** the lookup for (`monsters`, `monster-1`) returns `https://ebo-assets.blazer030.dev/monsters/monster-1.3fa2c1d04e5b.webp` and not a placeholder

#### Scenario: Image missing

- **WHEN** the manifest has no entry for (`items`, `item-9999`)
- **THEN** the lookup returns the items placeholder and marks it as a placeholder

#### Scenario: Battle stage without monster art

- **WHEN** the stage shows a monster or pet whose image is not in the manifest
- **THEN** the stage displays the monsters placeholder in the creature's slot; a monster's name stays in its health bar and a pet, which has no health bar, keeps its name plate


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
### Requirement: Missing image report

The import tool SHALL provide a `missing [<category>]` command that derives the expected keys from `backend/content` (portraits: every job id with `-male` and `-female`; job-icons: job ids; skills: skill ids; items: item ids; monsters: monster ids; battlefields: place ids; room-badges and room-backgrounds: the room ids in `inn.json`; job-scenes and job-backgrounds: job ids; job-seals: the ids of jobs without a parent), compares them with the manifest, and prints per category the count with images, the expected count, the missing keys and any manifest keys the content does not define. It SHALL exit with code 0.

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


<!-- @trace
source: character-jobs
updated: 2026-12-02
code:
  - tools/assets/src/process.ts
  - frontend/src/assets/character/guild-hall.webp
  - frontend/src/ui/character/testing.ts
  - frontend/src/ui/character/RegistrationCard.tsx
  - frontend/src/assets/character/tier-shield.webp
  - frontend/src/game/jobTexts.ts
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/ui/character/JobChangedPopup.tsx
  - tools/assets/src/preview.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/assets/placeholders/job-seals.svg
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/character/JobRowButton.tsx
  - docs/art/README.md
  - frontend/src/ui/SkillsScreen.tsx
  - frontend/src/render/portraitFigure.ts
  - frontend/src/game/jobPages.ts
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - frontend/src/ui/character/JobDetail.tsx
  - frontend/src/assets/placeholders/job-scenes.svg
  - frontend/src/assets/character/sheet.webp
  - frontend/src/game/skills.ts
  - frontend/src/ui/PortraitFigure.css
  - backend/EndlessBattle.Domain/Equipment/Unequipping.cs
  - frontend/src/ui/character/JobList.tsx
  - frontend/src/assets/character/sheet-top.webp
  - frontend/src/ui/create/JobBook.tsx
  - frontend/src/assets/placeholders/job-backgrounds.svg
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Domain/Equipment/UnequippingTests.cs
  - frontend/src/assets/character/info-frame.webp
  - frontend/src/ui/create/flavor.ts
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/JobPages.css
  - frontend/src/game/characterScreen.ts
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Api/Endpoints/JobEndpoints.cs
  - docs/superpowers/specs/2026-10-21-wog-remake-design.md
  - tools/assets/src/missing.ts
  - backend/EndlessBattle.Application/Jobs/JobService.cs
  - frontend/src/game/skillOverview.ts
  - frontend/src/ui/PortraitFigure.tsx
  - frontend/src/render/contentAssets.ts
  - frontend/src/ui/SkillsScreen.css
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/assets/character/tier-shield-selected.webp
tests:
  - tools/assets/src/missing.test.ts
  - frontend/src/render/contentAssets.test.ts
  - tools/assets/src/process.test.ts
  - frontend/src/ui/SkillsScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/api/skillData.test.ts
  - frontend/src/game/jobPages.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/skills.test.ts
  - tools/assets/src/cli.test.ts
  - frontend/src/test/fixtures.ts
-->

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