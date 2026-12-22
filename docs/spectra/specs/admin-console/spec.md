# admin-console Specification

## Purpose

The admin console is a separate web app for developers to browse and edit game content drafts, check balance reports, and publish. It is independent of the game frontend and its rules.

## Requirements

### Requirement: Content pages

The admin console SHALL provide a list page for each of the six editable content kinds. Editing and creating a record SHALL happen in a dialog opened from the list page without navigating away. Creating SHALL start either from a blank form or from a copy of an existing record with its id cleared. Saving SHALL write to the draft through the admin API; on success the dialog closes and the list and draft status refresh, and on failure the dialog stays open and shows the API's error. Every field of a kind's record SHALL be editable through a labelled form control, and the console SHALL NOT offer raw JSON editing.

#### Scenario: Edit a record

- **WHEN** the developer opens a monster's edit dialog from the monsters list, changes its level, and saves
- **THEN** the admin API receives the update for that monster, the dialog closes, and the list shows the new level without a page change

#### Scenario: Create from a copy

- **WHEN** the developer starts a new item from a copy of `item-2` 木刀, enters the id `item-9001`, and saves
- **THEN** the admin API receives a new item `item-9001` with `item-2`'s other field values

#### Scenario: Save rejected

- **WHEN** the developer saves a new record whose id already exists and the API responds 409
- **THEN** the dialog stays open and shows that the id already exists

---
### Requirement: Draft status and publishing

The admin console SHALL show on every page whether a draft exists and whether it is valid, with the loader's error message when invalid. Publish SHALL be available only when a draft exists and is valid. The console SHALL show the API's reason when publish is refused.

#### Scenario: Invalid draft blocks publish

- **WHEN** the draft is invalid
- **THEN** the console shows the error message and the publish action is disabled

#### Scenario: Publish refused because official content changed

- **WHEN** the developer publishes and the API responds 409 naming a changed official file
- **THEN** the console shows that file name and the draft remains


<!-- @trace
source: content-admin
updated: 2026-11-05
code:
  - admin/src/api/draft.ts
  - admin/src/draft/DraftBar.tsx
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminEndpoints.cs
  - admin/src/api/report.ts
  - backend/EndlessBattle.Api/appsettings.json
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminOpenApiTests.cs
  - admin/src/App.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentUpdateTests.cs
  - admin/.prettierrc
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - admin/src/main.tsx
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminDraftEndpoints.cs
  - admin/tsconfig.node.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - admin/src/report/compare.ts
  - backend/EndlessBattle.Infrastructure/Content/FileContentDraftStore.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentCreateTests.cs
  - admin/eslint.config.js
  - backend/EndlessBattle.Application/Balance/BalanceReport.cs
  - admin/.prettierignore
  - admin/index.html
  - admin/src/content/resources.ts
  - admin/src/layout/AdminHeader.tsx
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminReportEndpoints.cs
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminAccessTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftCheckTests.cs
  - backend/EndlessBattle.Tests/Api/ApiHostStartupTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminContentEndpoints.cs
  - backend/EndlessBattle.Tests/Support/AdminContentDirectories.cs
  - backend/content/skills.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/ContentFileFormatterTests.cs
  - docs/research/wog45/README.md
  - docs/research/wog45/export.py
  - backend/EndlessBattle.Application/Admin/IContentDraftStore.cs
  - admin/tsconfig.json
  - backend/EndlessBattle.Api/appsettings.Development.json
  - backend/EndlessBattle.Api/Program.cs
  - admin/vite.config.ts
  - CLAUDE.md
  - backend/content/monsters.json
  - admin/tsconfig.app.json
  - backend/EndlessBattle.Application/Admin/DraftStatus.cs
  - backend/EndlessBattle.Application/Admin/ContentReportService.cs
  - backend/EndlessBattle.Tests/Support/HostConfigurationSetup.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Application/Admin/PublishResult.cs
  - backend/content/world.json
  - scripts/check.sh
  - backend/EndlessBattle.Infrastructure/Content/ContentFileFormatter.cs
  - backend/content/jobs.json
  - .spectra.yaml
  - admin/src/report/ReportPage.tsx
  - backend/EndlessBattle.Application/Admin/ContentAdminService.cs
  - admin/src/api/schema.ts
  - admin/package.json
tests:
  - admin/src/report/compare.test.ts
  - admin/src/App.test.tsx
  - admin/src/draft/DraftBar.test.tsx
  - admin/src/test/fetchMock.ts
  - admin/src/layout/AdminHeader.test.tsx
  - admin/src/test/setup.ts
  - admin/src/report/ReportPage.test.tsx
-->

---
### Requirement: Report comparison

The admin console SHALL show one report for the selected skill-level option and the selected stat profile, offering the stat profiles the report lists, with the job matchups as one row per place and one column per job for a single selected metric, and the stat sensitivity as one row per job and one column per base stat for a single selected metric. When a valid draft exists the report SHALL show the draft values; when no draft exists it SHALL show the official report.

The developer SHALL be able to choose what the shown report is compared with: the official content or the baseline. Compared with the official content, every cell whose draft value differs from the official value SHALL be marked and show the official value followed by the draft value. Compared with the baseline, every cell whose shown value differs from the value in the baseline for the same skill-level option and stat profile SHALL be marked and show the baseline value followed by the shown value. When no baseline exists for that skill-level option and stat profile, the baseline choice SHALL be unavailable.

The admin console SHALL offer an action that saves the official content's report as the baseline after the developer confirms, and SHALL show the baseline's save time when a baseline exists.

#### Scenario: Draft report is shown

- **WHEN** a valid draft exists and the developer opens the report page
- **THEN** the page shows the draft report's values

#### Scenario: Changed cell is marked

- **GIVEN** the official report gives warrior a win rate of 40% in one place and the draft report gives 55%, and all other cells are equal
- **WHEN** the developer opens the report page
- **THEN** that cell shows "40% → 55%" and is marked, and no other cell is marked

#### Scenario: Choose a stat profile

- **WHEN** the developer chooses the strength stat profile
- **THEN** the console requests the report and the baseline with the strength profile and shows that report

#### Scenario: Compare with the baseline

- **GIVEN** the baseline gives warrior a win rate of 60% in one place and the shown report gives 75%
- **WHEN** the developer chooses to compare with the baseline and views the win rate metric
- **THEN** that cell shows "60% → 75%" and is marked

#### Scenario: No baseline saved

- **WHEN** no baseline has been saved and the developer opens the report page
- **THEN** the baseline choice is unavailable and the page shows no error

#### Scenario: Save the baseline

- **WHEN** the developer confirms the save-baseline action
- **THEN** the console requests `PUT /admin/reports/baseline`, and afterwards the baseline choice is available and the save time is shown


<!-- @trace
source: balance-report-revamp
updated: 2026-12-07
code:
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - admin/src/report/compare.ts
  - backend/EndlessBattle.Domain/Characters/BaseStats.cs
  - admin/src/api/report.ts
  - backend/EndlessBattle.Tests/Domain/BaseStatsTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Support/AdminContentDirectories.cs
  - backend/EndlessBattle.Api/appsettings.json
  - backend/EndlessBattle.Infrastructure/Balance/FileBalanceBaselineStore.cs
  - admin/src/report/ReportPage.tsx
  - backend/balance-baseline/report.json
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Application/Balance/BalanceReport.cs
  - backend/EndlessBattle.Application/Admin/ContentReportService.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminReportEndpoints.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Application/Balance/IBalanceBaselineStore.cs
tests:
  - admin/src/api/report.test.ts
  - admin/src/report/ReportPage.test.tsx
  - admin/src/report/compare.test.ts
-->

---
### Requirement: Console layout

Every admin page SHALL have a header that stays at the top of the viewport and shows the current page's name together with the draft status and the publish and discard actions. The sidebar SHALL stay in place while the page content scrolls. Each sidebar entry (the six content kinds and the report page) SHALL have its own icon, and no two entries SHALL share an icon.

#### Scenario: Header on a content page

- **WHEN** the developer opens the monsters list
- **THEN** the header shows the page name for monsters and the draft status with the publish action

#### Scenario: Sidebar stays while scrolling

- **WHEN** the developer scrolls a long content list
- **THEN** the sidebar remains visible at the same position

#### Scenario: Distinct sidebar icons

- **WHEN** the developer opens any admin page
- **THEN** the seven sidebar entries each show a different icon

<!-- @trace
source: content-admin
updated: 2026-11-05
code:
  - admin/src/api/draft.ts
  - admin/src/draft/DraftBar.tsx
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminEndpoints.cs
  - admin/src/api/report.ts
  - backend/EndlessBattle.Api/appsettings.json
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminOpenApiTests.cs
  - admin/src/App.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentUpdateTests.cs
  - admin/.prettierrc
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - admin/src/main.tsx
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminDraftEndpoints.cs
  - admin/tsconfig.node.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - admin/src/report/compare.ts
  - backend/EndlessBattle.Infrastructure/Content/FileContentDraftStore.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentCreateTests.cs
  - admin/eslint.config.js
  - backend/EndlessBattle.Application/Balance/BalanceReport.cs
  - admin/.prettierignore
  - admin/index.html
  - admin/src/content/resources.ts
  - admin/src/layout/AdminHeader.tsx
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminReportEndpoints.cs
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminAccessTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftCheckTests.cs
  - backend/EndlessBattle.Tests/Api/ApiHostStartupTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminContentEndpoints.cs
  - backend/EndlessBattle.Tests/Support/AdminContentDirectories.cs
  - backend/content/skills.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/ContentFileFormatterTests.cs
  - docs/research/wog45/README.md
  - docs/research/wog45/export.py
  - backend/EndlessBattle.Application/Admin/IContentDraftStore.cs
  - admin/tsconfig.json
  - backend/EndlessBattle.Api/appsettings.Development.json
  - backend/EndlessBattle.Api/Program.cs
  - admin/vite.config.ts
  - CLAUDE.md
  - backend/content/monsters.json
  - admin/tsconfig.app.json
  - backend/EndlessBattle.Application/Admin/DraftStatus.cs
  - backend/EndlessBattle.Application/Admin/ContentReportService.cs
  - backend/EndlessBattle.Tests/Support/HostConfigurationSetup.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Application/Admin/PublishResult.cs
  - backend/content/world.json
  - scripts/check.sh
  - backend/EndlessBattle.Infrastructure/Content/ContentFileFormatter.cs
  - backend/content/jobs.json
  - .spectra.yaml
  - admin/src/report/ReportPage.tsx
  - backend/EndlessBattle.Application/Admin/ContentAdminService.cs
  - admin/src/api/schema.ts
  - admin/package.json
tests:
  - admin/src/report/compare.test.ts
  - admin/src/App.test.tsx
  - admin/src/draft/DraftBar.test.tsx
  - admin/src/test/fetchMock.ts
  - admin/src/layout/AdminHeader.test.tsx
  - admin/src/test/setup.ts
  - admin/src/report/ReportPage.test.tsx
-->

---
### Requirement: API responses become view objects

The admin console SHALL convert every content response from the admin API into view objects before any page uses it, and SHALL convert view objects back into the API shape when saving. A response missing a required field SHALL be reported as an error naming the field's path, and the page SHALL NOT show partial data. Fields the console does not recognize SHALL be ignored.

#### Scenario: Missing required field

- **WHEN** the monsters list response has a monster without `level`
- **THEN** the monsters page shows an error naming `monsters[index].level` and no monster rows

#### Scenario: Unknown field

- **WHEN** a monster in the response has an extra field the console does not know
- **THEN** the monsters page shows the monster normally

---
### Requirement: Related records are chosen, not typed

Fields that refer to other content SHALL be chosen from a list showing the related record's name, and SHALL save the related record's id. The choices SHALL come from the admin API so records added in the same draft are available. An encounter row's sub-place SHALL be chosen from the sub-place names of the row's selected place.

#### Scenario: Choose an encounter row's place, sub-place and monster

- **WHEN** the developer adds an encounter row choosing place 中央平原, sub-place 綠風草地 and monster 史萊姆
- **THEN** the saved row has the id of 中央平原 as `placeId`, that sub-place's index as `subPlace`, and `monster-1` as `monsterId`

##### Example: sub-places follow the place

- **GIVEN** place 1 中央平原 has sub-places 香茅綠地, 綠風草地, 白沙海灣, 眠獸洞穴 and the row being edited has 綠風草地 chosen
- **WHEN** the developer changes the row's place to another place
- **THEN** the sub-place choices show the new place's sub-place names and none is chosen

#### Scenario: Choose drops and an exclusive mission

- **WHEN** the developer adds a drop by choosing the item 錢包 with drop rarity 90 and chooses the mission 打敗米列 as the exclusive mission
- **THEN** the saved monster has a drop with `item-204` and rarity 90, and `mission-2` as `exclusiveMissionId`

#### Scenario: Daily missions are not offered

- **WHEN** the developer opens a monster's exclusive mission choices
- **THEN** the choices list regular missions and no daily mission

#### Scenario: Choose the skills a monster can use

- **WHEN** the developer adds a skill to a monster by choosing 爆氣 with level 2 and activation rate 10
- **THEN** the saved monster has a skill with `skill-1`, level 2, and activation rate 10

#### Scenario: The server rejects a skill that no longer exists

- **WHEN** the developer saves a monster and the API responds 400 naming `skills[0].skillId`
- **THEN** the dialog stays open and shows that error

#### Scenario: Long choice lists can be searched

- **WHEN** the developer types 錢包 into a monster's drop item choices
- **THEN** the choices narrow to items whose name or id contains 錢包

#### Scenario: Choose a parent job

- **WHEN** the developer edits job 劍士
- **THEN** the parent job choices list every other job by name and not 劍士 itself


<!-- @trace
source: tier-two-priest
updated: 2026-12-18
code:
  - frontend/src/ui/character/testing.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/content/monster-skills.json
  - admin/src/content/skills/SkillVo.ts
  - backend/content/missions.json
  - admin/src/content/skills/SkillStrikeFields.tsx
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/content/job-skills.json
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - frontend/src/api/schema.ts
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - backend/content/monsters.json
  - backend/content/jobs.json
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - frontend/src/game/jobTexts.ts
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - admin/src/content/skills/SkillConverter.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/content/skills.json
  - backend/balance-baseline/report.json
  - admin/src/content/skills/skillFormValues.ts
  - frontend/src/game/battleEvents.ts
  - README.md
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - admin/src/api/schema.ts
  - admin/src/content/skills/skillEffectRows.ts
tests:
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/api/skillData.test.ts
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/jobBonus.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/jobPages.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/jobTexts.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
-->

---
### Requirement: Structured fields are edited item by item

Grouped values SHALL be edited as individual labelled inputs rather than as text: job growth as a minimum and maximum for each of the four base stats and for HP and SP, a job's main stat as a choice among the four base stats, a first-tier job's starting HP and SP as two inputs (hidden for higher tiers), an item's stat bonuses and stat requirements as one input per stat, a job's stat requirements as a list of rows that each choose a stat and its minimum, a job's proficiency level costs as five number inputs labelled Lv 1 to Lv 5, and a job's proficiency requirements as a list of rows that each choose a job and a level from 1 to 5. The job form SHALL NOT have unlock level or required proficiency inputs. A skill's form SHALL set the maximum level first and then edit each level's learning cost, cooldown, conditions, costs, and effects, without a required proficiency or skill-point input; each condition, cost, and effect SHALL choose a kind and show only that kind's fields. An item's form SHALL show only the fields that belong to its category and consumable kind, and saving SHALL send only those fields. A monster marked as an NPC SHALL show only the fields an NPC uses. The monster form SHALL NOT have a job experience input.

