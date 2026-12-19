# job-change Specification

## Purpose

Job change lets a character switch to another job once that job's conditions are met. It covers the conditions and their rejection order, what a change does to the character, and the job list the game shows with each job's proficiency and skills.

## Requirements

### Requirement: Job change conditions

A character SHALL be able to change to a job only when it is not the current job, every entry of the job's `proficiencyRequirements` is met — the character's proficiency level in that entry's job (see the `job-proficiency-levels` capability) is at least the entry's level — and every stat requirement is met by the character's adjusted base stat (see "Job bonuses adjust stats, ratings and armor" in the `job-bonuses` capability): its own stat plus its reached level bonuses and the bonus of its active equipment, with the percent bonuses of its current job and of its reached level bonuses applied. The conditions SHALL be checked only when the change is requested: a character whose adjusted stats later fall below a requirement of its current job SHALL stay in that job. When a condition is not met, `POST /api/jobs/change` SHALL respond 400 and SHALL change nothing; the `reasons` list SHALL contain, in this order, `SAME_JOB`, one `PROFICIENCY_LEVEL_TOO_LOW:<jobId>` per unmet proficiency requirement in the content's order, and one `STAT_TOO_LOW:<stat>` per unmet stat requirement, each only when it applies. The character's level SHALL NOT be a condition. An unknown job id SHALL be rejected with `JOB_UNKNOWN`.

#### Scenario: Parent job below the required level

- **WHEN** a 戰士 with 18,999 戰士 proficiency points (level 2) requests a change to 劍士 (`job-10`, requiring `job-6` at level 3)
- **THEN** the API responds 400 with `reasons` `PROFICIENCY_LEVEL_TOO_LOW:job-6` and the character is still a 戰士

##### Example: rejection reasons

| Character | Target | Reasons |
| --- | --- | --- |
| 戰士, 戰士 level 5 | 戰士 (`job-6`) | `SAME_JOB` |
| level 1 術士, 戰士 level 0 | 騎士 (`job-11`) | `PROFICIENCY_LEVEL_TOO_LOW:job-6` |
| 戰士, 戰士 level 3, 術士 level 1 | a job requiring `job-6` at level 3 and `job-7` at level 2, with a strength requirement the character does not meet | `PROFICIENCY_LEVEL_TOO_LOW:job-7`, `STAT_TOO_LOW:strength` |
| 戰士 | `job-9999` | `JOB_UNKNOWN` |

#### Scenario: Eligible change at a low character level

- **WHEN** a level 5 戰士 with 19,000 戰士 proficiency points (level 3) requests a change to 劍士
- **THEN** the API responds 200 with the character, whose job is 劍士

#### Scenario: A job that requires two jobs

- **GIVEN** a job requiring `job-6` at level 3 and `job-7` at level 3
- **WHEN** a character with 戰士 level 3 and 術士 level 3 requests a change to it
- **THEN** the API responds 200

#### Scenario: Equipment and level bonuses count toward a stat requirement

- **GIVEN** a job that requires strength 60; a character with own strength 46, 戰士 proficiency level 1 (`Strength` `Flat` 10), an active ring with strength 5, and a current job with no bonus on strength
- **WHEN** it requests a change to that job, meeting its proficiency requirements
- **THEN** the API responds 200 (46 + 10 + 5 = 61)

#### Scenario: Below the requirement without the ring

- **GIVEN** the same character without the ring
- **WHEN** it requests the change
- **THEN** the API responds 400 with `reasons` `STAT_TOO_LOW:strength`

#### Scenario: Stats fall after the change

- **GIVEN** a character that changed to a job requiring strength 60 while its adjusted strength was 61
- **WHEN** it takes off the ring and its adjusted strength becomes 56
- **THEN** it is still in that job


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
### Requirement: A job change only changes the job

A successful job change SHALL change only the character's job. The character's level, experience, base stats, money, equipped items (including the supply slot), bag, skill slots, learned skills and every job's proficiency SHALL stay as they were; the response SHALL be the updated character. Growth on later level-ups SHALL use the new job's growth ranges, and the proficiency of later level-ups SHALL go to the new job. A job change SHALL NOT fail because the bag is full.

#### Scenario: Equipment stays equipped

- **GIVEN** a level 162 戰士 with 3,500 戰士 proficiency wearing a weapon, a body armour and 5 potions in the supply slot
- **WHEN** the character changes to 劍士
- **THEN** the weapon, the body armour and the 5 potions are still equipped and the bag is unchanged

#### Scenario: Full bag does not block a change

