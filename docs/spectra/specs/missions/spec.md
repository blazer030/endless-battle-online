# missions Specification

## Purpose

Defines the mission board and its API: which missions a character can see and accept, how accepting, abandoning and completing work, what a completed mission gives, and how daily missions roll and reset. The objectives a mission can ask for (several kill targets, a pet, a skill level) are defined by the `mission-objectives` capability.

## Requirements

### Requirement: Mission board lists available, active and completed missions

`GET /api/missions` SHALL return the character's mission board with `available`, `active`, `completed`, `activeLimit` (3) and `nextDailyReset`. A mission SHALL be available when it has no record and every accept condition other than `TOO_MANY` holds, so a full hand still lists what could be accepted. Available missions SHALL be ordered daily first, then regular missions by level ascending, then content order. Active missions SHALL be ordered by acceptance time, oldest first, and completed missions by completion time, newest first. Records of a past daily period, records of missions missing from the content, and records whose kind (daily or regular) no longer matches the content SHALL NOT appear. Delivery counts and `ready` SHALL use only unlocked bag entries, excluding worn and stored items. A non-null `deliverPet` SHALL report `carried` for the requested species actually carried and `locked` for a locked matching carried pet. With no matching carried pet both SHALL be false. Only a matching unlocked carried pet SHALL satisfy delivery. This applies to regular and daily objectives and to every returned board.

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

#### Scenario: Owned does not mean available for delivery

- **WHEN** the player reads the board with a locked bag sword and a locked carried pet of the requested species
- **THEN** the sword objective reports zero available, the pet reports `carried: true` and `locked: true` and the mission is not ready


<!-- @trace
source: pet-equipment-locks
updated: 2026-12-30
code:
  - backend/EndlessBattle.Tests/Support/InMemoryAwayReportRepository.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementScheduleTests.cs
  - admin/src/content/skills/skillFormTest.tsx
  - scripts/check-timing-test.sh
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/vite.config.ts
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Tests/Api/SettlementPassTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AwayReportRepositoryTests.cs
  - backend/EndlessBattle.Tests/Support/InMemoryCharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - scripts/check.sh
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Api/PendingAwayReportTests.cs
  - scripts/check-timings.test.mjs
  - scripts/compare-test-cases.test.mjs
  - backend/EndlessBattle.Application/Adventure/IAwayReportRepository.cs
  - scripts/compare-test-cases.mjs
  - backend/EndlessBattle.Infrastructure/Persistence/EfUnitOfWork.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/RecordingLogger.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AwayReportTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/EfUnitOfWorkTests.cs
  - backend/EndlessBattle.Tests/Api/LastSeenTests.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Application/Balance/IBalanceReportBuilder.cs
  - tools/assets/src/testing/images.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - scripts/check-timings.mjs
  - backend/EndlessBattle.Tests/Api/ProtectionEndpointsTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementTests.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Application/BalanceReportRegistrationTests.cs
  - backend/EndlessBattle.Domain/Progression/LevelUpTotals.cs
  - backend/EndlessBattle.Application/Characters/ICharacterRepository.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Support/ReportContent.cs
  - backend/EndlessBattle.Tests/Api/SettlementLogTests.cs
  - backend/EndlessBattle.Tests/Support/SampleBalanceReports.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportRepository.cs
  - backend/EndlessBattle.Domain/Adventure/AwayReport.cs
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Support/InterruptedCharacterRepository.cs
  - backend/EndlessBattle.Application/Admin/ContentReportService.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportJson.cs
tests:
  - frontend/src/ui/title/TitleScreen.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - tools/assets/src/portrait.test.ts
  - admin/src/content/skills/SkillListPage.test.tsx
  - admin/src/content/skills/SkillValues.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - tools/assets/src/cli.test.ts
  - tools/assets/src/design.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/ui/App.test.tsx
-->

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

