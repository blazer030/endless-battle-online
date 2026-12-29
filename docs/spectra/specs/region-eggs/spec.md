# region-eggs Specification

## Purpose

Region eggs are the only way to obtain a pet outside mission rewards. Each place drops its own egg, and an egg hatches only monsters that are met in that place, weighted by rarity, while monsters marked as not hatchable can be met but never owned.

## Requirements

### Requirement: Monsters carry a rarity and a hatchable flag

Every monster SHALL have a rarity, one of `Common`, `Uncommon`, `Rare` and `Legendary`, and a hatchable flag. A monster record in `monsters.json` SHALL be allowed to state `rarity` and `hatchable`; both SHALL be optional. When `rarity` is absent the monster SHALL be `Common` if its `encounterRate` is 0 and `Uncommon` otherwise. When `hatchable` is absent the monster SHALL be hatchable unless it has a `missionId`. A monster with a `missionId` (mission monsters and NPCs) SHALL NOT be hatchable, and loading content in which such a monster states `hatchable` true SHALL throw a `GameContentException` naming the monster. A `rarity` outside the four values SHALL also be rejected at load. Rarity and the hatchable flag SHALL NOT change which monsters are met, how often, or what they drop.

#### Scenario: Defaults follow the encounter rate

- **WHEN** content is loaded with the monsters of the example and none of them states `rarity` or `hatchable`
- **THEN** each monster has the rarity and hatchable flag of the example

##### Example: defaults

| encounterRate | missionId | npc | Rarity | Hatchable |
| --- | --- | --- | --- | --- |
| 0 | none | false | Common | true |
| 35 | none | false | Uncommon | true |
| 0 | mission-267 | false | Common | false |
| 0 | mission-133 | true | Common | false |

#### Scenario: Stated values win over the defaults

- **WHEN** a monster without a `missionId` and with `encounterRate` 0 states `rarity` "Legendary" and `hatchable` false
- **THEN** the loaded monster is Legendary and not hatchable

#### Scenario: A mission monster cannot be marked hatchable

- **WHEN** content has a monster with `missionId` "mission-267" and `hatchable` true
- **THEN** loading the content throws a `GameContentException` that names that monster

#### Scenario: Only the rare monsters state a rarity

- **WHEN** the official content is loaded
- **THEN** the monsters that state `rarity` are the rare monsters, one in each place and each `Rare`; every one of them has an id number of 1001 or above; no monster record states `hatchable`; every monster is hatchable and has an encounter row in one of the 21 places; and every monster that does not state `rarity` is Common or Uncommon


<!-- @trace
source: rule-specs-without-content
updated: 2026-12-26
code:
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - DESIGN.md
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/RefineTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
-->

---
### Requirement: Each place has one region egg

A region egg SHALL be a Consumable item with `consumable` "PetEgg" and an `eggPlaceId` naming the place whose monsters it hatches. An item with `consumable` "PetEgg" SHALL have an `eggPlaceId`, and no other item SHALL have one. Loading content SHALL throw a `GameContentException` naming the item when `eggPlaceId` is missing on a pet egg, is present on another item, names a place that is not in `world.json`, or names a place whose encounter rows hold no hatchable monster; and when two items name the same place. The official content SHALL hold exactly one region egg for each of the 21 places, with id `region-egg-<place id>`, the name of the place followed by `的蛋`, `amount` 1, `shopSellable` false and no `bound` flag. The official content SHALL NOT contain the item `pet-egg`. Inventory entries returned by the API SHALL carry `eggPlaceName`, the name of the egg's place, and null for every other item.

#### Scenario: The official eggs

- **WHEN** the official content is loaded
- **THEN** it holds the 21 items `region-egg-1` to `region-egg-21`, `region-egg-1` is named 中央平原的蛋 with `eggPlaceId` 1, `region-egg-20` is named 黑曜神廟的蛋 with `eggPlaceId` 20, and no item is named 寵物蛋

#### Scenario: Invalid egg content is rejected

- **WHEN** content is loaded with one of the faults of the example
- **THEN** loading throws a `GameContentException` that names the item

##### Example: faults

