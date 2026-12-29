# job-bonuses Specification

## Purpose

Job bonuses let each job adjust a character's stats, battle ratings and armor, and define how equipment requirements are checked against the adjusted stats so that equipment whose requirements are no longer met stays equipped but stops counting.

## Requirements

### Requirement: Jobs define bonuses

Job content SHALL be able to give each job a list `bonuses`; a job without the list has no bonuses. Each entry SHALL have a `target`, a `kind` and a `value`. `target` SHALL be one of `Strength`, `Intelligence`, `Agility`, `Spirit`, `Hit`, `Evasion`, `PhysicalCritical`, `MagicCritical`, `PhysicalCriticalResistance`, `MagicCriticalResistance`, `MagicResistance`, `StatusResistance`, `PhysicalArmor`, `MagicArmor`, `PhysicalCriticalDamage`, `MagicCriticalDamage` and `DamageOverTime`. `kind` SHALL be `Percent` or `Flat`; it SHALL be `Flat` for the two critical damage targets, whose value is in percentage points (see "Jobs define their critical damage" in the `combat-stat-weights` capability), and SHALL be `Percent` for `DamageOverTime`. `value` SHALL be a number other than 0; negative values SHALL be accepted. A `Flat` value SHALL be an integer. A `Percent` value SHALL have at most one decimal and SHALL be at least −100. A job SHALL have at most one entry per target. Loading SHALL fail, naming the job and the entry, when a target or kind is unknown, a value is 0, a `Flat` value is not an integer, a `Percent` value has more than one decimal or is below −100, a critical damage target has kind `Percent`, `DamageOverTime` has kind `Flat`, or a target appears twice.

#### Scenario: A job without bonuses loads

- **WHEN** a job in the content has no `bonuses` list
- **THEN** the content loads and that job has no bonuses

##### Example: valid and invalid entries

| Entry | Result |
| --- | --- |
| `{ "target": "Strength", "kind": "Percent", "value": 10 }` | loads |
| `{ "target": "Strength", "kind": "Percent", "value": 1.5 }` | loads |
| `{ "target": "Evasion", "kind": "Flat", "value": -30 }` | loads |
| `{ "target": "DamageOverTime", "kind": "Percent", "value": 2 }` | loads |
| `{ "target": "Luck", "kind": "Percent", "value": 10 }` | loading fails |
| `{ "target": "Strength", "kind": "Percent", "value": 0 }` | loading fails |
| `{ "target": "Strength", "kind": "Percent", "value": 1.25 }` | loading fails |
| `{ "target": "Strength", "kind": "Flat", "value": 1.5 }` | loading fails |
| `{ "target": "Spirit", "kind": "Percent", "value": -101 }` | loading fails |
| `{ "target": "DamageOverTime", "kind": "Flat", "value": 5 }` | loading fails |
| two entries with target `Agility` | loading fails |

---
### Requirement: Job bonuses adjust stats, ratings and armor

A character's values SHALL be computed with the bonuses of its current job and its reached level bonuses of every job (see the `job-mastery-rewards` capability), in this order. The bonuses that apply to one target SHALL be the current job's bonus for that target, if any, together with every reached level bonus for that target; the bonuses of a job the character is not currently in SHALL NOT apply, only that job's reached level bonuses. Applying the bonuses of one target to a value SHALL first add the sum of their `Flat` values, then apply the sum of their `Percent` values once. An adjusted base stat SHALL be the character's own stat plus the stat bonus of its active equipment, with the bonuses for that stat applied. Damage and the eight battle ratings SHALL be computed from the adjusted base stats wherever they were computed from the effective base stats. A battle rating SHALL then be the adjusted base stats weighted by the job's combat weights (see the `combat-stat-weights` capability) plus the active equipment's bonus to that rating, with the bonuses for that rating applied. Physical armor and magic armor SHALL be the base armor from the job's combat weights plus the active equipment's armor, with the bonuses for that armor applied. Applying a `Percent` sum SHALL add the value's magnitude × (bonus ÷ 100) to the value and round half away from zero, so that a positive percent always raises the value and a negative percent always lowers it, also when the value is negative; applying a `Flat` sum SHALL add it. An adjusted base stat or battle rating below 0 SHALL be 0. Physical armor and magic armor SHALL NOT be floored: armor below 0 stays below 0 (see "Armor reduces each part by its own damage" in the `combat-formulas` capability). Job bonuses and reached level bonuses SHALL NOT change the character's stored base stats, level-up growth, maximum HP or maximum SP.

#### Scenario: Another job's bonuses do not apply

- **GIVEN** a character that was a job with strength +10% and is now a job with no bonuses, with no reached level bonus on strength
- **WHEN** its values are computed
- **THEN** its adjusted strength equals its own strength plus the active equipment's strength bonus