- **GIVEN** an eligible character whose bag is full in every category and who wears equipment
- **WHEN** the character changes job
- **THEN** the change succeeds and the equipment stays equipped

#### Scenario: Skill slots and skills stay

- **WHEN** a character with 爆氣 at level 6 in skill slot 1 changes job
- **THEN** 爆氣 is still level 6 and still in slot 1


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
### Requirement: Job list reports every job with its proficiency

`GET /api/jobs` SHALL list every job in the content's order with its id, name, tier, parent id and name, stat requirements, `mainStat`, growth ranges for the four base stats and for maximum HP and SP, the starting HP and SP (null above the first tier), the condition status described by the `game-api-contract` capability (`current`, `met` per proficiency requirement and per stat requirement, `eligible`), and the character's proficiency in that job as the `job-proficiency-levels` capability defines it: `proficiency` (the accumulated points, at most the total of the five costs, 0 for a job the character never held), `proficiencyLevel` (0 to 5), `proficiencyInLevel` (the points inside the current level) and `proficiencyForNextLevel` (the points the next level needs, null at level 5). Each job SHALL carry `proficiencyRequirements`, one entry per requirement in the content's order with `jobId`, the required job's `name`, the required `level`, `currentLevel` (the character's level in that job) and `met`. The job list SHALL NOT carry `unlockLevel`, `proficiencyRequired`, `levelMet`, `parentProficiencyMet` or `proficiencyPercent`.

#### Scenario: Proficiency level and progress

- **GIVEN** a 戰士 with 12,450 戰士 proficiency points who never was a 術士
- **WHEN** the client requests `GET /api/jobs`
- **THEN** 戰士 has `proficiency` 12,450, `proficiencyLevel` 2, `proficiencyInLevel` 2,450 and `proficiencyForNextLevel` 9,000, and 術士 has `proficiency` 0, `proficiencyLevel` 0, `proficiencyInLevel` 0 and `proficiencyForNextLevel` 4,000

#### Scenario: A job at level 5

- **WHEN** a character with 50,000 戰士 proficiency points requests `GET /api/jobs`
- **THEN** 戰士 has `proficiencyLevel` 5, `proficiencyInLevel` 0 and `proficiencyForNextLevel` null

#### Scenario: Requirements with the character's levels

- **GIVEN** a 戰士 with 戰士 level 2
- **WHEN** the client requests `GET /api/jobs`
- **THEN** 劍士 has `proficiencyRequirements` with one entry: `jobId` `job-6`, `name` 戰士, `level` 3, `currentLevel` 2 and `met` false, and 戰士 has an empty `proficiencyRequirements`

#### Scenario: Growth and main stat

- **WHEN** the client requests `GET /api/jobs` with the official content
- **THEN** 術士 has `mainStat` `intelligence` and growth `maxManaPoints` 8–12, and no job's growth has `life`, `vitality`, `charisma` or `faith`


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
### Requirement: Job list carries each job's skills

Each job in `GET /api/jobs` SHALL carry `skills`, the skills the job teaches in the skills content order. Each skill SHALL have its id, name, description, slot type, icon (null when the content has none), maximum level, `level` (the character's current level of that skill, 0 when not learned), its prerequisite (skill id, name and required level, or null) and `levels`, one entry per level from 1 to the maximum, each with that level's detail rows (kind `Trigger`, `Cost`, `Effect` or `Cooldown` and text) exactly as the skill overview builds them (see the `skill-learning` capability). The job list SHALL NOT carry reason codes.

#### Scenario: Skills of 戰士

- **GIVEN** a character with 重斬 at level 3 and 鐵壁 not learned
- **WHEN** the client requests `GET /api/jobs`
- **THEN** 戰士's skills are 重斬 with `maxLevel` 5, `level` 3 and 5 `levels`, and 鐵壁 with `level` 0 and a null prerequisite

#### Scenario: A skill with a prerequisite

- **GIVEN** the test content (`backend/EndlessBattle.Tests/TestContent`), where 測試劍士 (`berserker`) teaches 狂暴爆氣 (`advanced-burst`, prerequisite 爆氣 `burst` level 3)
- **WHEN** the client requests `GET /api/jobs`
- **THEN** 測試劍士's skills include 狂暴爆氣 with the prerequisite skill id `burst`, name 爆氣 and level 3

#### Scenario: A job never held still lists its skills

- **WHEN** a character who never was a 盜賊 requests `GET /api/jobs`
- **THEN** 盜賊 lists every skill it teaches, each with `level` 0 unless the character learned it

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