#### Scenario: Edit job growth

- **WHEN** the developer sets warrior's 力量 growth to minimum 2 and maximum 4 and saves
- **THEN** the saved job's growth has strength `{ "minimum": 2, "maximum": 4 }` and the other stats unchanged

#### Scenario: Raising a skill's maximum level

- **WHEN** the developer raises a skill's maximum level from 10 to 11
- **THEN** the form has a new level 11 starting with level 10's values, and the saved skill has 11 levels

#### Scenario: Effect fields follow the kind

- **WHEN** the developer changes an effect's kind from `StatChange` to `Silence`
- **THEN** the form shows chance and rounds instead of target and stat
- **AND** the saved effect has only `kind`, `chance`, and `rounds`

#### Scenario: A skill with no conditions

- **WHEN** the developer removes every condition from a skill level and saves
- **THEN** the saved level has an empty `conditions` list

#### Scenario: Marking a monster as an NPC

- **WHEN** the developer marks a monster as an NPC and saves
- **THEN** the form shows name, place, sub-places, exclusive mission, encounter rate, and message
- **AND** the saved monster has zero combat stats and no drops or skills

#### Scenario: Item fields follow the category

- **WHEN** the developer changes a new item's category from weapon to key and saves
- **THEN** the form shows no bonus, requirements, holes, place or duration fields
- **AND** the saved item has no `key` section and no bonus or requirements

#### Scenario: Only a weapon has a weapon skill

- **WHEN** the developer edits a body armor
- **THEN** the form has no element or weapon skill fields

#### Scenario: Edit a job's HP growth and main stat

- **WHEN** the developer sets 戰士's HP growth to minimum 45 and maximum 65, chooses 敏捷 as its main stat and saves
- **THEN** the saved job's growth has maxHealthPoints `{ "minimum": 45, "maximum": 65 }` and its main stat is `Agility`

#### Scenario: Stat inputs list four stats

- **WHEN** the developer edits an item's stat bonuses and requirements
- **THEN** the stat inputs are 力量, 智力, 敏捷 and 精神, and there is no input for 生命, 體質, 魅力 or 信仰

#### Scenario: Edit a job's proficiency requirements

- **WHEN** the developer opens 劍士, adds a requirement row choosing 術士 and level 2, and saves
- **THEN** the saved job's `proficiencyRequirements` are `job-6` level 3 and `job-7` level 2

#### Scenario: Edit a job's level costs

- **WHEN** the developer sets 戰士's Lv 1 cost to 3,000 and saves
- **THEN** the saved job's `proficiencyLevelCosts` are 3000, 6000, 9000, 13000 and 18000

#### Scenario: Skill level without a skill-point cost

- **WHEN** the developer edits a skill's level 2 and saves
- **THEN** the level's inputs are the learning cost, the cooldown, the conditions, the costs and the effects, and the saved level has no `proficiency`

#### Scenario: Monster without job experience

- **WHEN** the developer opens a monster's form and saves
- **THEN** the form has no job experience input and the saved monster has no `jobExperience`


<!-- @trace
source: region-liberation
updated: 2026-12-23
code:
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Domain/Missions/ActiveMission.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenaryRulesTests.cs
  - backend/EndlessBattle.Application/World/IAreaPassRepository.cs
  - admin/src/content/world/PlaceListPage.tsx
  - frontend/src/api/worldData.ts
  - backend/EndlessBattle.Tests/Support/InMemoryAreaStarsRepository.cs
  - backend/EndlessBattle.Tests/Content/ItemTableTests.cs
  - frontend/src/api/adventureData.ts
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Infrastructure/RemovedPlaceAndItemFieldsTests.cs
  - backend/EndlessBattle.Domain/Adventure/DropRoller.cs
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - backend/EndlessBattle.Tests/Api/CompleteLiberationTests.cs
  - backend/EndlessBattle.Domain/World/AreaStar.cs
  - backend/EndlessBattle.Domain/World/AreaStars.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/World/PlaceRecommendationStarsTests.cs
  - admin/src/content/shared/DropList.tsx
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - admin/src/content/world/AreaStarFields.tsx
  - backend/EndlessBattle.Tests/Api/HonourResponseTests.cs
  - backend/EndlessBattle.Application/Admin/Content/LiberationChecks.cs
  - admin/src/report/compare.ts
  - backend/EndlessBattle.Domain/World/PlaceConditions.cs
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - admin/src/content/world/testData.ts
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Domain/World/AreaKeysTests.cs
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/EncounterCodecTests.cs
  - backend/EndlessBattle.Domain/World/EncounterStarRules.cs
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - backend/EndlessBattle.Domain/Missions/KillCounter.cs
  - backend/EndlessBattle.Tests/Infrastructure/AreaStarsContentTests.cs
  - backend/EndlessBattle.Tests/Application/MercenaryDeployAnywhereTests.cs
  - admin/src/content/monsters/testData.ts
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterStarsContentTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterAreaStar.cs
  - admin/src/content/shared/drops.ts
  - frontend/src/game/offlineSummary.ts
  - backend/EndlessBattle.Tests/Application/LiberateOnceTests.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Tests/Support/EditedTestContent.cs
  - frontend/src/assets/adventure/star-lock.webp
  - admin/src/content/world/WorldVo.ts
  - backend/EndlessBattle.Tests/Api/LiberationProgressTests.cs
  - backend/EndlessBattle.Domain/Items/ItemCategory.cs
  - frontend/src/assets/adventure/star-off.webp
  - backend/EndlessBattle.Tests/Content/CompanionTableTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - backend/EndlessBattle.Domain/World/AreaStarRules.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Domain/World/Recommendation.cs
  - backend/EndlessBattle.Tests/TestContent/world.json
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/World/AreaStarsTests.cs
  - backend/EndlessBattle.Tests/Support/InMemoryAreaPassRepository.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceRecommendationTests.cs
  - CLAUDE.md
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/Persistence/AreaPassRepository.cs
  - backend/EndlessBattle.Tests/Infrastructure/LiberationDefinitionTests.cs
  - backend/EndlessBattle.Domain/World/EncounterRow.cs
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - docs/art/prompts/demo/MonsterCentral.md
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Tests/Api/AdventureStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterMinimumLevelTests.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Api/WorldLiberationTests.cs
  - frontend/src/game/world.ts
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AreaStarsRepositoryTests.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/db/ddl/V000000042__drop_character_area_passes.sql
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Domain/World/StarExperienceTests.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Domain/World/LiberationMission.cs
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - backend/EndlessBattle.Tests/Domain/World/LiberationPlaceTests.cs
  - frontend/src/assets/adventure/star-on.webp
  - frontend/src/ui/adventure/AdventureStage.tsx
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - backend/EndlessBattle.Application/World/IAreaStarsRepository.cs
  - backend/EndlessBattle.Tests/Application/MercenaryServiceTests.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Api/Endpoints/HonourEndpoints.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - admin/src/content/items/ItemVo.ts
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Tests/Infrastructure/AreaPassRepositoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/DropRollerTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterTests.cs
  - admin/src/content/encounters/EncounterConverter.ts
  - backend/EndlessBattle.Tests/Infrastructure/WorldCodecTests.cs
  - backend/content/world.json
  - frontend/src/api/companionData.ts
  - backend/EndlessBattle.Tests/Api/ChangeAreaStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/DropLevelBoundsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/game/honour.ts
  - frontend/src/ui/adventure/AdventureMap.tsx
  - admin/src/content/encounters/EncounterVo.ts
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryRules.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Tests/Support/CallbackRandomFactory.cs
  - admin/src/content/items/ItemFormModal.tsx
  - backend/EndlessBattle.Domain/World/LiberationTracker.cs
  - frontend/src/ui/adventure/testing.ts
  - admin/src/content/items/itemFormValues.ts
  - admin/src/content/items/ItemConverter.ts
  - backend/EndlessBattle.Domain/World/PlaceMove.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Tests/Content/OfficialLiberationContentTests.cs
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceMoveTests.cs
  - frontend/src/assets/adventure/star-next.webp
  - frontend/src/ui/adventure/renderAdventure.tsx
  - backend/EndlessBattle.Application/World/CurrentAreaStarsReader.cs
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - admin/src/content/world/WorldConverter.ts
  - frontend/src/game/companions.ts
  - backend/EndlessBattle.Infrastructure/Content/DropFileEntry.cs
  - backend/EndlessBattle.Tests/Api/AreaStarsResponseTests.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/content/items.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminWorldTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReport.cs
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - frontend/src/ui/adventure/AdventureScreen.css
  - backend/EndlessBattle.Infrastructure/Persistence/AreaStarsRepository.cs
  - docs/art/prompts/demo/MonsterRest.md
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Domain/World/PlaceMonsters.cs
  - admin/src/content/encounters/EncounterListPage.tsx
  - admin/src/content/monsters/MonsterVo.ts
  - tools/content-sheet/src/tables.ts
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - frontend/src/ui/honour/testing.ts
  - backend/EndlessBattle.Tests/Support/TestInventoryServices.cs
  - backend/EndlessBattle.Domain/World/MonsterPool.cs
  - backend/EndlessBattle.Tests/Domain/World/LiberationTrackingTests.cs
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Domain/World/AreaKeys.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Tests/Infrastructure/LiberationTargetsContentTests.cs
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterAreaPass.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - docs/art/prompts/demo/AssetsJ.md
  - backend/EndlessBattle.Tests/Api/WorldStarsTests.cs
  - backend/EndlessBattle.Domain/World/LiberationPlace.cs
  - frontend/src/game/battleEvents.ts
  - admin/src/content/world/AreaListPage.tsx
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - admin/src/content/encounters/testData.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/db/ddl/V000000043__add_character_area_stars.sql
  - backend/EndlessBattle.Tests/Api/Admin/LiberationRecordTests.cs
  - frontend/src/ui/theme.css
  - frontend/src/ui/useAdventureLoop.ts
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Domain/World/PlaceDefinition.cs
  - frontend/src/ui/adventure/LiberationSlip.css
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
tests:
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/api/worldData.test.ts
  - admin/src/content/world/WorldPages.test.tsx
  - frontend/src/game/world.test.ts
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/game/companions.test.ts
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/bagText.test.ts
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/ui/companions/HallPage.test.tsx
  - admin/src/report/compare.test.ts
  - admin/src/content/encounters/EncounterPages.test.tsx
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/api/companionData.test.ts
  - frontend/src/ui/adventure/LocationStars.test.tsx
-->

---
### Requirement: Lists can be searched and filtered

Each content list SHALL be paged and have a search box matching record id or name, case-insensitively and by partial text, and filters for that kind: items by category and shop level, monsters by place, jobs by tier, skills by job and slot type, places by area and restriction. Search and filters SHALL combine. Fields that refer to other content SHALL show the related record's name in the list.

#### Scenario: Search and filter together

- **WHEN** the developer filters monsters by place 中央平原 and searches for 史萊姆
- **THEN** the list shows only monsters in 中央平原 whose id or name contains 史萊姆

#### Scenario: Related names in the list

- **WHEN** the developer opens the monsters list
- **THEN** each monster's place column shows the place name rather than its id

---
### Requirement: Job form edits the damage settings

The job form SHALL show a section "傷害" with four weight inputs labelled 力量, 智力, 敏捷 and 精神 (decimals allowed, 0 or more), a physical multiplier input and a magic multiplier input (each 0 or more, decimals allowed, labelled 物理加乘 and 魔法加乘), and a stability input from 1 to 100. Saving SHALL send them with the job record. The monster form SHALL offer the optional 穩定度 and 穿甲 inputs and one optional input for each battle rating (命中, 迴避, 物理暴擊, 魔法暴擊, 物理暴擊抵抗, 魔法暴擊抵抗, 魔法抵抗, 異常狀態抵抗), left empty when unset. The item form SHALL label its bonuses 物理攻擊, 魔法攻擊, 物理護甲 and 魔法護甲, offer 穿甲, and offer the same eight ratings wherever it edits a bonus, a random stone's values or a refine stone's ranges.

#### Scenario: Edit a job's damage settings

- **WHEN** the admin opens the form of 戰士, changes the 力量 weight to 1.3 and the stability to 80, and saves
- **THEN** the saved job has strength weight 1.3 and stability 80 and its other damage settings are unchanged

#### Scenario: The multipliers are independent

- **WHEN** the admin sets 物理加乘 to 1 and 魔法加乘 to 0.1 and saves
- **THEN** the saved job has physical multiplier 1 and magic multiplier 0.1

#### Scenario: Empty optional monster inputs stay unset

- **WHEN** the admin saves a monster without filling the optional inputs
- **THEN** the saved monster has none of the optional fields

#### Scenario: Give an item a rating bonus

- **WHEN** the admin opens an accessory's form, sets 異常狀態抵抗 to 25 and saves
- **THEN** the saved item's bonus has status resistance 25 and its other bonuses are unchanged