##### Example: percent on a stat flows into damage and ratings

- **GIVEN** a job with physical weights strength 1.2 and agility 0.4, agility 1 as the only hit weight and the only evasion weight, and the bonuses strength +10% and evasion +10%; a character with own strength 40 and agility 20 wearing a sword with physical attack 30 and strength 2
- **WHEN** its values are computed
- **THEN** adjusted strength is 46 (42 × 1.1 = 46.2), physical damage maximum is 82 ((46 × 1.2 + 20 × 0.4) × 1.3 = 82.16), hit is 20 and evasion is 22

##### Example: flat values are added before the summed percent

| Value before bonuses | Current job's bonus | Reached level bonuses | Result |
| --- | --- | --- | --- |
| strength 42 (own 40, sword 2) | `Strength` Percent 10 | `Strength` Flat 30 | 79 ((42 + 30) × 1.1 = 79.2) |
| strength 42 | `Strength` Percent 10 | `Strength` Flat 30 and `Strength` Percent 5 | 83 (72 × 1.15 = 82.8) |
| strength 42 | none | `Strength` Flat 30 | 72 |
| strength 42 | `Strength` Percent 10 | none | 46 (46.2) |
| physical armor 25 | `PhysicalArmor` Percent 10 | `PhysicalArmor` Percent 2 five times | 30 (25 × 1.2) |
| evasion 200 | `Evasion` Flat 30 | `Evasion` Flat 100 | 330 |
| spirit 12 | `Spirit` Percent −10 | `Spirit` Flat −20 | 0 |

##### Example: rounding, flat values, the floor and negative armor

| Value before the job bonus | Job bonus | Result |
| --- | --- | --- |
| physical armor 25 | `PhysicalArmor` Percent 10 | 28 (27.5 rounds away from zero) |
| spirit 15 | `Spirit` Percent −10 | 14 (13.5 rounds away from zero) |
| evasion 200 | `Evasion` Flat 30 | 230 |
| magic armor 12 | `MagicArmor` Flat −20 | −8 |
| spirit 12 | `Spirit` Flat −20 | 0 |
| physical armor −250 | `PhysicalArmor` Percent 10 | −225 |
| physical armor −250 | `PhysicalArmor` Percent −10 | −275 |
| physical armor −250 | none | −250 |
| physical armor 0 | `PhysicalArmor` Percent 20 | 0 |


<!-- @trace
source: split-damage-weights
updated: 2026-12-26
code:
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - frontend/src/ui/character/JobList.tsx
  - admin/src/report/jobAbilities.ts
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - backend/EndlessBattle.Tests/Support/TestJobs.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Domain/Content/CombatWeights.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/game/jobTexts.ts
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobDamageDominantAttackKindTests.cs
  - admin/src/content/jobs/JobVo.ts
  - backend/EndlessBattle.Tests/Application/JobAbilitiesServiceTests.cs
  - frontend/src/api/schema.ts
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/ReachedLevelBonusesTests.cs
  - backend/EndlessBattle.Domain/Characters/StatBreakdown.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - frontend/src/game/jobPages.ts
  - frontend/src/ui/create/JobBook.css
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - frontend/src/api/characterData.ts
  - frontend/src/game/statDetail.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - frontend/src/game/statBreakdown.ts
  - frontend/src/ui/character/JobDetail.tsx
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - frontend/src/api/inventoryData.ts
  - admin/src/content/jobs/JobConverter.ts
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
tests:
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/jobPages.test.ts
  - frontend/src/game/statDetail.test.ts
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/game/jobTexts.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/create/JobBook.test.tsx
  - frontend/src/api/characterData.test.ts
  - frontend/src/test/fixtures.ts
-->

---
### Requirement: Equipment requirements compare adjusted stats

An equipment item's stat requirement SHALL be met when the character's adjusted base stat, computed without that item's own bonuses (base bonus, refine bonus and socket rolls), is at least the required value. The bonuses of the character's other active equipment SHALL count. An item's job restriction SHALL be met when the item names no job or names the character's current job.

#### Scenario: Other equipment helps meet a requirement

- **GIVEN** a character with own agility 48 and no job bonus on agility, wearing an active ring with agility 5
- **WHEN** boots that require agility 50 are checked
- **THEN** the requirement is met

##### Example: an item does not help itself

- **GIVEN** a character with own strength 47, no other equipment, no job bonus on strength
- **WHEN** a sword that requires strength 50 and gives strength 5 is checked
- **THEN** the requirement is not met

##### Example: a job bonus lets a character meet a requirement

- **GIVEN** a character with own strength 46 and no equipment
- **WHEN** an axe that requires strength 50 is checked as a job with strength +10% and as a job with no bonuses
- **THEN** it is met as the first job (46 × 1.1 = 50.6, rounded 51) and not met as the second


