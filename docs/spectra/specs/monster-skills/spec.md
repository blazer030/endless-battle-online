# monster-skills Specification

## Purpose

Monsters use skills in battle with the same rules as players, each at its own activation rate. Skill effects work in both directions, and the battle stage and log show what a monster casts.

## Requirements

### Requirement: Monster skills are listed in a content file

The content file `monster-skills.json` SHALL list each monster's skills as rows of monster id, skill id, level and activation rate, and SHALL be required for content to load. A monster's skills SHALL be tried in file order. Loading SHALL be rejected with a `GameContentException` when a row references an unknown monster or skill, when the level is outside 1 to the skill's maximum level, when the rate is outside 1 to 100, or when one monster lists the same skill twice.

#### Scenario: A row is loaded onto its monster

- **GIVEN** `monster-skills.json` with the row monster `monster-1`, skill `skill-1`, level 2, rate 10
- **WHEN** the content loads
- **THEN** `monster-1` has that skill at level 2, and its level 2 activation is a single `Chance` 10

#### Scenario: Invalid rows are rejected

##### Example: rejected rows

| Row | Reason |
| --- | --- |
| monster `monster-x` | unknown monster |
| skill `skill-x` | unknown skill |
| level 0 | level below 1 |
| level above the skill's maximum level | level too high |
| rate 0 | rate below 1 |
| rate 101 | rate above 100 |
| two rows for `test-sprite` and `burst` | duplicate skill |

- **WHEN** the content loads with one of these rows
- **THEN** loading throws a `GameContentException` that names the monster or skill

#### Scenario: The file is required

- **WHEN** the content directory has no `monster-skills.json`
- **THEN** loading throws a `GameContentException`


<!-- @trace
source: monster-skills
updated: 2026-11-07
code:
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - docs/research/wog45/gaps.md
  - frontend/src/ui/bagWidgets.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Tests/TestContent/monster-skills.json
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Domain/Skills/SkillLoadout.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Application/Skills/EquippedSkills.cs
  - backend/content/job-skills.json
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - backend/content/items.json
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/ui/BagScreen.tsx
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - scripts/import-wog45.py
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/content/monster-skills.json
  - backend/content/skills.json
  - frontend/src/api/schema.ts
  - frontend/src/game/battleLog.ts
  - README.md
tests:
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/BagScreen.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/bagWidgets.test.tsx
  - frontend/src/game/stageModel.test.ts
-->

---
### Requirement: The activation rate replaces the Chance condition

A monster's activation rate SHALL replace every `Chance` condition of its skill. The skill's other conditions SHALL still apply. A skill with no conditions SHALL activate only when the rate roll succeeds. A monster SHALL pay `SkillPoints` and `HitPoints` costs and SHALL NOT pay `Money` costs. A chance belonging to an effect SHALL still be rolled after activation, so the effect's real chance is the rate multiplied by that chance.

#### Scenario: The rate decides activation

##### Example: 爆氣 level 2 has Chance 50, the monster's rate is 10

| Activation roll | Result |
| --- | --- |
| 10 | activates |
| 11 | does not activate |

- **WHEN** the monster tries the skill with enough SP
- **THEN** the skill activates only as in the table

#### Scenario: Not enough SP means no roll

- **GIVEN** a monster with 3 SP and a skill costing 4 SP
- **WHEN** the monster tries the skill
- **THEN** the skill does not activate and no random number is consumed

#### Scenario: Other conditions still apply

- **GIVEN** a skill with conditions `HitPointsBelow` 50 and `Chance` 40, and a monster rate of 100
- **WHEN** the monster has 60% HP
- **THEN** the skill does not activate

#### Scenario: An always-on skill rolls the rate

- **GIVEN** 燃燒魔力, which has no conditions, on a monster with rate 12
- **WHEN** the activation roll is 13
- **THEN** the skill does not activate and the player loses no SP

#### Scenario: An effect's own chance is rolled after activation

- **GIVEN** 暈擊 level 2 with `Stun` chance 6 on a monster with rate 10
- **WHEN** the activation roll is 10 and the stun roll before the player's attack is 7
- **THEN** the skill activates and the player still attacks

#### Scenario: Money is not paid

