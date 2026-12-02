# job-change Specification

## Purpose

Job change lets a character switch to another job once that job's conditions are met. It covers the conditions and their rejection order, what a change does to the character, and the job list the game shows with each job's proficiency and skills.

## Requirements

### Requirement: Job change conditions

A character SHALL be able to change to a job only when it is not the current job, the character's level is at least the job's `unlockLevel`, the parent job's proficiency is at least the job's `proficiencyRequired` (always met for a job without a parent), and every stat requirement is met by the character's base stats (without equipment bonuses). When a condition is not met, `POST /api/jobs/change` SHALL respond 400 and SHALL change nothing; the `reasons` list SHALL contain, in this order, `SAME_JOB`, `LEVEL_TOO_LOW`, `PARENT_PROFICIENCY_TOO_LOW` and one `STAT_TOO_LOW:<stat>` per unmet stat requirement, each only when it applies. An unknown job id SHALL be rejected with `JOB_UNKNOWN`.

#### Scenario: Advanced job below its unlock level

- **WHEN** a level 120 戰士 with 3,500 戰士 proficiency requests a change to 狂戰士 (`job-10`, `unlockLevel` 150, parent 戰士, `proficiencyRequired` 3,500)
- **THEN** the API responds 400 with `reasons` `LEVEL_TOO_LOW` and the character is still a 戰士

##### Example: rejection reasons

| Character | Target | Reasons |
| --- | --- | --- |
| level 162 戰士, 戰士 proficiency 3,500 | 戰士 (`job-6`) | `SAME_JOB` |
| level 120 戰士, 戰士 proficiency 1,000 | 狂戰士 (`job-10`) | `LEVEL_TOO_LOW`, `PARENT_PROFICIENCY_TOO_LOW` |
| level 162 術士, 戰士 proficiency 0 | 騎士 (`job-11`) | `PARENT_PROFICIENCY_TOO_LOW` |
| level 162 戰士 | `job-9999` | `JOB_UNKNOWN` |

#### Scenario: Eligible change

- **WHEN** a level 162 戰士 with 3,500 戰士 proficiency requests a change to 狂戰士
- **THEN** the API responds 200 with the character, whose job is 狂戰士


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
### Requirement: A job change only changes the job

A successful job change SHALL change only the character's job. The character's level, experience, base stats, money, equipped items (including the supply slot), bag, skill slots, learned skills and every job's proficiency and skill points SHALL stay as they were; the response SHALL be the updated character. Growth on later level-ups SHALL use the new job's growth ranges. A job change SHALL NOT fail because the bag is full.

#### Scenario: Equipment stays equipped

- **GIVEN** a level 162 戰士 with 3,500 戰士 proficiency wearing a weapon, a body armour and 5 potions in the supply slot
- **WHEN** the character changes to 狂戰士
- **THEN** the weapon, the body armour and the 5 potions are still equipped and the bag is unchanged

#### Scenario: Full bag does not block a change

- **GIVEN** an eligible character whose bag is full in every category and who wears equipment
- **WHEN** the character changes job
- **THEN** the change succeeds and the equipment stays equipped

#### Scenario: Skill slots and skills stay

- **WHEN** a character with 爆氣 at level 6 in skill slot 1 changes job
- **THEN** 爆氣 is still level 6 and still in slot 1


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
### Requirement: Job list reports every job with its proficiency

`GET /api/jobs` SHALL list every job in the content's order with its id, name, tier, parent id and name, `unlockLevel`, `proficiencyRequired`, stat requirements, growth ranges, the condition status described by the `game-api-contract` capability (`current`, `levelMet`, `parentProficiencyMet`, `met` per stat requirement, `eligible`), `proficiencyPercent`, and `proficiency`, the character's proficiency value for that job (0 for a job the character never held).

#### Scenario: Proficiency value and percent

- **GIVEN** a 戰士 with 2,450 戰士 proficiency who never was a 術士
- **WHEN** the client requests `GET /api/jobs`
- **THEN** 戰士 has `proficiency` 2,450 and `proficiencyPercent` 70, and 術士 has `proficiency` 0 and `proficiencyPercent` 0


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
### Requirement: Job list carries each job's skills

Each job in `GET /api/jobs` SHALL carry `skills`, the skills the job teaches in the skills content order. Each skill SHALL have its id, name, description, slot type, icon (null when the content has none), maximum level, `level` (the character's current level of that skill, 0 when not learned), its prerequisite (skill id, name and required level, or null) and `levels`, one entry per level from 1 to the maximum, each with that level's detail rows (kind `Trigger`, `Cost`, `Effect` or `Cooldown` and text) exactly as the skill overview builds them (see the `skill-learning` capability). The job list SHALL NOT carry reason codes.

#### Scenario: Skills of 戰士

- **GIVEN** a character with 爆氣 at level 6 and 防禦心得 not learned
- **WHEN** the client requests `GET /api/jobs`
- **THEN** 戰士's skills include 爆氣 with `maxLevel` 10, `level` 6 and 10 `levels`, and 防禦心得 with `level` 0 and prerequisite 爆氣 level 3

#### Scenario: A job never held still lists its skills

- **WHEN** a character who never was a 盜賊 requests `GET /api/jobs`
- **THEN** 盜賊 lists every skill it teaches, each with `level` 0 unless the character learned it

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