# tier-two-priest-skills Specification

## Purpose

The second-tier job 祈禱師 (`job-13`): its name, the skills it teaches, its mastery skill and their icons.

## Requirements

### Requirement: job-13 is 祈禱師 and teaches three skills

The job `job-13` of the released content SHALL be named 祈禱師; its tier, parent, growth, damage settings, combat weights, critical damage, bonuses, proficiency level bonuses, proficiency costs and requirements SHALL stay as they were. The job–skill relation SHALL pair `job-13` with exactly `skill-771`, `skill-772` and `skill-773`. Its mastery skill SHALL stay `skill-608`. The skills `skill-191` to `skill-203`, `skill-209`, `skill-215`, `skill-221`, `skill-348` and `skill-560` SHALL stay in the released content unchanged, SHALL stay usable by monsters and weapons that list them, and a character who learned one SHALL keep it and be able to upgrade and equip it.

#### Scenario: The job list shows 祈禱師

- **WHEN** the player requests the job list with the released content
- **THEN** `job-13` is named 祈禱師, requires 術士 at proficiency level 3, and lists the skills 聖光, 治癒術 and 默禱 and the mastery skill 神恩

#### Scenario: Old skills stay learned

- **GIVEN** a character who learned `skill-203` at level 2 before this change
- **WHEN** the character opens the skill overview as 祈禱師
- **THEN** `skill-203` is listed among the other learned skills at level 2 and can be upgraded and equipped

#### Scenario: Old skills stay with monsters and weapons

- **WHEN** the released content is loaded
- **THEN** `monster-88` still has `skill-198` and `item-1831` still has the weapon skill `skill-209`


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
### Requirement: 聖光

`skill-771` 聖光 SHALL be an active attack skill with timing `BeforeAttack`, 10 levels, the condition `Chance` 100, a `SkillPoints` cost and one strike entry of 1 hit of source `MagicDamage` at the level's percent with damage type `Magic`. The entry SHALL have an `onHit` `Restore` of `HitPoints` with the level's `percentOfDamage` and `rounds` 0. From level 5 that `Restore` SHALL have `lowHitPoints` with `below` 50 and `multiplier` 2. At level 10 the entry SHALL also have the adjustment `DamageMultiplier` 125 with `opponentHitPointsShareAboveOwn` true.

#### Scenario: 聖光 by level

##### Example: values

| Level | Money | SP cost | Cooldown | Damage % | Restore % of the damage | While own HP is below 50% | Adjustment |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 5000 | 18 | 5 | 120 | 15 | — | — |
| 2 | 15000 | 20 | 5 | 126 | 17 | — | — |
| 3 | 40000 | 21 | 5 | 131 | 18 | — | — |
| 4 | 90000 | 23 | 5 | 137 | 20 | — | — |
| 5 | 180000 | 24 | 5 | 142 | 22 | restore ×2 | — |
| 6 | 320000 | 26 | 4 | 148 | 23 | restore ×2 | — |
| 7 | 520000 | 27 | 4 | 153 | 25 | restore ×2 | — |
| 8 | 800000 | 29 | 4 | 159 | 27 | restore ×2 | — |
| 9 | 1200000 | 30 | 4 | 164 | 28 | restore ×2 | — |
| 10 | 1800000 | 32 | 4 | 170 | 30 | restore ×2 | damage ×1.25 while the opponent's HP share is above the caster's |

- **WHEN** the released content is loaded
- **THEN** each level of `skill-771` has the values of its row

#### Scenario: The hit heals a share of its damage

- **GIVEN** a 祈禱師 with maximum HP 1000 and 500 HP using `skill-771` at level 1
- **WHEN** the hit of the skill deals 200 damage to the monster
- **THEN** the 祈禱師 has 530 HP and a skill event of `skill-771` with `triggered` true and heal 30 follows the attack event

#### Scenario: From level 5 the heal doubles below half HP

- **GIVEN** a 祈禱師 with maximum HP 1000 using `skill-771` at level 5, whose hit deals 200 damage

##### Example: heal

| HP before the hit | Heal |
| --- | --- |
| 500 | 44 |
| 499 | 88 |

- **WHEN** the hit lands with the HP of a row
- **THEN** the heal is the value of the row

#### Scenario: Level 10 hits a healthier opponent harder

- **GIVEN** a 祈禱師 with magic damage 200 to 200, maximum HP 1000 and 400 HP using `skill-771` at level 10

##### Example: damage before armor and before the critical multiplier

| Monster HP / maximum HP | Damage |
| --- | --- |
| 4000 / 10000 | 340 |
| 4001 / 10000 | 425 |

- **WHEN** the skill is activated against the monster of a row
- **THEN** the hit's damage before armor and before the critical multiplier is the value of the row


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
### Requirement: 治癒術

`skill-772` 治癒術 SHALL be an active support skill with timing `BeforeAttack`, 10 levels, the single condition `HitPointsBelow` 60, a `SkillPoints` cost and a `Restore` effect of `HitPoints` with `scaling` `Intelligence` at the level's ratio and `rounds` 0. From level 5 it SHALL also have a `Cleanse` effect with `count` 1 and `rounds` 0. At level 10 the `Restore` SHALL have `lowHitPoints` with `below` 30 and `multiplier` 1.5.

#### Scenario: 治癒術 by level