- **GIVEN** a monster skill with a `Money` cost of 500
- **WHEN** it activates
- **THEN** it activates and the battle's money spent is 0


<!-- @trace
source: monster-skills
updated: 2026-11-07
code:
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - docs/research/wog45/gaps.md
  - frontend/src/ui/bagWidgets.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Tests/TestContent/monster-skills.json
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Domain/Skills/SkillLoadout.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Application/Skills/EquippedSkills.cs
  - backend/content/job-skills.json
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - backend/content/items.json
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/ui/BagScreen.tsx
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - scripts/import-wog45.py
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/content/monster-skills.json
  - backend/content/skills.json
  - frontend/src/api/schema.ts
  - frontend/src/game/battleLog.ts
  - README.md
tests:
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/BagScreen.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/bagWidgets.test.tsx
  - frontend/src/game/stageModel.test.ts
-->

---
### Requirement: Skill effects work in both directions

A monster's skills SHALL use the same casting rules as a player's, with the monster as the caster and the player as the opponent. A monster's effects on itself SHALL change its own attack, defence, speed, hit rate, critical rate, damage, damage taken and elements, and its effects on the opponent SHALL change the player's; in a fight with a carried pet, each thing a monster's skill does to the opponent SHALL fall on the monster's target of that round — the pet when the pet acts in that round, the player otherwise — by the rules of capability `pet-combat`. Monster skills SHALL be used in adventure fights and mercenary fights. A monster with no skills SHALL fight exactly as before and SHALL consume the same random numbers.

#### Scenario: A monster's buff raises its damage

- **GIVEN** a monster with a skill raising its attack by 100% for 3 rounds at rate 100
- **WHEN** the skill is active and the monster hits
- **THEN** the damage is computed from the doubled attack

#### Scenario: A monster's debuff lowers the player's stat

- **GIVEN** a monster with a skill lowering the opponent's attack by 50% for 3 rounds at rate 100
- **WHEN** the skill is active and the player hits
- **THEN** the damage is computed from the player's halved attack

#### Scenario: Both sides' changes combine

- **GIVEN** a player with base attack 100 and a skill raising their own attack by 100%, and a monster with a skill lowering the opponent's attack by 50%, both active
- **WHEN** the player hits
- **THEN** the damage is computed from an attack of 100

#### Scenario: A monster's damage reduction applies to player and pet attacks

- **GIVEN** a monster with an active `DamageReduction` of 50% for physical attacks
- **WHEN** the player's physical hit or the pet's physical hit deals 100 before reduction
- **THEN** the monster loses 50 HP

#### Scenario: A monster heals itself

- **GIVEN** a monster at 100 of 500 HP with a skill restoring 50 HP
- **WHEN** the skill activates
- **THEN** the monster has 150 HP and the event has caster `Monster` and heal 50

#### Scenario: A monster's after-hit skill uses its damage

- **GIVEN** a monster with an `AfterHit` skill restoring HP from 50% of its damage at rate 100
- **WHEN** its physical hit deals 40 to the player
- **THEN** the monster recovers 20 HP

#### Scenario: A hit on the pet triggers the after-hit skill

- **GIVEN** the same monster and a carried pet that acts in that round
- **WHEN** the monster's physical hit deals 40 to the pet
- **THEN** the monster recovers 20 HP

#### Scenario: A monster's multi-hit attacks several times

- **GIVEN** a monster with an active `MultiHit` of 3 hits for physical attacks
- **WHEN** it attacks physically
- **THEN** it rolls hit, critical and damage for each of up to 3 hits and stops when the player falls

#### Scenario: A stunned player does not attack

- **GIVEN** a monster with an active `Stun` chance 100
- **WHEN** the player's turn to attack comes
- **THEN** the player does not attack and an attack event with attacker `Player` and stunned true is recorded

#### Scenario: Monster damage over time can defeat the player

- **GIVEN** a monster with an active `DamageOverTime` and a player whose HP is below that damage
- **WHEN** the next round begins
- **THEN** a skill event with caster `Monster` and lasting true is recorded, followed by a defeat event for the player, and the monster wins

#### Scenario: A monster's attack skill damage falls on its target of the round