| Fault |
| --- |
| a PetEgg item without `eggPlaceId` |
| a Supply item with `eggPlaceId` 1 |
| a PetEgg item with `eggPlaceId` 99 when no place 99 exists |
| a PetEgg item for a place whose encounter rows hold only mission monsters |
| two PetEgg items with `eggPlaceId` 1 |

#### Scenario: The bag tells which place an egg belongs to

- **WHEN** a character holding 中央平原的蛋 and a small potion requests the inventory
- **THEN** the egg's entry has `eggPlaceName` 中央平原 and the potion's entry has `eggPlaceName` null


<!-- @trace
source: pet-region-eggs
updated: 2026-12-14
code:
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/ui/adventure/AdventureStage.tsx
  - admin/src/content/items/ItemFormModal.tsx
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterHatchCheck.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureCompanions.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - admin/src/content/monsters/MonsterListPage.tsx
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - admin/src/content/items/itemFormValues.ts
  - admin/src/content/items/ItemConverter.ts
  - admin/src/content/items/itemLabels.ts
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/ContentRecordBody.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Tests/Infrastructure/MonsterCodecTests.cs
  - backend/content/missions.json
  - docs/research/item-table.md
  - backend/openapi/EndlessBattle.Api.json
  - backend/content/items.json
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/db/dml/V000000036__remove_capture_items.sql
  - backend/EndlessBattle.Domain/Items/ConsumableKind.cs
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/content/monsters.json
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - frontend/src/game/bagText.ts
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Domain/Pets/EggHatching.cs
  - frontend/src/game/offlineSummary.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - backend/EndlessBattle.Tests/Support/WatchedAdventure.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/content/honour-shop.json
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - tools/content-sheet/src/tables.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - frontend/src/game/battlePlayback.ts
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Domain/Missions/MissionDefinition.cs
  - backend/content/world.json
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Domain/Content/MonsterRarity.cs
  - admin/src/content/items/ItemVo.ts
  - frontend/src/motion/timings.ts
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ItemEggPlaceCheck.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - docs/research/companion-table.md
  - docs/research/wog45/gaps.md
  - backend/content/encounters.json
  - frontend/src/game/battleEvents.ts
  - admin/src/content/monsters/rarity.ts
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Domain/Pets/EggHatchingTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/MonsterRarityConverter.cs
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Domain/Pets/PetCapture.cs
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - frontend/src/api/adventureData.ts
  - admin/src/content/monsters/MonsterVo.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
tests:
  - frontend/src/game/stageModel.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/bag.test.ts
  - frontend/src/test/fixtures.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - admin/src/content/monsters/MonsterListPage.test.tsx
  - frontend/src/ui/temple/TempleScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/inventory.test.ts
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/honour.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/rebirthData.test.ts
-->

---
### Requirement: A place drops only its own egg

Region eggs SHALL be obtained through the existing place drops: each place's `drops` in `world.json` SHALL hold its own region egg and no other place's egg, and no monster's `drops` SHALL hold a region egg. Loading content in which a place's or a monster's drops hold a region egg of a different place, or a monster's drops hold any region egg, SHALL throw a `GameContentException`. In the official content every place SHALL drop its egg with `dropRarity` 112, which the drop roll turns into a 1 in 100 chance for each fight the character wins. Place drops SHALL keep their existing rules for mercenaries, a full bag and the offline report. The global encounter list (place id 0) SHALL have no egg.

#### Scenario: Winning in a place can drop that place's egg

- **GIVEN** the character adventures in place 1 whose drops hold `region-egg-1` with `dropRarity` 112
- **WHEN** the character wins a fight and the place drop roll of 1 to 100 gives 1
- **THEN** the reward event's drops include `region-egg-1` and the bag gains one 中央平原的蛋

#### Scenario: The roll usually gives nothing

- **GIVEN** the same place
- **WHEN** the character wins a fight and the place drop roll gives 2
- **THEN** no egg is dropped

#### Scenario: Every official place drops its own egg

- **WHEN** the official content is loaded
- **THEN** for each of the 21 places the place drops hold exactly one region egg, its own, with `dropRarity` 112 and as the first entry; and no monster drops a region egg