<!-- @trace
source: job-bonuses
updated: 2026-12-08
code:
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Application/Inventory/HealthPointsCap.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Domain/Items/Buffs.cs
  - frontend/src/game/jobPages.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/ui/theme.css
  - frontend/src/game/forgeScreen.ts
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Application/Honour/HonourService.cs
  - frontend/src/ui/character/JobDetail.tsx
  - backend/EndlessBattle.Domain/Equipment/EquipmentRules.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - frontend/src/ui/feedback/InactiveConfirmPopup.tsx
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Application/Inventory/EquipmentBonusLoader.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - frontend/src/game/honour.ts
  - frontend/src/ui/shop/testing.ts
  - frontend/src/ui/bag/BagScreen.css
  - admin/src/content/jobs/JobVo.ts
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/DerivedStatsTests.cs
  - backend/EndlessBattle.Application/Jobs/JobService.cs
  - admin/src/content/jobs/jobBonuses.ts
  - backend/EndlessBattle.Application/Skills/EquippedSkills.cs
  - backend/EndlessBattle.Domain/Characters/DerivedStats.cs
  - frontend/src/ui/feedback/InactiveConfirmPopup.css
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - backend/EndlessBattle.Domain/Characters/JobBonusRules.cs
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - frontend/src/ui/create/JobBook.css
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - frontend/src/ui/create/JobBook.tsx
  - frontend/src/ui/forge/ForgePage.css
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Domain/VitalsTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/character/JobPages.css
  - backend/EndlessBattle.Api/Endpoints/JobEndpoints.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - frontend/src/api/publicData.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - backend/EndlessBattle.Domain/Characters/Vitals.cs
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/RestRulesTests.cs
  - backend/EndlessBattle.Domain/Content/JobBonus.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentRulesTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Forge/Socket.cs
  - frontend/src/game/jobBonus.ts
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/game/character.ts
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Support/TestJobs.cs
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/game/bagStats.ts
  - frontend/src/game/shop.ts
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Application/Admin/Content/JobBonusCheck.cs
  - frontend/src/ui/bag/testing.ts
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - docs/superpowers/specs/2026-10-23-deferred-backlog.md
  - frontend/src/game/skillOverview.ts
  - admin/src/content/jobs/JobListPage.tsx
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Domain/Equipment/Loadout.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/game/equipmentStats.ts
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/game/inactiveConfirm.ts
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/game/jobBook.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleRatings.cs
  - backend/openapi/EndlessBattle.Api.json
  - admin/src/api/schema.ts
  - frontend/src/ui/bag/ItemDetails.tsx
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/BuffsTests.cs
  - frontend/src/ui/forge/testing.ts
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/ui/shop/PurchaseCard.tsx
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
tests:
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/game/shop.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/ui/create/JobBook.test.tsx
  - frontend/src/game/jobBonus.test.ts
  - frontend/src/api/skillData.test.ts
  - frontend/src/game/forge.test.ts
  - frontend/src/ui/bag/BagInactiveMarks.test.tsx
  - frontend/src/ui/shop/ShopPurchase.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/api/publicData.test.ts
  - frontend/src/ui/bag/BagInactiveConfirm.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
-->

---
### Requirement: Equipment that fails its requirements stays equipped but inactive

Every equipped item SHALL be either active or inactive. An inactive item SHALL stay in its slot and SHALL contribute nothing: no base bonus, no refine bonus, no socket rolls, no weapon attack, and an inactive weapon's weapon skill SHALL NOT be available in battle. The active set SHALL be recomputed whenever values are computed: start with every equipped item active; mark inactive every item whose job restriction or any stat requirement is not met given the items currently active; repeat until no item changes. The result SHALL NOT depend on the order in which the items were equipped. An item SHALL become active again as soon as its requirements are met, without being re-equipped. A job change SHALL NOT unequip anything.

Equipment becoming inactive or active SHALL change only the maximum HP. Whenever a character's maximum HP is below its current HP — after a job change, after equipping or unequipping, or because equipment became inactive — the current HP SHALL become the maximum HP; the current HP SHALL NOT rise when the maximum rises.

#### Scenario: Recovery without re-equipping

- **GIVEN** boots that became inactive after a job change
- **WHEN** the character changes back to the earlier job
- **THEN** the boots are active again and their bonuses count

#### Scenario: An inactive weapon's skill does not activate

- **GIVEN** an equipped weapon with a weapon skill at rate 100 that is inactive because a requirement is not met
- **WHEN** the character fights
- **THEN** the weapon skill never activates, and it activates again in battles fought after the weapon becomes active

##### Example: a job change makes one item inactive, which makes another inactive