- **GIVEN** a carried pet at 1000 of 1000 HP that acts this round and a monster attack skill with `PercentDamage` 10
- **WHEN** the skill activates with the player at 1000 HP
- **THEN** the pet has 900 HP and the player's HP does not change

#### Scenario: Monster damage over time on the pet does not end the fight

- **GIVEN** a monster's `DamageOverTime` in force on a carried pet whose HP is below that damage
- **WHEN** the next round begins
- **THEN** a skill event with caster `Monster`, lasting true and opponent `Pet` is recorded, followed by a pet-defeat event, and the fight goes on

#### Scenario: A monster's support debuff falls on the pet that acts

- **GIVEN** a monster with a skill lowering the opponent's attack by 50% for 3 rounds at rate 100, and a carried pet that acts in the round the skill activates
- **WHEN** the pet and the player hit in that round
- **THEN** the pet's damage is computed from its halved attack and the player's from the player's full attack

#### Scenario: A debuff from a hit on the pet does not lower the player's stat

- **GIVEN** a monster's after-hit skill lowering the opponent's attack by 50% that was triggered by a hit on the pet
- **WHEN** the player hits
- **THEN** the damage is computed from the player's full attack

#### Scenario: Monster skills apply in mercenary fights

- **GIVEN** a mercenary fighting a monster with a skill at rate 100
- **WHEN** the mercenary's fight runs
- **THEN** the monster's skill is cast during that fight

#### Scenario: A monster with no skills consumes the same random numbers

- **GIVEN** a scripted random source and a monster with no skills
- **WHEN** the battles in the existing battle tests run
- **THEN** their expected events and consumed random numbers do not change


<!-- @trace
source: pet-battle-revamp
updated: 2026-12-15
code:
  - backend/db/ddl/V000000039__drop_pet_ability_columns.sql
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/ContentRecordBody.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - admin/src/api/schema.ts
  - frontend/src/game/battleEvents.ts
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - docs/research/wog45/gaps.md
  - frontend/src/ui/adventure/AdventureStage.css
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - admin/src/content/items/ItemFormModal.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterTargetTests.cs
  - frontend/src/game/pets.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PetStrikeTests.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Application/PetServiceTests.cs
  - frontend/src/ui/adventure/AdventureStage.tsx
  - docs/research/companion-table.md
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - backend/EndlessBattle.Domain/Missions/MissionRewards.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Domain/Pets/PetCare.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/MonsterRarityConverter.cs
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterPet.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/companions/StablePage.tsx
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - backend/content/encounters.json
  - frontend/src/game/inventory.ts
  - admin/src/content/items/ItemVo.ts
  - backend/EndlessBattle.Domain/Pets/Pet.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Infrastructure/PetRepositoryTests.cs
  - backend/EndlessBattle.Domain/Pets/PetAbilities.cs
  - backend/content/honour-shop.json
  - admin/src/content/monsters/MonsterVo.ts
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleGuaranteedStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetVigorTests.cs
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - admin/src/content/items/itemFormValues.ts
  - backend/EndlessBattle.Domain/Battle/BattlePet.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Domain/Pets/PetBattle.cs
  - backend/EndlessBattle.Domain/Pets/PetOwnerLimits.cs
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Domain/Pets/EggHatchingTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleTimingTests.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Domain/Items/ConsumableKind.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCareTests.cs
  - frontend/src/ui/companions/CompanionsScreen.css
  - admin/src/content/items/ItemConverter.ts
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Support/WatchedAdventure.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OpponentHitPointsMultiplierTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Domain/Missions/MissionDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageCapTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - frontend/src/game/offlineSummary.ts
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - backend/content/world.json
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbilitiesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleExecuteTests.cs
  - backend/db/ddl/V000000037__add_pet_level_and_wins.sql
  - backend/EndlessBattle.Application/Admin/Content/ItemEggPlaceCheck.cs
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/db/dml/V000000038__delete_pets_of_old_model.sql
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/content/items.json
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureCompanions.cs
  - backend/EndlessBattle.Domain/Pets/PetEntryChance.cs
  - backend/EndlessBattle.Tests/Support/TestAttacks.cs
  - docs/research/item-table.md
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - admin/src/content/monsters/MonsterListPage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleEventTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - frontend/src/game/adventureScreen.ts
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/game/companions.ts
  - admin/src/content/monsters/rarity.ts
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Application/Admin/Content/MonsterHatchCheck.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - frontend/src/api/companionData.ts
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Pets/CarriedPet.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - backend/EndlessBattle.Domain/Pets/PetVigor.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetBattleTests.cs
  - admin/src/content/items/itemLabels.ts
  - backend/EndlessBattle.Tests/Support/TestPets.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleReflectTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/MonsterCodecTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Domain/Content/MonsterRarity.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Domain/Pets/EggHatching.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/db/dml/V000000036__remove_capture_items.sql
  - backend/EndlessBattle.Domain/Battle/CombatSide.cs
  - frontend/src/game/battlePlayback.ts
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/content/missions.json
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetEntryChanceTests.cs
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEntryBattleTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CompanionRepositoryTests.cs
  - frontend/src/ui/adventure/DamageNumbers.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/PetRepository.cs
  - backend/EndlessBattle.Domain/Pets/PetRules.cs
  - frontend/src/ui/adventure/useStageMarks.ts
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - frontend/src/api/adventureData.ts
  - tools/content-sheet/src/tables.ts
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Domain/Pets/PetCapture.cs
tests:
  - frontend/src/ui/temple/TempleScreen.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - frontend/src/ui/companions/StablePage.test.tsx
  - frontend/src/game/bag.test.ts
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/companions.test.ts
  - frontend/src/api/companionData.test.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - frontend/src/game/pets.test.ts
  - admin/src/content/monsters/MonsterListPage.test.tsx
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/game/honour.test.ts
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/offlineSummary.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/battleEvents.test.ts
-->