#### Scenario: Another place's egg is rejected

- **WHEN** content has place 2 dropping `region-egg-1`
- **THEN** loading the content throws a `GameContentException`


<!-- @trace
source: rule-specs-without-content
updated: 2026-12-26
code:
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - DESIGN.md
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/RefineTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
-->

---
### Requirement: An egg hatches a monster of its place by rarity

Using a region egg from the bag SHALL create one pet whose species is chosen among the candidates of the egg's place: the distinct hatchable monsters of that place's encounter rows across all its sub places, in the order of their first row. The global encounter list (place id 0) SHALL NOT add candidates. The choice SHALL take two rolls in this order: first a rarity, among the rarities that at least one candidate has, with the weights Common 70, Uncommon 22, Rare 7 and Legendary 1 (a roll from 1 to the sum of the present weights, walked in the order Common, Uncommon, Rare, Legendary); then one monster among the candidates of that rarity, each equally likely. After the species, the pet's level SHALL be rolled as the `pets` requirement "A pet's level and starting intimacy are set when it is obtained" states (uniformly between the lowest `minimumLevel` and the highest `maximumLevel` of the encounter rows that list the species at the egg's place), then its personality, so the rolls of one hatching come in the order rarity, species, level, personality. The pet SHALL start with intimacy 0, the egg's `amount` SHALL NOT affect the pet (the field stays in the content and is ignored), and one egg SHALL be consumed. A monster that is not hatchable SHALL never be chosen. This rule SHALL be decided in the Domain.

#### Scenario: Rarity roll with two rarities present

- **GIVEN** an egg of a place whose candidates are the Common monsters 史萊姆 and 飛兔 and the Uncommon monster 毒蜂
- **WHEN** the rarity roll of 1 to 92 gives the value of the example
- **THEN** the chosen rarity matches the example

##### Example: rolls from 1 to 92

| Roll | Rarity |
| --- | --- |
| 1 | Common |
| 70 | Common |
| 71 | Uncommon |
| 92 | Uncommon |

#### Scenario: All four rarities present

- **GIVEN** an egg of a place that has candidates of all four rarities
- **WHEN** the rarity roll of 1 to 100 gives 93, and in another use gives 100
- **THEN** the first use picks among the Rare candidates and the second among the Legendary candidates

#### Scenario: Only monsters of the egg's place hatch

- **WHEN** 中央平原的蛋 is used 300 times with different random seeds
- **THEN** every hatched species has an encounter row in place 1 and none has a `missionId`

#### Scenario: A monster marked not hatchable never hatches

- **GIVEN** an egg of a place whose encounter rows hold 史萊姆 and a monster stated `hatchable` false
- **WHEN** the egg is used 100 times with different random seeds
- **THEN** every pet is 史萊姆

#### Scenario: The level is rolled after the species

- **GIVEN** an egg of a place whose only candidate is 史萊姆, listed there by encounter rows at levels 3–5 and 4–8, and an egg `amount` of 280
- **WHEN** the egg is used and the level roll of 3 to 8 gives 6
- **THEN** the pet is a 史萊姆 of level 6 with intimacy 0, the rolls were taken in the order rarity, species, level, personality, and the pet's abilities are the same as with an egg `amount` of 1

#### Scenario: The egg is consumed and the pet goes to the stable

- **WHEN** a character with 1 pet and 2 中央平原的蛋 uses one
- **THEN** the character has 2 pets, the new pet is stored (not carried), and 1 egg is left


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
### Requirement: A full stable refuses hatching

Using a region egg while the character already has the maximum number of pets SHALL be refused with HTTP 400 and `PETS_FULL`, SHALL consume no egg and SHALL use no random roll.

#### Scenario: A full stable

- **WHEN** a character with 10 pets uses a region egg
- **THEN** the response is 400 with `PETS_FULL`, the egg count is unchanged and the character still has 10 pets