`POST /api/missions/complete` SHALL check in this order and fail with the first failing reason: `MISSION_NOT_ACTIVE`, `OBJECTIVE_INCOMPLETE` (a kill target is not full), `ITEMS_MISSING` (insufficient unlocked bag items), `PET_MISSING` (no carried pet of the asked species), `PET_LOCKED` (the matching carried pet is locked), `SKILL_TOO_LOW`, then the reward checks `BAG_FULL` (a reward item does not fit the bag after delivery) and `PETS_FULL` (a pet reward when the stable is full after delivery under the pets capability), which SHALL be reported together. On failure nothing SHALL change. On success the delivery items and the delivered pet SHALL be removed, the character SHALL gain experience (mission level × 190, levelling up at once) and money, the reward items SHALL go into the bag, a reward skill SHALL be learned at its level unless the character already knows that skill at any level, whether or not the job the mission requires teaches that skill (the content SHALL load with such a reward, and SHALL be refused when the reward skill does not exist), a reward pet SHALL be added to the stable, and the record SHALL become completed. The response SHALL return the new board, the updated character, the mission's completion message, the experience, money, items, skill, whether the skill was learned (`skillGranted`), the number of levels gained and the pet.

The server SHALL recompute eligibility at completion. It SHALL skip locked rows before choosing unenhanced entries first and then smaller quantities and lower inventory ids. Locked entries SHALL still occupy capacity for rewards. A locked carried pet SHALL never be replaced by another pet of the same species during delivery.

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

#### Scenario: A reward skill that does not exist

- **WHEN** a mission's reward names a skill id that is not in `skills.json`
- **THEN** loading the content is refused

#### Scenario: Use only eligible copies

- **WHEN** a mission requests one sword while locked sword 11 and unlocked sword 12 of that type are in the bag
- **THEN** only 12 is removed and 11 stays locked

#### Scenario: Pet protection aborts a mixed delivery

- **WHEN** a daily mission with sufficient items also requests the carried pet and that pet has been locked since the last board read
- **THEN** the response is `PET_LOCKED`, all items and pets remain, no reward is given and the mission stays active


<!-- @trace
source: pet-equipment-locks
updated: 2026-12-30
code:
  - backend/EndlessBattle.Tests/Support/InMemoryAwayReportRepository.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementScheduleTests.cs
  - admin/src/content/skills/skillFormTest.tsx
  - scripts/check-timing-test.sh
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/vite.config.ts
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Tests/Api/SettlementPassTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AwayReportRepositoryTests.cs
  - backend/EndlessBattle.Tests/Support/InMemoryCharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - scripts/check.sh
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Api/PendingAwayReportTests.cs
  - scripts/check-timings.test.mjs
  - scripts/compare-test-cases.test.mjs
  - backend/EndlessBattle.Application/Adventure/IAwayReportRepository.cs
  - scripts/compare-test-cases.mjs
  - backend/EndlessBattle.Infrastructure/Persistence/EfUnitOfWork.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/RecordingLogger.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AwayReportTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/EfUnitOfWorkTests.cs
  - backend/EndlessBattle.Tests/Api/LastSeenTests.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Application/Balance/IBalanceReportBuilder.cs
  - tools/assets/src/testing/images.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - scripts/check-timings.mjs
  - backend/EndlessBattle.Tests/Api/ProtectionEndpointsTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementTests.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Application/BalanceReportRegistrationTests.cs
  - backend/EndlessBattle.Domain/Progression/LevelUpTotals.cs
  - backend/EndlessBattle.Application/Characters/ICharacterRepository.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Support/ReportContent.cs
  - backend/EndlessBattle.Tests/Api/SettlementLogTests.cs
  - backend/EndlessBattle.Tests/Support/SampleBalanceReports.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportRepository.cs
  - backend/EndlessBattle.Domain/Adventure/AwayReport.cs
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Support/InterruptedCharacterRepository.cs
  - backend/EndlessBattle.Application/Admin/ContentReportService.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportJson.cs