<!-- @trace
source: combat-formula-revamp
updated: 2026-12-08
code:
  - frontend/src/ui/bag/BagScreen.css
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - backend/EndlessBattle.Tests/Support/TestSkills.cs
  - backend/EndlessBattle.Tests/Api/HonourResponseTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/SocketTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/character/AbilitiesPage.tsx
  - backend/EndlessBattle.Tests/Support/Damage.cs
  - frontend/src/ui/adventure/DamageNumbers.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/TestContent/inn.json
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/content/skills.json
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Domain/Characters/DerivedStats.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - docs/superpowers/specs/2026-10-22-wog-remake-rulings.md
  - backend/EndlessBattle.Tests/Domain/Items/BuffsTests.cs
  - frontend/src/game/character.ts
  - admin/src/api/schema.ts
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Tests/Support/TestJobs.cs
  - admin/src/content/skills/SkillConverter.ts
  - admin/src/content/items/testData.ts
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - frontend/src/ui/shop/PurchaseCard.tsx
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleRatings.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - frontend/src/game/settings.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Domain/Pets/PetCare.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - frontend/src/game/characterScreen.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Tests/Application/PetServiceTests.cs
  - frontend/src/motion/timings.ts
  - frontend/src/ui/bag/Difference.tsx
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - frontend/src/game/buffs.ts
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Support/TestAttacks.cs
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/game/format.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetBattleTests.cs
  - backend/content/mercenaries.json
  - frontend/src/api/adventureData.ts
  - frontend/src/ui/shop/PictureHoles.tsx
  - backend/EndlessBattle.Infrastructure/Content/AbbreviatedContentKeys.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - frontend/src/ui/theme.css
  - frontend/src/game/shop.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/character/testing.ts
  - backend/content/monsters.json
  - frontend/src/ui/forge/testing.ts
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - frontend/src/ui/bag/testing.ts
  - backend/EndlessBattle.Domain/Battle/WogDamage.cs
  - backend/EndlessBattle.Tests/Domain/AdventureSettingsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - frontend/src/ui/shop/MenuPage.tsx
  - admin/src/content/items/itemLabels.ts
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/api/characterData.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetCareTests.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Domain/Characters/AdventureSettings.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/EscapeRulesTests.cs
  - backend/content/items.json
  - admin/src/content/items/ItemVo.ts
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/api/schema.ts
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/ui/shop/testing.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Domain/Rest/InnTests.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - frontend/src/game/battleEvents.ts
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/content/inn.json
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Tests/Domain/Adventure/RestRulesTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureStage.css
  - frontend/src/ui/character/CharacterScreen.css
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - frontend/src/ui/adventure/AdventureSettings.tsx
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillDefinitionTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogDamageTests.cs
  - frontend/src/ui/shop/ShopInterior.css
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - admin/src/content/monsters/MonsterVo.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Support/ApiClientExtensions.cs
  - frontend/src/game/inventory.ts
  - frontend/src/ui/adventure/useStageMarks.ts
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - backend/EndlessBattle.Domain/Rest/Hotel.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - frontend/src/ui/create/flavor.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillValueNamesTests.cs
  - frontend/src/ui/adventure/AdventureSettings.css
  - backend/EndlessBattle.Domain/Forge/Socket.cs
  - admin/src/content/items/itemFormValues.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EnhancementJson.cs
  - frontend/src/ui/adventure/AdventureStage.tsx
  - admin/src/content/jobs/JobVo.ts
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Domain/Pets/PetOwnerLimits.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/StatsPanel.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - admin/src/content/skills/testData.ts
  - backend/EndlessBattle.Tests/Domain/DerivedStatsTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Domain/Battle/EscapeRules.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/Items/Buffs.cs
  - backend/EndlessBattle.Domain/Pets/PetBattle.cs
  - backend/EndlessBattle.Tests/Content/OfficialItemStatsTests.cs
  - backend/EndlessBattle.Domain/Forge/Refine.cs
  - backend/EndlessBattle.Tests/TestContent/mercenaries.json
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - backend/EndlessBattle.Application/Admin/Content/RatingChecks.cs
  - frontend/src/game/bag.ts
tests:
  - frontend/src/api/companionData.test.ts
  - frontend/src/ui/shop/ShopMenu.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/town/TownScreen.test.tsx
  - frontend/src/api/skillData.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/game/inn.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/characterData.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/game/shop.test.ts
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/game/jobPages.test.ts
  - frontend/src/test/apiDto.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - tools/content-sheet/src/workbook.test.ts
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/api/publicData.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/inn/InnScreen.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/api/missionData.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/game/honour.test.ts
  - frontend/src/api/lodgingData.test.ts
  - frontend/src/game/settings.test.ts
  - frontend/src/ui/create/JobBook.test.tsx
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/game/buffs.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/ui/shop/ShopPurchase.test.tsx
  - frontend/src/api/forgeData.test.ts
-->

---
### Requirement: Job form edits job bonuses

The job form SHALL list the job's bonuses as rows of target, kind and value, and SHALL let the developer add, change and remove rows. The targets and kinds offered SHALL be those the `job-bonuses` capability defines, labelled 力量, 智力, 敏捷, 精神, 命中, 迴避, 物理暴擊, 魔法暴擊, 物理暴擊抵抗, 魔法暴擊抵抗, 魔法抵抗, 異常狀態抵抗, 物理護甲, 魔法護甲 and 百分比, 固定值. The form SHALL refuse to save a row with value 0, a percent below −100, or a target used by another row, and SHALL say which row. Saving SHALL write the bonuses to the draft only; the job list SHALL show how many bonuses each job has.

#### Scenario: Add a bonus and save

- **WHEN** the developer adds the row 力量, 百分比, 10 to 戰士 and saves
- **THEN** the draft's 戰士 has `bonuses` containing `{ "target": "Strength", "kind": "Percent", "value": 10 }` and the official content is unchanged

#### Scenario: Duplicate target is refused

- **WHEN** the developer adds a second row with target 力量 and saves
- **THEN** nothing is saved and the form marks the second row

##### Example: bonuses survive a round trip

- **GIVEN** a job whose draft has bonuses Strength Percent 15 and Spirit Percent −10
- **WHEN** the developer opens the job form and saves without changes
- **THEN** the draft's bonuses for that job are unchanged

<!-- @trace
source: job-bonuses
updated: 2026-12-08
code:
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Application/Inventory/HealthPointsCap.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Domain/Items/Buffs.cs
  - frontend/src/game/jobPages.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/ui/theme.css
  - frontend/src/game/forgeScreen.ts
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Application/Honour/HonourService.cs
  - frontend/src/ui/character/JobDetail.tsx
  - backend/EndlessBattle.Domain/Equipment/EquipmentRules.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - frontend/src/ui/feedback/InactiveConfirmPopup.tsx
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Application/Inventory/EquipmentBonusLoader.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - frontend/src/game/honour.ts
  - frontend/src/ui/shop/testing.ts
  - frontend/src/ui/bag/BagScreen.css
  - admin/src/content/jobs/JobVo.ts
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/DerivedStatsTests.cs
  - backend/EndlessBattle.Application/Jobs/JobService.cs
  - admin/src/content/jobs/jobBonuses.ts
  - backend/EndlessBattle.Application/Skills/EquippedSkills.cs
  - backend/EndlessBattle.Domain/Characters/DerivedStats.cs
  - frontend/src/ui/feedback/InactiveConfirmPopup.css
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - backend/EndlessBattle.Domain/Characters/JobBonusRules.cs
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - frontend/src/ui/create/JobBook.css
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - frontend/src/ui/create/JobBook.tsx
  - frontend/src/ui/forge/ForgePage.css
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Domain/VitalsTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/character/JobPages.css
  - backend/EndlessBattle.Api/Endpoints/JobEndpoints.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - frontend/src/api/publicData.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - backend/EndlessBattle.Domain/Characters/Vitals.cs
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/RestRulesTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - backend/EndlessBattle.Domain/Content/JobBonus.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentRulesTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Forge/Socket.cs
  - frontend/src/game/jobBonus.ts
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/game/character.ts
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Support/TestJobs.cs
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/game/bagStats.ts
  - frontend/src/game/shop.ts
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Application/Admin/Content/JobBonusCheck.cs
  - frontend/src/ui/bag/testing.ts
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - docs/superpowers/specs/2026-10-23-deferred-backlog.md
  - frontend/src/game/skillOverview.ts
  - admin/src/content/jobs/JobListPage.tsx
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Domain/Equipment/Loadout.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/game/equipmentStats.ts
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/game/inactiveConfirm.ts
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/game/jobBook.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleRatings.cs
  - backend/openapi/EndlessBattle.Api.json
  - admin/src/api/schema.ts
  - frontend/src/ui/bag/ItemDetails.tsx
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/BuffsTests.cs
  - frontend/src/ui/forge/testing.ts
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/ui/shop/PurchaseCard.tsx
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
tests:
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/game/shop.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/ui/create/JobBook.test.tsx
  - frontend/src/game/jobBonus.test.ts
  - frontend/src/api/skillData.test.ts
  - frontend/src/game/forge.test.ts
  - frontend/src/ui/bag/BagInactiveMarks.test.tsx
  - frontend/src/ui/shop/ShopPurchase.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/api/publicData.test.ts
  - frontend/src/ui/bag/BagInactiveConfirm.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
-->

---
### Requirement: The job form edits level bonuses and the mastery skill

The job form SHALL show five level-bonus rows labelled Lv 1 to Lv 5, each with a choice of target among the 14 bonus targets (with the same labels as the job bonus inputs), a choice of kind (with the same labels as the job bonus inputs) and a number input for the value, and SHALL save them as `proficiencyLevelBonuses` in level order. The form SHALL show a mastery skill choice listing the skills of the content by name with an empty option, and SHALL save the chosen id as `masterySkillId` (null for the empty option). A refusal from the API for either field SHALL be shown at that field.

#### Scenario: Saving level bonuses

- **WHEN** the admin sets the Lv 3 row to the agility target, the percent kind and 3, and saves
- **THEN** the saved record's third `proficiencyLevelBonuses` entry is `Agility`, `Percent`, 3 and the other four entries are unchanged

#### Scenario: Clearing the mastery skill

- **WHEN** the admin chooses the empty option for the mastery skill and saves
- **THEN** the saved record's `masterySkillId` is null

<!-- @trace
source: job-mastery-rewards
updated: 2026-12-09
code:
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - admin/src/content/shared/ContentFormModal.tsx
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Tests/Domain/DerivedStatsTests.cs
  - backend/EndlessBattle.Application/Skills/EquippedSkills.cs
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/game/skillOverview.ts
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Domain/Jobs/ReachedLevelBonuses.cs
  - backend/EndlessBattle.Application/Characters/LevelBonusLoader.cs
  - backend/EndlessBattle.Application/Skills/SkillOverview.cs
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/content/skills.json
  - frontend/src/motion/timings.ts
  - backend/content/jobs.json
  - frontend/src/game/characterScreen.ts
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - frontend/src/ui/Mastery.css
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Domain/Content/JobBonus.cs
  - frontend/src/game/jobPages.ts
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - frontend/src/game/jobBonus.ts
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Domain/Characters/JobBonusRules.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - frontend/src/ui/character/StatDetailPage.tsx
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - frontend/src/ui/character/CharacterScreen.css
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/character/JobPages.css
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/game/equipmentActivity.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillLoadoutTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Application/Inventory/HealthPointsCap.cs
  - backend/EndlessBattle.Domain/Battle/BattleRatings.cs
  - admin/src/content/jobs/testData.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.css
  - frontend/src/game/statBreakdown.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentRules.cs
  - admin/src/api/schema.ts
  - frontend/src/game/statDetail.ts
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/openapi/EndlessBattle.Api.json
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Api/Endpoints/SkillEndpoints.cs
  - frontend/src/ui/character/JobDetail.tsx
  - backend/EndlessBattle.Domain/Jobs/MasterySkill.cs
  - backend/EndlessBattle.Application/Admin/Content/JobBonusCheck.cs
  - frontend/src/ui/character/AbilitiesPage.tsx
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillValueNamesTests.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/game/shop.ts
  - backend/EndlessBattle.Domain/Characters/StatBreakdown.cs
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Application/Honour/HonourService.cs
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - frontend/src/game/skills.ts
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Domain/Jobs/JobChange.cs
  - admin/src/content/jobs/JobVo.ts
  - backend/EndlessBattle.Tests/Domain/Jobs/ReachedLevelBonusesTests.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - admin/src/content/shared/saveError.ts
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Application/Jobs/JobService.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentRulesTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - backend/EndlessBattle.Api/Endpoints/JobEndpoints.cs
  - backend/EndlessBattle.Application/Admin/Content/JobMasterySkillCheck.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Domain/Skills/SkillLoadout.cs
  - backend/EndlessBattle.Application/Skills/SkillService.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Domain/Characters/DerivedStats.cs
  - backend/EndlessBattle.Application/Inventory/EquipmentBonusLoader.cs
  - frontend/src/ui/character/testing.ts
  - frontend/src/api/characterData.ts
  - backend/EndlessBattle.Tests/Application/PetServiceTests.cs
  - frontend/src/ui/adventure/AdventureStatus.css
tests:
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/game/jobPages.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/api/characterData.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/api/skillData.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/game/skills.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/statDetail.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/api/inventoryData.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
-->

---
### Requirement: The job form edits combat weights

The job form SHALL have a section for the job's combat weights: one row for each of the ten values (命中, 迴避, 物理暴擊, 魔法暴擊, 物理暴擊抵抗, 魔法暴擊抵抗, 魔法抵抗, 異常狀態抵抗, 物理護甲, 魔法護甲) with a number input for 力量, 智力, 敏捷 and 精神 (0 to 5, step 0.05). The 智力 and 精神 inputs of 物理護甲 and the 力量 and 敏捷 inputs of 魔法護甲 SHALL be disabled and hold 0. The section SHALL also have two integer inputs, 物理暴擊傷害 and 魔法暴擊傷害 (100 to 300, shown with %), starting at 150 and 130 for a new job. The target pickers of the job bonus and level bonus inputs SHALL offer 物理暴擊傷害 and 魔法暴擊傷害, and choosing one SHALL fix the kind to the flat one. A new job SHALL start with agility 1 for 命中, 迴避 and 物理暴擊, strength 1 for 物理暴擊抵抗, intelligence 1 for 魔法暴擊, spirit 1 for 魔法暴擊抵抗, 魔法抵抗 and 異常狀態抵抗, and 0 for both armors. When the save is rejected because of the weights, the form SHALL show the error of the rule that was broken, like the other save errors of the job form.

#### Scenario: Editing a weight

- **WHEN** an editor opens a job, sets 命中 力量 to 0.3 and 敏捷 to 0.7, and saves
- **THEN** the save request carries `combatWeights.hit` with strength 0.3 and agility 0.7, and reopening the job shows the two values

#### Scenario: A new job cannot be saved without base armor

- **WHEN** an editor saves a new job without setting any weight for 物理護甲
- **THEN** the save is rejected and the form shows that 物理護甲 needs a weight above 0

#### Scenario: A new job starts with the default weights

- **WHEN** an editor opens the form for a new job
- **THEN** 物理暴擊抵抗 shows 力量 1 and 魔法暴擊 shows 智力 1, each with 0 in the other three inputs


<!-- @trace
source: combat-weight-defaults
updated: 2026-12-13
code:
  - admin/src/content/skills/SkillStrikeFields.tsx
  - admin/src/content/skills/SkillConverter.ts
  - docs/art/prompts/demo/JobTierTwo.md
  - backend/EndlessBattle.Tests/Domain/DerivedStatsTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Domain/Content/CombatWeights.cs
  - frontend/src/game/skillOverview.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - admin/src/content/jobs/jobCombatWeights.ts
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Support/TestJobs.cs
  - docs/art/prompts/demo/JobTierTwoManual.md
  - backend/openapi/EndlessBattle.Api_admin.json
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - backend/content/jobs.json
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
tests:
  - frontend/src/game/stageModel.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/api/skillData.test.ts
  - tools/content-sheet/src/cli.test.ts
-->

---
### Requirement: The monster form edits experience

The monster form SHALL have a number input labelled 經驗 that accepts integers of 0 or more, shows the monster's current `experience` when editing, and is required when creating a monster. Saving SHALL send the value as the record's `experience`.

#### Scenario: Changing a monster's experience

- **WHEN** the admin opens a monster whose `experience` is 13, changes 經驗 to 20 and saves
- **THEN** the saved record has `experience` 20

#### Scenario: Experience is required for a new monster

- **WHEN** the admin creates a monster and leaves 經驗 empty
- **THEN** the form shows that the field is required and nothing is saved

<!-- @trace
source: fixed-monster-experience
updated: 2026-12-10
code:
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceMonstersTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterExperienceCheck.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - admin/src/content/monsters/MonsterVo.ts
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - scripts/import-wog45.py
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - admin/src/content/monsters/monsterFormValues.ts
tests:
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - admin/src/content/monsters/MonsterConverter.test.ts
  - tools/content-sheet/src/tables.test.ts
-->

---
### Requirement: The skill form edits the role