- **GIVEN** a character with own strength 28 and agility 48, wearing gloves (strength 3, no requirement), a ring (agility 5, requires strength 30) and boots (physical armor 20, requires agility 50), as a job with no bonuses
- **WHEN** the character changes to a job with strength −10%
- **THEN** the ring is inactive (strength without the ring's own bonus is 31 × 0.9 = 27.9, rounded 28), the boots are inactive (agility is 48 without the ring), the gloves stay active, physical armor is 0, and all three items are still equipped

##### Example: current HP follows a lower maximum

- **GIVEN** a character with base maximum HP 900 and current HP 1,000, wearing an armor with maximum HP 100 that requires strength 30, with adjusted strength 30
- **WHEN** the character changes to a job that lowers its adjusted strength to 27, and later changes back
- **THEN** after the first change maximum HP is 900 and current HP is 900, and after changing back maximum HP is 1,000 and current HP is still 900

##### Example: before the job change all three are active

- **GIVEN** the same character and items as a job with no bonuses
- **WHEN** its values are computed
- **THEN** strength is 31, agility is 53, physical armor is 20 and every item is active


<!-- @trace
source: potions-by-kind
updated: 2026-12-29
code:
  - frontend/src/ui/adventure/LocationBar.tsx
  - frontend/src/ui/adventure/HeroTalk.tsx
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleOutcome.cs
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/assets/adventure/sub-place-card-selected.webp
  - frontend/src/ui/adventure/AdventureScreen.css
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/ui/adventure/AdventureLog.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - backend/EndlessBattle.Domain/Items/InventoryRules.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - frontend/src/ui/town/useBonuses.ts
  - frontend/src/ui/kit/ProgressBar.tsx
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/kit/SegmentedControl.stories.tsx
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/game/bag.ts
  - frontend/src/game/world.ts
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - frontend/src/game/adventureTalk.ts
  - frontend/src/game/inn.ts
  - backend/EndlessBattle.Domain/Characters/AdventureSettings.cs
  - frontend/src/ui/adventure/AdventureBonuses.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleSnapshotTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - frontend/src/ui/adventure/LiberationSlip.css
  - frontend/src/ui/kit/classes.ts
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Application/Adventure/PotionListService.cs
  - frontend/src/game/bagCard.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/AdventurePotionsTests.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Api/Errors/RequestErrors.cs
  - frontend/src/ui/adventure/AdventureSheet.css
  - frontend/src/api/characterData.ts
  - frontend/src/game/skills.ts
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - frontend/src/assets/adventure/sub-place-card.webp
  - frontend/src/ui/adventure/AdventureSettings.css
  - frontend/src/ui/adventure/MapPin.tsx
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/town/TownScreen.tsx
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureFight.cs
  - backend/EndlessBattle.Tests/Api/BattleSimulationEndpointsTests.cs
  - frontend/src/game/infoGuidePage.ts
  - frontend/src/game/bagTalk.ts
  - frontend/src/ui/adventure/AwayLevelUpCard.tsx
  - frontend/src/ui/adventure/useFailureTalk.ts
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/assets/adventure/ribbon.webp
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - frontend/src/assets/adventure/map-table.webp
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterMagicDrainTests.cs
  - frontend/src/ui/bag/PickListPanel.tsx
  - frontend/src/ui/adventure/AdventureLog.css
  - backend/EndlessBattle.Domain/Battle/PotionRules.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterSkillPartsTests.cs
  - frontend/src/ui/adventure/TopLists.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleTimingTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - frontend/src/assets/adventure/map-tab.webp
  - backend/EndlessBattle.Tests/Support/TestPotions.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentSlot.cs
  - backend/EndlessBattle.Application/Adventure/SupplySlot.cs
  - frontend/src/ui/kit/Tabs.tsx
  - frontend/src/ui/adventure/useCapsule.ts
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/game/adventureSettings.ts
  - frontend/src/ui/kit/BottomPanel.tsx
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StunnedCombatantTests.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventurePotionsContracts.cs
  - backend/db/ddl/V000000046__add_character_potions.sql
  - frontend/src/ui/simulation/SimulationScreen.css
  - backend/EndlessBattle.Infrastructure/Persistence/EquipmentRepository.cs
  - backend/EndlessBattle.Application/Adventure/BagPotions.cs
  - backend/EndlessBattle.Domain/Equipment/Loadout.cs
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - frontend/src/game/worldMap.ts
  - frontend/src/ui/adventure/AdventureSettings.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/ui/adventure/MissionPlaque.css
  - frontend/src/assets/adventure/map-tab-selected.webp
  - backend/EndlessBattle.Tests/Support/InMemoryEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/AdventureSettingsTests.cs
  - frontend/src/game/inventory.ts
  - frontend/src/ui/adventure/MapStars.tsx
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Api/RequestErrorsTests.cs
  - frontend/src/ui/adventure/PlacePanel.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterPhysicalStrikeTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Application/Adventure/BattleSimulationService.cs
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - frontend/src/ui/kit/BottomPanel.stories.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - frontend/src/assets/adventure/gear-base.webp
  - frontend/src/ui/shop/testing.ts
  - frontend/src/game/skillPage.ts
  - frontend/src/api/client.ts
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - frontend/src/ui/adventure/AdventureSkillRail.css
  - frontend/src/assets/adventure/gear.webp
  - frontend/src/ui/kit/SegmentedControl.tsx
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - frontend/src/ui/adventure/LiberationPanel.tsx
  - backend/EndlessBattle.Application/Inventory/IEquipmentRepository.cs
  - frontend/src/ui/adventure/AdventureSkillPage.tsx
  - frontend/src/ui/kit/PanelButton.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.css
  - frontend/src/ui/adventure/AwayCard.tsx
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - frontend/src/game/adventureScreen.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureStatus.tsx
  - frontend/src/game/inactiveConfirm.ts
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - frontend/src/ui/adventure/AdventureStatus.css
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - frontend/src/ui/adventure/Capsule.tsx
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - frontend/src/ui/town/TownBonuses.tsx
  - backend/EndlessBattle.Application/Inventory/BagReader.cs
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureMap.tsx
  - frontend/src/ui/bag/testing.ts
  - frontend/src/game/settings.ts
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/adventure/AdventureSheet.tsx
  - frontend/src/ui/kit/Panel.tsx
tests:
  - frontend/src/game/bagCard.test.ts
  - frontend/src/game/world.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/game/adventureSettings.test.ts
  - frontend/src/game/inn.test.ts
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/kit/BottomPanel.test.tsx
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/game/adventureScreen.test.ts
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/ui/adventure/AdventureSkillPage.test.tsx
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/game/worldMap.test.ts
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/ui/temple/ChangingJob.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/adventure/Liberation.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/game/settings.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/skillPage.test.ts
  - frontend/src/ui/kit/SegmentedControl.test.tsx
-->

---
### Requirement: Equipping requires the item to be active afterwards

Equipping an item SHALL be refused when, with the item placed in its slot in place of whatever was there, the item would be inactive; the reason codes SHALL be the existing ones (`JOB_MISMATCH`, `STAT_TOO_LOW:<stat>`), one per unmet requirement. Equipping or unequipping SHALL NOT be refused because it makes another item inactive. Every place that tells the player whether an item's requirements are met (the bag, the shop, the honour exchange list) SHALL use this same check.

#### Scenario: Swapping away the item that carried a requirement

- **GIVEN** a character whose active boots meet agility 50 only because of an active ring with agility 5
- **WHEN** the player equips a different ring with no agility in the ring's slot
- **THEN** the swap succeeds and the boots become inactive

##### Example: the check ignores the replaced item

- **GIVEN** a character with own strength 46 wearing a sword with strength 5, and no job bonus on strength
- **WHEN** the player tries to equip another sword that requires strength 50
- **THEN** it is refused with `STAT_TOO_LOW:strength`, because the worn sword leaves the slot


<!-- @trace
source: job-bonuses
updated: 2026-12-08
code:
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Application/Inventory/HealthPointsCap.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Domain/Items/Buffs.cs
  - frontend/src/game/jobPages.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/ui/theme.css
  - frontend/src/game/forgeScreen.ts
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Application/Honour/HonourService.cs
  - frontend/src/ui/character/JobDetail.tsx
  - backend/EndlessBattle.Domain/Equipment/EquipmentRules.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - frontend/src/ui/feedback/InactiveConfirmPopup.tsx
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Application/Inventory/EquipmentBonusLoader.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - frontend/src/game/honour.ts
  - frontend/src/ui/shop/testing.ts
  - frontend/src/ui/bag/BagScreen.css
  - admin/src/content/jobs/JobVo.ts
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/DerivedStatsTests.cs
  - backend/EndlessBattle.Application/Jobs/JobService.cs
  - admin/src/content/jobs/jobBonuses.ts
  - backend/EndlessBattle.Application/Skills/EquippedSkills.cs
  - backend/EndlessBattle.Domain/Characters/DerivedStats.cs
  - frontend/src/ui/feedback/InactiveConfirmPopup.css
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - backend/EndlessBattle.Domain/Characters/JobBonusRules.cs
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - frontend/src/ui/create/JobBook.css
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - frontend/src/ui/create/JobBook.tsx
  - frontend/src/ui/forge/ForgePage.css
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Domain/VitalsTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/character/JobPages.css
  - backend/EndlessBattle.Api/Endpoints/JobEndpoints.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - frontend/src/api/publicData.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - backend/EndlessBattle.Domain/Characters/Vitals.cs
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/RestRulesTests.cs
  - backend/EndlessBattle.Domain/Content/JobBonus.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentRulesTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Forge/Socket.cs
  - frontend/src/game/jobBonus.ts
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/game/character.ts
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Support/TestJobs.cs
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/game/bagStats.ts
  - frontend/src/game/shop.ts
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Application/Admin/Content/JobBonusCheck.cs
  - frontend/src/ui/bag/testing.ts
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - docs/superpowers/specs/2026-10-23-deferred-backlog.md
  - frontend/src/game/skillOverview.ts
  - admin/src/content/jobs/JobListPage.tsx
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Domain/Equipment/Loadout.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/game/equipmentStats.ts
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/game/inactiveConfirm.ts
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/game/jobBook.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleRatings.cs
  - backend/openapi/EndlessBattle.Api.json
  - admin/src/api/schema.ts
  - frontend/src/ui/bag/ItemDetails.tsx
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/BuffsTests.cs
  - frontend/src/ui/forge/testing.ts
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/ui/shop/PurchaseCard.tsx
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
tests:
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/game/shop.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/ui/create/JobBook.test.tsx
  - frontend/src/game/jobBonus.test.ts
  - frontend/src/api/skillData.test.ts
  - frontend/src/game/forge.test.ts
  - frontend/src/ui/bag/BagInactiveMarks.test.tsx
  - frontend/src/ui/shop/ShopPurchase.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/api/publicData.test.ts
  - frontend/src/ui/bag/BagInactiveConfirm.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
-->

---
### Requirement: APIs report job bonuses and inactive equipment

The character response's stats SHALL be the adjusted values. Every equipped item in the inventory response SHALL carry `active` (true or false), and the inventory response SHALL carry `jobBonuses`, the current job's bonus list. The job list response and the public job data used by character creation SHALL carry each job's `bonuses`. Each bonus SHALL be `{ target, kind, value }` with the same names as the content. The inventory's equipment bonus total SHALL count only active items.

#### Scenario: Inactive item in the inventory response

- **GIVEN** a character wearing boots whose requirement is not met
- **WHEN** the client requests `GET /api/inventory`
- **THEN** the boots are listed as equipped with `active` false, and the equipment bonus total does not include their bonuses

##### Example: bonus entry

- **GIVEN** a job whose content has `{ "target": "PhysicalArmor", "kind": "Percent", "value": 20 }`
- **WHEN** the client requests the job list
- **THEN** that job's `bonuses` contains `{ "target": "PhysicalArmor", "kind": "Percent", "value": 20 }`


<!-- @trace
source: potions-by-kind
updated: 2026-12-29
code:
  - frontend/src/ui/adventure/LocationBar.tsx
  - frontend/src/ui/adventure/HeroTalk.tsx
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleOutcome.cs
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/assets/adventure/sub-place-card-selected.webp
  - frontend/src/ui/adventure/AdventureScreen.css
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/ui/adventure/AdventureLog.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - backend/EndlessBattle.Domain/Items/InventoryRules.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - frontend/src/ui/town/useBonuses.ts
  - frontend/src/ui/kit/ProgressBar.tsx
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/kit/SegmentedControl.stories.tsx
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/game/bag.ts
  - frontend/src/game/world.ts
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - frontend/src/game/adventureTalk.ts
  - frontend/src/game/inn.ts
  - backend/EndlessBattle.Domain/Characters/AdventureSettings.cs
  - frontend/src/ui/adventure/AdventureBonuses.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleSnapshotTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - frontend/src/ui/adventure/LiberationSlip.css
  - frontend/src/ui/kit/classes.ts
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Application/Adventure/PotionListService.cs
  - frontend/src/game/bagCard.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/AdventurePotionsTests.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Api/Errors/RequestErrors.cs
  - frontend/src/ui/adventure/AdventureSheet.css
  - frontend/src/api/characterData.ts
  - frontend/src/game/skills.ts
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - frontend/src/assets/adventure/sub-place-card.webp
  - frontend/src/ui/adventure/AdventureSettings.css
  - frontend/src/ui/adventure/MapPin.tsx
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/town/TownScreen.tsx
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureFight.cs
  - backend/EndlessBattle.Tests/Api/BattleSimulationEndpointsTests.cs
  - frontend/src/game/infoGuidePage.ts
  - frontend/src/game/bagTalk.ts
  - frontend/src/ui/adventure/AwayLevelUpCard.tsx
  - frontend/src/ui/adventure/useFailureTalk.ts
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/assets/adventure/ribbon.webp
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - frontend/src/assets/adventure/map-table.webp
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterMagicDrainTests.cs
  - frontend/src/ui/bag/PickListPanel.tsx
  - frontend/src/ui/adventure/AdventureLog.css
  - backend/EndlessBattle.Domain/Battle/PotionRules.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterSkillPartsTests.cs
  - frontend/src/ui/adventure/TopLists.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleTimingTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - frontend/src/assets/adventure/map-tab.webp
  - backend/EndlessBattle.Tests/Support/TestPotions.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentSlot.cs
  - backend/EndlessBattle.Application/Adventure/SupplySlot.cs
  - frontend/src/ui/kit/Tabs.tsx
  - frontend/src/ui/adventure/useCapsule.ts
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/game/adventureSettings.ts
  - frontend/src/ui/kit/BottomPanel.tsx
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StunnedCombatantTests.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventurePotionsContracts.cs
  - backend/db/ddl/V000000046__add_character_potions.sql
  - frontend/src/ui/simulation/SimulationScreen.css
  - backend/EndlessBattle.Infrastructure/Persistence/EquipmentRepository.cs
  - backend/EndlessBattle.Application/Adventure/BagPotions.cs
  - backend/EndlessBattle.Domain/Equipment/Loadout.cs
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - frontend/src/game/worldMap.ts
  - frontend/src/ui/adventure/AdventureSettings.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/ui/adventure/MissionPlaque.css
  - frontend/src/assets/adventure/map-tab-selected.webp
  - backend/EndlessBattle.Tests/Support/InMemoryEquipmentRepository.cs
  - backend/EndlessBattle.Tests/Domain/AdventureSettingsTests.cs
  - frontend/src/game/inventory.ts
  - frontend/src/ui/adventure/MapStars.tsx
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Api/RequestErrorsTests.cs
  - frontend/src/ui/adventure/PlacePanel.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterPhysicalStrikeTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Application/Adventure/BattleSimulationService.cs
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - frontend/src/ui/kit/BottomPanel.stories.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - frontend/src/assets/adventure/gear-base.webp
  - frontend/src/ui/shop/testing.ts
  - frontend/src/game/skillPage.ts
  - frontend/src/api/client.ts
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - frontend/src/ui/adventure/AdventureSkillRail.css
  - frontend/src/assets/adventure/gear.webp
  - frontend/src/ui/kit/SegmentedControl.tsx
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - frontend/src/ui/adventure/LiberationPanel.tsx
  - backend/EndlessBattle.Application/Inventory/IEquipmentRepository.cs
  - frontend/src/ui/adventure/AdventureSkillPage.tsx
  - frontend/src/ui/kit/PanelButton.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.css
  - frontend/src/ui/adventure/AwayCard.tsx
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - frontend/src/game/adventureScreen.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureStatus.tsx
  - frontend/src/game/inactiveConfirm.ts
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - frontend/src/ui/adventure/AdventureStatus.css
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - frontend/src/ui/adventure/Capsule.tsx
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - frontend/src/ui/town/TownBonuses.tsx
  - backend/EndlessBattle.Application/Inventory/BagReader.cs
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureMap.tsx
  - frontend/src/ui/bag/testing.ts
  - frontend/src/game/settings.ts
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/adventure/AdventureSheet.tsx
  - frontend/src/ui/kit/Panel.tsx
tests:
  - frontend/src/game/bagCard.test.ts
  - frontend/src/game/world.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/game/adventureSettings.test.ts
  - frontend/src/game/inn.test.ts
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/kit/BottomPanel.test.tsx
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/game/adventureScreen.test.ts
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/ui/adventure/AdventureSkillPage.test.tsx
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/game/forgeRecipeRules.test.ts
  - frontend/src/game/forgeRules.test.ts
  - frontend/src/game/worldMap.test.ts
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/forgeTalk.test.ts
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/ui/temple/ChangingJob.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/adventure/Liberation.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/game/settings.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/skillPage.test.ts
  - frontend/src/ui/kit/SegmentedControl.test.tsx
-->

---
### Requirement: A percent with one decimal is applied as written

The `Percent` values that apply to one target SHALL be summed with their decimals and the sum SHALL be applied once, as the requirement "Job bonuses adjust stats, ratings and armor" defines; the result SHALL be rounded half away from zero, computed in decimal arithmetic so that a result ending in exactly .5 is rounded away from zero. The responses that report a bonus value or a percent sum (the job list, the inventory's bonus lists and the stat breakdown) SHALL report it as a number with at most one decimal. The game frontend's own bonus calculation SHALL give the same results.

#### Scenario: Two level bonuses with decimals

- **GIVEN** a character whose strength before bonuses is 200, with no job bonus on strength and reached level bonuses `Strength` `Percent` 1 and `Strength` `Percent` 1.5
- **WHEN** its values are computed
- **THEN** its adjusted strength is 205

##### Example: applying a percent sum

| Value before the percent | Percent sum | Result |
| --- | --- | --- |
| 200 | 2.5 | 205 |
| 100 | 2.5 | 103 |
| 130 | 2.5 | 133 |
| 50 | 1.5 | 51 |
| 200 | 10 | 220 |

---
### Requirement: Damage over time bonuses strengthen the character's own damage over time

The sum of the `Percent` values of the `DamageOverTime` entries among a character's current job bonuses and reached level bonuses SHALL be added to the percent sum of the character's `DamageOverTimeBoost` skill effects in force (see "Strengthening damage over time" in the `skill-effects` capability), and SHALL be applied wherever that sum is applied: every tick of damage over time dealt by the character's own skills is multiplied by 1 + (the combined sum ÷ 100) before rounding. The bonus SHALL NOT change the damage over time dealt by the skills of the character's pet or mercenary, and SHALL NOT appear in the stat breakdown.

#### Scenario: A level bonus alone

- **GIVEN** a character whose reached level bonuses are `DamageOverTime` `Percent` 2 and `DamageOverTime` `Percent` 4, with no `DamageOverTimeBoost` in force, whose skill deals a damage over time tick of 100
- **WHEN** the tick is dealt
- **THEN** the opponent loses 106 HP

#### Scenario: Together with a skill boost

- **GIVEN** the same character with a `DamageOverTimeBoost` of `percent` 15 in force
- **WHEN** the tick is dealt
- **THEN** the opponent loses 121 HP

#### Scenario: The pet's damage over time is not changed

- **GIVEN** a character with reached level bonuses `DamageOverTime` `Percent` 6 whose pet's skill deals a damage over time tick of 100
- **WHEN** the pet's tick is dealt
- **THEN** the opponent loses 100 HP

<!-- @trace
source: status-ailments-apply-once
updated: 2026-12-27
code:
  - backend/EndlessBattle.Application/World/InfoItemService.cs
  - frontend/src/ui/info/SectionList.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleGuaranteedStrikeTests.cs
  - frontend/src/api/schema.ts
  - frontend/src/ui/info/GuideBlocks.tsx
  - frontend/src/ui/info/InfoPage.tsx
  - frontend/src/game/infoPath.ts
  - frontend/src/game/infoMonsterPage.ts
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/info/SectionStatus.tsx
  - frontend/src/ui/info/JobDetail.tsx
  - backend/EndlessBattle.Application/World/InfoMonsterService.cs
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - frontend/src/ui/info/SegmentedSwitch.tsx
  - frontend/src/ui/info/ItemSection.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - backend/EndlessBattle.Tests/Support/CombatantStates.cs
  - frontend/src/ui/info/InfoHeader.tsx
  - frontend/src/ui/info/SkillEntry.tsx
  - frontend/src/game/honour.ts
  - frontend/src/ui/info/classes.ts
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - scripts/smoke-compose.sh
  - backend/EndlessBattle.Tests/Domain/Battle/StatusAilmentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetAlwaysActsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleEventTests.cs
  - backend/EndlessBattle.Application/World/InfoWorld.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StunnedCombatantTests.cs
  - frontend/src/ui/info/DetailWindow.tsx
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/info/DetailRow.tsx
  - frontend/src/api/infoGuideData.ts
  - frontend/src/ui/info/GuideSection.tsx
  - frontend/src/ui/info/MonsterDetail.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - frontend/src/ui/info/InfoWindow.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/AllyCleanseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - frontend/src/ui/info/UnderlineTabs.tsx
  - frontend/src/game/infoGuide.ts
  - frontend/src/ui/info/FilterPanel.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - frontend/src/ui/info/ItemDetail.tsx
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Tests/Api/InfoItemEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Api/InfoGuideEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - frontend/src/game/infoItemPage.ts
  - frontend/src/api/infoItemData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleReflectTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - frontend/src/game/infoItems.ts
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetFallClearsEffectsTests.cs
  - frontend/src/ui/info/useInfoRoute.ts
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - frontend/src/ui/info/ItemTags.tsx
  - frontend/src/game/infoGuidePage.ts
  - backend/EndlessBattle.Tests/Domain/Battle/OpeningRoundsTests.cs
  - frontend/src/ui/info/MonsterSection.tsx
  - backend/balance-baseline/report.json
  - frontend/src/ui/info/StarSwitch.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Support/SkillCasters.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Application/World/InfoGuideService.cs
  - frontend/nginx.conf
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - backend/EndlessBattle.Domain/World/ItemSources.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
tests:
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/ui/info/MonsterSection.test.tsx
  - frontend/src/game/infoMonsterPage.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/infoGuidePage.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/api/infoGuideData.test.ts
  - frontend/src/ui/info/ItemSection.test.tsx
  - frontend/src/game/infoPath.test.ts
  - frontend/src/ui/info/GuideSection.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/info/InfoPage.test.tsx
  - frontend/src/api/infoItemData.test.ts
-->