tests:
  - frontend/src/ui/title/TitleScreen.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - tools/assets/src/portrait.test.ts
  - admin/src/content/skills/SkillListPage.test.tsx
  - admin/src/content/skills/SkillValues.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - tools/assets/src/cli.test.ts
  - tools/assets/src/design.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/ui/App.test.tsx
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
  - admin/src/content/skills/skillFormValues.ts
  - frontend/src/game/battleLog.ts
  - backend/content/encounters.json
  - admin/src/content/skills/SkillVo.ts
  - backend/content/job-skills.json
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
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
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - docs/art/prompts/demo/BattleGeminiToCodex.md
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
### Requirement: Adventure settlements carry the active missions

Every response that carries an adventure settlement — `POST /api/adventure/advance`, `POST /api/adventure/offline`, and the responses that embed the offline settlement — SHALL carry `activeMissions`: the character's active missions as they stand when the request has finished, in the order the mission board lists its active missions. Expired daily missions and liberation missions SHALL NOT be listed, and the list SHALL be empty when the character has no active mission. Each entry SHALL carry, with the same values the mission board reports at that moment:

| Field | Value |
| --- | --- |
| `id`, `title`, `daily` | the mission's id, its title as the board gives it, and whether it is a daily mission |
| `kills` | for each kill target: `monsterId`, `monsterName`, `count`, `progress` (a daily mission's targets are the ones rolled for the period) |
| `deliver` | for each delivery item: `itemId`, `name`, `quantity`, and `owned`, the unlocked bag quantity after the settlement |
| `deliverPet` | null, or `monsterId`, `name`, `carried` and `locked` as on the mission board |
| `requiredSkill` | null, or `skillId`, `name`, `level` and `met` |
| `ready` | whether the mission can be completed now, excluding locked delivery instances |
| `expiresAt` | null, or for a daily mission the UTC time it stops counting |

Reading the active missions SHALL NOT change any mission record.

#### Scenario: Progress made in the same request is included

- **WHEN** a character with an active mission asking for 5 of a monster at progress 3 advances and wins one fight against that monster
- **THEN** the response's `activeMissions` lists that mission with `progress` 4, `count` 5 and `ready` false

#### Scenario: A mission no event mentions

- **WHEN** a character whose only active mission asks for 3 of a delivery item, with 3 in the bag, advances and fights a monster no mission asks for
- **THEN** `activeMissions` lists that mission with `owned` 3, `quantity` 3 and `ready` true, and the events hold no mission progress event

#### Scenario: A drop fills a delivery

- **WHEN** a character with an active mission asking for 1 of an item, owning none, wins a fight that drops that item
- **THEN** `activeMissions` reports `owned` 1 and `ready` true

#### Scenario: No active mission

- **WHEN** a character with no active mission enters the adventure
- **THEN** the offline response's `activeMissions` is an empty list

#### Scenario: An expired daily mission is left out

- **WHEN** a character holds a daily mission accepted in an earlier period and advances after the reset
- **THEN** `activeMissions` does not list it

#### Scenario: Settlement does not count a protected companion

- **WHEN** a settlement returns a delivery objective for the character’s locked carried pet
- **THEN** `activeMissions` shows `carried` and `locked` true and `ready` false


<!-- @trace
source: pet-equipment-locks
updated: 2026-12-30
code:
  - backend/EndlessBattle.Tests/Support/InMemoryAwayReportRepository.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementScheduleTests.cs
  - admin/src/content/skills/skillFormTest.tsx
  - scripts/check-timing-test.sh
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/vite.config.ts
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Tests/Api/SettlementPassTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AwayReportRepositoryTests.cs
  - backend/EndlessBattle.Tests/Support/InMemoryCharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - scripts/check.sh
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Api/PendingAwayReportTests.cs
  - scripts/check-timings.test.mjs
  - scripts/compare-test-cases.test.mjs
  - backend/EndlessBattle.Application/Adventure/IAwayReportRepository.cs
  - scripts/compare-test-cases.mjs
  - backend/EndlessBattle.Infrastructure/Persistence/EfUnitOfWork.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/RecordingLogger.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AwayReportTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/EfUnitOfWorkTests.cs
  - backend/EndlessBattle.Tests/Api/LastSeenTests.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Application/Balance/IBalanceReportBuilder.cs
  - tools/assets/src/testing/images.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - scripts/check-timings.mjs
  - backend/EndlessBattle.Tests/Api/ProtectionEndpointsTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementTests.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Application/BalanceReportRegistrationTests.cs
  - backend/EndlessBattle.Domain/Progression/LevelUpTotals.cs
  - backend/EndlessBattle.Application/Characters/ICharacterRepository.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Support/ReportContent.cs
  - backend/EndlessBattle.Tests/Api/SettlementLogTests.cs
  - backend/EndlessBattle.Tests/Support/SampleBalanceReports.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportRepository.cs
  - backend/EndlessBattle.Domain/Adventure/AwayReport.cs
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Support/InterruptedCharacterRepository.cs
  - backend/EndlessBattle.Application/Admin/ContentReportService.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportJson.cs
tests:
  - frontend/src/ui/title/TitleScreen.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - tools/assets/src/portrait.test.ts
  - admin/src/content/skills/SkillListPage.test.tsx
  - admin/src/content/skills/SkillValues.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - tools/assets/src/cli.test.ts
  - tools/assets/src/design.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/ui/App.test.tsx
-->

---
### Requirement: Board tells where delivery objectives come from

Every mission in the board — available, active and completed, in `GET /api/missions` and in the board returned by accepting, abandoning and completing — SHALL also carry:

- `sources` on each delivery item: how the item can be obtained, in the same shape and by the same rule as `sources` of a recipe material in the forge listing (`drops`, `shop`, `honour`, `recipeIds`, `boxes`). An item with no way to obtain it SHALL carry empty lists and nulls.
- `eggPlaces` on `deliverPet`: the places whose region egg can hatch that species — the places where the species is encountered and is hatchable — each with `placeId` and `placeName`, in the order of the world's places. A species no egg can hatch SHALL carry an empty list.

These fields SHALL be added without changing existing fields, and SHALL NOT change which missions are listed, their readiness or any check of accepting, abandoning and completing.

#### Scenario: Sources of a delivery item

- **GIVEN** a mission that asks for an item dropped at place 3 and sold by the shop at level 2
- **WHEN** the board lists the mission
- **THEN** the delivery item's `sources.drops` holds place 3, `sources.shop` holds level 2 and its price, and `sources.honour` is null

#### Scenario: Egg places of a delivery pet

- **GIVEN** a mission that asks for a pet of a species that is hatchable and is encountered at places 1 and 5
- **WHEN** the board lists the mission
- **THEN** `deliverPet.eggPlaces` holds place 1 and then place 5 with their names

#### Scenario: A species no egg can hatch

- **GIVEN** a mission that asks for a pet of a species that is not hatchable
- **WHEN** the board lists the mission
- **THEN** `deliverPet.eggPlaces` is empty

#### Scenario: The board after completing carries the same fields

- **WHEN** a mission is completed and another active mission asks for a delivery item
- **THEN** that item in the returned board carries `sources`

<!-- @trace
source: mission-talk-screen
updated: 2026-12-30
code:
  - frontend/src/ui/shop/ShopScreen.tsx
  - frontend/src/ui/forge/forgeScreenTesting.tsx
  - frontend/src/ui/honour/honourScreenTesting.tsx
  - frontend/src/assets/missions/board-frame.webp
  - frontend/src/ui/companions/HeadCard.tsx
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - frontend/src/api/forgeData.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/assets/missions/pin-red.webp
  - frontend/src/game/shopTalk.ts
  - frontend/src/game/companionsPlaces.ts
  - frontend/src/ui/SourceVisit.tsx
  - frontend/src/ui/forge/ItemSources.tsx
  - frontend/src/ui/forge/SmithTalk.tsx
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/kit/Tabs.stories.tsx
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/missions/MissionBoard.tsx
  - frontend/src/ui/missions/MissionHand.tsx
  - frontend/src/game/forgePlaces.ts
  - frontend/src/ui/missions/MissionPanel.tsx
  - frontend/src/api/missionData.ts
  - backend/EndlessBattle.Domain/Pets/EggHatching.cs
  - frontend/src/assets/missions/board-wall.webp
  - frontend/src/ui/missions/MissionSheet.tsx
  - frontend/src/api/schema.ts
  - frontend/src/ui/companions/PetFeedingPanel.tsx
  - frontend/src/ui/companions/PetPanel.tsx
  - frontend/src/ui/honour/ClerkTalk.tsx
  - frontend/src/ui/feedback/useLoad.ts
  - frontend/src/ui/theme.css
  - frontend/src/ui/stage/screenImages.ts
  - docs/art/README.md
  - frontend/src/ui/kit/HeadCard.tsx
  - frontend/src/ui/missions/MissionsWithSources.tsx
  - frontend/src/ui/missions/missionScreenTesting.tsx
  - backend/EndlessBattle.Application/World/ItemSourceReader.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/companions/PetMeters.tsx
  - frontend/src/ui/forge/ForgeWithSources.tsx
  - backend/EndlessBattle.Application/Forge/ForgeListService.cs
  - frontend/src/ui/missions/LiseSay.tsx
  - frontend/src/ui/missions/CompletedPanel.tsx
  - frontend/src/ui/items/SourceLines.tsx
  - frontend/src/ui/missions/MissionPicture.tsx
  - frontend/src/ui/kit/ConditionTag.tsx
  - backend/EndlessBattle.Tests/Api/MissionEndpointsTests.cs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/ui/missions/MissionPage.tsx
  - backend/EndlessBattle.Domain/World/ItemSources.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/assets/missions/cork.webp
  - frontend/src/ui/honour/HonourScreen.tsx
  - frontend/src/ui/missions/MissionTalkCards.tsx
  - frontend/src/game/itemSources.ts
  - frontend/src/assets/missions/guild-wall.webp
  - frontend/src/ui/companions/ContractPanel.tsx
  - frontend/src/ui/clerk/ClerkTalk.tsx
  - frontend/src/game/missionTalk.ts
  - frontend/src/ui/companions/PetFruitsPanel.tsx
  - frontend/src/game/missions.ts
  - frontend/src/ui/kit/ProgressBar.tsx
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - frontend/src/ui/kit/StatusTag.tsx
  - frontend/src/ui/kit/Tabs.tsx
  - frontend/src/ui/missions/HandCards.tsx
  - frontend/src/ui/missions/MissionsScreen.css
  - frontend/src/ui/missions/MissionsScreen.tsx
  - backend/EndlessBattle.Domain/Missions/MissionBoard.cs
  - frontend/src/ui/GameScreen.tsx
tests:
  - frontend/src/ui/forge/ForgeArrival.test.tsx
  - frontend/src/ui/feedback/useLoad.test.tsx
  - frontend/src/ui/missions/LiseSay.test.tsx
  - frontend/src/ui/companions/CompanionsScreen.test.tsx
  - frontend/src/game/missions.test.ts
  - frontend/src/ui/shop/ShopArrival.test.tsx
  - frontend/src/game/companionsPlaces.test.ts
  - frontend/src/api/missionData.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/game/shopTalk.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/game/forgePlaces.test.ts
  - frontend/src/ui/forge/ForgeActions.test.tsx
  - frontend/src/game/missionTalk.test.ts
  - frontend/src/ui/MissionSourceVisits.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->