The skill form of the content admin SHALL have a "類型" choice with the options "攻擊" (`Attack`) and "輔助" (`Support`), shown with the slot type and the timing. Saving SHALL write the chosen value to the draft as `role`. Publishing a draft that breaks the role rules of `battle-turn-flow` SHALL be refused with the loader's message, as for any other invalid content.

#### Scenario: Changing a skill's role

- **WHEN** the admin opens 爆氣, chooses "攻擊" and saves
- **THEN** the draft holds `"role": "Attack"` for that skill

#### Scenario: An invalid role is not published

- **GIVEN** a draft in which a passive-slot skill has role `Attack`
- **WHEN** the admin publishes
- **THEN** publishing is refused and the message names that skill

<!-- @trace
source: battle-turn-flow
updated: 2026-12-11
code:
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - admin/src/content/skills/testData.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Application/Jobs/JobService.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/balance-baseline/report.json
  - docs/art/prompts/demo/Forge3DTrial.md
  - frontend/src/game/characterScreen.ts
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - admin/src/content/skills/SkillFormModal.tsx
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - docs/art/prompts/demo/BattleMock.md
  - backend/content/skills.json
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Application/Skills/SkillService.cs
  - frontend/src/game/skillOverview.ts
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
tests:
  - frontend/src/api/skillData.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - admin/src/content/skills/SkillListPage.test.tsx
-->

---
### Requirement: The job form edits the normal attack

The job form's "傷害" section SHALL have a "普通攻擊" choice with the options "物理" (`Physical`), "魔法" (`Magic`) and "兩面" (`Both`). Saving SHALL write the chosen value to the draft as the job's `damage.normalAttack`. A choice that names a side whose multiplier is 0 SHALL be refused on saving with the failed check reported, as for any other invalid damage setting.

#### Scenario: Changing a job's normal attack

- **WHEN** the admin opens the form of 格鬥家, changes 普通攻擊 from 兩面 to 物理 and saves
- **THEN** the draft's job-15 has `damage.normalAttack` `Physical` and its other damage settings are unchanged

#### Scenario: A side without damage cannot be chosen

- **WHEN** the admin sets 魔法加乘 to 0 and 普通攻擊 to 兩面 and saves
- **THEN** the draft is not changed and the form shows the failed check


<!-- @trace
source: tier-two-fighter
updated: 2026-12-20
code:
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleArmorSubstitutionTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterLandingTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Content/FighterSkillsTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - README.md
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - backend/EndlessBattle.Tests/Content/MinstrelSkillsTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/content/job-skills.json
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/content/skills.json
  - admin/src/content/skills/SkillStrikeFields.tsx
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/Domain/Battle/MageExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - frontend/src/api/adventureData.ts
  - backend/content/monster-skills.json
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Content/MageSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingRoundsTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingStatChangeTests.cs
  - frontend/src/game/jobTexts.ts
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Domain/Battle/FighterPartsBesideOthersTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/FighterExistingPartsTests.cs
  - backend/content/monsters.json
  - backend/balance-baseline/report.json
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - admin/src/content/jobs/testData.ts
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/content/missions.json
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageToSkillPointsTests.cs
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ShortenCooldownTests.cs
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Tests/Content/SwordsmanSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
tests:
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/api/skillData.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/jobPages.test.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/game/jobBonus.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/skills.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/stageModel.test.ts
-->

---
### Requirement: The skill form edits the strike

For a skill whose 類型 is 攻擊, each level of the skill form SHALL have a "出手" section holding a list of entries with a "新增出手" button and a remove button on each entry; the entries SHALL be saved in the order shown. Each entry SHALL have a 來源 choice (物理傷害, 魔法傷害, 力量, 智力, 敏捷, 精神), a 倍率 input in percent (greater than 0, refused in the form when it is not), a 下數 input (1 or more, 1 by default), a 傷害類型 choice (物理, 魔法, 真實) and, only when the 來源 is a base stat, a 判定 choice (物理, 魔法). Saving SHALL write the level's `strikes` to the draft when the list has entries, writing an entry's `hits` only when it is not 1, and SHALL leave the level without a `strikes` key when the list is empty. A level whose list has entries MAY be saved with no other effect. The section SHALL NOT be offered for a skill whose 類型 is 輔助. A draft that breaks the strike rules of `skill-strikes` SHALL be refused with the failed check reported, as for any other invalid content.

#### Scenario: Giving a level a strike

- **WHEN** the admin adds one entry to 出手 on every level of an attack skill, sets level 1's entry to 來源 物理傷害, 倍率 150, 下數 1, 傷害類型 真實, fills the other levels and saves
- **THEN** the draft's level 1 has `"strikes": [{ "source": "PhysicalDamage", "percent": 150, "damageType": "True" }]`

#### Scenario: Two entries are saved in order

- **WHEN** the admin gives level 1 the entries 物理傷害 80% 2 下 物理 and 物理傷害 200% 1 下 真實 and saves
- **THEN** the draft's level 1 has those two entries in that order, the first with `"hits": 2` and the second without `hits`

#### Scenario: A stat source asks for the judged side

- **WHEN** the admin chooses 來源 精神 on an entry
- **THEN** the 判定 choice appears on that entry and the saved entry carries `judgedAs`

#### Scenario: Strikes on only some levels are refused

- **WHEN** the admin adds an entry to level 1 only of a skill with two levels and saves
- **THEN** the draft is not changed and the form shows the failed check

#### Scenario: A level with strikes needs no other effect

- **WHEN** the admin removes every effect of the levels of an attack skill whose levels all have an entry in 出手 and saves
- **THEN** the draft's levels have `"effects": []` and their `strikes`

<!-- @trace
source: skill-damage-sources
updated: 2026-12-11
code:
  - admin/src/content/skills/SkillStrikeFields.tsx
  - docs/art/prompts/demo/CodexPortraitTrial.md
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - admin/src/content/jobs/testData.ts
  - docs/art/prompts/demo/README.md
  - admin/src/content/skills/SkillVo.ts
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/render/portraitFigure.ts
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Domain/Battle/DamageType.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - admin/src/content/skills/SkillFormModal.tsx
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - admin/src/content/jobs/JobVo.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Tests/Api/Admin/ContentRecordBodyTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/characterScreen.ts
  - admin/src/api/schema.ts
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Domain/Content/NormalAttack.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - docs/art/prompts/demo/GeminiSoftFace.md
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - frontend/src/game/stageModel.ts
  - frontend/src/api/schema.ts
tests:
  - frontend/src/game/stageModel.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - admin/src/test/skillTestPage.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/battleEvents.test.ts
-->

---
### Requirement: The skill form edits adjustments, effects on hit and effect timing

Each entry of a level's 出手 list in the skill form SHALL have a "調整" list and a "命中後的效果" list, each with an add button and a remove button on every row, saved in the order shown. A 調整 row SHALL have a 種類 choice (傷害倍率, 命中率, 暴擊率, 必定命中, 必定暴擊, 無視護甲), the number input of that kind (a percent for 傷害倍率 and 無視護甲, percentage points for 命中率 and 暴擊率, none for 必定命中 and 必定暴擊) and an optional 機率 input (1 to 100, empty for always). A kind already used on the entry SHALL NOT be offered again on that entry; 命中率 and 必定命中 SHALL NOT be offered on an entry judged as magic, nor 無視護甲 on an entry of 傷害類型 真實. A 命中後的效果 row SHALL be edited with the fields the form uses for a level's effect, without 連擊 among the kinds and without a 生效時機.

Each effect of a level that has at least one 出手 entry SHALL have a "生效時機" choice: 發動時 (the default, saved without `when`), 任一下命中 (`AnyStrikeHit`) and 全部命中 (`AllStrikesHit`). The choice SHALL NOT be shown on a level without 出手 entries, and removing the last entry of a level SHALL save its effects without `when`.

Saving SHALL write `modifiers` and `onHit` only for entries whose lists have rows. A value the server refuses SHALL be shown as the form shows other refusals.

#### Scenario: Adding an adjustment

- **WHEN** the admin adds a 調整 row 命中率 −10 to level 1's first entry and saves
- **THEN** the draft's entry has `"modifiers": [{ "kind": "HitRate", "amount": -10 }]`

#### Scenario: An adjustment with a chance

- **WHEN** the admin adds 傷害倍率 150 with 機率 50 and saves
- **THEN** the draft's entry has `{ "kind": "DamageMultiplier", "percent": 150, "chance": 50 }`

#### Scenario: Kinds that do not fit are not offered

- **WHEN** the admin opens the 種類 choice on an entry whose 來源 is 魔法傷害 and which already has 必定暴擊
- **THEN** 命中率, 必定命中 and 必定暴擊 are not offered

#### Scenario: An effect on hit

- **WHEN** the admin adds to 命中後的效果 a 能力增減 on the opponent, 物理護甲 −20% for 3 rounds, and saves
- **THEN** the draft's entry has that effect in `onHit`

#### Scenario: Effect timing

- **WHEN** the admin sets an effect's 生效時機 to 全部命中 on a level with a 出手 entry and saves
- **THEN** the draft's effect has `"when": "AllStrikesHit"`

#### Scenario: Timing goes away with the strikes

- **WHEN** the admin removes every 出手 entry from a level whose effect has 生效時機 全部命中 and saves
- **THEN** the draft's effect has no `when` key and the level no `strikes` key

#### Scenario: Empty lists are not written

- **WHEN** the admin saves an entry with no 調整 rows and no 命中後的效果 rows
- **THEN** the draft's entry has no `modifiers` key and no `onHit` key

<!-- @trace
source: strike-adjustments-and-hit-effects
updated: 2026-12-11
code:
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - frontend/src/api/schema.ts
  - frontend/src/game/battleEvents.ts
  - admin/src/api/schema.ts
  - frontend/src/game/battleLog.ts
  - frontend/src/game/stageModel.ts
  - admin/src/content/skills/SkillConverter.ts
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
tests:
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/stageModel.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
-->

---
### Requirement: Items have no element field

The item form SHALL NOT have an element field for any category, the item record of the admin API SHALL NOT have `element`, and saving a draft item SHALL write no `element` key. A request that sends `element` in an item record SHALL be refused as any unknown field is.

#### Scenario: A weapon form has no element field

- **WHEN** the developer opens the form of a weapon
- **THEN** the form has a weapon skill field and no element field

#### Scenario: A saved weapon has no element

- **WHEN** the developer saves a weapon
- **THEN** the draft item has no `element` key

<!-- @trace
source: remove-character-and-equipment-elements
updated: 2026-12-12
code:
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/DerivedStatsTests.cs
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/assets/title/element-fire.webp
  - admin/src/content/items/ItemConverter.ts
  - frontend/src/game/creationDraft.ts
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - frontend/src/ui/create/art.ts
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - backend/EndlessBattle.Domain/Battle/ElementTable.cs
  - frontend/src/assets/title/element-poison.webp
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Domain/Characters/CharacterFactory.cs
  - frontend/src/api/publicData.ts
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - backend/EndlessBattle.Tests/Support/TestCharacters.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/content/items.json
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - frontend/src/assets/title/element-water.webp
  - frontend/src/assets/title/element-wind.webp
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - admin/src/content/items/ItemVo.ts
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - frontend/src/game/errorText.ts
  - backend/EndlessBattle.Tests/Support/TestItems.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - admin/src/content/items/itemFormValues.ts
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/create/CreateScreen.css
  - docs/art/README.md
  - admin/src/content/items/ItemFormModal.tsx
  - frontend/src/game/characterScreen.ts
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - backend/EndlessBattle.Tests/Api/ErrorCodeFormatTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/db/ddl/V000000035__drop_character_element.sql
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Domain/Characters/CharacterOptions.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/api/characterData.ts
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - frontend/src/assets/title/element-wood.webp
  - frontend/src/game/creationOptions.ts
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - frontend/src/ui/character/testing.ts
  - frontend/src/ui/create/CreateScreen.tsx
  - backend/EndlessBattle.Application/Balance/JobAbilitiesService.cs
  - frontend/src/ui/character/RegistrationCard.tsx
  - frontend/src/ui/create/flavor.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleElementTests.cs
  - backend/EndlessBattle.Tests/Support/ApiClientExtensions.cs
  - backend/EndlessBattle.Domain/Characters/CreateCharacterCommand.cs
  - frontend/src/assets/title/element-earth.webp
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
tests:
  - frontend/src/game/creationDraft.test.ts
  - frontend/src/game/errorText.test.ts
  - frontend/src/ui/create/CreateScreen.test.tsx
  - frontend/src/api/publicData.test.ts
  - frontend/src/test/fixtures.ts
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/api/client.test.ts
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/ui/create/CreateSubmit.test.tsx
  - frontend/src/api/characterData.test.ts
  - frontend/src/game/characterScreen.test.ts
-->

---
### Requirement: The skill form edits the tier-one parts

The skill form of the content console SHALL let every part added by the `skill-effects` and `skill-strikes` capabilities in this change be set and cleared: the two new timings in the timing choice; the six new effect kinds in the effect kind choice, each showing only the fields that kind has; `whileHitPointsBelow` and `trigger` on the effects that accept them; `criticalMultiplier` on a `Restore` by percent of damage; `AnyStrikeCritical` in the `when` choice; `percentOfCurrent` and `maximum` on a skill point cost; `DamagePerSkillPointSpent` in the adjustment kind choice; and `NormalAttack` in the strike source choice, which hides the damage type and judged side.

#### Scenario: Setting a low-HP condition

- **WHEN** the editor opens 鐵壁, sets `whileHitPointsBelow` of the second reduction of level 5 from 30 to 40 and saves
- **THEN** the draft's record of the skill has 40 there and nothing else changed

#### Scenario: A normal-attack strike has no type fields

- **WHEN** the editor chooses the source `NormalAttack` for a strike entry
- **THEN** the damage type and judged side fields are not shown and the saved entry has neither

<!-- @trace
source: tier-one-job-skills
updated: 2026-12-12
code:
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillPartsCheck.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/bag/BagScreen.css
  - frontend/src/ui/character/SkillsPage.tsx
  - tools/assets/src/process.ts
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - frontend/src/assets/character/skill-disc-active.webp
  - frontend/src/ui/adventure/AdventureSkillSlot.css
  - frontend/src/game/skills.ts
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Application/Jobs/JobService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - admin/src/content/skills/SkillConditionCostFields.tsx
  - docs/art/README.md
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/content/job-skills.json
  - docs/art/prompts/demo/SkillIcons.md
  - frontend/src/api/adventureData.ts
  - admin/src/content/skills/skillFormValues.ts
  - frontend/src/assets/character/skill-disc-passive.webp
  - frontend/src/ui/Mastery.css
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/api/schema.ts
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - frontend/src/assets/content-manifest.json
  - frontend/src/ui/adventure/AdventureStatus.css
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Application/Skills/SkillService.cs
  - frontend/src/ui/character/JobPages.css
  - admin/src/content/skills/SkillEffectFields.tsx
  - frontend/src/ui/stage/screenImages.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/content/skills.json
  - frontend/src/game/battleEvents.ts
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/ui/character/JobDetail.tsx
  - admin/src/content/skills/SkillStrikeFields.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/game/battleLog.ts
