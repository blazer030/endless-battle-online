# missions Specification

## Purpose

Defines the mission board and its API: which missions a character can see and accept, how accepting, abandoning and completing work, what a completed mission gives, and how daily missions roll and reset. The objectives a mission can ask for (several kill targets, a pet, a skill level) are defined by the `mission-objectives` capability.

## Requirements

### Requirement: Mission board lists available, active and completed missions

`GET /api/missions` SHALL return the character's mission board with `available`, `active`, `completed`, `activeLimit` (3) and `nextDailyReset`. A mission SHALL be available when it has no record and every accept condition other than `TOO_MANY` holds, so a full hand still lists what could be accepted. Available missions SHALL be ordered daily first, then regular missions by level ascending, then content order. Active missions SHALL be ordered by acceptance time, oldest first, and completed missions by completion time, newest first. Records of a past daily period, records of missions missing from the content, and records whose kind (daily or regular) no longer matches the content SHALL NOT appear. Item counts used for delivery progress SHALL count the bag only, not equipped or stored items.

#### Scenario: Board order

- **WHEN** the character can accept a daily mission and two regular missions of levels 30 and 20
- **THEN** `available` lists the daily mission, then the level-20 mission, then the level-30 mission

#### Scenario: A full hand still lists available missions

- **GIVEN** the character has 3 active missions
- **WHEN** the board is read
- **THEN** missions whose only failing condition is `TOO_MANY` are still in `available`

#### Scenario: Yesterday's daily record is hidden

- **GIVEN** a daily mission completed in the previous daily period
- **WHEN** the board is read after the reset
- **THEN** the mission is not in `completed` and is in `available` again

---
### Requirement: Accepting a mission