<!-- @trace
source: pet-raising
updated: 2026-12-22
code:
  - backend/content/monsters.json
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MageExistingPartsTests.cs
  - backend/EndlessBattle.Domain/Pets/EggHatching.cs
  - admin/src/content/items/ItemVo.ts
  - backend/EndlessBattle.Domain/Pets/PetBonuses.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingRoundsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPremiseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterTargetTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureCompanions.cs
  - backend/EndlessBattle.Tests/Support/ElementRolls.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/FighterPartsBesideOthersTests.cs
  - backend/EndlessBattle.Tests/Application/PetServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEntryRateTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyRestoreOverTimeTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - frontend/src/render/contentAssets.ts
  - admin/src/content/monsters/MonsterListPage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/db/dml/V000000040__remove_old_poison_skill.sql
  - backend/EndlessBattle.Domain/Missions/MissionRewards.cs
  - backend/EndlessBattle.Infrastructure/Persistence/PetRepository.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentUpdateTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetStatChangeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetFallClearsEffectsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleReflectTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - README.md
  - admin/src/content/items/itemLabels.ts
  - backend/EndlessBattle.Domain/Pets/PetOwnerLimits.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Domain/Missions/MissionDefinition.cs
  - frontend/src/game/honour.ts
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Tests/Domain/Battle/RandomElementTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleArmorSubstitutionTests.cs
  - frontend/src/game/battleLog.ts
  - frontend/src/game/jobPages.ts
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEntryEffectTests.cs
  - frontend/src/api/adventureData.ts
  - admin/src/content/shared/elements.ts
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageCapTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/PetRepositoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - admin/src/content/monsters/rarity.ts
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - admin/src/content/items/itemFormValues.ts
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterHatchCheck.cs
  - backend/EndlessBattle.Domain/Items/ConsumableKind.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsForMonstersTests.cs
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - frontend/src/ui/adventure/useStageMarks.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetCareTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Domain/Pets/PetRules.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Application/SkillPreviewTextTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Support/TestPets.cs
  - backend/db/ddl/V000000037__add_pet_level_and_wins.sql
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - frontend/src/ui/companions/testing.ts
  - backend/content/skills.json
  - backend/EndlessBattle.Domain/Pets/PetEntryChance.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageToSkillPointsTests.cs
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetConditionTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ItemEggPlaceCheck.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Domain/Battle/BattlePet.cs
  - backend/EndlessBattle.Tests/Support/WatchedAdventure.cs
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyCleanseTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleEventTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleTimingTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsEdgeTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/db/dml/V000000038__delete_pets_of_old_model.sql
  - frontend/src/game/missions.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/content/monster-skills.json
  - backend/EndlessBattle.Tests/Infrastructure/MonsterCodecTests.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Domain/Pets/CarriedPet.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetVigorTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleExecuteTests.cs
  - frontend/src/game/companions.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/db/ddl/V000000041__add_pet_growth_columns.sql
  - frontend/src/api/inventoryData.ts
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - backend/content/encounters.json
  - admin/src/content/items/ItemFormModal.tsx
  - backend/EndlessBattle.Tests/Infrastructure/CompanionRepositoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetAlwaysActsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - frontend/src/ui/character/JobRowButton.tsx
  - tools/content-sheet/src/tables.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PetRestoreTests.cs
  - frontend/src/game/adventureScreen.ts
  - backend/EndlessBattle.Domain/Battle/CombatSide.cs
  - backend/content/missions.json
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsBesideOthersTests.cs
  - frontend/src/game/offlineSummary.ts
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsBesideOthersTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - frontend/src/ui/adventure/DamageNumbers.tsx
  - backend/EndlessBattle.Tests/Domain/Pets/PetBonusesTests.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Pets/PetCapture.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPartsForMonstersTests.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleGuaranteedStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PetEntryBattleTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - docs/research/companion-table.md
  - backend/EndlessBattle.Tests/Domain/Pets/PetGrowthTests.cs
  - admin/src/content/skills/SkillConditionCostFields.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/FighterExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ShortenCooldownTests.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/EggHatchingTests.cs
  - backend/EndlessBattle.Domain/Pets/PetBattle.cs
  - backend/EndlessBattle.Domain/Pets/PetGrowth.cs
  - frontend/src/ui/town/TownScreen.tsx
  - docs/research/item-table.md
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbilitiesTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/ContentRecordBody.cs
  - backend/EndlessBattle.Domain/Pets/PetCare.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyRestoreTests.cs
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPartsBesideOthersTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/MonsterRarityConverter.cs
  - frontend/src/game/jobTexts.ts
  - admin/src/content/skills/SkillStrikeFields.tsx
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - frontend/src/ui/companions/AbsorbConfirmPopup.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/StackingStatChangeTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterLandingTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/api/companionData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - backend/content/job-skills.json
  - frontend/src/ui/adventure/AdventureStage.css
  - backend/EndlessBattle.Domain/Pets/PetAbilities.cs
  - backend/EndlessBattle.Domain/Pets/PetVigor.cs
  - frontend/src/ui/companions/CompanionsScreen.css
  - backend/EndlessBattle.Tests/Domain/Battle/TrueDamageShareTests.cs
  - frontend/src/ui/character/JobChangedPopup.tsx
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - frontend/src/game/pets.ts
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveSettlementTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPremiseTests.cs
  - frontend/src/ui/character/JobDetail.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - frontend/src/ui/companions/StablePage.tsx
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsScopeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetAssistTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OpponentHitPointsMultiplierTests.cs
  - backend/content/world.json
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleElementTests.cs
  - backend/content/items.json
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - frontend/src/game/battlePlayback.ts
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - admin/src/content/monsters/MonsterVo.ts
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Pets/Pet.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/adventure/AdventureStage.tsx
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbsorbTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillPointsBelowConditionTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetEntryChanceTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/db/ddl/V000000039__drop_pet_ability_columns.sql
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterPet.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - admin/src/content/items/ItemConverter.ts
  - docs/research/wog45/gaps.md
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Tests/Support/TestAttacks.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - frontend/src/motion/timings.ts
  - backend/content/honour-shop.json
  - backend/EndlessBattle.Domain/Content/MonsterRarity.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyConditionTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetStrikeTests.cs
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/NextHitTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Application/Admin/Content/SkillPartsCheck.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - backend/db/dml/V000000036__remove_capture_items.sql
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
tests:
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/api/companionData.test.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/missions.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/companions/StablePage.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/jobPages.test.ts
  - admin/src/content/skills/SkillConditionCost.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/game/honour.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/pets.test.ts
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/api/skillData.test.ts
  - frontend/src/game/companions.test.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/game/jobBonus.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - admin/src/test/skillTestPage.tsx
  - frontend/src/game/stageModel.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/ui/App.test.tsx
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/game/characterScreen.test.ts
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/ui/companions/CompanionsScreen.test.tsx
  - admin/src/content/skills/SkillConverter.test.ts
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/api/inventoryData.test.ts
  - admin/src/content/monsters/MonsterListPage.test.tsx
  - frontend/src/ui/temple/TempleScreen.test.tsx
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - tools/content-sheet/src/cli.test.ts
-->