tests:
  - frontend/src/game/skills.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/stageModel.test.ts
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - admin/src/content/skills/SkillConditionCost.test.tsx
  - frontend/src/api/adventureData.test.ts
  - tools/assets/src/process.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - tools/content-sheet/src/cli.test.ts
-->

---
### Requirement: The skill form edits two-sided strikes

The strike source choice of the skill form SHALL offer `BothDamage`. Choosing it SHALL show two number inputs, one for the physical percentage and one for the magic percentage, and SHALL hide the single percentage, the damage type and the judged side; choosing another source SHALL hide the two inputs and clear their values. Saving SHALL send `physicalPercent` and `magicPercent` for such an entry and no `percent`, `damageType` or `judgedAs`.

#### Scenario: Setting a two-sided strike

- **WHEN** an editor sets a strike's source to `BothDamage`, enters 90 and 120, and saves
- **THEN** the save request carries the entry with `source` `BothDamage`, `physicalPercent` 90 and `magicPercent` 120, without `percent`, `damageType` or `judgedAs`, and reopening the skill shows the two values

#### Scenario: Switching away clears the two percentages

- **WHEN** an editor changes the source of that entry from `BothDamage` to `PhysicalDamage` and saves with percent 150 and damage type `Physical`
- **THEN** the save request carries no `physicalPercent` or `magicPercent` for the entry

<!-- @trace
source: critical-curve-and-both-strikes
updated: 2026-12-13
code:
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - frontend/src/render/portraitFigure.ts
  - backend/content/monsters.json
  - admin/src/content/encounters/EncounterConverter.ts
  - backend/EndlessBattle.Tests/Support/TestEncounters.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - admin/src/content/world/testData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - admin/src/content/encounters/encounterRepository.ts
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminContentEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillPlaceTests.cs
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - admin/src/content/resources.ts
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Application/Content/IGameContent.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - admin/src/content/shared/DropList.tsx
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetBattleTests.cs
  - admin/src/content/monsters/MonsterVo.ts
  - frontend/src/game/world.ts
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Domain/World/MonsterPool.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftCheckTests.cs
  - admin/src/content/encounters/EncounterListPage.tsx
  - admin/src/content/skills/SkillVo.ts
  - admin/src/content/monsters/MonsterFormModal.tsx
  - admin/src/content/encounters/testData.ts
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - frontend/src/api/worldData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - CLAUDE.md
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - admin/src/content/world/AreaListPage.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - admin/src/content/monsters/MonsterListPage.tsx
  - admin/src/content/world/WorldConverter.ts
  - backend/EndlessBattle.Domain/World/PlaceDefinition.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceMonstersTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - docs/art/prompts/demo/BattleCodex.md
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - admin/src/content/shared/parse.ts
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Domain/Missions/KillPlace.cs
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - admin/src/content/encounters/EncounterVo.ts
  - admin/src/content/world/WorldVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Domain/World/PlaceEncounter.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - docs/art/prompts/demo/BattleCodexTier1.md
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/WorldCodecTests.cs
  - backend/EndlessBattle.Tests/TestContent/encounters.json
  - backend/EndlessBattle.Domain/World/PlaceMonsters.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Content/MonsterRosterTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ContentRecordService.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Domain/World/MonsterLevel.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Infrastructure/EndlessBattle.Infrastructure.csproj
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Api/EndlessBattle.Api.csproj
  - backend/EndlessBattle.Tests/Api/AdventureAdvanceTimingTests.cs
  - backend/EndlessBattle.Domain/World/EncounterRow.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterCodecTests.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterLevelTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - admin/src/content/shared/ContentFormModal.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillStrikeTests.cs
  - admin/src/content/world/PlaceListPage.tsx
tests:
  - frontend/src/ui/bag/BagScreen.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - admin/src/content/encounters/EncounterPages.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/world.test.ts
  - admin/src/content/monsters/MonsterListPage.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/test/fixtures.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/api/worldData.test.ts
  - frontend/src/render/portraitFigure.test.ts
  - admin/src/content/world/WorldPages.test.tsx
  - frontend/src/game/stageModel.test.ts
-->

---
### Requirement: The console edits encounters and the new level fields

The console SHALL have an encounters page listing the rows of `encounters.json` with the place name, sub-place name, monster name and the two levels, filterable by place, where the developer can add, edit and delete a row. The monster form SHALL NOT offer a place, sub-places or a level, and SHALL edit `money`. The place form SHALL edit the place's `drops` item by item like a monster's drops. The area form SHALL edit `experienceMultiplier`.

#### Scenario: Filter and edit rows

- **GIVEN** the draft has encounter rows in 中央平原 and in 黑暗沼澤
- **WHEN** the developer filters the encounters page by 中央平原 and changes one row's levels to 2 and 4
- **THEN** only the rows of 中央平原 are listed and the saved row has `minimumLevel` 2 and `maximumLevel` 4

#### Scenario: Delete a row

- **WHEN** the developer deletes an encounter row and confirms
- **THEN** the row is gone from the list and from the draft

#### Scenario: The server rejects a broken row

- **WHEN** the developer saves a row and the API reports the draft as invalid, naming the row
- **THEN** the page shows that error

#### Scenario: New fields on the monster, place and area forms

- **WHEN** the developer sets a monster's money to 40, adds the drop 錢包 with drop rarity 90 to a place, and sets an area's experience multiplier to 1.5
- **THEN** the saved monster has `money` 40, the saved place has a drop of `item-204` with rarity 90, and the saved area has `experienceMultiplier` 1.5

<!-- @trace
source: monster-levels
updated: 2026-12-13
code:
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Application/Content/IGameContent.cs
  - backend/EndlessBattle.Domain/Missions/KillPlace.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - admin/src/content/monsters/MonsterVo.ts
  - admin/src/content/shared/parse.ts
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - admin/src/content/encounters/testData.ts
  - backend/EndlessBattle.Infrastructure/EndlessBattle.Infrastructure.csproj
  - admin/src/content/encounters/encounterRepository.ts
  - admin/src/content/shared/DropList.tsx
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - admin/src/content/world/WorldConverter.ts
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - CLAUDE.md
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Api/AdventureAdvanceTimingTests.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterCodecTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - frontend/src/game/world.ts
  - admin/src/content/world/PlaceListPage.tsx
  - admin/src/content/shared/ContentFormModal.tsx
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ContentRecordService.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - admin/src/content/world/testData.ts
  - docs/art/prompts/demo/BattleCodex.md
  - admin/src/content/encounters/EncounterConverter.ts
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Content/MonsterRosterTests.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/WorldCodecTests.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - backend/EndlessBattle.Domain/World/MonsterPool.cs
  - admin/src/content/resources.ts
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - admin/src/content/encounters/EncounterListPage.tsx
  - frontend/src/api/worldData.ts
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - frontend/src/render/portraitFigure.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftCheckTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Support/TestEncounters.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillStrikeTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Domain/World/MonsterLevel.cs
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - backend/EndlessBattle.Api/EndlessBattle.Api.csproj
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillPlaceTests.cs
  - admin/src/content/world/WorldVo.ts
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Tests/Domain/World/MonsterLevelTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/TestContent/encounters.json
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - backend/EndlessBattle.Domain/World/PlaceMonsters.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - docs/art/prompts/demo/BattleCodexTier1.md
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Domain/World/PlaceDefinition.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Domain/World/PlaceMonstersTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Domain/World/PlaceEncounter.cs
  - admin/src/content/monsters/MonsterListPage.tsx
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminContentEndpoints.cs
  - admin/src/content/encounters/EncounterVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Domain/World/EncounterRow.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - admin/src/content/monsters/monsterFormValues.ts
  - admin/src/content/world/AreaListPage.tsx
  - backend/openapi/EndlessBattle.Api_admin.json
tests:
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/ui/bag/BagScreen.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - admin/src/content/world/WorldPages.test.tsx
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - admin/src/content/monsters/MonsterListPage.test.tsx
  - admin/src/content/monsters/MonsterConverter.test.ts
  - frontend/src/api/worldData.test.ts
  - frontend/src/test/fixtures.ts
  - admin/src/content/encounters/EncounterPages.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/game/world.test.ts
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/bagStats.test.ts
-->

---
### Requirement: The skill form edits the swordsman parts

The skill form SHALL let the developer set a strike entry's `when`, choose the effect kinds `ArmorIgnore` and `ReduceCooldown` with their fields, set `stacking` on an `ArmorIgnore`, choose `NormalAttackHit` as an effect's trigger, and set an effect's `extension`. The effect preview of the form SHALL show the generated text of these parts.

#### Scenario: Edit the third hit of 十字斬

- **WHEN** the developer opens `skill-711` at level 10, removes `when` from the third strike entry and saves
- **THEN** the saved level's third entry has no `when`

#### Scenario: Add a stacking armor ignore

- **WHEN** the developer adds an `ArmorIgnore` effect with percent 2, stacking on attack hit and maximum 5 to an always-on level
- **THEN** the saved effect is `{ "kind": "ArmorIgnore", "percent": 2, "stacking": { "trigger": "AttackHit", "maximum": 5 } }` and the preview shows `每次攻擊命中 再無視 2% 護甲（最多 5 層）`

<!-- @trace
source: tier-two-swordsman
updated: 2026-12-13
code:
  - backend/EndlessBattle.Tests/TestContent/encounters.json
  - admin/src/content/world/AreaListPage.tsx
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillStrikeTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - docs/art/prompts/demo/BattleCodexTier2.md
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Tests/Content/MonsterRosterTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Api/AdventureAdvanceTimingTests.cs
  - admin/src/content/shared/DropList.tsx
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Domain/Missions/KillPlace.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/content/encounters.json
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - admin/src/content/world/WorldConverter.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/content/job-skills.json
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Infrastructure/EndlessBattle.Infrastructure.csproj
  - admin/src/content/encounters/EncounterVo.ts
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - frontend/src/api/worldData.ts
  - frontend/src/ui/adventure/testing.ts
  - docs/art/prompts/demo/SkillIcons.md
  - admin/src/content/encounters/encounterRepository.ts
  - backend/EndlessBattle.Tests/Infrastructure/EncounterCodecTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - admin/src/content/monsters/MonsterVo.ts
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - admin/src/content/skills/SkillFormModal.tsx
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - admin/src/content/monsters/MonsterListPage.tsx
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - backend/EndlessBattle.Domain/World/MonsterPool.cs
  - admin/src/content/skills/skillPreview.ts
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceMonstersTests.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - admin/src/content/world/PlaceListPage.tsx
  - frontend/src/game/world.ts
  - frontend/src/api/schema.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Api/EndlessBattle.Api.csproj
  - backend/EndlessBattle.Application/World/WorldService.cs
  - docs/art/prompts/demo/BattleCodexTier1.md
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - backend/content/monster-skills.json
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Domain/World/MonsterLevel.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillPlaceTests.cs
  - docs/art/prompts/demo/BattleCodex.md
  - backend/content/monsters.json
  - backend/EndlessBattle.Application/Admin/Content/ContentRecordService.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - admin/src/content/world/testData.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Tests/Infrastructure/WorldCodecTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - admin/src/content/encounters/EncounterListPage.tsx
  - backend/EndlessBattle.Application/Content/IGameContent.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftCheckTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - admin/src/content/skills/SkillEffectPreview.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - admin/src/content/encounters/testData.ts
  - backend/content/missions.json
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterLevelTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - admin/src/content/resources.ts
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - admin/src/content/encounters/EncounterConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Domain/World/PlaceEncounter.cs
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Domain/World/PlaceMonsters.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminContentEndpoints.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Domain/World/PlaceDefinition.cs
  - frontend/src/render/portraitFigure.ts
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Domain/World/EncounterRow.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/content/skills.json
  - CLAUDE.md
  - backend/EndlessBattle.Tests/Support/TestEncounters.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Tests/Application/SkillPreviewTextTests.cs
  - admin/src/content/monsters/testData.ts
  - admin/src/api/schema.ts
  - admin/src/content/shared/ContentFormModal.tsx
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - admin/src/content/shared/parse.ts
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - admin/src/content/world/WorldVo.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - backend/EndlessBattle.Tests/Content/SwordsmanSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterTests.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
tests:
  - admin/src/content/world/WorldPages.test.tsx
  - admin/src/content/encounters/EncounterPages.test.tsx
  - admin/src/content/skills/SkillConverter.test.ts
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/bagStats.test.ts
  - admin/src/content/monsters/MonsterListPage.test.tsx
  - frontend/src/game/world.test.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/api/worldData.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/test/fixtures.ts
  - admin/src/content/skills/SkillEffect.test.tsx
-->

---
### Requirement: The skill form edits the knight parts

The skill form SHALL let the developer choose the effect kinds `Reflect` and `DamageCap` with their fields, and set or clear `restore` on a `Reflect`. The effect preview of the form SHALL show the generated text of these parts.

#### Scenario: Add the restore to 反擊

- **WHEN** the developer opens `skill-722` at level 9, sets the `Reflect` effect's restore to 3 and saves
- **THEN** the saved effect has `"restore": { "percentOfMaximumHitPoints": 3 }` and the preview shows `（每次反射回復最大 HP 3%）`

#### Scenario: Add a damage cap

- **WHEN** the developer adds a `DamageCap` effect with 25 to an always-on level
- **THEN** the saved effect is `{ "kind": "DamageCap", "percentOfMaximumHitPoints": 25 }` and the preview shows `單次受到的傷害不超過最大 HP 的 25%`

<!-- @trace
source: tier-two-knight
updated: 2026-12-14
code:
  - backend/content/job-skills.json
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageCapTests.cs
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/content/missions.json
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/content/skills.json
  - docs/art/prompts/demo/BattleGemini.md
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OpponentCriticalDamageTests.cs
  - backend/EndlessBattle.Tests/Content/KnightSkillsTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - admin/src/content/skills/skillEffectRows.ts
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/content/monsters.json
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleReflectTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - docs/art/prompts/demo/SkillIcons.md
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/content/monster-skills.json
tests:
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/battleLog.test.ts
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/api/adventureData.test.ts
-->

---
### Requirement: The skill form edits the assassin parts

The skill form SHALL let the developer set or clear `openingRounds` on a `StatChange` and a `Stun` effect, choose the effect kinds `GuaranteedStrike` and `Execute` with their fields, choose the `trigger` value `CriticalHit`, and set or clear `opponentHitPointsBelow` on a `DamageMultiplier` modifier. The effect preview of the form SHALL show the generated text of these parts.

#### Scenario: Lengthen the opening of 奇襲

- **WHEN** the developer opens `skill-733` at level 1, changes the `openingRounds` of both effects from 3 to 4 and saves
- **THEN** both saved effects have `"openingRounds": 4` and the preview shows `開場 4 回合 對手命中 -15%`

#### Scenario: Change the threshold of 要害狙擊

- **WHEN** the developer opens `skill-731` at level 10, sets the `opponentHitPointsBelow` of the `DamageMultiplier` modifier to 40 and saves
- **THEN** the saved modifier is `{ "kind": "DamageMultiplier", "percent": 130, "opponentHitPointsBelow": 40 }` and the preview shows `對手 HP 低於 40% 時傷害 ×1.3`

#### Scenario: Add an execution

