# tier-two-knight-skills Specification

## Purpose

The second-tier job 騎士 (`job-11`): the skills it teaches, its mastery skill and their icons.

## Requirements

### Requirement: job-11 is 騎士 and teaches three skills

The job `job-11` of the released content SHALL stay named 騎士; its tier, parent (`job-6`), damage settings, combat weights, bonuses and proficiency costs SHALL stay as they were. Its proficiency requirements SHALL be `job-6` (戰士) at level 3 and then `job-9` (樂手) at level 3, in this order. The job–skill relation SHALL pair `job-11` with exactly `skill-721`, `skill-722` and `skill-723`. Its mastery skill SHALL stay `skill-606`. The skills `skill-142`, `skill-147`, `skill-153`, `skill-159`, `skill-424`, `skill-454` and `skill-510` SHALL stay in the released content unchanged, SHALL stay usable by monsters and weapons that list them, and a character who learned one SHALL keep it and be able to upgrade and equip it.

#### Scenario: The job list shows the new skills

- **WHEN** the player requests the job list with the released content
- **THEN** `job-11` is named 騎士, requires 戰士 at proficiency level 3 and 樂手 at proficiency level 3, in this order, and lists the skills 盾擊, 反擊 and 凜然 and the mastery skill 聖盾

#### Scenario: Old skills stay learned

- **GIVEN** a character who learned `skill-153` at level 2 before this change
- **WHEN** the character opens the skill overview as 騎士
- **THEN** `skill-153` is listed among the other learned skills at level 2 and can be upgraded and equipped


<!-- @trace
source: mixed-job-requirements
updated: 2026-12-26
code:
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Domain/Content/CombatWeights.cs
  - backend/EndlessBattle.Tests/Content/FighterSkillsTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - admin/src/report/jobAbilities.ts
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Content/KnightSkillsTests.cs
  - frontend/src/ui/character/JobList.tsx
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/content/jobs.json
  - admin/src/content/jobs/JobFormModal.tsx
  - frontend/src/api/schema.ts
  - frontend/src/game/jobTexts.ts
  - frontend/src/ui/create/JobBook.css
  - backend/EndlessBattle.Tests/Application/JobAbilitiesServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - frontend/src/game/statBreakdown.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/ReachedLevelBonusesTests.cs
  - frontend/src/ui/character/JobDetail.tsx
  - admin/src/content/jobs/JobVo.ts
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Domain/Characters/StatBreakdown.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - frontend/src/ui/character/JobPages.css
  - frontend/src/game/journalSlide.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/game/statDetail.ts
  - frontend/src/ui/character/SkillsPage.tsx
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobDamageDominantAttackKindTests.cs
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - admin/src/content/jobs/JobConverter.ts
  - frontend/src/game/characterScreen.ts
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Tests/Support/TestJobs.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - frontend/src/ui/character/useJournalSlide.ts
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - frontend/src/game/jobPages.ts
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - frontend/src/game/bagStats.ts
  - frontend/src/api/characterData.ts
  - admin/src/api/schema.ts
tests:
  - admin/src/report/ReportPage.test.tsx
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/api/characterData.test.ts
  - frontend/src/game/journalSlide.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/statDetail.test.ts
  - frontend/src/ui/create/JobBook.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/test/setup.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/jobPages.test.ts
-->

---
### Requirement: 盾擊

`skill-721` 盾擊 SHALL be an active attack skill with timing `BeforeAttack`, 10 levels, the condition `Chance` 100, a `SkillPoints` cost, one strike entry of 1 hit of source `PhysicalDamage` at 100 percent with damage type `Physical`, and a `BonusDamage` effect of attack kind `Physical` scaled by the caster's `PhysicalArmor` at the level's ratio for the round of the activation, so that the hit's damage before armor is the caster's physical damage plus its physical armor × the ratio. From level 5 the entry SHALL have an `onHit` `Stun` of chance 20 for 1 round. At level 10 the entry SHALL also have an `onHit` `StatChange` on the caster's `PhysicalArmor` of +20 percent for 2 rounds.

#### Scenario: 盾擊 by level

##### Example: values

| Level | Money | SP cost | Cooldown | Armor ratio | On hit |
| --- | --- | --- | --- | --- | --- |
| 1 | 5000 | 10 | 5 | 0.5 | — |
| 2 | 15000 | 11 | 5 | 0.6 | — |
| 3 | 40000 | 12 | 5 | 0.7 | — |
| 4 | 90000 | 13 | 5 | 0.8 | — |
| 5 | 180000 | 14 | 5 | 0.9 | stun 20%, 1 round |
| 6 | 320000 | 15 | 4 | 1.0 | stun 20%, 1 round |
| 7 | 520000 | 16 | 4 | 1.1 | stun 20%, 1 round |
| 8 | 800000 | 17 | 4 | 1.2 | stun 20%, 1 round |
| 9 | 1200000 | 18 | 4 | 1.3 | stun 20%, 1 round |
| 10 | 1800000 | 19 | 4 | 1.4 | stun 20%, 1 round; own physical armor +20%, 2 rounds |

- **WHEN** the released content is loaded
- **THEN** each level of `skill-721` has the values of its row

#### Scenario: Armor becomes damage