---
### Requirement: Pets are not captured in battle

Winning a fight SHALL NOT create a pet and SHALL NOT use a random roll for capturing, whatever potions the character has chosen and whether or not a pet is carried. The consumable kind `Capture` SHALL NOT exist: content with an item of that kind SHALL be rejected at load. Pets SHALL be obtained only by hatching a region egg or as a mission reward.

#### Scenario: A win rolls no capture

- **GIVEN** two characters in the same state and the same random seed, one with a chosen potion in the bag and one with no potion, neither carrying a pet
- **WHEN** each wins the same fight
- **THEN** both use the same number of random rolls after the reward, and neither gains a pet

#### Scenario: Capture items are rejected

- **WHEN** content has an item with `consumable` "Capture"
- **THEN** loading the content throws a `GameContentException`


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
### Requirement: Removed capture items leave the saves

A migration SHALL delete from every character's supply slot and bag the items that this change removes from the content: `item-258`, `item-1837`, `item-2236` and `pet-egg`. Nothing SHALL be given in exchange. Other bag items, other equipment slots, pets and mission records SHALL be unchanged, and the migration SHALL use only `DELETE` statements.

#### Scenario: A character holding removed items

- **GIVEN** a character with 5 `item-258` in the supply slot, 3 `pet-egg` and 10 small potions in the bag, and a sword equipped
- **WHEN** the migration runs and the character requests the inventory
- **THEN** the request succeeds, the supply slot is empty, the bag lists the 10 small potions and no `item-258` or `pet-egg`, and the sword is still equipped