- **WHEN** the developer adds an `Execute` effect with 15 to an always-on level
- **THEN** the saved effect is `{ "kind": "Execute", "opponentHitPointsBelow": 15, "rounds": 0, "trigger": "CriticalHit" }` and the preview shows `暴擊後對手 HP 低於 15% 時直接擊倒`

<!-- @trace
source: tier-two-assassin
updated: 2026-12-14
code:
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/Content/AssassinSkillsTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OpponentHitPointsMultiplierTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleExecuteTests.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AssassinPremiseTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/content/missions.json
  - frontend/src/api/schema.ts
  - backend/content/job-skills.json
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AssassinPartsForMonstersTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - admin/src/api/schema.ts
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleGuaranteedStrikeTests.cs
  - backend/content/encounters.json
  - backend/content/monster-skills.json
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - admin/src/content/skills/SkillStrikeFields.tsx
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OpeningRoundsTests.cs
  - backend/content/skills.json
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - admin/src/content/skills/skillEffectRows.ts
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPartsCheck.cs
tests:
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/game/battleLog.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/stageModel.test.ts
-->

---
### Requirement: The monster form edits rarity and whether it can hatch

The monster form SHALL offer 稀有度 as a select with 依出現率 (the content states nothing), 普通 (Common), 少見 (Uncommon), 稀有 (Rare) and 傳說 (Legendary), and 可孵化 as a select with 預設, 可以 and 不可以. Beside each it SHALL show the value the game uses when the field is left at its first option. For a monster with a mission id the 可孵化 select SHALL be disabled and show 不可以. The monster list SHALL show the effective rarity and whether the monster can hatch.

#### Scenario: Default rarity is shown

- **WHEN** an editor opens a monster with 出現率 0 that states no rarity
- **THEN** 稀有度 shows 依出現率 with 普通 beside it, and 可孵化 shows 預設 with 可以 beside it

#### Scenario: Marking a monster as met but not hatchable

- **WHEN** an editor sets 可孵化 to 不可以 on a monster without a mission id and saves
- **THEN** the draft record has `hatchable` false and the list shows that the monster cannot hatch

#### Scenario: Mission monsters are locked

- **WHEN** an editor opens a monster whose mission id is `mission-267`
- **THEN** 可孵化 is disabled and shows 不可以


<!-- @trace
source: pet-region-eggs
updated: 2026-12-14
code:
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/ui/adventure/AdventureStage.tsx
  - admin/src/content/items/ItemFormModal.tsx
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterHatchCheck.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureCompanions.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - admin/src/content/monsters/MonsterListPage.tsx
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - admin/src/content/items/itemFormValues.ts
  - admin/src/content/items/ItemConverter.ts
  - admin/src/content/items/itemLabels.ts
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/ContentRecordBody.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Tests/Infrastructure/MonsterCodecTests.cs
  - backend/content/missions.json
  - docs/research/item-table.md
  - backend/openapi/EndlessBattle.Api.json
  - backend/content/items.json
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Content/ItemTableTests.cs
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/db/dml/V000000036__remove_capture_items.sql
  - backend/EndlessBattle.Domain/Items/ConsumableKind.cs
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - frontend/src/game/bagText.ts
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Domain/Pets/EggHatching.cs
  - frontend/src/game/offlineSummary.ts
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - backend/EndlessBattle.Tests/Support/WatchedAdventure.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/content/honour-shop.json
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - tools/content-sheet/src/tables.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - frontend/src/game/battlePlayback.ts
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Domain/Missions/MissionDefinition.cs
  - backend/content/world.json
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Domain/Content/MonsterRarity.cs
  - admin/src/content/items/ItemVo.ts
  - frontend/src/motion/timings.ts
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ItemEggPlaceCheck.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - docs/research/companion-table.md
  - docs/research/wog45/gaps.md
  - backend/content/encounters.json
  - frontend/src/game/battleEvents.ts
  - admin/src/content/monsters/rarity.ts
  - backend/EndlessBattle.Tests/Content/CompanionTableTests.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Domain/Pets/EggHatchingTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/MonsterRarityConverter.cs
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Domain/Pets/PetCapture.cs
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - frontend/src/api/adventureData.ts
  - admin/src/content/monsters/MonsterVo.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
tests:
  - frontend/src/game/stageModel.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/bag.test.ts
  - frontend/src/test/fixtures.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - admin/src/content/monsters/MonsterListPage.test.tsx
  - frontend/src/test/honourContent.ts
  - frontend/src/ui/temple/TempleScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/inventory.test.ts
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/honour.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/rebirthData.test.ts
-->

---
### Requirement: The item form edits the egg place

For an item whose consumable kind is 寵物蛋 the item form SHALL show 蛋的地點, a required select of the places in `world.json`, and SHALL keep the 能力倍率 label for `amount`. The consumable kind select SHALL NOT offer 捕捉道具. For every other consumable kind 蛋的地點 SHALL NOT be shown.

#### Scenario: Editing a region egg

- **WHEN** an editor opens 中央平原的蛋
- **THEN** 蛋的地點 shows 中央平原 and the consumable kind select has no 捕捉道具 option

#### Scenario: Other consumables have no egg place

- **WHEN** an editor opens a supply potion
- **THEN** the form has no 蛋的地點 field

<!-- @trace
source: pet-region-eggs
updated: 2026-12-14
code:
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/ui/adventure/AdventureStage.tsx
  - admin/src/content/items/ItemFormModal.tsx
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterHatchCheck.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureCompanions.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - admin/src/content/monsters/MonsterListPage.tsx
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - admin/src/content/items/itemFormValues.ts
  - admin/src/content/items/ItemConverter.ts
  - admin/src/content/items/itemLabels.ts
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/ContentRecordBody.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Tests/Infrastructure/MonsterCodecTests.cs
  - backend/content/missions.json
  - docs/research/item-table.md
  - backend/openapi/EndlessBattle.Api.json
  - backend/content/items.json
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Content/ItemTableTests.cs
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/db/dml/V000000036__remove_capture_items.sql
  - backend/EndlessBattle.Domain/Items/ConsumableKind.cs
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - frontend/src/game/bagText.ts
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Domain/Pets/EggHatching.cs
  - frontend/src/game/offlineSummary.ts
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - backend/EndlessBattle.Tests/Support/WatchedAdventure.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/content/honour-shop.json
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - tools/content-sheet/src/tables.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - frontend/src/game/battlePlayback.ts
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Domain/Missions/MissionDefinition.cs
  - backend/content/world.json
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Domain/Content/MonsterRarity.cs
  - admin/src/content/items/ItemVo.ts
  - frontend/src/motion/timings.ts
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ItemEggPlaceCheck.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - docs/research/companion-table.md
  - docs/research/wog45/gaps.md
  - backend/content/encounters.json
  - frontend/src/game/battleEvents.ts
  - admin/src/content/monsters/rarity.ts
  - backend/EndlessBattle.Tests/Content/CompanionTableTests.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Domain/Pets/EggHatchingTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/MonsterRarityConverter.cs
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Domain/Pets/PetCapture.cs
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - frontend/src/api/adventureData.ts
  - admin/src/content/monsters/MonsterVo.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
tests:
  - frontend/src/game/stageModel.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/bag.test.ts
  - frontend/src/test/fixtures.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - admin/src/content/monsters/MonsterListPage.test.tsx
  - frontend/src/test/honourContent.ts
  - frontend/src/ui/temple/TempleScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/inventory.test.ts
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/honour.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/rebirthData.test.ts
-->

---
### Requirement: The skill form edits the priest parts

The skill form SHALL let the developer set or clear `lowHitPoints` (`below` and `multiplier`) on a `Restore` effect, choose between `scaling` and `percentOfMaximum` on a `RestoreOverTime` effect, choose the effect kinds `Cleanse` and `Rescue` with their fields, and set or clear `opponentHitPointsShareAboveOwn` on a `DamageMultiplier` modifier. The effect preview of the form SHALL show the generated text of these parts.

#### Scenario: Change the low-HP heal of 聖光

- **WHEN** the developer opens `skill-771` at level 5, changes the `multiplier` of the `lowHitPoints` of the `onHit` `Restore` from 2 to 3 and saves
- **THEN** the saved effect has `"lowHitPoints": { "below": 50, "multiplier": 3 }` and the preview shows `回復 HP 傷害×22%（HP 低於 50% 時 ×3）`

#### Scenario: Clear the condition of 聖光

- **WHEN** the developer opens `skill-771` at level 10, clears `opponentHitPointsShareAboveOwn` on the `DamageMultiplier` modifier and saves
- **THEN** the saved modifier is `{ "kind": "DamageMultiplier", "percent": 125 }` and the preview shows `傷害 ×1.25`

#### Scenario: Change the share of 默禱

- **WHEN** the developer opens `skill-773` at level 1, changes `percentOfMaximum` from 2 to 3 and saves
- **THEN** the saved effect is `{ "kind": "RestoreOverTime", "resource": "SkillPoints", "percentOfMaximum": 3, "rounds": 0 }` and the preview shows `每回合回復 SP 最大值×3%`

#### Scenario: Add a rescue

- **WHEN** the developer adds a `Rescue` effect with 25, 40 and 1 use to an always-on level
- **THEN** the saved effect is `{ "kind": "Rescue", "hitPointsBelow": 25, "percentOfMaximumHitPoints": 40, "uses": 1, "rounds": 0 }` and the preview shows `HP 低於 25% 時回復最大 HP 的 40%（每場 1 次）`

#### Scenario: Add a cleanse

- **WHEN** the developer adds a `Cleanse` effect with count 2 to a level with conditions
- **THEN** the saved effect is `{ "kind": "Cleanse", "count": 2, "rounds": 0 }` and the preview shows `解除自己身上 2 個減益`

<!-- @trace
source: tier-two-priest
updated: 2026-12-18
code:
  - frontend/src/ui/character/testing.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/content/monster-skills.json
  - admin/src/content/skills/SkillVo.ts
  - backend/content/missions.json
  - admin/src/content/skills/SkillStrikeFields.tsx
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/content/job-skills.json
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - frontend/src/api/schema.ts
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - backend/content/monsters.json
  - backend/content/jobs.json
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - frontend/src/game/jobTexts.ts
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - admin/src/content/skills/SkillConverter.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/content/skills.json
  - backend/balance-baseline/report.json
  - admin/src/content/skills/skillFormValues.ts
  - frontend/src/game/battleEvents.ts
  - README.md
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - admin/src/api/schema.ts
  - admin/src/content/skills/skillEffectRows.ts
tests:
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/api/skillData.test.ts
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/jobBonus.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/jobPages.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/jobTexts.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
-->

---
### Requirement: The skill form edits the bard parts

The skill form SHALL let the developer choose the `target` value `OwnSide` on a `StatChange` effect, set or clear `chanceBonus` (`opponentHitPointsAbove` and `amount`) on a `Silence` effect, set or clear `whileBuffed` on a `RestoreOverTime` effect, and choose the effect kind `CastAmplify` with its `chance` and `percent`. The effect preview of the form SHALL show the generated text of these parts.

#### Scenario: Give the hit rating of 戰歌 to the pet as well

- **WHEN** the developer opens `skill-752` at level 5, changes the `target` of the `HitRating` effect from `Caster` to `OwnSide` and saves
- **THEN** the saved effect has `"target": "OwnSide"` and the preview shows `自己與寵物命中 +10%，4 回合`

#### Scenario: Change the silence bonus of 葬心

- **WHEN** the developer opens `skill-751` at level 5, changes the `amount` of the `chanceBonus` from 15 to 20 and saves
- **THEN** the saved effect has `"chanceBonus": { "opponentHitPointsAbove": 50, "amount": 20 }` and the preview shows `命中後 封鎖對手技能 機率 27%（對手 HP 高於 50% 時 +20），2 回合`

#### Scenario: Let 和聲 restore without a buff

- **WHEN** the developer opens `skill-753` at level 1, clears `whileBuffed` and saves
- **THEN** the saved effect has no `whileBuffed` and the preview shows `每回合回復 HP 最大值×1%`

#### Scenario: Change the chance of 安可

- **WHEN** the developer opens `skill-611`, changes the `chance` of the `CastAmplify` from 25 to 30 and saves
- **THEN** the saved effect is `{ "kind": "CastAmplify", "chance": 30, "percent": 100, "rounds": 0 }` and the preview shows `施放輔助技能時 30% 機率，這次的增益效果 +100%`

<!-- @trace
source: tier-two-bard
updated: 2026-12-18
code:
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - admin/src/content/skills/skillEffectRows.ts
  - backend/content/skills.json
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - frontend/src/game/jobTexts.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/content/monster-skills.json
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Content/MinstrelSkillsTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/content/encounters.json
  - admin/src/content/skills/SkillVo.ts
  - backend/content/job-skills.json
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - admin/src/api/schema.ts
  - README.md
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/content/missions.json
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - frontend/src/api/schema.ts
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
tests:
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/game/jobPages.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/game/stageModel.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/api/skillData.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/jobBonus.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/battlePlayback.test.ts
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/game/skills.test.ts
-->

---
### Requirement: The skill form edits the mage parts

The skill form SHALL let the developer set or clear `strikeDelayRounds` on a level that has strikes, choose the `when` value `AllPreviousStrikesCritical` for a strike entry after the first, and choose the effect kinds `ArmorSubstitution`, `DamageToSkillPoints` and `ShortenCooldown` with their fields. The effect preview of the form SHALL show the generated text of these parts, and for a level that breaks a load rule of these parts it SHALL show the problem that saving would be refused with instead of a text. `strikeDelayRounds`, the `percent` of a `ShortenCooldown` and every `rounds` SHALL be whole-number inputs; the `percent` of a `DamageToSkillPoints` SHALL accept decimals. A skill opened in the form and saved without a change SHALL be sent as it was read, the new fields included, and changing an effect's kind SHALL NOT carry the fields of the old kind along.

#### Scenario: Lengthen the delay of 隕星

- **WHEN** the developer opens `skill-607` at level 1, changes `strikeDelayRounds` from 2 to 3 and saves
- **THEN** the saved level has `"strikeDelayRounds": 3` and the preview shows `3 回合後造成 400% 魔法傷害、任一下暴擊後 冷卻縮短 50%`

#### Scenario: Change the SP share of 魔力盾

- **WHEN** the developer opens `skill-742` at level 10, sets the `percent` of the `DamageToSkillPoints` effect to 40 and saves
- **THEN** the saved effect is `{ "kind": "DamageToSkillPoints", "percent": 40, "rounds": 4 }` and the preview shows `受到的傷害 40% 改扣 SP，4 回合`

#### Scenario: Add an armor substitution

- **WHEN** the developer adds an `ArmorSubstitution` effect with `damageType` `Magic`, `armor` `PhysicalArmor` and `rounds` 3 to a level of a support skill
- **THEN** the saved effect is `{ "kind": "ArmorSubstitution", "damageType": "Magic", "armor": "PhysicalArmor", "rounds": 3 }` and the preview shows `受到的魔法傷害改用物理護甲計算，3 回合`

#### Scenario: Make an entry wait for critical hits