##### Example: values

| Level | Money | SP cost | Cooldown | Intelligence ratio | Cleanse | While own HP is below 30% |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 5000 | 26 | 6 | 3.0 | — | — |
| 2 | 15000 | 28 | 6 | 3.3 | — | — |
| 3 | 40000 | 30 | 6 | 3.7 | — | — |
| 4 | 90000 | 32 | 6 | 4.0 | — | — |
| 5 | 180000 | 34 | 6 | 4.3 | 1 | — |
| 6 | 320000 | 36 | 5 | 4.7 | 1 | — |
| 7 | 520000 | 38 | 5 | 5.0 | 1 | — |
| 8 | 800000 | 40 | 5 | 5.3 | 1 | — |
| 9 | 1200000 | 42 | 5 | 5.7 | 1 | — |
| 10 | 1800000 | 44 | 5 | 6.0 | 1 | restore ×1.5 |

- **WHEN** the released content is loaded
- **THEN** each level of `skill-772` has the values of its row

#### Scenario: It is cast only below 60 percent HP

- **GIVEN** a 祈禱師 with intelligence 100 and maximum HP 2000 with `skill-772` at level 1 equipped, off cooldown and with enough SP

##### Example: HP at the support phase

| HP | Result |
| --- | --- |
| 1200 | not activated |
| 1199 | activated, 300 HP restored |

- **WHEN** the support phase of a round is reached with the HP of a row
- **THEN** the result is as the row says

#### Scenario: Level 5 removes one harmful effect

- **GIVEN** a 祈禱師 at 1000 of 2000 HP on whom a monster's `StatChange` of `PhysicalArmor` −20 percent has 3 rounds left

##### Example: by level

| Level of `skill-772` | The armor reduction after the activation |
| --- | --- |
| 4 | still in force |
| 5 | ended |

- **WHEN** the skill is activated at the level of a row
- **THEN** the armor reduction is as the row says

#### Scenario: Level 10 heals more at low HP

- **GIVEN** a 祈禱師 with intelligence 100 and maximum HP 2000 using `skill-772` at level 10

##### Example: heal

| HP at the activation | Heal |
| --- | --- |
| 600 | 600 |
| 599 | 900 |

- **WHEN** the skill is activated with the HP of a row
- **THEN** the heal is the value of the row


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
### Requirement: 默禱

`skill-773` 默禱 SHALL be a passive support skill with timing `BeforeAttack`, 5 levels, no conditions, no costs, cooldown 0 and a `RestoreOverTime` effect of `SkillPoints` with the level's `percentOfMaximum` and `rounds` 0. At level 5 it SHALL also have two `StatChange` effects on the caster with `rounds` 0: `PhysicalArmor` +10 percent and `MagicArmor` +10 percent.

#### Scenario: 默禱 by level

##### Example: values

| Level | Money | SP restored each round, % of maximum SP | Physical and magic armor % |
| --- | --- | --- | --- |
| 1 | 5000 | 2 | — |
| 2 | 40000 | 4 | — |
| 3 | 180000 | 6 | — |
| 4 | 520000 | 8 | — |
| 5 | 1200000 | 10 | +10 |

- **WHEN** the released content is loaded
- **THEN** each level of `skill-773` has the values of its row

#### Scenario: SP comes back every round

- **GIVEN** a 祈禱師 with maximum SP 500 and 300 SP with `skill-773` at level 1 equipped
- **WHEN** rounds 1 and 2 of a battle start and the 祈禱師 spends no SP in round 1
- **THEN** the 祈禱師 has 310 SP after the restore step of round 1 and 320 SP after that of round 2, each with a skill event of `skill-773` that has `lasting` true and SP gain 10

#### Scenario: Level 5 raises both armors

- **GIVEN** a 祈禱師 with physical armor 200 and magic armor 100 with `skill-773` at level 5 equipped
- **WHEN** a battle is fought
- **THEN** from round 1 its physical armor is 220 and its magic armor 110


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
### Requirement: 神恩

`skill-608` SHALL be named 神恩 and SHALL be a passive support skill with 1 level, money 0, no conditions, no costs, cooldown 0 and one effect: `Rescue` with `hitPointsBelow` 25, `percentOfMaximumHitPoints` 40, `uses` 1 and `rounds` 0.

#### Scenario: Falling below a quarter restores once

- **GIVEN** a character with `skill-608` equipped, maximum HP 1000 and 400 HP
- **WHEN** a monster's hit of 160 lands on the character, and later in the same battle the character falls below 250 HP again
- **THEN** after the first hit the character has 640 HP and a skill event of `skill-608` with `triggerKind` `Rescued` and heal 400 is recorded, and the second time nothing is restored

#### Scenario: It works on any job

- **GIVEN** a 戰士 who mastered 祈禱師 and has `skill-608` equipped
- **WHEN** a battle is fought
- **THEN** the restore applies as it does for a 祈禱師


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
### Requirement: The four priest skills have icons

The content manifest SHALL have a skill icon for `skill-771`, `skill-772`, `skill-773` and `skill-608`, imported with the skill icon specification of the `content-assets` capability.

#### Scenario: Icons are listed

- **WHEN** `pnpm cli missing skills` is run in `tools/assets` after the import
- **THEN** none of the four skills is reported missing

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