- **GIVEN** a 騎士 with physical damage 100 to 100 and physical armor 200 using `skill-721` at level 1, and the hit lands without a critical
- **WHEN** the skill is activated
- **THEN** the hit's damage before armor is 200

#### Scenario: The armor gained at level 10 comes after the hit

- **GIVEN** a 騎士 with physical damage 100 to 100 and physical armor 200 using `skill-721` at level 10, and the hit lands without a critical
- **WHEN** the skill is activated
- **THEN** the hit's damage before armor is 380, and after it the 騎士's physical armor is 240 until the end of the next round

#### Scenario: A miss gives nothing

- **GIVEN** `skill-721` at level 10
- **WHEN** the hit misses
- **THEN** the opponent is not rolled for the stun and the 騎士's physical armor does not change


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
### Requirement: 反擊

`skill-722` 反擊 SHALL be an active support skill with timing `BeforeAttack`, 10 levels, the condition `Chance` 100, a `SkillPoints` cost, and a `Reflect` effect of the level's percent for the level's rounds. From level 5 it SHALL also have a `DamageReduction` of attack kind `Any` of 10 percent for the same rounds. At level 10 the `Reflect` SHALL have `restore` with `percentOfMaximumHitPoints` 3.

#### Scenario: 反擊 by level

##### Example: values

| Level | Money | SP cost | Cooldown | Reflect % | Rounds | Damage reduction % | Restore % of maximum HP |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 5000 | 16 | 7 | 100 | 2 | — | — |
| 2 | 15000 | 17 | 7 | 107 | 2 | — | — |
| 3 | 40000 | 19 | 7 | 113 | 2 | — | — |
| 4 | 90000 | 20 | 7 | 120 | 3 | — | — |
| 5 | 180000 | 21 | 7 | 127 | 3 | 10 | — |
| 6 | 320000 | 23 | 6 | 133 | 3 | 10 | — |
| 7 | 520000 | 24 | 6 | 140 | 3 | 10 | — |
| 8 | 800000 | 25 | 6 | 147 | 4 | 10 | — |
| 9 | 1200000 | 27 | 6 | 153 | 4 | 10 | — |
| 10 | 1800000 | 28 | 6 | 160 | 4 | 10 | 3 |

- **WHEN** the released content is loaded
- **THEN** each level of `skill-722` has the values of its row

#### Scenario: The share is taken before the reduction

- **GIVEN** a 騎士 with `skill-722` at level 5 in force and physical armor 0, and a monster with physical armor 0
- **WHEN** the monster's physical hit of 200 before armor lands
- **THEN** the 騎士 loses 180 HP and the monster takes 254

#### Scenario: Level 10 restores on each reflection

- **GIVEN** a 騎士 with maximum HP 1000 and `skill-722` at level 10 in force
- **WHEN** two hits of the monster land in one round
- **THEN** two skill events with `triggerKind` `Reflected` are recorded, each with `heal` up to 30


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
### Requirement: 凜然

`skill-723` 凜然 SHALL be a passive support skill with timing `BeforeAttack`, 5 levels, no conditions, no costs, cooldown 0 and three `StatChange` effects on the opponent with `rounds` 0: `HitRating`, `PhysicalCriticalRating` and `MagicCriticalRating`, each lowered by the level's percent. At level 5 it SHALL also have two `StatChange` effects on the opponent with `rounds` 0: `PhysicalCriticalDamage` and `MagicCriticalDamage`, each with amount −15.

#### Scenario: 凜然 by level

##### Example: values

| Level | Money | Hit and critical ratings % | Critical damage |
| --- | --- | --- | --- |
| 1 | 5000 | −10 | — |
| 2 | 40000 | −12 | — |
| 3 | 180000 | −14 | — |
| 4 | 520000 | −16 | — |
| 5 | 1200000 | −20 | −15 points |

- **WHEN** the released content is loaded
- **THEN** each level of `skill-723` has the values of its row

#### Scenario: The opponent's ratings are lowered for the whole battle

- **GIVEN** a 騎士 with `skill-723` at level 5 equipped and a monster with hit rating 1000, physical critical rating 500 and magic critical rating 300
- **WHEN** a battle is fought
- **THEN** from the first round the monster's hit rating is 800, its physical critical rating 400 and its magic critical rating 240, and its critical damage is 15 points lower on both sides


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
### Requirement: 聖盾

`skill-606` 聖盾 SHALL be a passive support skill with 1 level, money 0, no conditions, no costs, cooldown 0 and one effect: `DamageCap` with `percentOfMaximumHitPoints` 25.

#### Scenario: No single blow takes more than a quarter

- **GIVEN** a character with maximum HP 2000 and `skill-606` equipped
- **WHEN** a hit of 1800 after armor lands
- **THEN** the character loses 500 HP

#### Scenario: It works on any job

- **GIVEN** a 術士 who mastered 騎士 and has `skill-606` equipped
- **WHEN** a battle is fought
- **THEN** the cap applies as it does for a 騎士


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
### Requirement: The four knight skills have icons

The content manifest SHALL have a skill icon for `skill-721`, `skill-722`, `skill-723` and `skill-606`, imported with the skill icon specification of the `content-assets` capability.

#### Scenario: Icons are listed

- **WHEN** `pnpm cli missing skills` is run in `tools/assets` after the import
- **THEN** none of the four skills is reported missing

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