- **WHEN** the developer opens `skill-741` at level 10 and looks at the second strike entry
- **THEN** its `when` shows `AllPreviousStrikesCritical`, and the preview shows `造成 4 次 75% 魔法傷害，全部暴擊後再造成 75% 魔法傷害、自己魔法暴擊 +25%，1 回合`

#### Scenario: Shorten a cooldown

- **WHEN** the developer adds a `ShortenCooldown` effect with `percent` 30 and `when` `AnyStrikeHit` to a level with strikes
- **THEN** the saved effect is `{ "kind": "ShortenCooldown", "percent": 30, "when": "AnyStrikeHit" }` and the preview shows `任一下命中後 冷卻縮短 30%`

#### Scenario: Open and save without a change

- **WHEN** the developer opens `skill-607` and then `skill-742` in the form and saves each without changing anything
- **THEN** each saved skill equals the one that was read: `strikeDelayRounds` 2 and the `ShortenCooldown` with `percent` 50 and `when` `AnyStrikeCritical` on `skill-607`, and the `ArmorSubstitution` and `DamageToSkillPoints` effects with all their fields on `skill-742` at level 10, and each preview shows the same text as before

#### Scenario: The preview names a broken part

##### Example: edits

| Edit | Preview | Save |
| --- | --- | --- |
| `skill-607`: `strikeDelayRounds` 11 | the problem of the level, no effect text | 400, draft unchanged |
| `skill-607`: cooldown 1 with `strikeDelayRounds` 2 | the problem of the level, no effect text | 400, draft unchanged |
| `skill-742` level 10: the `percent` of `DamageToSkillPoints` 100 | the problem of the level, no effect text | 400, draft unchanged |
| `skill-742` level 1: `armor` of the `ArmorSubstitution` `PhysicalArmor` | the problem of the level, no effect text | 400, draft unchanged |
| `skill-607`: the `when` of the `ShortenCooldown` cleared | the problem of the level, no effect text | 400, draft unchanged |

- **WHEN** the developer makes the edit of a row
- **THEN** the preview and the save are as in the row

#### Scenario: Changing the kind drops the old fields

- **WHEN** the developer changes the kind of the `ArmorSubstitution` effect of `skill-742` at level 1 to `DamageToSkillPoints`, sets its `percent` to 40 and saves
- **THEN** the saved effect is `{ "kind": "DamageToSkillPoints", "percent": 40, "rounds": 4 }`, with no `damageType` and no `armor`

<!-- @trace
source: tier-two-mage
updated: 2026-12-19
code:
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageToSkillPointsTests.cs
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Content/SwordsmanSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Content/MinstrelSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - frontend/src/ui/character/testing.ts
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/content/missions.json
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/content/job-skills.json
  - frontend/src/game/jobTexts.ts
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterLandingTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/content/jobs.json
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - README.md
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - backend/EndlessBattle.Tests/Content/MageSkillsTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleArmorSubstitutionTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ShortenCooldownTests.cs
  - backend/content/skills.json
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/content/monster-skills.json
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - admin/src/content/skills/skillEffectRows.ts
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/openapi/EndlessBattle.Api.json
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MageExistingPartsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
tests:
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/jobTexts.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/jobBonus.test.ts
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/skills/SkillConverter.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/game/jobPages.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/api/skillData.test.ts
-->

---
### Requirement: The skill form edits the fighter parts

The skill form SHALL let the developer switch `countsAsNormalAttack` on and off on a strike entry, set `stacking` (attack hit, maximum) on a `StatChange` effect that targets the caster with a percent in a level without conditions, and set or clear the `rounds` and `resetOnMiss` of a `stacking` on a `StatChange` or an `ArmorIgnore`. A switch that is off and a setting that is cleared SHALL be saved as an absent field. The effect preview of the form SHALL show the generated text of these parts.

#### Scenario: Take the flag off the sixth hit of 流星拳

- **WHEN** the developer opens `skill-761` at level 10, switches `countsAsNormalAttack` off on the second strike entry and saves
- **THEN** the saved level's second entry has no `countsAsNormalAttack`, the first entry still has it, and the preview's strike line is `造成 5 次 64% 物理傷害（視為普通攻擊），全部命中後再造成 150% 物理傷害`

#### Scenario: Change the layers of 氣貫

- **WHEN** the developer opens `skill-610`, sets the maximum of the `PhysicalDamage` effect's stacking to 8, clears its rounds and saves
- **THEN** the saved effect is `{ "kind": "StatChange", "target": "Caster", "stat": "PhysicalDamage", "percent": 5, "rounds": 0, "stacking": { "trigger": "AttackHit", "maximum": 8, "resetOnMiss": true } }` and the preview shows `每次攻擊命中 自己物理傷害 +5%（最多 8 層，落空時歸零）`

#### Scenario: Stacking is not offered where it cannot be saved

- **WHEN** the developer edits a `StatChange` effect that targets the opponent, or a `StatChange` effect of a level that has conditions (as the hit rating −30 percent of `skill-761` level 1)
- **THEN** the form does not offer `stacking` for it

<!-- @trace
source: tier-two-fighter
updated: 2026-12-20
code:
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleArmorSubstitutionTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterLandingTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Content/FighterSkillsTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - README.md
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - backend/EndlessBattle.Tests/Content/MinstrelSkillsTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/content/job-skills.json
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/content/skills.json
  - admin/src/content/skills/SkillStrikeFields.tsx
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/Domain/Battle/MageExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - frontend/src/api/adventureData.ts
  - backend/content/monster-skills.json
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Content/MageSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingRoundsTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingStatChangeTests.cs
  - frontend/src/game/jobTexts.ts
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Domain/Battle/FighterPartsBesideOthersTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/FighterExistingPartsTests.cs
  - backend/content/monsters.json
  - backend/balance-baseline/report.json
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - admin/src/content/jobs/testData.ts
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/content/missions.json
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageToSkillPointsTests.cs
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ShortenCooldownTests.cs
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Tests/Content/SwordsmanSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
tests:
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/api/skillData.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/jobPages.test.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/game/jobBonus.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/skills.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/stageModel.test.ts
-->

---
### Requirement: The skill form edits the elemental swordsman parts

The skill form SHALL let the developer choose the condition kind `SkillPointsBelow` with its percent, the effect kind `NextHit` with its damage percent and its always-critical switch, the element `Random` for `AttackElement` and `DefenseElement` effects with a switch for leaving out the disadvantaged element (shown only when the element is `Random`), and the strike adjustment `TrueDamageShare` with its percent. The effect preview of the form SHALL show the generated text of the effects and of the strike adjustment; it has no row for the activation condition, as before. The value `Random` SHALL be offered only for skill effects: the monster form's element choices SHALL stay the six elements and none.

#### Scenario: Make a defense element random

- **WHEN** the developer opens `skill-793` at level 4, turns on the switch for leaving out the disadvantaged element and saves
- **THEN** the saved effect is `{ "kind": "DefenseElement", "element": "Random", "excludeDisadvantaged": true, "rounds": 0 }` and the preview shows `每回合隨機換上一種防禦屬性（不會是被對手剋制的屬性）`

#### Scenario: Add a next-hit effect

- **WHEN** the developer adds a `NextHit` effect with damage percent 30 and always critical on to a level with conditions of a support skill
- **THEN** the saved effect is `{ "kind": "NextHit", "damagePercent": 30, "alwaysCritical": true }` and the preview shows `下一擊傷害 +30%、必定暴擊`

#### Scenario: Choose the SP condition

- **WHEN** the developer sets a level's condition to `SkillPointsBelow` with 50
- **THEN** the saved condition is `{ "kind": "SkillPointsBelow", "percent": 50 }` ; the effect preview of the form has no row for the activation condition, so the text `SP 低於 50%` is that of the skill summary and is not shown in the form

#### Scenario: Add a true damage share to a strike

- **WHEN** the developer adds the adjustment `TrueDamageShare` with 30 to a strike entry
- **THEN** the saved adjustment is `{ "kind": "TrueDamageShare", "percent": 30 }` and the preview's strike line contains `30% 轉為真實傷害`

#### Scenario: Monsters cannot be given a random element

- **WHEN** the developer opens the monster form
- **THEN** the element choices do not include `Random`

<!-- @trace
source: tier-two-elemental-swordsman
updated: 2026-12-21
code:
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - admin/src/content/skills/SkillConditionCostFields.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/NextHitTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Application/SkillPreviewTextTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleElementTests.cs
  - backend/EndlessBattle.Tests/Support/ElementRolls.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsForMonstersTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Tests/Domain/Battle/FighterExistingPartsTests.cs
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleArmorSubstitutionTests.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPremiseTests.cs
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterLandingTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentUpdateTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPartsCheck.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/balance-baseline/report.json
  - frontend/src/game/jobTexts.ts
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/FighterPartsBesideOthersTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillPointsBelowConditionTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/content/jobs.json
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - admin/src/content/shared/elements.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - README.md
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanJobTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MageExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TrueDamageShareTests.cs
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Tests/Content/FighterSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ShortenCooldownTests.cs
  - backend/EndlessBattle.Tests/Content/SwordsmanSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - admin/src/content/skills/SkillVo.ts
  - backend/content/monsters.json
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/content/skills.json
  - backend/EndlessBattle.Tests/Domain/Battle/StackingRoundsTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RandomElementTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageToSkillPointsTests.cs
  - backend/content/job-skills.json
  - backend/content/missions.json
  - backend/EndlessBattle.Tests/Domain/Battle/StackingStatChangeTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - frontend/src/api/schema.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsBesideOthersTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/content/monster-skills.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/EndlessBattle.Tests/Content/MinstrelSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Tests/Content/MageSkillsTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - frontend/src/ui/adventure/testing.ts
  - admin/src/content/skills/SkillStrikeFields.tsx
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
tests:
  - admin/src/test/skillTestPage.tsx
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/api/skillData.test.ts
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/game/jobPages.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/game/battlePlayback.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - admin/src/content/skills/SkillConditionCost.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/battleEvents.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/jobBonus.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/game/skills.test.ts
-->

---
### Requirement: The skill form edits the hexer parts

The skill form SHALL let the developer set or clear the `layers` of a `DamageOverTime` effect in an `onHit` list with its two numbers, choose the effect kind `DamageOverTimeBoost` with its `percent` and its `critical` switch, and choose `SkillActivationChance` as the stat of a `StatChange`. The effect preview of the form SHALL show the generated text of these parts.

#### Scenario: Raise the layer limit of 施毒

- **WHEN** the developer opens `skill-801` at level 1, changes the `maximum` of the `layers` from 5 to 6 and saves
- **THEN** the saved effect has `"layers": { "perApplication": 1, "maximum": 6 }` and the preview shows `命中後 每層每回合造成 魔法傷害×10% 傷害，4 回合（每次 1 層，最多 6 層）`

#### Scenario: Add a boost

- **WHEN** the developer adds a `DamageOverTimeBoost` with `percent` 15 and the critical switch off to an always-on level
- **THEN** the saved effect is `{ "kind": "DamageOverTimeBoost", "percent": 15, "rounds": 0 }` and the preview shows `持續傷害 +15%`

#### Scenario: Change the skill chance of 虛弱印記

- **WHEN** the developer opens `skill-802` at level 10, sets the percent of the `SkillActivationChance` effect to −40 and saves
- **THEN** the saved effect is `{ "kind": "StatChange", "target": "Opponent", "stat": "SkillActivationChance", "percent": -40, "rounds": 5 }` and the preview shows `對手技能發動機率 -40%，5 回合`

<!-- @trace
source: tier-two-hexer
updated: 2026-12-21
code:
  - backend/EndlessBattle.Tests/Content/MageSkillsTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/content/missions.json
  - frontend/src/ui/character/JobChangedPopup.tsx
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleElementTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/content/monster-skills.json
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/FighterExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - backend/content/skills.json
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - tools/content-sheet/src/tables.ts
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/db/dml/V000000040__remove_old_poison_skill.sql
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/NextHitTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - admin/src/content/jobs/testData.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MageExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanJobTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingRoundsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPremiseTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - frontend/src/game/jobTexts.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - backend/EndlessBattle.Tests/Content/HexerJobTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - admin/src/content/shared/elements.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleArmorSubstitutionTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsForMonstersTests.cs
  - backend/EndlessBattle.Tests/Application/SkillPreviewTextTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillPointsBelowConditionTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Tests/Content/MinstrelSkillsTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Content/AssassinSkillsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TrueDamageShareTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - frontend/src/render/contentAssets.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillValueNamesTests.cs
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPremiseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - backend/EndlessBattle.Tests/Content/HexerSkillsBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - frontend/src/ui/character/JobDetail.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentUpdateTests.cs
  - backend/EndlessBattle.Tests/Content/SwordsmanSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - backend/content/job-skills.json
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Tests/Content/FighterSkillsTests.cs
  - backend/EndlessBattle.Tests/Content/HexerSkillsTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsTests.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPartsBesideOthersTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - README.md
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPartsCheck.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/FighterPartsBesideOthersTests.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsBattleTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingStatChangeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterLandingTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - frontend/src/game/jobPages.ts
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageToSkillPointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Support/ElementRolls.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPartsForMonstersTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - frontend/src/game/battleLog.ts
  - admin/src/content/skills/SkillConditionCostFields.tsx
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsBesideOthersTests.cs
  - admin/src/api/schema.ts
  - admin/src/content/skills/SkillEffectFields.tsx
  - admin/src/content/skills/SkillStrikeFields.tsx
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Tests/Domain/Battle/ShortenCooldownTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RandomElementTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - frontend/src/ui/character/JobRowButton.tsx
  - frontend/src/ui/town/TownScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
tests:
  - frontend/src/game/battleLog.test.ts
  - tools/content-sheet/src/cli.test.ts
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/battlePlayback.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - admin/src/content/skills/SkillConverter.test.ts
  - admin/src/test/skillTestPage.tsx
  - frontend/src/game/jobPages.test.ts
  - admin/src/content/skills/SkillConditionCost.test.tsx
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/jobBonus.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/api/skillData.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/stageModel.test.ts
-->

---
### Requirement: The skill form edits the tamer parts

The skill form SHALL let the developer choose the target `Pet` on a `StatChange` (the stat choices then being the stats that target accepts, `EntryRate` included), choose the effect kinds `PetAssist`, `PetEntry`, `PetRestore`, `PetAlwaysActs` and `PetRevive` with their fields, set or clear `alwaysHit` and `bonus` on a `PetAssist`, and choose the condition kind `PetAbsentOrHitPointsBelow` with its percent. The effect preview of the form SHALL show the generated text of these parts.

#### Scenario: Raise the pet's damage of 默契

- **WHEN** the developer opens `skill-783` at level 1, changes the `percent` of both effects from 10 to 12 and saves
- **THEN** both saved effects have `"target": "Pet"` and `"percent": 12`, and the preview shows `寵物物理傷害 +12%`

#### Scenario: Add the bonus to 夾擊

- **WHEN** the developer opens `skill-781` at level 9, sets the `PetAssist` effect's bonus to above 50 and 30 percent, and saves
- **THEN** the saved effect has `"bonus": { "petHitPointsAbove": 50, "percent": 30 }` and the preview shows `寵物 HP 高於 50% 時傷害 +30%`

#### Scenario: Change the condition of 呼喚

