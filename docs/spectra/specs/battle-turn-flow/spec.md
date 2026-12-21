# battle-turn-flow Specification

## Purpose

How a battle round is ordered and how equipped skills take part in it: every skill is an attack skill or a support skill, support skills are all tried before the attacks, and each action uses at most one attack skill.

## Requirements

### Requirement: Skills have a role

Every skill SHALL declare a role in the content field `role`: `Attack` or `Support`. The role SHALL be the same for every level of the skill. Monster skills and weapon skills SHALL use the role of the skill they name.

#### Scenario: A skill's role is read from the content

- **WHEN** the content lists a skill with `"role": "Attack"`
- **THEN** the loaded skill's role is `Attack`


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
### Requirement: Roles are checked at load

Content loading SHALL fail with a `GameContentException` that names the skill (and the level, when a level is at fault) when a skill has no `role` or an unknown one, when a skill without conditions or a skill of the passive slot type is not `Support`, or when an `Attack` skill breaks any of these: its slot type is Active; its timing is `BeforeAttack`; every level has at least one condition; every level has a cooldown of at least 1; every effect in a level's `effects` that has no `when` and acts on the caster (a `StatChange` whose target is the caster, `BonusDamage`, `MultiHit`, `DamageReduction`, `AttackElement`, `DefenseElement`, `ElementAdvantage`) has rounds 0 or 1. An effect with `when` and an effect in an entry's `onHit` (capability `skill-strikes`) SHALL NOT be limited to rounds 0 or 1.

#### Scenario: Rejected roles

- **WHEN** the content holds the skill in the left column
- **THEN** loading fails and the message names that skill

##### Example: rejected skills

| Skill | Why |
| --- | --- |
| no `role` field | role is required |
| `role` `Attack`, slot type Passive | attack skills are active |
| `role` `Attack`, timing `AfterHit` | attack skills are tried when the caster acts |
| `role` `Attack`, level 2 cooldown 0 | attack skills have a cooldown |
| `role` `Attack`, `MultiHit` rounds 3 | caster effects of an attack skill last one action |
| `role` `Attack`, with strikes, a `StatChange` on the caster with rounds 3 and no `when` | caster effects of an attack skill last one action |
| `role` `Attack`, no conditions | an always-on skill is a support skill |

#### Scenario: An attack skill may weaken the opponent for several rounds

- **WHEN** an `Attack` skill has `BonusDamage` rounds 1 and a `StatChange` on the opponent for 3 rounds
- **THEN** it loads

#### Scenario: Triggered effects on the caster may last several rounds

- **WHEN** an `Attack` skill with strikes has a `StatChange` on the caster with rounds 3 and `when` `AnyStrikeHit`, and an entry whose `onHit` has a `StatChange` on the caster with rounds 3
- **THEN** it loads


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
### Requirement: A round runs in a fixed order

Each round of a battle SHALL run these steps in order, and the battle SHALL end at the first step that brings a side to 0 HP:

1. The round event.
2. Damage over time: first the damage the player's effects deal to the monster, then the damage the pet's effects deal to the monster, then the damage the monster's effects deal to the player, then the damage the monster's effects deal to the pet (capability `pet-combat`); the pet falling here does not end the battle. Then restores over rounds (`RestoreOverTime`, capability `skill-effects`): the player's, then the pet's, then the monster's. Then the delayed strikes that are due in this round (`strikeDelayRounds`, capability `skill-strikes`): the player's, then the pet's, then the monster's; the pet falling to a monster's delayed strike does not end the battle either.
3. Lasting effects, silence and cooldowns count down by one round; effects that run out stop.
4. The player drinks a supply potion when the supply rule says so.
5. From round 2 on, the escape check.
6. The pet step (capability `pet-combat`): a pet off the field rolls its entry; a pet on the field first rolls a stun of the monster that is still in force on it and, only when that does not stun, rolls its vigor, once — or acts without that roll while a `PetAlwaysActs` effect of the player is in force (capability `skill-effects`). The result decides whether the pet acts in this round and, with it, the monster's target for this round: the pet when it acts, the player otherwise. Without a carried pet, and after the pet has fallen, this step does nothing and rolls nothing, and the target is the player.
7. The support phase: the player, then the pet when it acts in this round, then the monster, whose effects on the opponent fall on its target of this round. A `PetEntry` effect of a support skill of the player (capability `skill-effects`) brings the pet onto the field here: from that moment the pet acts in this round and is the monster's target for the rest of this round.
8. The first attacker is decided between the player and the monster — a side that alone has `ActsFirst` in force (capability `skill-effects`) is the first attacker without a roll — then the first attacker's side acts, then the other side acts if it is still standing. On the player's side the player acts first and the pet, when it acts in this round, strikes right after, unless a stun of the monster on it takes that strike. When the player's attack skill has a `PetAssist` effect (capability `skill-effects`), the pet on the field throws its extra hit after the skill's strikes, inside the player's action and before its own strike; a pet brought onto the field by a `PetEntry` effect during the player's action strikes right after that action. The monster's hits are resolved against its target of this round, and against the player once the pet has fallen.
9. Skills whose timing is `RoundEnd`: the player's, then the pet's when it acts in this round, then the monster's.