---
### Requirement: Monster casts happen after the player's

In the support phase of a round, the monster SHALL cast its support skills after the player and before the first attacker is decided. If the player's cast defeats the monster, the monster SHALL NOT cast. If the monster's cast defeats the player, the round SHALL end with the player's defeat. A monster's attack skills SHALL be tried when the monster's turn to act comes, by the same rule as the player's (see `battle-turn-flow`). After-hit skills SHALL be tried by the side that hit. At the end of a round, the player's skills SHALL be tried before the monster's. Damage over time SHALL be settled at the start of the next round, the damage dealt to the monster before the damage dealt to the player.

#### Scenario: A monster's speed change affects the same round

- **GIVEN** a monster casting a speed increase in the support phase
- **WHEN** the first attacker is decided in that round
- **THEN** the decision uses the monster's raised speed

#### Scenario: A monster defeated by the player's cast does not cast

- **GIVEN** a player's `PercentDamage` skill that brings the monster to 0 HP, and a monster skill at rate 100
- **WHEN** the round starts
- **THEN** no skill event with caster `Monster` is recorded and the player wins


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
### Requirement: The stage and log show monster skills

The battle log SHALL describe a monster's skill with the monster's name and the amounts it healed, restored, dealt and removed, and SHALL NOT describe the monster's costs. The battle stage SHALL show a monster's cast (a skill event with caster `Monster` that is neither lasting nor triggered) with the monster's casting frame and the skill's name in large text over the monster's head, as the `adventure-screen` capability's "Monster poses" and "Skill names over the caster" say, with no plate and no full-screen flash, and SHALL update both sides' HP from the event. A stunned player SHALL be shown with a 暈眩 plate over the player and a log line.

#### Scenario: Log lines for a monster's skill

##### Example: skill events with caster `Monster` against 史萊姆

| Event | Log lines |
| --- | --- |
| 爆氣 cast, no amounts | `史萊姆施展了爆氣！` |
| 治癒術 cast, heal 50 | `史萊姆施展了治癒術！`, `史萊姆回復了 50 點 HP。` |
| 魔力吸收 cast, SP gain 30 | `史萊姆施展了魔力吸收！`, `史萊姆回復了 30 點 SP。` |
| 星芒 cast, damage 120 | `史萊姆施展了星芒！`, `你受到 120 點傷害。` |
| 燃燒魔力 cast, opponent SP loss 40 | `史萊姆施展了燃燒魔力！`, `你失去 40 點 SP。` |
| 施毒 lasting, damage 25 | `施毒持續作用，你受到 25 點傷害。` |
| 爆氣 cast, SP cost 4 | `史萊姆施展了爆氣！` |

