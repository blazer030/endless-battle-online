## MODIFIED Requirements

### Requirement: Activation conditions are a list

Condition kinds SHALL be `Chance`, `HitPointsBelow`, `HitPointsBelowOpponent` and `StatAbove`. A skill SHALL activate only when all of its conditions hold, and all of its effects SHALL then apply. An effect kind whose catalogue entry has a `chance` value (`StatChange` on either side, `BonusDamage`, `Stun` and `Silence`) SHALL take effect only when its own roll succeeds, and this roll SHALL NOT affect the skill's other effects. `StatChange` and `BonusDamage` SHALL roll once after the skill activates; `Stun` SHALL roll before each of the opponent's actions while it lasts; `Silence` SHALL keep its chance for when monsters use skills. A level with no conditions SHALL be always on: it applies without a roll, and SHALL have no costs, zero effect rounds and zero cooldown. While any effect of an activated skill is still lasting, the skill SHALL NOT activate again, and no condition SHALL be checked or rolled for it. Checks SHALL run in this order: lasting or cooling down, conditions that need no roll, affordability of costs, then `Chance`; a failing check SHALL stop the rest, so no random number is drawn.

#### Scenario: Two conditions must both hold

- **GIVEN** a skill level with conditions `HitPointsBelow` 30 and `Chance` 30
- **WHEN** the player is at 50% HP
- **THEN** the skill does not activate and no random number is drawn for it

##### Example: combined conditions

| Player HP | Roll (1–100) | Activates |
| --------- | ------------ | --------- |
| 50% | not drawn | no |
| 20% | 25 | yes |
| 20% | 31 | no |

#### Scenario: Chance covers all effects

- **GIVEN** 施毒 with condition `Chance` 25 and effects `StatChange` opponent attack −8% and `DamageOverTime` intelligence × 10%
- **WHEN** the roll is 20
- **THEN** both effects apply

#### Scenario: An effect's own chance is rolled after activation

- **GIVEN** 斯巴達 with conditions `StatAbove` strength and `Chance` 40, and effects `StatChange` caster physicalCriticalChance +20 and `Stun` chance 12
- **WHEN** the player's strength is above the monster's, the activation roll is 30 and the stun roll is 50
- **THEN** the critical chance rises by 20 and the monster is not stunned

#### Scenario: A silenced side does not use skills

- **GIVEN** a combatant hit by `Silence` lasting 2 rounds, whose own skill has condition `Chance` 100
- **WHEN** the next two rounds are resolved
- **THEN** that combatant's skill does not activate and no random number is drawn for it, and it activates again in the round after

#### Scenario: A chance on an effect kind without chance support is rejected

- **WHEN** a `MultiHit` effect has a `chance` value
- **THEN** loading fails with a `GameContentException` that names the skill id and level

#### Scenario: No conditions means always on

- **GIVEN** a passive skill whose levels have no conditions
- **WHEN** the player enters a battle with it equipped
- **THEN** its effects apply from the first round without any roll

#### Scenario: A lasting skill does not activate again

- **GIVEN** a skill level with conditions `HitPointsBelow` 50 and `Chance` 100, and an effect lasting 3 rounds
- **WHEN** it activates in round 1 and the player's HP stays below 50% through round 4
- **THEN** it does not activate in rounds 2 and 3, no random number is drawn for it in those rounds, and it activates again in round 4

#### Scenario: A stat condition blocks the skill

- **GIVEN** 劍雨 with conditions `StatAbove` magicAttack and `Chance` 40
- **WHEN** the player's magic attack is 50 and the monster's magic attack is 60
- **THEN** the skill does not activate, no SP is spent, and no random number is drawn for it

#### Scenario: An always-on level cannot have costs

- **WHEN** a skill level lists no conditions and a `SkillPoints` cost of 3
- **THEN** loading fails with a `GameContentException` that names the skill id and level


<!-- @trace
source: wog45-content-import
updated: 2026-11-06
code:
  - docs/research/README.md
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Api/Endpoints/SkillEndpoints.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Domain/Skills/SkillLearningTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/ContentFileFormatterTests.cs
  - docs/research/mission-table.md
  - backend/EndlessBattle.Tests/Domain/Honour/HonourShopTests.cs
  - backend/EndlessBattle.Domain/Forge/ForgeTools.cs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - docs/research/companion-table.md
  - backend/EndlessBattle.Domain/Battle/BattleOutcome.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/game/stageModel.ts
  - frontend/src/ui/CreateCharacterScreen.tsx
  - backend/EndlessBattle.Application/Content/IGameContent.cs
  - docs/research/wog45/export.py
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - docs/research/wog45/gaps.md
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - docs/research/monster-roster.md
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillLearning.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - docs/research/item-table.md
  - backend/content/items.json
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Tests/Support/SkillPreset.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Tests/Content/MonsterRosterTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - frontend/src/game/skills.ts
  - frontend/src/ui/SkillsScreen.tsx
  - scripts/import-wog45.py
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/TestContent/job-skills.json
  - docs/research/wog45/README.md
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/content/honour-shop.json
  - backend/content/job-skills.json
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillDefinitionTests.cs
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Support/TestSkills.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Application/Skills/SkillOverview.cs
  - backend/EndlessBattle.Domain/Battle/EscapeRules.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/content/missions.json
  - backend/content/skills.json
  - backend/EndlessBattle.Application/Skills/SkillService.cs
  - backend/db/ddl/V000000016__default_job_id.sql
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - docs/research/job-growth-expectation.md
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - backend/content/mercenaries.json
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Content/CompanionTableTests.cs
  - backend/EndlessBattle.Tests/Content/ImportScriptTests.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentUpdateTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillLoadoutTests.cs
  - backend/content/recipes.json
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Tests/Content/ItemTableTests.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
tests:
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/ui/SkillsScreen.test.tsx
  - frontend/src/ui/BagScreen.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/CreateCharacterScreen.test.tsx
-->

#### Scenario: A stat change on the caster can have its own chance

- **GIVEN** a skill level with condition `Chance` 100 and the effect `StatChange` caster physicalDamage +50% for 3 rounds with `chance` 50
- **WHEN** the content is loaded
- **THEN** loading succeeds, and in a battle the effect is in force only when its own roll succeeds