In round 1 there is no damage over time, no restore over rounds and no delayed strike that is due, so steps 2 and 3 change nothing.

#### Scenario: Damage over time is settled when the next round begins

- **GIVEN** a player's `DamageOverTime` effect that lasts 3 rounds, cast in round 1
- **WHEN** the battle runs through round 4
- **THEN** the damage-over-time skill events are recorded right after the round events of rounds 2, 3 and 4, before any potion, and nowhere else

#### Scenario: The monster's poison falls first

- **GIVEN** the player and the monster both under damage over time that would bring each of them to 0 HP
- **WHEN** the next round begins
- **THEN** the monster's defeat is recorded, the player takes no damage that round, and the player wins

#### Scenario: The pet's poison is settled after the player's

- **GIVEN** a monster's damage over time in force on the player and another in force on the pet, neither lethal
- **WHEN** the next round begins
- **THEN** the skill event with `opponent` `Player` is recorded before the one with `opponent` `Pet`, and both before any restore

#### Scenario: A battle without skills is unchanged

- **GIVEN** a scripted random source and both sides without skills
- **WHEN** the battle runs
- **THEN** its events and the random numbers it consumes are the same as before this change

#### Scenario: A restore over rounds comes after the damage over time

- **GIVEN** a player under a monster's damage over time of 25 with a restore over rounds of 30 in force, at 500 of 1000 HP
- **WHEN** the next round begins
- **THEN** the damage-over-time skill event is recorded first and the restore's skill event second, both before any potion, and the player is at 505 HP

#### Scenario: The pet step comes after the escape check

- **GIVEN** a carried pet off the field and a player who escapes in round 2
- **WHEN** round 2 runs
- **THEN** the escape is recorded and no entry roll is made in round 2

#### Scenario: The target is decided before the support phase

- **GIVEN** a pet on the field whose vigor roll passes in the pet step and a monster support skill that weakens the opponent
- **WHEN** the support phase runs
- **THEN** the weakening falls on the pet and no further vigor roll is made in that round

#### Scenario: The pet strikes inside the player's turn

- **GIVEN** a pet that acts in this round and a monster that is the first attacker
- **WHEN** nobody falls
- **THEN** the order of actions in step 8 is the monster, the player, the pet

#### Scenario: Delayed strikes land after the restores

- **GIVEN** a player's damage over time and restore over rounds in force and the player's delayed strikes due in this round, none of them lethal
- **WHEN** the round begins
- **THEN** the damage-over-time skill event, the restore's skill event and the skill event with `triggerKind` `Delayed` with its attack event are recorded in that order, all before any potion

#### Scenario: The player's delayed strikes fall before the monster's

- **GIVEN** delayed strikes of the player and of the monster due in the same round, each of which would bring the other side to 0 HP
- **WHEN** the round begins
- **THEN** the monster's defeat is recorded, the monster's delayed strikes are not thrown, and the player wins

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

#### Scenario: The extra hit of the pet comes inside the player's action

- **GIVEN** a pet that acts in this round, the player as first attacker, and a player's attack skill with one strike and a `PetAssist` effect that activates
- **WHEN** nobody falls
- **THEN** the attack events of step 8 are the player's strike, the pet's extra hit, the pet's own strike and then the monster's

#### Scenario: A pet called in the support phase acts in that round

- **GIVEN** a pet off the field whose entry roll failed in the pet step, and a player's support skill with a `PetEntry` effect with `rolled` false that activates
- **WHEN** the round runs
- **THEN** a pet-enter event is recorded in the support phase, the pet casts after the player and strikes after the player's action, and the monster's hits of this round are resolved against the pet

---
### Requirement: Support skills are all tried in the support phase

In the support phase every equipped `Support` skill whose timing is `BeforeAttack` SHALL be tried in slot order, the player's skills before the monster's. A skill SHALL activate when it is not on cooldown, is not still in effect, its conditions hold, its costs are affordable and its chance roll succeeds, as before this change. Several support skills SHALL be able to activate in the same round. `Attack` skills SHALL NOT be tried in the support phase. A monster brought to 0 HP by the player's support skills SHALL NOT cast.

#### Scenario: Two support skills in one round

- **GIVEN** a player with two `Support` skills with `Chance` 100, both affordable
- **WHEN** round 1 runs
- **THEN** two skill events with caster `Player` are recorded before the first attack, in slot order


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
### Requirement: At most one attack skill per action

When a side's turn to act comes and it is not stunned, its equipped `Attack` skills SHALL be tried in slot order until one activates: a skill on cooldown, with a condition that does not hold, with an unaffordable cost or with a failed chance roll SHALL be skipped and the next one tried. Once one activates, the remaining attack skills SHALL NOT be tried and SHALL draw no random number. The activated skill's event SHALL be recorded, its costs paid and its cooldown started, and then the side SHALL attack. When none activates, the side SHALL attack with no attack skill. A stunned side SHALL NOT try its attack skills. A silenced side SHALL try none.