<!-- @trace
source: pet-region-eggs
updated: 2026-12-14
code:
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/ui/adventure/AdventureStage.tsx
  - admin/src/content/items/ItemFormModal.tsx
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterHatchCheck.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureCompanions.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - admin/src/content/monsters/MonsterListPage.tsx
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - admin/src/content/items/itemFormValues.ts
  - admin/src/content/items/ItemConverter.ts
  - admin/src/content/items/itemLabels.ts
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/ContentRecordBody.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Tests/Infrastructure/MonsterCodecTests.cs
  - backend/content/missions.json
  - docs/research/item-table.md
  - backend/openapi/EndlessBattle.Api.json
  - backend/content/items.json
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/db/dml/V000000036__remove_capture_items.sql
  - backend/EndlessBattle.Domain/Items/ConsumableKind.cs
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/content/monsters.json
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - frontend/src/game/bagText.ts
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Domain/Pets/EggHatching.cs
  - frontend/src/game/offlineSummary.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - backend/EndlessBattle.Tests/Support/WatchedAdventure.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/content/honour-shop.json
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - tools/content-sheet/src/tables.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - frontend/src/game/battlePlayback.ts
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Domain/Missions/MissionDefinition.cs
  - backend/content/world.json
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Domain/Content/MonsterRarity.cs
  - admin/src/content/items/ItemVo.ts
  - frontend/src/motion/timings.ts
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ItemEggPlaceCheck.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - docs/research/companion-table.md
  - docs/research/wog45/gaps.md
  - backend/content/encounters.json
  - frontend/src/game/battleEvents.ts
  - admin/src/content/monsters/rarity.ts
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Domain/Pets/EggHatchingTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/MonsterRarityConverter.cs
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Domain/Pets/PetCapture.cs
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - frontend/src/api/adventureData.ts
  - admin/src/content/monsters/MonsterVo.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
tests:
  - frontend/src/game/stageModel.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/bag.test.ts
  - frontend/src/test/fixtures.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - admin/src/content/monsters/MonsterListPage.test.tsx
  - frontend/src/ui/temple/TempleScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/inventory.test.ts
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/honour.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/rebirthData.test.ts
-->

---
### Requirement: Hatching reports the pet

The response of a successful `POST /api/inventory/use` SHALL carry `hatchedPet`: null unless the item used was a region egg, and otherwise the pet that hatched, with `monsterId`, `name`, `level` and `personality` exactly as the pet was stored, and `rarity`, the rarity of its species. The response SHALL NOT carry `petName`; `hatchedPet.name` replaces it. The fields SHALL be read from the pet the use created, in the Application layer; the endpoint SHALL only map them.

#### Scenario: An egg reports what hatched

- **GIVEN** a region egg whose place has only the Uncommon monster 草原狼 (`monster-3`) at levels 4 to 4
- **WHEN** the player uses the egg
- **THEN** the response's `hatchedPet` has `monsterId` `monster-3`, `name` 草原狼, `level` 4, `rarity` `Uncommon` and the personality stored for the new pet, and the response has no `petName`

#### Scenario: Other items report no pet

- **WHEN** the player uses an experience capsule
- **THEN** the response's `hatchedPet` is null

