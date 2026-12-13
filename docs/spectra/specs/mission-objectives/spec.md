# mission-objectives Specification

## Purpose

Defines what a regular mission can ask for beyond a single kill target: several kill targets, a pet to hand in, and a required skill level. It also defines when a mission's own monsters can be met, so these objectives can be completed.

## Requirements

### Requirement: A mission can have several kill targets

A regular mission SHALL list its kill targets in `kills`, and each target SHALL count separately. A win SHALL add 1 to the matching target of every open mission, and a target that is already full SHALL NOT count further. A mission's kill objective SHALL be met only when every target is full. A daily mission SHALL resolve to a single kill target as before.

Content validation SHALL reject a mission whose targets repeat a monster, whose target is outside the mission's place, or whose target is the mission monster of another mission.

#### Scenario: Targets count separately

- **WHEN** the player wins against one target of a mission with two targets
- **THEN** only that target's progress increases

##### Example: Mission 29

- **GIVEN** `mission-29` needs 3 `monster-111` and 3 `monster-112`, with progress 3 and 1
- **WHEN** the player beats `monster-111` and then `monster-112`
- **THEN** the progress is 3 and 2, and the mission cannot be completed yet

#### Scenario: The objective is met when every target is full

- **GIVEN** `mission-29` with progress 3 and 2
- **WHEN** the player beats `monster-112`
- **THEN** the progress is 3 and 3, and the mission progress event has `Completed` true

#### Scenario: Progress saved before this change is kept

- **GIVEN** a mission record with the single progress value 2 from before the migration
- **WHEN** the migration runs and the mission is read
- **THEN** the first target's progress is 2, and any target beyond the saved values has progress 0

#### Scenario: Invalid targets are rejected

- **WHEN** content lists the same monster twice in `kills`, or a target outside the mission's place
- **THEN** loading the content throws a `GameContentException`

---
### Requirement: A regular mission can ask for a pet

A regular mission SHALL be able to name a pet in `deliverPet`. Completing it SHALL require a carried pet of that species, and that pet SHALL be removed on completion, the same as a daily pet mission. Without such a carried pet, completion SHALL fail with `PET_MISSING` and nothing SHALL change.

A regular mission SHALL have at least one of `kills`, `deliver` or `deliverPet`. A pet species SHALL NOT be an NPC, and a mission monster SHALL only be named by its own mission.

#### Scenario: Handing in the carried pet

- **GIVEN** `mission-16` asks for `monster-1`, and the player carries a pet of that species
- **WHEN** the player completes the mission
- **THEN** the carried pet is removed and the reward is given

#### Scenario: A pet in the stable does not count

- **GIVEN** `mission-16` asks for `monster-1`, and the player's only pet of that species is not carried
- **WHEN** the player completes the mission
- **THEN** the request fails with `PET_MISSING`, and the pet and the mission record are unchanged

#### Scenario: Another mission's monster is rejected

- **WHEN** content names a pet whose `missionId` points to a different mission
- **THEN** loading the content throws a `GameContentException`

---
### Requirement: A mission can require a skill level

A mission SHALL be able to name a skill and level in `requiredSkill`. This SHALL NOT block accepting the mission. Completing it SHALL require the learned level of that skill to be at least the required level; otherwise completion SHALL fail with `SKILL_TOO_LOW` and nothing SHALL change. The mission board SHALL report whether the condition is met, and a mission that does not meet it SHALL NOT be ready.

A mission progress event SHALL report `SkillTooLow` when the learned level is below the required level at the time of the fight. With `SkillTooLow` true, the battle log SHALL say the skill level is still needed and the stage SHALL NOT show the mission-achieved plate. The mission page's progress SHALL count a pet and a skill condition as one step each, so it reaches full only when the mission is ready.

#### Scenario: Accepting without the skill

- **GIVEN** `mission-323` requires `skill-424` Lv2, and the player meets its other conditions but has not learned the skill
- **WHEN** the player accepts the mission
- **THEN** the mission becomes active

#### Scenario: Completion checks the learned level

- **GIVEN** a mission that requires `skill-424` Lv2 and whose other objectives are met
- **WHEN** the player completes it

##### Example: Learned levels

| Learned level | Result |
| ------------- | ------ |
| not learned | fails with `SKILL_TOO_LOW` |
| 1 | fails with `SKILL_TOO_LOW` |
| 2 | completes |
| 3 | completes |

#### Scenario: Filling the kills with the skill too low

- **GIVEN** a mission that requires `skill-424` Lv2, and the player has learned Lv1
- **WHEN** a win fills the last kill target
- **THEN** the progress event has `Completed` true and `SkillTooLow` true, the stage shows no mission-achieved plate, and the battle log says the skill level is still needed

#### Scenario: Filling the kills with the skill met

- **GIVEN** a mission that requires `skill-424` Lv2, and the player has learned Lv2
- **WHEN** a win fills the last kill target
- **THEN** the progress event has `Completed` true and `SkillTooLow` false, and the stage shows the mission-achieved plate

#### Scenario: Progress counts every condition

- **GIVEN** a mission on the mission page
- **WHEN** its progress is shown

##### Example: Progress with three kills required

| Kills | Pet | Skill | Progress |
| ----- | --- | ----- | -------- |
| 3/3 | none | not met | 3/4 |
| 3/3 | not carried | none | 3/4 |
| 3/3 | carried | met | full |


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
### Requirement: A mission's monsters appear while it is open

A mission monster SHALL appear only while its mission is accepted, not expired and open. A mission SHALL be open while it has a kill target that is not full, or while it has no kill targets and asks for a pet. All of the mission's monsters SHALL appear while it is open, including a monster that is not a kill target and a monster whose own target is already full. A mission monster SHALL NOT be required to be a kill target of its mission, but its `missionId` SHALL point to a regular mission.

#### Scenario: A monster for a pet mission can be met

- **GIVEN** `mission-268` asks for the pet `monster-435`, which is its mission monster
- **WHEN** the player adventures in that monster's place with the mission active
- **THEN** `monster-435` can be met, and it stops appearing after the mission is completed or abandoned

#### Scenario: A full target still appears while another is not full

- **GIVEN** `mission-307` has one full target and three targets that are not full
- **WHEN** the encounter pool is built
- **THEN** all four of its monsters can be met, and meeting the full one adds no progress

#### Scenario: A monster that is not a target appears without counting

- **GIVEN** `mission-267` targets `monster-438`, and `monster-434` is its mission monster but not a target
- **WHEN** the player beats `monster-434`
- **THEN** the mission's progress does not change

#### Scenario: A monster stops appearing when the mission is no longer open

- **GIVEN** a mission whose kill targets are all full and which also asks for items
- **WHEN** the encounter pool is built
- **THEN** its mission monsters do not appear