- **WHEN** the log describes the event
- **THEN** the lines are exactly as in the table, and the cast line has kind `trigger`

#### Scenario: A stunned player's log line

- **WHEN** an attack event has attacker `Player` and stunned true
- **THEN** the log line is `你暈眩中，無法行動。` with kind `muted`

#### Scenario: Stage effects of a monster's cast

- **WHEN** a skill event with caster `Monster` and name 爆氣 is shown, not lasting
- **THEN** the monster shows its casting frame and the name 爆氣 over its head for 0.5 seconds, with no plate and no skill flash

#### Scenario: Stage effects of a stunned player

- **WHEN** an attack event has attacker `Player` and stunned true
- **THEN** the stage shows one 暈眩 plate over the player and the hero plays no attack motion

#### Scenario: Stage HP follows a monster's skill

##### Example: stage at monster HP 100 of 500 and player HP 800 of 1000

| Event with caster `Monster` | Monster HP | Player HP |
| --- | --- | --- |
| heal 50 | 150 | 800 |
| heal 450 | 500 | 800 |
| HP cost 10 | 90 | 800 |
| opponent HP after 700 | 100 | 700 |

- **WHEN** the event is applied to the stage
- **THEN** the HP values are as in the table

#### Scenario: The summary ignores monster casts

- **GIVEN** a skill event with caster `Monster`
- **WHEN** the adventure summary counts skills cast
- **THEN** the event is not counted as a skill cast

---
### Requirement: Skill parts act for a monster caster

The skill parts SHALL allow, for a monster as the caster and without any change to the rules of the parts, the uses below, each acting as the `skill-effects` and `skill-strikes` capabilities define it for any caster. Content that lists such a skill in `monster-skills.json` SHALL load.

- A strike whose `onHit` holds a `Restore` of `HitPoints` with `percentOfDamage`, for a strike of source `PhysicalDamage` and for one of source `MagicDamage` with damage type `Magic`: the monster SHALL recover that share of the damage the strike dealt, not above its maximum, and nothing when the strike misses.
- A strike of damage type `Physical` whose `onHit` holds a `Stun`.
- A strike of source `PhysicalDamage` with `hits` 3.
- A passive skill whose only effect is `ActsFirst`, listed with `rate` 100: the monster SHALL strike first in every round whatever the two agilities are, unless the character also has an `ActsFirst` in effect. The `rate` of the row makes the skill one the monster casts again each round like its other skills, so each round's events carry the cast, and a round in which the monster is silenced — or in which the cast fails its roll because an effect lowered the monster's cast chance — SHALL fall back to the roll on the two agilities.
- A `HitPointsBelow` condition beside the `Chance` condition: the monster SHALL cast the skill only while its hit points are below that share of its maximum.
- A `Reflect` effect: while it lasts, every hit of the character that lands on the monster SHALL be followed by reflected damage on the character.
- A `Cleanse` effect without a target: it SHALL remove that many reductions or lasting damages the character put on the monster.
- A strike of source `BothDamage`, and a strike with a `TrueDamageShare` modifier.

#### Scenario: A draining strike heals the monster

- **GIVEN** content built by the test with a monster whose skill has one strike of source `PhysicalDamage`, 120%, damage type `Physical`, with `onHit` `Restore` of `HitPoints` at `percentOfDamage` 30, and the monster has lost hit points
- **WHEN** the monster casts the skill and the strike hits for 200 damage
- **THEN** the monster recovers 60 hit points, not above its maximum

#### Scenario: A draining strike that misses heals nothing

- **GIVEN** the same content
- **WHEN** the monster casts the skill and the strike misses
- **THEN** the monster recovers nothing

#### Scenario: A physical strike stuns

- **GIVEN** content built by the test with a monster whose skill has one strike of source `PhysicalDamage`, damage type `Physical`, with `onHit` `Stun` at chance 100 for 1 round
- **WHEN** the monster casts the skill and the strike hits
- **THEN** the character is stunned for 1 round

#### Scenario: Three physical hits