The effects of the activated attack skill that act on its caster SHALL apply to that attack only: they SHALL NOT change the opponent's attack later in the same round, nor any later attack of the caster. Its effects on the opponent SHALL last for their own rounds. Support effects in force SHALL apply to an attack made with an attack skill as they do to an attack made without one.

#### Scenario: The first attack skill that can be cast is the one used

- **GIVEN** a player with attack skills in slots 1 and 2, both with `Chance` 100 and affordable
- **WHEN** the player acts in round 1
- **THEN** only the slot 1 skill's event is recorded, the slot 2 skill pays no cost and is not on cooldown

#### Scenario: Skipping to the next attack skill

- **WHEN** the player acts with the skills in the left column equipped
- **THEN** the attack uses the skill in the right column

##### Example: which attack skill is used

| Slot 1 | Slot 2 | Used |
| --- | --- | --- |
| on cooldown | `Chance` 100, affordable | slot 2 |
| costs 50 SP, player has 20 SP | `Chance` 100, costs 10 SP | slot 2 |
| `Chance` roll fails | `Chance` 100 | slot 2 |
| on cooldown | on cooldown | none, a plain attack |

#### Scenario: The effect lasts one attack

- **GIVEN** a player whose attack skill has `MultiHit` 2 for physical attacks and cooldown 4, with `Chance` 100
- **WHEN** rounds 1 and 2 run
- **THEN** the player's attack has 2 hits in round 1 and 1 hit in round 2

#### Scenario: A cost on the caster does not carry to the opponent's attack

- **GIVEN** a player who strikes first with an attack skill that lowers the caster's physical armor by 50% for 1 round
- **WHEN** the monster attacks later in the same round
- **THEN** the monster's damage is computed from the player's unlowered armor

#### Scenario: A stunned side casts no attack skill

- **GIVEN** a player stunned in round 1 with an attack skill with `Chance` 100
- **WHEN** the player's turn to act comes
- **THEN** an attack event with stunned true is recorded, no skill event is recorded for the attack skill, and the skill is not on cooldown

#### Scenario: Monsters follow the same rule

- **GIVEN** a monster with two attack skills at rate 100
- **WHEN** the monster acts
- **THEN** only the first one's event is recorded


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
### Requirement: Cooldowns count rounds after the cast

A skill with cooldown N that activates in round R SHALL NOT activate in rounds R+1 through R+N and SHALL be able to activate again from round R+N+1. Cooldowns SHALL apply to both roles and SHALL start over in every battle.

#### Scenario: Cooldown 4

- **GIVEN** an attack skill with cooldown 4 and `Chance` 100, always affordable
- **WHEN** the battle runs for 6 rounds
- **THEN** the skill activates in rounds 1 and 6 only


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
### Requirement: Existing skills carry a provisional role and cooldown

The released skills content SHALL give every skill other than `skill-601` to `skill-607`, `skill-701` to `skill-708`, `skill-711` to `skill-713`, `skill-721` to `skill-723`, `skill-731` to `skill-733`, `skill-741` to `skill-743`, `skill-751` to `skill-753`, `skill-761` to `skill-763`, `skill-771` to `skill-773`, `skill-781` to `skill-783`, `skill-791` to `skill-793` and `skill-801` to `skill-803` a role and cooldown by these rules; those skills SHALL carry the roles and cooldowns of the capabilities that define them (`tier-one-job-skills`, `tier-two-swordsman-skills`, `tier-two-knight-skills`, `tier-two-assassin-skills`, `tier-two-mage-skills`, `tier-two-bard-skills`, `tier-two-priest-skills`, `tier-two-fighter-skills`, `tier-two-elemental-swordsman`, `tier-two-hexer-skills` and `tier-two-tamer-skills`). A skill of the active slot type with timing `BeforeAttack`, with conditions, whose effects include `MultiHit`, `BonusDamage` or `PercentDamage` SHALL be `Attack`; every other skill SHALL be `Support`. Every level of a skill SHALL carry the same cooldown, taken from the table. Caster effects of an `Attack` skill that lasted more than 1 round SHALL last 1 round.

| Skill | Cooldown |
| --- | --- |
| `Attack` | 4 |
| `Attack` with a `Stun` or `PercentDamage` effect | 6 |
| `Support` with conditions, longest effect 1 round or less | 3 |
| `Support` with conditions, longest effect N rounds, N at least 2 | N + 3 |
| timing `AfterHit` | unchanged |
| no conditions | 0 |

#### Scenario: Released skills

- **WHEN** the released content is loaded
- **THEN** it loads without error and the skills below carry the listed values

##### Example: converted skills

| Skill | Effects | Role | Cooldown |
| --- | --- | --- | --- |
| 爆氣 (`skill-1`) | `StatChange` on the caster, 3 rounds | `Support` | 6 |
| 連擊 (`skill-21`) | `MultiHit`, `StatChange` | `Attack` | 4 |
| 瘟疫的微笑 | `BonusDamage`, `Stun` | `Attack` | 6 |
| 華爾滋 (`skill-492`) | always on | `Support` | 0 |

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