`POST /api/missions/accept` SHALL add an active record for the mission and return the new board. Accepting SHALL fail with HTTP 400 and the reasons below, and nothing SHALL change. `MISSION_UNKNOWN`, `ALREADY_ACTIVE` and `ALREADY_COMPLETED` SHALL be reported alone; the other reasons SHALL all be reported together in this order: `TOO_MANY` (3 missions already active), `LEVEL_TOO_LOW` (character level below the mission level), `JOB_MISMATCH`, `SEX_MISMATCH`, `BIRTH_MISMATCH`, `PREREQUISITE_MISSING` (the prerequisite mission is not completed), `MISSION_CONFLICT` (the mission's rival route has a record in any state). A daily mission's record SHALL store the current daily period.

#### Scenario: Accept reasons in order

- **GIVEN** a level-5 warrior with 3 active missions
- **WHEN** the character accepts a level-10 mission limited to sorcerers whose prerequisite is not completed
- **THEN** the request fails with `TOO_MANY`, `LEVEL_TOO_LOW`, `JOB_MISMATCH`, `PREREQUISITE_MISSING` in that order

#### Scenario: Accepting a completed mission

- **WHEN** the character accepts a regular mission it has completed
- **THEN** the request fails with only `ALREADY_COMPLETED`

---
### Requirement: Abandoning a mission

`POST /api/missions/abandon` SHALL delete the active record and return the new board; the mission SHALL be acceptable again afterwards, and kill progress SHALL start over. Abandoning a mission that is not active SHALL fail with `MISSION_NOT_ACTIVE`.

#### Scenario: Abandon and accept again

- **GIVEN** an active mission with kill progress 2
- **WHEN** the player abandons it and accepts it again
- **THEN** the mission is active with progress 0

#### Scenario: Abandoning a completed mission

- **WHEN** the player abandons a completed mission
- **THEN** the request fails with `MISSION_NOT_ACTIVE`

---
### Requirement: Completing a mission

`POST /api/missions/complete` SHALL check in this order and fail with the first failing reason: `MISSION_NOT_ACTIVE`, `OBJECTIVE_INCOMPLETE` (a kill target is not full), `ITEMS_MISSING` (the bag lacks a delivery item), `PET_MISSING` (no carried pet of the asked species), `SKILL_TOO_LOW`, then the reward checks `BAG_FULL` (a reward item does not fit the bag after delivery) and `PETS_FULL` (a pet reward with 3 pets after delivery), which SHALL be reported together. On failure nothing SHALL change. On success the delivery items and the delivered pet SHALL be removed, the character SHALL gain experience (mission level × 190, levelling up at once) and money, the reward items SHALL go into the bag, a reward skill SHALL be learned at its level unless the character already knows that skill at any level, whether or not the job the mission requires teaches that skill (the content SHALL load with such a reward, and SHALL be refused when the reward skill does not exist), a reward pet SHALL be added to the stable, and the record SHALL become completed. The response SHALL return the new board, the updated character, the mission's completion message, the experience, money, items, skill, whether the skill was learned (`skillGranted`), the number of levels gained and the pet.

#### Scenario: Completing a delivery mission

- **GIVEN** the character has `mission-1` active and 1 `item-331` in the bag
- **WHEN** the player completes it
- **THEN** the bag loses the `item-331`, gains 1 `item-342`, the character gains 3,800 experience, and `completionMessage` is the content's message for `mission-1`

#### Scenario: A known skill is not learned again

- **GIVEN** the character already knows the reward skill
- **WHEN** the player completes the mission
- **THEN** the mission completes, `skillGranted` is false and the known skill's level is unchanged

#### Scenario: Reward does not fit

- **GIVEN** the reward item's category is full in the bag after delivery
- **WHEN** the player completes the mission
- **THEN** the request fails with `BAG_FULL`, and the bag, the character and the mission record are unchanged

#### Scenario: A reward skill the required job does not teach

- **GIVEN** a mission that requires a job and rewards a skill at level 1, and `job-skills.json` has no row for that job and that skill
- **WHEN** the content is loaded and a character of that job who does not know the skill completes the mission
- **THEN** the content loads, the character knows the skill at level 1 and `skillGranted` is true

#### Scenario: The official missions grant no skill for now

- **WHEN** the official content is loaded
- **THEN** no mission's reward has a skill, and these are not in the content: the six 修煉 missions that granted one (`mission-258`, `mission-260`, `mission-286`, `mission-287`, `mission-288`, `mission-289`), `mission-318` whose required skill `skill-414` nothing teaches any more, `mission-319` that came after it, and its mission monster `monster-473` with its encounter and monster-skill rows; `mission-323` whose required skill `skill-424` nothing teaches any more, `mission-324` that came after it, and its mission monster `monster-475` with its encounter and monster-skill rows; `mission-320` whose required skill `skill-434` nothing teaches any more, `mission-321` and `mission-322` that came after it, and the mission monster `monster-476` of `mission-322` with its encounter and monster-skill rows; `mission-331` whose required skill `skill-348` nothing teaches any more, `mission-332` and `mission-333` that came after it, and the mission monster `monster-483` of `mission-333` with its encounter and monster-skill rows; `mission-334` whose required skill `skill-384` nothing teaches any more, `mission-335` and `mission-336` that came after it, and the mission monster `monster-485` of `mission-336` with its encounter and monster-skill rows; `mission-328` whose required skill `skill-404` nothing teaches any more, `mission-329` and `mission-330` that came after it, and the mission monsters `monster-479` and `monster-480` of `mission-329` and `monster-481` of `mission-330` with their encounter and monster-skill rows; `mission-337` whose required skill `skill-267` nothing teaches any more, `mission-338` and `mission-339` that came after it, and the mission monster `monster-490` of `mission-339` with its encounter and monster-skill rows

#### Scenario: A reward skill that does not exist

- **WHEN** a mission's reward names a skill id that is not in `skills.json`
- **THEN** loading the content is refused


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
### Requirement: Daily missions roll once per day and reset at 09:00 Taipei

A daily period SHALL start at 09:00 Asia/Taipei (UTC+8, no daylight saving) and `nextDailyReset` SHALL be the next such moment in UTC. A daily mission's kill target or pet species and its reward SHALL be rolled from the mission's pools with a seed from the character id, mission id and period, so they are the same all day and differ by character and day. A daily mission completed in a period SHALL be acceptable again only after the next reset, and an active daily record SHALL expire at the reset.

#### Scenario: Period switches at 09:00 Taipei

| Time (UTC) | Period |
| --- | --- |
| 2026-11-15 00:59 | 2026-11-14 |
| 2026-11-15 01:00 | 2026-11-15 |

#### Scenario: Re-accepting a completed daily

- **GIVEN** the character completed a daily mission today
- **WHEN** it accepts the mission again before the reset
- **THEN** the request fails with `ALREADY_COMPLETED`; after the reset the mission is available again

---
### Requirement: Board details for the mission board screen

Each mission in the board SHALL also carry:

- `completionMessage`: for a completed mission, the mission's completion message from the content, or null when the content has none (an empty string); null for available and active missions.
- `category` on each reward item and each delivery item: the item's category from the content; reward items carry it in the board and in the completion response.
- `learnedLevel` on `requiredSkill`: the character's learned level of that skill, or null when not learned.
- `jobName`, `sexName` and `birthName` on `requirements`: the display names of the required job (from the job content), sex (男／女) and birthplace (from the character options), each null when that condition is not set.

The board SHALL also carry `firstDailyLevel`: the lowest level among the daily missions in the content, or null when the content has no daily mission. These fields SHALL be added without changing existing fields.

#### Scenario: Completion message only for completed missions

| Mission | State | completionMessage |
| --- | --- | --- |
| `mission-1` | completed | the content's message (starts with 感謝您的努力) |
| `mission-3` | completed | null (the content's message is empty) |
| `mission-1` | available | null |

#### Scenario: Item categories

- **WHEN** the board lists `mission-1`
- **THEN** its reward item `item-342` (白色布料) has `category` `Material`, and its delivery item `item-331` (蜘蛛絲) has `category` `Material`

#### Scenario: Learned level of a required skill

| Learned level of the skill a mission requires at Lv2 | `requiredSkill` of that mission |
| --- | --- |
| not learned | level 2, learnedLevel null, met false |
| Lv1 | level 2, learnedLevel 1, met false |
| Lv2 | level 2, learnedLevel 2, met true |

#### Scenario: Requirement names

- **WHEN** the board lists a mission limited to `job-6` and to women (sex 2)
- **THEN** its requirements have `jobName` 戰士, `sexName` 女 and `birthName` null

#### Scenario: First daily level

- **WHEN** the board is read with the real content (daily missions at levels 50, 50, 150, 150, 350, 500, 500, 700)
- **THEN** `firstDailyLevel` is 50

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