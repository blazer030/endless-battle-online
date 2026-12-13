# monster-experience Specification

## Purpose

Defines how much experience a fight with a monster gives: a fixed number written on each monster in the content, a partial amount when the monster survives the round limit, and the order in which multipliers and discounts apply.

## Requirements

### Requirement: A defeated monster gives its fixed experience

Every monster in the content SHALL have an `experience` value, a non-negative integer. Defeating a monster SHALL give, as the base experience of the fight, that value × the multiplier of the level the monster was met at × the experience multiplier of the area of the place, rounded half away from zero once (see the `monster-levels` capability); for a monster met at level 1 in an area with no multiplier this is exactly the content value. The base experience SHALL NOT depend on the character's level, on the difference between the character's level and the monster's level, or on any random roll other than the one that drew the monster's level. A defeat or an escape SHALL give no experience.

#### Scenario: Characters of different levels get the same experience

- **WHEN** a level 1 character and a level 300 character each defeat the same monster, met at the same level in the same place, with no experience multiplier active
- **THEN** both reward events have the same `experience`

##### Example: fixed experience

- **GIVEN** a monster with `experience` 13 whose encounter row has levels 1 to 1, in an area with no experience multiplier
- **WHEN** a level 1 character defeats it three times and a level 300 character defeats it once, with no multiplier active
- **THEN** every one of the four reward events has `experience` 13

#### Scenario: Losing gives nothing

- **WHEN** the character is defeated by the monster or escapes
- **THEN** the fight gives no experience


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
### Requirement: Surviving the round limit gives partial experience

When a fight ends at the round limit with the monster alive, the base experience SHALL be `experience × 0.36 × (damageValue ÷ monster HP)²` rounded half away from zero, where `damageValue` is `min(damage dealt, monster HP) ÷ 1.5` rounded half away from zero. A monster with 0 HP SHALL give 0. The amount SHALL NOT depend on the character's level or on a random roll.

#### Scenario: Partial experience follows the damage dealt

- **WHEN** a fight reaches the round limit
- **THEN** the base experience is computed from the monster's `experience` and the damage dealt as defined above

##### Example: partial experience

| experience | monster HP | damage dealt | damageValue | Expected | Notes |
| ---------- | ---------- | ------------ | ----------- | -------- | ----- |
| 1000 | 300 | 300 | 200 | 160 | 1000 × 0.36 × (200 ÷ 300)² = 160 |
| 1000 | 300 | 900 | 200 | 160 | damage is capped at the monster's HP |
| 1000 | 300 | 150 | 100 | 40 | 1000 × 0.36 × (100 ÷ 300)² = 40 |
| 1000 | 300 | 0 | 0 | 0 | no damage, no experience |
| 13 | 32 | 32 | 21 | 2 | 13 × 0.36 × (21 ÷ 32)² = 2.02 |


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
### Requirement: Multipliers and discounts apply to the base experience

In an adventure fight the experience multiplier (elixirs and lodging) SHALL multiply the base experience of a won fight and SHALL NOT apply to partial experience. In a mercenary fight the mercenary's experience percentage SHALL be applied to the base experience of a won fight and to partial experience.

#### Scenario: An experience elixir multiplies the fixed value

- **WHEN** a character with an active experience multiplier of 1.5 defeats a monster with `experience` 1000
- **THEN** the reward event has `experience` 1500

#### Scenario: A mercenary's share

- **WHEN** a mercenary with an experience percentage of 50 defeats a monster with `experience` 1000
- **THEN** that fight gives 500 experience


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
### Requirement: Monster experience in the content is validated

Loading the content SHALL fail when a monster has no `experience` or a negative one, with a message naming the monster and the field. An NPC monster SHALL have `experience` 0 or more like any other monster.

#### Scenario: A monster without experience

- **WHEN** the content has a monster with no `experience` field
- **THEN** loading fails and the message names that monster's id and `experience`

#### Scenario: A negative experience

- **WHEN** the content has a monster with `experience` −1
- **THEN** loading fails and the message names that monster's id and `experience`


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
### Requirement: The import script fills experience from the same-level value of the old formula

The import script SHALL give every non-NPC monster the `experience` value `((physicalDamage + magicDamage) ÷ 2 + level ÷ 2) × level × 0.36`, multiplied by 0.6 when the monster's level is 450 or more, rounded half away from zero, and SHALL give NPC monsters 0. This is only the starting value: the official content MAY later set any monster's `experience` to a different non-negative integer, and no check SHALL require the official content to match the formula.

#### Scenario: The script produces the starting value

- **WHEN** the import script builds a monster record
- **THEN** its `experience` is the value of the formula for that monster's level and damage, or 0 for an NPC

##### Example: starting values

| level | physicalDamage | magicDamage | Expected | Notes |
| ----- | -------------- | ----------- | -------- | ----- |
| 2 | 19 | 15 | 13 | (17 + 1) × 2 × 0.36 = 12.96 |
| 100 | 300 | 100 | 9000 | (200 + 50) × 100 × 0.36 |
| 450 | 2000 | 1000 | 167670 | (1500 + 225) × 450 × 0.36 × 0.6 = 167,670 |

#### Scenario: A hand-tuned value is accepted

- **WHEN** the official content sets a monster's `experience` to a non-negative integer that differs from the formula
- **THEN** the content loads and defeating that monster gives the value written in the content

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