<!-- @trace
source: bag-talk-screen
updated: 2026-12-28
code:
  - frontend/src/game/inventory.ts
  - frontend/src/ui/bag/PickListPanel.tsx
  - frontend/src/ui/kit/Button.tsx
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/bag/useScrollHints.ts
  - frontend/src/ui/bag/GainedShowcase.tsx
  - frontend/src/ui/bag/LevelUpCard.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/ui/bag/InactiveEquipmentCard.tsx
  - frontend/src/game/bagStats.ts
  - frontend/src/ui/bag/BatchSaleBar.tsx
  - frontend/src/ui/bag/SortSlip.tsx
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/BatchBar.tsx
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/StatsPanel.tsx
  - frontend/src/ui/kit/StatLines.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - docs/art/prompts/demo/PetEggs.md
  - frontend/src/ui/kit/StatLines.stories.tsx
  - frontend/src/game/bagCard.ts
  - frontend/src/ui/bag/DetailActions.tsx
  - frontend/src/game/inactiveConfirm.ts
  - frontend/src/ui/kit/RoundButton.tsx
  - frontend/src/ui/bag/BagTalkLayer.tsx
  - frontend/src/ui/bag/ExpansionCard.css
  - frontend/src/ui/kit/StatTag.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/game/equipmentStats.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/bag/EquipmentPage.tsx
  - frontend/src/ui/bag/CardSection.tsx
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/ui/bag/BagPage.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/shop/shopScreenTesting.tsx
  - frontend/src/ui/kit/RoundButton.stories.tsx
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/bag/SortButton.tsx
  - frontend/src/ui/ContentImage.tsx
  - frontend/src/ui/bag/Difference.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/ui/bag/BagItemPicture.tsx
  - frontend/src/ui/bag/ExpansionCard.tsx
  - frontend/src/ui/bag/CategoryTabs.tsx
  - frontend/src/ui/bag/BagDialog.tsx
  - frontend/src/assets/shop/item-frame.webp
  - frontend/src/ui/bag/EquipmentStats.tsx
  - frontend/src/ui/bag/bagScreenTesting.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/items/ItemTags.tsx
  - frontend/src/ui/bag/BatchCell.tsx
  - frontend/src/ui/bag/ItemCard.tsx
  - frontend/src/assets/content-manifest.json
  - frontend/src/ui/bag/testing.ts
  - frontend/src/assets/bag/tag.webp
  - frontend/src/ui/kit/PictureFrame.tsx
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/api/inventoryData.ts
  - docs/art/README.md
  - docs/art/prompts/demo/README.md
  - frontend/src/game/bagPlaces.ts
  - frontend/src/ui/bag/BagCell.tsx
  - frontend/src/assets/bag/tray-wood.webp
  - frontend/src/game/bagTalk.ts
  - frontend/src/ui/bag/SaleDialog.tsx
  - frontend/src/game/bag.ts
  - frontend/src/ui/bag/ChestResultPopup.tsx
  - frontend/src/ui/bag/GainedShowcase.css
  - frontend/src/ui/bag/BagGrid.tsx
  - frontend/src/ui/bag/BatchSaleCard.tsx
  - frontend/src/ui/bag/BatchSaleDialog.tsx
  - frontend/src/ui/bag/characterReads.ts
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/bag/CardRow.tsx
  - frontend/src/ui/bag/SaleCard.tsx
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/bag/ExpansionDialog.tsx
  - frontend/src/ui/kit/classes.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/api/schema.ts
  - frontend/src/ui/bag/BagScreen.css
tests:
  - frontend/src/ui/bag/BagInactiveMarks.test.tsx
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/ui/bag/characterReads.test.ts
  - frontend/src/ui/bag/BagBatchSale.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/bag/BagUse.test.tsx
  - frontend/src/ui/bag/useScrollHints.test.tsx
  - frontend/src/game/buffs.test.ts
  - frontend/src/game/bagPlaces.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/kit/StatLines.test.tsx
  - frontend/src/ui/bag/BagItemCard.test.tsx
  - frontend/src/game/forgeEquipment.test.ts
  - frontend/src/ui/kit/Button.test.tsx
  - frontend/src/ui/bag/BagEquipment.test.tsx
  - frontend/src/ui/bag/PickListPanel.test.tsx
  - frontend/src/test/talkScreen.tsx
  - frontend/src/ui/bag/BagInactiveConfirm.test.tsx
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/test/apiDto.ts
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/ui/bag/BagPage.test.tsx
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/bag/BagExpansion.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/shop/ShopGoods.test.tsx
  - frontend/src/game/bagCard.test.ts
-->