# monster-experience Specification

## Purpose

Defines how much experience a fight with a monster gives: a fixed number written on each monster in the content, a partial amount when the monster survives the round limit, and the order in which multipliers and discounts apply.

## Requirements

### Requirement: A defeated monster gives its fixed experience

Every monster in the content SHALL have an `experience` value, a non-negative integer. Defeating a monster SHALL give exactly that value as the base experience of the fight. The base experience SHALL NOT depend on the character's level, on the difference between the character's level and the monster's level, or on any random roll. A defeat or an escape SHALL give no experience.

#### Scenario: Characters of different levels get the same experience

- **WHEN** a level 1 character and a level 300 character each defeat the same monster with no experience multiplier active
- **THEN** both reward events have the same `experience`, equal to the monster's `experience`

##### Example: fixed experience

- **GIVEN** a monster with `experience` 13
- **WHEN** a level 1 character defeats it three times and a level 300 character defeats it once, with no multiplier active
- **THEN** every one of the four reward events has `experience` 13

#### Scenario: Losing gives nothing

- **WHEN** the character is defeated by the monster or escapes
- **THEN** the fight gives no experience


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