- **GIVEN** content built by the test with a monster whose skill has one strike of source `PhysicalDamage`, 45%, `hits` 3
- **WHEN** the monster casts the skill
- **THEN** the skill event is followed by three attack events, each computed from 45% of the monster's physical damage


#### Scenario: A draining magic strike heals the monster

- **GIVEN** content built by the test with a monster whose skill has one strike of source `MagicDamage`, 120%, damage type `Magic`, with `onHit` `Restore` of `HitPoints` at `percentOfDamage` 30, and the monster has lost hit points
- **WHEN** the monster casts the skill and the strike hits for 200 damage
- **THEN** the monster recovers 60 hit points, not above its maximum

#### Scenario: A resisted draining magic strike heals from the halved damage

- **GIVEN** the same content
- **WHEN** the monster casts the skill and the strike, 200 after armor, is resisted by the opponent's magic resistance and deals 100 damage
- **THEN** the monster recovers 30 hit points


#### Scenario: A monster with the passive strikes first

- **GIVEN** content built by the test with a monster of agility 1 whose `monster-skills.json` row names, at `rate` 100, a passive skill whose only effect is `ActsFirst`, and a character of agility 1000 without `ActsFirst`
- **WHEN** a fight of several rounds is resolved
- **THEN** the content loads, and in every round the monster's attack comes before the character's

#### Scenario: Silence takes the passive away

- **GIVEN** the same monster and character, and the character silences the monster for a round
- **WHEN** that round is resolved
- **THEN** the monster does not cast the passive and the first attacker is rolled on the two agilities, so the character of agility 1000 attacks first

#### Scenario: A skill with a hit point condition waits

- **GIVEN** content built by the test with a monster whose skill has the conditions `HitPointsBelow` 50 and `Chance` 100 and raises its own physical damage
- **WHEN** the monster's turn to cast comes while it has 80% of its hit points, and again while it has 40%
- **THEN** it does not cast the skill at 80% and casts it at 40%

#### Scenario: A monster reflects damage

- **GIVEN** content built by the test with a monster whose skill has the effect `Reflect` at 30% for 2 rounds, and the monster has cast it
- **WHEN** the character's hit lands on the monster in the next round
- **THEN** a reflected damage event on the character follows that hit, and the character loses hit points to it

#### Scenario: A monster cleanses itself

- **GIVEN** content built by the test with a monster whose skill has the effect `Cleanse` with `count` 1 and no target, and the character has lowered the monster's physical armour for 3 rounds
- **WHEN** the monster casts the skill while the reduction lasts
- **THEN** the reduction is gone and the monster's physical armour is back to its own value

#### Scenario: A monster strikes with both damages and with a true share

- **GIVEN** content built by the test with a monster that has one skill with a strike of source `BothDamage` at 80% physical and 80% magic, and another with a strike of source `MagicDamage` at 140% whose modifiers hold `TrueDamageShare` 20
- **WHEN** the monster casts each skill and the strikes land
- **THEN** the first deals a physical part and a magic part, each reduced by the matching armour of the character, and 20% of the second's damage before armour is dealt without being reduced by armour

<!-- @trace
source: drop-content-listing-specs
updated: 2026-12-26
code:
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPremiseTests.cs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleReflectTests.cs
  - scripts/test-rules.tsv
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Tests/Support/DeliveryMissionContent.cs
  - backend/EndlessBattle.Tests/Domain/Battle/NextHitTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterPhysicalStrikeTests.cs
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - admin/src/content/items/itemsOfEveryShape.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/EquipmentDropTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminOpenApiTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingStatChangeTests.cs
  - CLAUDE.md
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterMagicDrainTests.cs
  - DESIGN.md
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterSkillPartsTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminContentEndpoints.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - admin/src/content/skills/partSkills.ts
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - tools/content-sheet/src/testing/sampleContent.ts
  - admin/src/api/schema.ts
  - admin/src/content/skills/skillsOfEveryShape.ts
tests:
  - tools/content-sheet/src/cli.test.ts
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/jobTexts.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/ui/companions/HallPage.test.tsx
  - frontend/src/render/contentAssets.test.ts
  - frontend/src/game/honour.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - tools/content-sheet/src/contentFile.test.ts
-->