- **WHEN** the developer opens `skill-782` at level 1, changes the percent of the `PetAbsentOrHitPointsBelow` condition from 50 to 60 and saves
- **THEN** the saved condition is `{ "kind": "PetAbsentOrHitPointsBelow", "percent": 60 }`

<!-- @trace
source: tier-two-tamer
updated: 2026-12-21
code:
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - backend/content/skills.json
  - admin/src/content/skills/skillLabels.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPartsBesideOthersTests.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsBattleTests.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPartsCheck.cs
  - backend/EndlessBattle.Tests/Content/TamerReviveBattleTests.cs
  - admin/src/content/shared/elements.ts
  - frontend/src/api/schema.ts
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Domain/Battle/PetStatChangeTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - frontend/src/render/contentAssets.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveSettlementTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEntryRateTests.cs
  - backend/EndlessBattle.Tests/Content/AssassinSkillsTests.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - frontend/src/ui/character/JobChangedPopup.tsx
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - backend/EndlessBattle.Tests/Content/HexerJobTests.cs
  - README.md
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEntryEffectTests.cs
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsScopeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetAssistTests.cs
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/EndlessBattle.Tests/Content/FighterSkillsTests.cs
  - backend/balance-baseline/report.json
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Content/HexerSkillsTests.cs
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - backend/EndlessBattle.Tests/Content/MinstrelSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/FighterPartsBesideOthersTests.cs
  - backend/EndlessBattle.Tests/Content/TamerSkillScenarioTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/content/monster-skills.json
  - frontend/src/game/jobPages.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/EndlessBattle.Tests/Content/TierTwoTamerContentTests.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsBesideOthersTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - frontend/src/ui/character/testing.ts
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - admin/src/content/skills/SkillConditionCostFields.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentUpdateTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillValueNamesTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Tests/Content/TamerSkillsBattleTests.cs
  - frontend/src/game/jobTexts.ts
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPremiseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Content/MageSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetFallClearsEffectsTests.cs
  - backend/EndlessBattle.Tests/Content/SwordsmanSkillsTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - backend/content/missions.json
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsBesideOthersTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - frontend/src/ui/character/JobDetail.tsx
  - tools/content-sheet/src/tables.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleArmorSubstitutionTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/db/dml/V000000040__remove_old_poison_skill.sql
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Application/SkillPreviewTextTests.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsForMonstersTests.cs
  - frontend/src/ui/town/TownScreen.tsx
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingStatChangeTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPremiseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterLandingTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/FighterExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RandomElementTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Tests/Support/ElementRolls.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetAlwaysActsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MageExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetRestoreTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageToSkillPointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetConditionTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillPointsBelowConditionTests.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanJobTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TrueDamageShareTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingRoundsTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleElementTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - frontend/src/ui/character/JobRowButton.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPartsForMonstersTests.cs
  - backend/EndlessBattle.Tests/Content/HexerSkillsBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/NextHitTests.cs
  - backend/content/job-skills.json
  - docs/art/prompts/demo/SkillIcons.md
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsEdgeTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Tests/Domain/Battle/ShortenCooldownTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
tests:
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/skills.test.ts
  - frontend/src/api/skillData.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/game/stageModel.test.ts
  - tools/content-sheet/src/tables.test.ts
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/game/jobPages.test.ts
  - admin/src/test/skillTestPage.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/jobBonus.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/test/fixtures.ts
  - admin/src/content/skills/SkillConditionCost.test.tsx
-->

---
### Requirement: The skill form edits the ally parts

The skill form SHALL let the developer choose, on a `Restore`, a `RestoreOverTime` and a `Cleanse`, whether the effect acts on the caster or on an ally (`target` `Ally`), and choose the condition kind `AllyHitPointsBelow` with its percent. An effect left on the caster SHALL be saved without `target`. The effect preview of the form SHALL show the generated text of these parts.

#### Scenario: Turn a restore to the ally

- **WHEN** the developer opens a support skill with a `Restore` of `HitPoints`, chooses the ally as its target and saves
- **THEN** the saved effect has `target` `Ally` and the preview shows `回復我方 HP 較低者的 HP` before the amount

#### Scenario: Turn it back

- **WHEN** the developer opens `skill-772` at level 1, chooses the caster as the target of its `Restore` and saves
- **THEN** the saved effect has no `target`

<!-- @trace
source: ally-target-heals
updated: 2026-12-21
code:
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - admin/src/content/skills/SkillConditionCostFields.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/AllyConditionTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Application/SkillPreviewTextTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyCleanseTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyRestoreTests.cs
  - backend/content/skills.json
  - admin/src/api/schema.ts
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyRestoreOverTimeTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - admin/src/content/skills/SkillConverter.ts
tests:
  - frontend/src/game/stageModel.test.ts
  - admin/src/content/skills/SkillConditionCost.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/battleLog.test.ts
  - admin/src/content/skills/SkillConverter.test.ts
-->

---
### Requirement: The console edits the liberation fields

The area form SHALL edit the area's `stars` star by star: the first star's two values SHALL be shown and SHALL NOT be editable, each further star SHALL edit `levelBonus` and `experienceMultiplier`, a star SHALL be addable while the area has fewer than five, and only the last star SHALL be removable. For each star after the first the form SHALL also edit its liberation mission: the `title`, the kill targets (each a monster chosen from the content's monsters that are not mission monsters, a `count`, and a `minimumMonsterLevel` where an emptied field means none) and the deliveries (each an item chosen from the content's items and a `quantity`), with targets and deliveries addable and removable; the first star SHALL offer no liberation mission. The encounters page SHALL show each row's `minimumStars` in its list and the encounter form SHALL edit it. The drop editors of the monster form and of the place form SHALL edit `minimumMonsterLevel` and `maximumMonsterLevel` of each drop, where an emptied field means no bound. The places page SHALL have no restricted checkbox, filter or tag, and the balance report page SHALL NOT mark a place as 禁區. An error the API reports for these fields SHALL be shown on the page.

#### Scenario: Adding a star to an area

- **GIVEN** an area with one star in the draft
- **WHEN** the developer adds a star with level bonus 12 and experience multiplier 1.2 and saves
- **THEN** the saved area has `stars` of two entries, (0, 1) and (12, 1.2)

#### Scenario: Stars are limited to five and removed from the end

- **GIVEN** an area with five stars
- **WHEN** the developer opens the area form
- **THEN** no star can be added, and only the fifth star offers removal

#### Scenario: Minimum stars of an encounter row

- **WHEN** the developer sets a row's minimum stars to 3 and saves
- **THEN** the saved row has `minimumStars` 3 and the encounters list shows 3 for that row

#### Scenario: Level bounds of a drop

- **WHEN** the developer sets the minimum monster level of a monster's drop to 15, leaves the maximum empty and saves
- **THEN** the saved drop has `minimumMonsterLevel` 15 and `maximumMonsterLevel` null

#### Scenario: The server rejects a broken star

- **WHEN** the developer saves an area and the API reports the draft as invalid, naming the area
- **THEN** the page shows that error

#### Scenario: Editing the liberation mission of a star

- **GIVEN** an area with two stars in the draft
- **WHEN** the developer sets the second star's title to "解放中央大陸・2 星", adds a kill target of `monster-1` with count 30 and minimum monster level 15, adds a delivery of `item-10` with quantity 5 and saves
- **THEN** the saved area's second star has `liberation` with that `title`, `kills` of one entry (`monster-1`, 30, `minimumMonsterLevel` 15) and `deliver` of one entry (`item-10`, 5)

#### Scenario: The first star has no liberation mission

- **WHEN** the developer opens the area form
- **THEN** the first star shows no title, kill target or delivery fields

#### Scenario: The places page has no restricted setting

- **WHEN** the developer opens the places page and the form of 廢棄洞窟
- **THEN** neither the list nor the form shows a restricted checkbox, filter or 禁區 tag

<!-- @trace
source: region-liberation
updated: 2026-12-23
code:
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Domain/Missions/ActiveMission.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenaryRulesTests.cs
  - backend/EndlessBattle.Application/World/IAreaPassRepository.cs
  - admin/src/content/world/PlaceListPage.tsx
  - frontend/src/api/worldData.ts
  - backend/EndlessBattle.Tests/Support/InMemoryAreaStarsRepository.cs
  - backend/EndlessBattle.Tests/Content/ItemTableTests.cs
  - frontend/src/api/adventureData.ts
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Infrastructure/RemovedPlaceAndItemFieldsTests.cs
  - backend/EndlessBattle.Domain/Adventure/DropRoller.cs
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - backend/EndlessBattle.Tests/Api/CompleteLiberationTests.cs
  - backend/EndlessBattle.Domain/World/AreaStar.cs
  - backend/EndlessBattle.Domain/World/AreaStars.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/World/PlaceRecommendationStarsTests.cs
  - admin/src/content/shared/DropList.tsx
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - admin/src/content/world/AreaStarFields.tsx
  - backend/EndlessBattle.Tests/Api/HonourResponseTests.cs
  - backend/EndlessBattle.Application/Admin/Content/LiberationChecks.cs
  - admin/src/report/compare.ts
  - backend/EndlessBattle.Domain/World/PlaceConditions.cs
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - admin/src/content/world/testData.ts
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Domain/World/AreaKeysTests.cs
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/EncounterCodecTests.cs
  - backend/EndlessBattle.Domain/World/EncounterStarRules.cs
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - backend/EndlessBattle.Domain/Missions/KillCounter.cs
  - backend/EndlessBattle.Tests/Infrastructure/AreaStarsContentTests.cs
  - backend/EndlessBattle.Tests/Application/MercenaryDeployAnywhereTests.cs
  - admin/src/content/monsters/testData.ts
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterStarsContentTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterAreaStar.cs
  - admin/src/content/shared/drops.ts
  - frontend/src/game/offlineSummary.ts
  - backend/EndlessBattle.Tests/Application/LiberateOnceTests.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Tests/Support/EditedTestContent.cs
  - frontend/src/assets/adventure/star-lock.webp
  - admin/src/content/world/WorldVo.ts
  - backend/EndlessBattle.Tests/Api/LiberationProgressTests.cs
  - backend/EndlessBattle.Domain/Items/ItemCategory.cs
  - frontend/src/assets/adventure/star-off.webp
  - backend/EndlessBattle.Tests/Content/CompanionTableTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - backend/EndlessBattle.Domain/World/AreaStarRules.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Domain/World/Recommendation.cs
  - backend/EndlessBattle.Tests/TestContent/world.json
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/World/AreaStarsTests.cs
  - backend/EndlessBattle.Tests/Support/InMemoryAreaPassRepository.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceRecommendationTests.cs
  - CLAUDE.md
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/Persistence/AreaPassRepository.cs
  - backend/EndlessBattle.Tests/Infrastructure/LiberationDefinitionTests.cs
  - backend/EndlessBattle.Domain/World/EncounterRow.cs
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - docs/art/prompts/demo/MonsterCentral.md
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Tests/Api/AdventureStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterMinimumLevelTests.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Api/WorldLiberationTests.cs
  - frontend/src/game/world.ts
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AreaStarsRepositoryTests.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/db/ddl/V000000042__drop_character_area_passes.sql
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Domain/World/StarExperienceTests.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Domain/World/LiberationMission.cs
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - backend/EndlessBattle.Tests/Domain/World/LiberationPlaceTests.cs
  - frontend/src/assets/adventure/star-on.webp
  - frontend/src/ui/adventure/AdventureStage.tsx
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - backend/EndlessBattle.Application/World/IAreaStarsRepository.cs
  - backend/EndlessBattle.Tests/Application/MercenaryServiceTests.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Api/Endpoints/HonourEndpoints.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - admin/src/content/items/ItemVo.ts
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Tests/Infrastructure/AreaPassRepositoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/DropRollerTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterTests.cs
  - admin/src/content/encounters/EncounterConverter.ts
  - backend/EndlessBattle.Tests/Infrastructure/WorldCodecTests.cs
  - backend/content/world.json
  - frontend/src/api/companionData.ts
  - backend/EndlessBattle.Tests/Api/ChangeAreaStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/DropLevelBoundsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/game/honour.ts
  - frontend/src/ui/adventure/AdventureMap.tsx
  - admin/src/content/encounters/EncounterVo.ts
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryRules.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Tests/Support/CallbackRandomFactory.cs
  - admin/src/content/items/ItemFormModal.tsx
  - backend/EndlessBattle.Domain/World/LiberationTracker.cs
  - frontend/src/ui/adventure/testing.ts
  - admin/src/content/items/itemFormValues.ts
  - admin/src/content/items/ItemConverter.ts
  - backend/EndlessBattle.Domain/World/PlaceMove.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Tests/Content/OfficialLiberationContentTests.cs
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceMoveTests.cs
  - frontend/src/assets/adventure/star-next.webp
  - frontend/src/ui/adventure/renderAdventure.tsx
  - backend/EndlessBattle.Application/World/CurrentAreaStarsReader.cs
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - admin/src/content/world/WorldConverter.ts
  - frontend/src/game/companions.ts
  - backend/EndlessBattle.Infrastructure/Content/DropFileEntry.cs
  - backend/EndlessBattle.Tests/Api/AreaStarsResponseTests.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/content/items.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminWorldTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReport.cs
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - frontend/src/ui/adventure/AdventureScreen.css
  - backend/EndlessBattle.Infrastructure/Persistence/AreaStarsRepository.cs
  - docs/art/prompts/demo/MonsterRest.md
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Domain/World/PlaceMonsters.cs
  - admin/src/content/encounters/EncounterListPage.tsx
  - admin/src/content/monsters/MonsterVo.ts
  - tools/content-sheet/src/tables.ts
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - frontend/src/ui/honour/testing.ts
  - backend/EndlessBattle.Tests/Support/TestInventoryServices.cs
  - backend/EndlessBattle.Domain/World/MonsterPool.cs
  - backend/EndlessBattle.Tests/Domain/World/LiberationTrackingTests.cs
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Domain/World/AreaKeys.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Tests/Infrastructure/LiberationTargetsContentTests.cs
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterAreaPass.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - docs/art/prompts/demo/AssetsJ.md
  - backend/EndlessBattle.Tests/Api/WorldStarsTests.cs
  - backend/EndlessBattle.Domain/World/LiberationPlace.cs
  - frontend/src/game/battleEvents.ts
  - admin/src/content/world/AreaListPage.tsx
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - admin/src/content/encounters/testData.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/db/ddl/V000000043__add_character_area_stars.sql
  - backend/EndlessBattle.Tests/Api/Admin/LiberationRecordTests.cs
  - frontend/src/ui/theme.css
  - frontend/src/ui/useAdventureLoop.ts
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Domain/World/PlaceDefinition.cs
  - frontend/src/ui/adventure/LiberationSlip.css
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
tests:
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/api/worldData.test.ts
  - admin/src/content/world/WorldPages.test.tsx
  - frontend/src/game/world.test.ts
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/game/companions.test.ts
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/bagText.test.ts
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/ui/companions/HallPage.test.tsx
  - admin/src/report/compare.test.ts
  - admin/src/content/encounters/EncounterPages.test.tsx
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/api/companionData.test.ts
  - frontend/src/ui/adventure/LocationStars.test.tsx
-->