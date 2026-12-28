# battle-pacing Specification

## Purpose

How long a fight and the pauses around it take: each action in a fight, the delay after an encounter, and the time between fights, for both live play and offline settlement.

## Requirements

### Requirement: Actions in a fight happen one after another

Within one fight the encounter event SHALL be at second 0 and the first round SHALL begin 1 second later. From then on every action SHALL take 0.5 seconds: an action's event time SHALL be the end of the previous action, across round boundaries as well, so a round with more actions lasts longer. A round event SHALL carry the time at which its round begins and SHALL take no time.

Each of these SHALL be one action: a supply potion drunk at the start of a round; a successful escape; every skill event of the support phase or of the end of the round, for either side; the skill event of an attack skill, recorded just before the attack it is used for; every damage-over-time skill event, recorded at the start of a round; one attack, whether it lands one hit or several, and an attack lost to a stun; a pet entering the field. A pet's skill events and attacks SHALL be actions on the same terms as the player's and the monster's.

The hits of a multi-hit attack SHALL be spread evenly within its 0.5 seconds, the first at the start of the action.

These SHALL take no time and SHALL carry the time of the action they follow: a skill event triggered by a hit, the pet-defeat event, and the defeat event. A pet-idle event SHALL take no time, whether the pet failed its vigor roll or was already stunned, and SHALL carry the time at which the next action begins. A pet's attack lost to a stun SHALL be one action, as the player's and the monster's is. A damage-over-time skill event SHALL be one action whichever combatant takes the damage. A timeout event SHALL carry the time at which the last action ends.

#### Scenario: Actions of two rounds

- **WHEN** the pet enters in round 1 and passes its vigor roll in round 2, and in each round the player casts one skill before attacking, the player strikes first, the pet strikes after the player and the monster strikes last, and nobody falls in the first round
- **THEN** the event times are as listed

##### Example: event times

| Event | Seconds |
| --- | --- |
| encounter | 0 |
| round 1 | 1.0 |
| pet enter | 1.0 |
| player skill | 1.5 |
| player attack | 2.0 |
| pet attack | 2.5 |
| monster attack | 3.0 |
| round 2 | 3.5 |
| player skill | 3.5 |
| player attack | 4.0 |
| pet attack | 4.5 |

#### Scenario: The monster falls to the first hit

- **WHEN** the player strikes first in round 1 and that hit defeats the monster
- **THEN** the attack and the defeat are at second 1.0, the monster never attacks, and the fight lasts 1.5 seconds

#### Scenario: A multi-hit attack

- **WHEN** the player's attack has three hits and strikes first at second 1.0
- **THEN** the three hits are spread evenly within that action, at 1.0, 1.167 and 1.333 (rounded to three decimals), and the monster's attack is at 1.5

#### Scenario: A hit-triggered skill takes no time

- **WHEN** the player's physical hit at second 1.5 triggers a skill
- **THEN** that skill event is at 1.5 and the next action is at 2.0

#### Scenario: An attack skill and its attack are two actions

- **WHEN** the player strikes first at second 1.0 with an attack skill and no support skill was cast
- **THEN** the skill event is at 1.0, the player's attack at 1.5 and the monster's attack at 2.0

#### Scenario: Damage over time at the start of a round

- **WHEN** round 2 begins at second 3.0 with one damage-over-time effect on the monster and the player then casts one support skill
- **THEN** the damage-over-time event is at 3.0 and the support skill event at 3.5

#### Scenario: A skipped pet takes no time

- **WHEN** round 2 begins at second 3.5, the pet's vigor roll fails and the player then casts one support skill
- **THEN** the pet-idle event and the support skill event are both at 3.5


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
### Requirement: Time between fights

During adventure settlement a fight SHALL occupy the time from its encounter to the end of its last action. When the character's state after the fight, with rewards and level-ups applied, meets the automatic rest conditions, the rest SHALL begin at the end of the fight and SHALL be settled together with that fight, including when the fight ends after the time available to the settlement; otherwise a wait of 5 seconds SHALL begin at the end of the fight. An NPC encounter SHALL be followed by the same wait of 5 seconds. The next encounter SHALL NOT begin before that wait has passed; when it begins is given by "Idle waits are one and a half times as long". Reward, level-up, mission and capture events SHALL carry the time of the fight's last battle event.

#### Scenario: The wait after a one-hit fight

- **WHEN** a fight that starts at second 0 ends with the first hit at second 1.0 and the character does not need to rest
- **THEN** the wait begins at second 1.5, and the next encounter can begin from second 6.5 while watching and begins at second 9.0 in idle time

#### Scenario: A stand-off

- **WHEN** a fight reaches 40 rounds with one player attack and one monster attack in every round and no other action, and the character does not need to rest
- **THEN** the timeout event is at second 41 and the next encounter can begin from second 46

#### Scenario: A defeated character rests at once

- **WHEN** the character falls in a fight that ends at second 3.0
- **THEN** the rest event is at second 3.0 with a wait of 20 seconds, and the next encounter can begin from second 23.0

#### Scenario: A rest after a won fight replaces the interval

- **WHEN** the character wins a fight that ends at second 3.0 with HP below the rest threshold
- **THEN** the rest event is at second 3.0 with a wait of 10 seconds, and the next encounter can begin from second 13.0

#### Scenario: A lost fight that runs past the time available

- **WHEN** idle time is settled up to second 10, an idle fight starts at second 8 and the character falls in it at second 12
- **THEN** the same settlement settles the rest that begins at second 12, the stored wait is that rest, and the settled time is second 32


<!-- @trace
source: adventure-entry-without-replay
updated: 2026-12-10
code:
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureWait.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/battlePlayback.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Domain/Characters/CharacterFactory.cs
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - backend/db/ddl/V000000032__add_character_awaiting_first_entry.sql
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Support/ApiClientExtensions.cs
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - backend/EndlessBattle.Tests/Support/SequentialSeedRandomFactory.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Domain/Battle/BattleTiming.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Domain/Adventure/SavedWait.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Tests/Support/WatchedAdventure.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Application/Skills/SkillService.cs
  - frontend/src/ui/useAdventureLoop.ts
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - README.md
tests:
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
-->

---
### Requirement: The wait before the next fight is reported

Whenever settlement applies the wait between fights it SHALL produce an interval event carrying the time the wait begins and a wait of 5 seconds: the end of the fight, or the time of the NPC encounter. No interval event SHALL be produced when a rest begins at the end of the fight. An interval event SHALL be kept in or left out of the reported events together with the encounter it follows, and the interval or rest that closes the encounter a request opened SHALL be the last event of that response.

#### Scenario: Interval after a won fight

- **WHEN** an advance opens a fight that ends at second 1.5 and the character does not need to rest
- **THEN** the last event of the response is an interval event at second 1.5 with a wait of 5 seconds

#### Scenario: No interval before a rest

- **WHEN** the character falls in a fight
- **THEN** the events contain the rest event and no interval event for that fight

#### Scenario: Interval after an NPC encounter

- **WHEN** an advance opens an NPC encounter
- **THEN** the events contain the NPC encounter at second 0 and an interval event at second 0 with a wait of 5 seconds


<!-- @trace
source: adventure-entry-without-replay
updated: 2026-12-10
code:
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureWait.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/battlePlayback.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Domain/Characters/CharacterFactory.cs
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - backend/db/ddl/V000000032__add_character_awaiting_first_entry.sql
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Support/ApiClientExtensions.cs
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - backend/EndlessBattle.Tests/Support/SequentialSeedRandomFactory.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Domain/Battle/BattleTiming.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Domain/Adventure/SavedWait.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Tests/Support/WatchedAdventure.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Application/Skills/SkillService.cs
  - frontend/src/ui/useAdventureLoop.ts
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - README.md
tests:
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
-->

---
### Requirement: The adventure screen plays one action at a time

On the adventure screen every action's animation SHALL begin when its event is played. The hero's and the monster's strikes SHALL land 225 milliseconds after their attack events, and the reaction of the one being struck and the damage numbers of that strike SHALL begin at that moment. The hero's and the monster's skill poses, the skill name over the caster, the 暈眩 plate and the glow of the cast skill's seal SHALL last 0.5 seconds. The later hits of a multi-hit strike and the attacker's return to its standing place SHALL be allowed to run past the 0.5 seconds of the action; the next action's animation SHALL begin at its own event and replace whatever its combatant was still playing. After a monster appears, nothing SHALL hit it or be hit by it for 1 second.

#### Scenario: A monster defeated by the first hit is seen first

- **WHEN** an encounter is played and its first hit, 1 second later, defeats the monster
- **THEN** the monster and its name plate are shown for that second before the hit, and only then does the monster play its defeat

#### Scenario: The strike lands inside its action

- **WHEN** the hero's single attack event is played at second 2.0 and the monster's attack event at second 2.5
- **THEN** the hero's strike lands at 2.225 and the monster's at 2.725

#### Scenario: The next action replaces a return still playing

- **WHEN** the hero's three-hit strike is played at seconds 2.0, 2.167 and 2.333 and the monster's attack event at 2.5 hits the hero
- **THEN** the hero's last swing lands at 2.558, and from 2.725 the hero shows its hit frame whether or not its return had finished

---
### Requirement: A move keeps the wait in view

The response of a successful move (`PUT /api/world/location`) SHALL report the wait the character is still in: the seconds left until the next encounter can begin (0 when there is none), and, when the settlement done by the move itself ended in an interval or a rest, that event. Moving SHALL NOT shorten or restart the wait. Every rest event SHALL say whether the character was defeated when the rest began, and the adventure screen SHALL take the defeat wording of the rest plate from that value, not from an earlier event.

After a successful move the adventure screen SHALL keep the wait while seconds are left, taking the wait event reported by the move, or, when the move reports none, the last interval or rest event the screen had received before the move (whether already played or still queued). When that event is a rest, the screen SHALL show its rest plate counting down from the seconds left reported by the move, with the bed in the hero's place whether or not the rest follows a defeat (see the `adventure-screen` capability's "A resting hero is shown as a bed"). When it is an interval, or when neither is known, the stage SHALL show the 「下一場」 plate counting down from the seconds left reported by the move, and the hero marches. When no seconds are left the stage SHALL show no plate. When the seconds left after a move run out, the screen SHALL request an advance at once instead of waiting for the next polling interval, and neither plate SHALL count below 1.

#### Scenario: Moving while resting after a defeat

- **WHEN** the hero falls, the rest plate has counted down from 20 to 12, and the player moves to another place successfully
- **THEN** the move response reports 12 seconds left, the stage shows the new location with no monster, the bed is shown in the hero's place, and the rest plate continues from 12

#### Scenario: Moving while waiting for the next fight

- **WHEN** 3 seconds of an interval are left and the player moves to another place successfully
- **THEN** the new location shows the 「下一場」 plate counting down from 3, the hero marches, and an advance is sent when those 3 seconds end

#### Scenario: The move itself settles a lost fight

- **WHEN** the move settles a fight the screen never received, the character falls in it, and that fight and its rest end 22 seconds after the move
- **THEN** the move response reports 22 seconds left together with that rest event, and the stage shows the bed and the rest plate "倒下了" counting down from 22

#### Scenario: The next fight follows the countdown after a move

- **WHEN** the player moves with 12 seconds of a rest left and the next polling interval is 9 seconds after those 12 seconds end
- **THEN** an advance is sent when the 12 seconds end, the next encounter is played from that response, and the rest plate never shows 0

#### Scenario: A rest event says whether it follows a defeat

- **WHEN** one rest begins with the character at 0 HP and another begins after a won fight with HP below the rest threshold
- **THEN** the first rest event is marked as defeated and the second is not

#### Scenario: Moving with no wait left

- **WHEN** the player moves and the move response reports 0 seconds left
- **THEN** the stage shows no plate until the next encounter


<!-- @trace
source: next-fight-countdown
updated: 2026-12-28
code:
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - tools/assets/src/cli.ts
  - frontend/src/game/stageModel.ts
  - frontend/src/assets/adventure/march-central-plain-far.webp
  - docs/art/README.md
  - tools/assets/src/missing.ts
  - tools/assets/src/preview.ts
  - tools/assets/src/process.ts
  - frontend/src/assets/adventure/march-central-plain-ground.webp
  - frontend/src/assets/content-manifest.json
  - frontend/src/game/battlePlayback.ts
  - frontend/src/render/contentAssets.ts
  - frontend/src/ui/adventure/AdventureStage.css
  - tools/assets/src/marchBackground.ts
  - frontend/src/ui/adventure/AdventureStage.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/render/marchLayers.ts
  - frontend/src/ui/adventure/MarchBackground.tsx
  - frontend/src/assets/adventure/march-central-plain-mid.webp
tests:
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/render/marchLayers.test.ts
  - frontend/src/ui/adventure/MarchBackground.test.tsx
  - tools/assets/src/cli.test.ts
  - tools/assets/src/marchBackground.test.ts
-->

---
### Requirement: The wait in progress is remembered and reported on every settlement

Whenever a settlement advances the character's settled time, the game SHALL store with the character the wait that closes that settlement: the last interval or rest of the whole settled period, including one that is not among the reported events, with what is needed to show it again (for a rest, whether the character was defeated and the other values the rest plate shows). A settlement in which no time has passed SHALL leave the stored wait unchanged.

The responses of `POST /api/adventure/advance` and `POST /api/adventure/offline` SHALL report `waitSecondsLeft`, the seconds until the next encounter can begin (0 when there is none), and `waitEvent`: the interval or rest that closes the events of this response, or, when this response has none, the stored wait. The response of `PUT /api/world/location` SHALL report the stored wait in the same way when the move itself settled no interval or rest. `waitEvent` SHALL be null when no seconds are left, and when no wait is stored or the stored wait cannot be read; that SHALL NOT be an error.

#### Scenario: Entering during a rest after a defeat

- **WHEN** a settlement ends with the character defeated and resting for 20 seconds, and 8 seconds later `POST /api/adventure/offline` is called
- **THEN** the response has no events, `waitSecondsLeft` is 12 and `waitEvent` is that rest event marked as defeated

#### Scenario: Advancing during the wait between fights

- **WHEN** a settlement ends with an interval of 5 seconds and 2 seconds later `POST /api/adventure/advance` is called
- **THEN** the response has no events, `waitSecondsLeft` is 3 and `waitEvent` is that interval event

#### Scenario: The closing wait is outside the reported events

- **WHEN** a settlement of 2 hours ends with a rest whose event is not among the reported events
- **THEN** the stored wait is that rest

#### Scenario: Moving during a wait with nothing new to settle

- **WHEN** the character is 12 seconds from the end of a rest after a defeat and moves, and the move settles no new event
- **THEN** the move response reports 12 seconds left and that rest event

#### Scenario: No wait left

- **WHEN** `POST /api/adventure/advance` is called after the stored wait has ended and the response carries no events
- **THEN** `waitSecondsLeft` is 0 and `waitEvent` is null

#### Scenario: A character from before this change

- **WHEN** a character with no stored wait is 3 seconds from its settled time and `POST /api/adventure/advance` is called
- **THEN** `waitSecondsLeft` is 3 and `waitEvent` is null


<!-- @trace
source: adventure-wrap-up
updated: 2026-12-05
code:
  - docs/art/prompts/demo/AssetsJArt.md
  - docs/art/prompts/demo/AssetsJSpare.md
  - docs/art/prompts/demo/AssetsJ.md
-->

---
### Requirement: The adventure screen resumes a wait it did not see begin

When a response to the adventure screen's settlement on entry, on returning to the foreground or on polling carries no events and reports seconds left, the screen SHALL show the wait as it does after a move: when the reported wait event is a rest, its rest plate counting down from the seconds left and never below 1, with the bed in the hero's place; when it is an interval or none is reported, the 「下一場」 plate counting down from the seconds left and never below 1, with the hero marching. A summary line or a mercenary report carried by the same response SHALL be written to the log and SHALL NOT keep the wait from being shown. When those seconds run out the screen SHALL request an advance at once. A response that carries events SHALL be played as before, regardless of these fields.

#### Scenario: Returning to the adventure while resting after a defeat

- **WHEN** the hero falls, the player goes back to town and enters the adventure screen again with 12 seconds of the rest left
- **THEN** the stage shows the bed and the rest plate "倒下了" counting down from 12, and an advance is sent when it ends

#### Scenario: Returning while waiting for the next fight

- **WHEN** the adventure screen is entered with 3 seconds of an interval left
- **THEN** the 「下一場」 plate counts down from 3, the hero marches, and an advance is sent when those 3 seconds end

#### Scenario: A response with events ignores the reported wait

- **WHEN** a response carries an encounter and its fight together with seconds left
- **THEN** the events are played in order and no plate is shown before they call for one

#### Scenario: Entering with only a summary to show

- **WHEN** the adventure screen is entered after 5 minutes away, and the response carries no events, a summary of 30 fights and 4 seconds left of an interval
- **THEN** the log gains the summary line, the 「下一場」 plate counts down from 4, and an advance is sent when those 4 seconds end

#### Scenario: Entering while an idle battle is under way

- **WHEN** the adventure screen is entered while the last idle battle has 3 seconds to go before its interval of 5 seconds
- **THEN** no part of that battle is played, the 「下一場」 plate counts down from 8, and an advance is sent when those 8 seconds end


<!-- @trace
source: next-fight-countdown
updated: 2026-12-28
code:
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - tools/assets/src/cli.ts
  - frontend/src/game/stageModel.ts
  - frontend/src/assets/adventure/march-central-plain-far.webp
  - docs/art/README.md
  - tools/assets/src/missing.ts
  - tools/assets/src/preview.ts
  - tools/assets/src/process.ts
  - frontend/src/assets/adventure/march-central-plain-ground.webp
  - frontend/src/assets/content-manifest.json
  - frontend/src/game/battlePlayback.ts
  - frontend/src/render/contentAssets.ts
  - frontend/src/ui/adventure/AdventureStage.css
  - tools/assets/src/marchBackground.ts
  - frontend/src/ui/adventure/AdventureStage.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/render/marchLayers.ts
  - frontend/src/ui/adventure/MarchBackground.tsx
  - frontend/src/assets/adventure/march-central-plain-mid.webp
tests:
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/render/marchLayers.test.ts
  - frontend/src/ui/adventure/MarchBackground.test.tsx
  - tools/assets/src/cli.test.ts
  - tools/assets/src/marchBackground.test.ts
-->

---
### Requirement: Idle waits are one and a half times as long

Every wait of the adventure — the 5 seconds between fights, the 10 seconds of a rest and the 20 seconds of a rest after a defeat — SHALL be measured from the moment it begins. While the player is watching (see `adventure-catch-up` "Advance simulates the elapsed time"), the next encounter can begin once the wait's watched length has passed. In idle time the next encounter SHALL begin when one and a half times that length has passed: 7.5, 15 and 30 seconds. The multiplier SHALL be one constant shared by the three waits. Interval events, rest events, the stored wait and `waitSecondsLeft` SHALL always use the watched length. Changing between watching and idle time during a wait SHALL NOT restart or stretch it, and no encounter SHALL ever begin before the wait's watched length has passed. Mercenary fights SHALL keep their own timing.

#### Scenario: Waits by pace

- **WHEN** a wait begins and no request arrives, and when an advance arrives as soon as it can
- **THEN** the next encounter begins as listed

##### Example: when the next encounter begins after a wait that begins at second 3

| Wait | Watched: earliest advance that opens an encounter | Idle: the server begins the next encounter |
| --- | --- | --- |
| between fights (5) | second 8 | second 10.5 |
| rest (10) | second 13 | second 18 |
| rest after a defeat (20) | second 23 | second 33 |

#### Scenario: Entering during an idle wait

- **WHEN** a character that fell at second 3 enters the adventure at second 11, at second 27 and at second 40
- **THEN** at second 11 the response reports 12 seconds left; at second 27 it reports none and the next advance opens an encounter; at second 40 an idle encounter that began at second 33 has been settled

#### Scenario: Leaving during a watched wait

- **WHEN** a rest of 10 seconds begins at second 3 while the player is watching, and no request arrives after second 8
- **THEN** the next encounter begins at second 18

#### Scenario: Idle time fights less often

- **WHEN** a character who defeats every monster with the first hit and never rests spends 20 minutes idle, and another spends them watching with an advance each time its wait ends
- **THEN** the idle character begins a fight every 9 seconds and the watching one every 6.5 seconds plus the time its requests take


<!-- @trace
source: adventure-entry-without-replay
updated: 2026-12-10
code:
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureWait.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/battlePlayback.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Domain/Characters/CharacterFactory.cs
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - backend/db/ddl/V000000032__add_character_awaiting_first_entry.sql
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Support/ApiClientExtensions.cs
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - backend/EndlessBattle.Tests/Support/SequentialSeedRandomFactory.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Domain/Battle/BattleTiming.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Domain/Adventure/SavedWait.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Tests/Support/WatchedAdventure.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Application/Skills/SkillService.cs
  - frontend/src/ui/useAdventureLoop.ts
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - README.md
tests:
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
-->

---
### Requirement: The adventure screen asks for one encounter at a time

The adventure screen SHALL play the events of a response from the moment the response arrives, or from the end of what it is still playing when that is later, each at its `atSeconds`. It SHALL send the next `POST /api/adventure/advance` only when those events and the wait that closes them have been played in full, so that every battle fought while the player is watching is played and none is settled ahead of the screen. The time a request takes SHALL add to the time between fights; the screen SHALL NOT send a request early to make up for it. When the response to the settlement on entry or on returning to the foreground carries no events and no seconds left, the screen SHALL send an advance at once. When an advance response carries no events and no seconds left, the screen SHALL NOT repeat it before the next polling interval.

#### Scenario: One request, one fight

- **WHEN** an advance response arrives at time T with an encounter at second 0, a hit at second 1, a defeat at second 1.5 and an interval at second 1.5 with a wait of 5 seconds
- **THEN** the encounter is played at T, the hit at T + 1 second, no request is sent before T + 6.5 seconds, and one advance is sent at T + 6.5 seconds

#### Scenario: A setting changed during a fight applies to the next one

- **WHEN** the player changes a skill slot while a fight is being played
- **THEN** that fight is played to its end as received, and the next fight is one the server opens after the change

#### Scenario: Entering with the wait already over

- **WHEN** the adventure screen is entered and the response carries no events and no seconds left
- **THEN** an advance is sent at once and its fight is played when it arrives

#### Scenario: Nothing to fight

- **WHEN** an advance response carries no events and no seconds left
- **THEN** no further advance is sent until the next polling interval

<!-- @trace
source: region-liberation
updated: 2026-12-23
code:
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Domain/Missions/ActiveMission.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenaryRulesTests.cs
  - backend/EndlessBattle.Application/World/IAreaPassRepository.cs
  - admin/src/content/world/PlaceListPage.tsx
  - frontend/src/api/worldData.ts
  - backend/EndlessBattle.Tests/Support/InMemoryAreaStarsRepository.cs
  - frontend/src/api/adventureData.ts
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Infrastructure/RemovedPlaceAndItemFieldsTests.cs
  - backend/EndlessBattle.Domain/Adventure/DropRoller.cs
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - backend/EndlessBattle.Tests/Api/CompleteLiberationTests.cs
  - backend/EndlessBattle.Domain/World/AreaStar.cs
  - backend/EndlessBattle.Domain/World/AreaStars.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/World/PlaceRecommendationStarsTests.cs
  - admin/src/content/shared/DropList.tsx
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - admin/src/content/world/AreaStarFields.tsx
  - backend/EndlessBattle.Tests/Api/HonourResponseTests.cs
  - backend/EndlessBattle.Application/Admin/Content/LiberationChecks.cs
  - admin/src/report/compare.ts
  - backend/EndlessBattle.Domain/World/PlaceConditions.cs
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - admin/src/content/world/testData.ts
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Domain/World/AreaKeysTests.cs
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/EncounterCodecTests.cs
  - backend/EndlessBattle.Domain/World/EncounterStarRules.cs
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - backend/EndlessBattle.Domain/Missions/KillCounter.cs
  - backend/EndlessBattle.Tests/Infrastructure/AreaStarsContentTests.cs
  - backend/EndlessBattle.Tests/Application/MercenaryDeployAnywhereTests.cs
  - admin/src/content/monsters/testData.ts
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterStarsContentTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterAreaStar.cs
  - admin/src/content/shared/drops.ts
  - frontend/src/game/offlineSummary.ts
  - backend/EndlessBattle.Tests/Application/LiberateOnceTests.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Tests/Support/EditedTestContent.cs
  - frontend/src/assets/adventure/star-lock.webp
  - admin/src/content/world/WorldVo.ts
  - backend/EndlessBattle.Tests/Api/LiberationProgressTests.cs
  - backend/EndlessBattle.Domain/Items/ItemCategory.cs
  - frontend/src/assets/adventure/star-off.webp
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - backend/EndlessBattle.Domain/World/AreaStarRules.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Domain/World/Recommendation.cs
  - backend/EndlessBattle.Tests/TestContent/world.json
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/World/AreaStarsTests.cs
  - backend/EndlessBattle.Tests/Support/InMemoryAreaPassRepository.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceRecommendationTests.cs
  - CLAUDE.md
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/Persistence/AreaPassRepository.cs
  - backend/EndlessBattle.Tests/Infrastructure/LiberationDefinitionTests.cs
  - backend/EndlessBattle.Domain/World/EncounterRow.cs
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - docs/art/prompts/demo/MonsterCentral.md
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Tests/Api/AdventureStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterMinimumLevelTests.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Api/WorldLiberationTests.cs
  - frontend/src/game/world.ts
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AreaStarsRepositoryTests.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/db/ddl/V000000042__drop_character_area_passes.sql
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Domain/World/StarExperienceTests.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Domain/World/LiberationMission.cs
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - backend/EndlessBattle.Tests/Domain/World/LiberationPlaceTests.cs
  - frontend/src/assets/adventure/star-on.webp
  - frontend/src/ui/adventure/AdventureStage.tsx
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - backend/EndlessBattle.Application/World/IAreaStarsRepository.cs
  - backend/EndlessBattle.Tests/Application/MercenaryServiceTests.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Api/Endpoints/HonourEndpoints.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - admin/src/content/items/ItemVo.ts
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Tests/Infrastructure/AreaPassRepositoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/DropRollerTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterTests.cs
  - admin/src/content/encounters/EncounterConverter.ts
  - backend/EndlessBattle.Tests/Infrastructure/WorldCodecTests.cs
  - backend/content/world.json
  - frontend/src/api/companionData.ts
  - backend/EndlessBattle.Tests/Api/ChangeAreaStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/DropLevelBoundsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/game/honour.ts
  - frontend/src/ui/adventure/AdventureMap.tsx
  - admin/src/content/encounters/EncounterVo.ts
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryRules.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Tests/Support/CallbackRandomFactory.cs
  - admin/src/content/items/ItemFormModal.tsx
  - backend/EndlessBattle.Domain/World/LiberationTracker.cs
  - frontend/src/ui/adventure/testing.ts
  - admin/src/content/items/itemFormValues.ts
  - admin/src/content/items/ItemConverter.ts
  - backend/EndlessBattle.Domain/World/PlaceMove.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceMoveTests.cs
  - frontend/src/assets/adventure/star-next.webp
  - frontend/src/ui/adventure/renderAdventure.tsx
  - backend/EndlessBattle.Application/World/CurrentAreaStarsReader.cs
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - admin/src/content/world/WorldConverter.ts
  - frontend/src/game/companions.ts
  - backend/EndlessBattle.Infrastructure/Content/DropFileEntry.cs
  - backend/EndlessBattle.Tests/Api/AreaStarsResponseTests.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/content/items.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminWorldTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReport.cs
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - frontend/src/ui/adventure/AdventureScreen.css
  - backend/EndlessBattle.Infrastructure/Persistence/AreaStarsRepository.cs
  - docs/art/prompts/demo/MonsterRest.md
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Domain/World/PlaceMonsters.cs
  - admin/src/content/encounters/EncounterListPage.tsx
  - admin/src/content/monsters/MonsterVo.ts
  - tools/content-sheet/src/tables.ts
  - frontend/src/ui/honour/testing.ts
  - backend/EndlessBattle.Tests/Support/TestInventoryServices.cs
  - backend/EndlessBattle.Domain/World/MonsterPool.cs
  - backend/EndlessBattle.Tests/Domain/World/LiberationTrackingTests.cs
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Domain/World/AreaKeys.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Tests/Infrastructure/LiberationTargetsContentTests.cs
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterAreaPass.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - docs/art/prompts/demo/AssetsJ.md
  - backend/EndlessBattle.Tests/Api/WorldStarsTests.cs
  - backend/EndlessBattle.Domain/World/LiberationPlace.cs
  - frontend/src/game/battleEvents.ts
  - admin/src/content/world/AreaListPage.tsx
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - admin/src/content/encounters/testData.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/db/ddl/V000000043__add_character_area_stars.sql
  - backend/EndlessBattle.Tests/Api/Admin/LiberationRecordTests.cs
  - frontend/src/ui/theme.css
  - frontend/src/ui/useAdventureLoop.ts
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Domain/World/PlaceDefinition.cs
  - frontend/src/ui/adventure/LiberationSlip.css
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
tests:
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/api/worldData.test.ts
  - admin/src/content/world/WorldPages.test.tsx
  - frontend/src/game/world.test.ts
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/game/companions.test.ts
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/bagText.test.ts
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/ui/companions/HallPage.test.tsx
  - admin/src/report/compare.test.ts
  - admin/src/content/encounters/EncounterPages.test.tsx
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/api/companionData.test.ts
  - frontend/src/ui/adventure/LocationStars.test.tsx
-->

---
### Requirement: Moving, changing stars and liberating report the adventure they settled

`PUT /api/world/location`, `PUT /api/world/areas/{areaId}/stars` and `POST /api/world/areas/{areaId}/liberation` settle the adventure before they change anything. The response of each SHALL carry in `offline` the same report of the time away, with its settlement summary, that `POST /api/adventure/offline` would have returned for that settlement. A request that is refused SHALL NOT settle differently than before this requirement, and settling through these requests SHALL leave the character in exactly the state the settlement did before this requirement.

#### Scenario: Moving after eight hours away

- **WHEN** a character last settled 8 hours ago moves to another place
- **THEN** the response's `offline` reports 28800 seconds away with the battles, rewards and rests of those 8 hours, all of them at the place the character left

#### Scenario: Changing stars after two hours away

- **WHEN** a character last settled 2 hours ago selects another star level of an area
- **THEN** the response's `offline` reports 7200 seconds away with the battles of those 2 hours

#### Scenario: Nothing to settle

- **WHEN** a character settled a moment ago moves to another place
- **THEN** the response's `offline` reports no battles

<!-- @trace
source: forge-material-sources
updated: 2026-12-26
code:
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/ui/forge/ForgeScreen.tsx
  - backend/balance-baseline/report.json
  - frontend/src/game/characterScreen.ts
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/character/JobDetail.tsx
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - frontend/src/ui/forge/RecipeCard.tsx
  - backend/EndlessBattle.Tests/Domain/Jobs/JobDamageDominantAttackKindTests.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - admin/src/content/jobs/testData.ts
  - frontend/src/api/schema.ts
  - frontend/src/game/itemSources.ts
  - backend/EndlessBattle.Tests/Application/JobAbilitiesServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - frontend/src/ui/character/JobPages.css
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - backend/content/jobs.json
  - frontend/src/game/statDetail.ts
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - frontend/src/game/jobTexts.ts
  - frontend/src/ui/forge/SourceList.tsx
  - frontend/src/ui/honour/HonourScreen.tsx
  - frontend/src/game/forgeRecipes.ts
  - frontend/src/ui/forge/testing.ts
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/api/forgeData.ts
  - frontend/src/ui/character/JobList.tsx
  - frontend/src/ui/shop/MenuPage.tsx
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Domain/Jobs/ReachedLevelBonusesTests.cs
  - frontend/src/api/client.ts
  - frontend/src/ui/shop/ShopInterior.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - frontend/src/api/characterData.ts
  - admin/src/content/jobs/JobVo.ts
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/game/bagStats.ts
  - frontend/src/game/journalSlide.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Api/MapOfflineReportTests.cs
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/game/forgeResults.ts
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/ui/character/useJournalSlide.ts
  - backend/EndlessBattle.Domain/Characters/StatBreakdown.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - frontend/src/game/bagText.ts
  - admin/src/api/schema.ts
  - frontend/src/ui/adventure/renderAdventure.tsx
  - backend/EndlessBattle.Domain/Content/CombatWeights.cs
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Support/TestJobs.cs
  - frontend/src/game/forgeCards.ts
  - frontend/src/game/battleEvents.ts
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - frontend/src/assets/content-manifest.json
  - frontend/src/game/statBreakdown.ts
  - frontend/src/ui/adventure/AdventureMap.tsx
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Tests/Api/ForgeSourcesEndpointsTests.cs
  - frontend/src/ui/character/testing.ts
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/ui/character/CharacterScreen.tsx
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Application/Forge/ForgeListService.cs
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/create/JobBook.css
  - backend/EndlessBattle.Application/Missions/CompletedMissions.cs
  - frontend/src/game/jobPages.ts
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Domain/World/ItemSources.cs
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Domain/World/ItemSourcesTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - frontend/src/game/forge.ts
  - frontend/src/api/adventureData.ts
  - backend/content/monsters.json
  - frontend/src/ui/forge/ForgeCard.tsx
  - admin/src/report/jobAbilities.ts
  - backend/EndlessBattle.Application/World/WorldService.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs
  - frontend/src/ui/forge/RecipeCards.tsx
  - frontend/src/ui/shop/ShopScreen.tsx
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
tests:
  - frontend/src/test/setup.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/ui/create/JobBook.test.tsx
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/jobPages.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/game/journalSlide.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/game/itemSources.test.ts
  - frontend/src/ui/shop/ShopMenu.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/api/forgeData.test.ts
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/game/statDetail.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/ui/forge/ForgeSources.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/forgeResults.test.ts
-->

---
### Requirement: The adventure screen counts down to the next fight

While an interval is being played the adventure screen SHALL show a plate reading 「下一場」 with the seconds left, starting from the event's wait, decreasing by one each second and never below 1, while the hero marches as the `adventure-screen` capability's "Marching between fights" says. The plate SHALL stand where the rest plate stands and SHALL look like it, with an hourglass in place of the moon, the title 「下一場」 and no note line. The count SHALL run from the moment the interval is played, but the plate SHALL be shown only while the hero's march speed is greater than 0 (see "Marching between fights") and no NPC stands on the stage: after a defeated monster it appears 1300 milliseconds after the defeat event, after a timeout 1400 milliseconds after it, after an escape 2600 milliseconds after the escape event, when the hero starts marching again (not while the view runs back, when the speed is negative), and on a stage where nothing has been played yet at once. While an NPC stands on the stage the plate SHALL NOT be shown, the 500 milliseconds in which the hero slows down included. The plate SHALL be removed when the next encounter, NPC encounter or rest is played, and SHALL NOT be shown while a rest plate is shown. When no wait is known — nothing has been played and no seconds left were reported — no plate SHALL be shown.

Whenever everything received has been played, the wait that closes it has run out and nothing further is queued, the screen SHALL request an advance at once instead of waiting for the next polling interval, so that the next encounter follows the wait; the polling interval remains as the fallback.

#### Scenario: The plate counts down after a monster is defeated

##### Example: a defeat event with `loser` `Monster` at time 0 and an interval of 5 seconds

| The interval is played at (ms) | The plate appears at (ms) | It reads at first | It reads 4 from (ms) | It reads 3 from (ms) |
| --- | --- | --- | --- | --- |
| 0 | 1300 | 4 | 1300 | 2000 |
| 500 (after the last action of the fight has been shown, as in a real fight) | 1300 | 5 | 1500 | 2500 |

- **WHEN** the events are played at those times
- **THEN** no plate is shown before 1300 milliseconds, the plate then reads 「下一場」 with the numbers of the table, and it is gone when the next encounter is played

#### Scenario: The next encounter is late

- **WHEN** an interval of 5 seconds is played and the next encounter is not played until 9 seconds after it
- **THEN** the plate shows 1 from the fourth second until the encounter is played, and never 0

#### Scenario: The wait is played in full across two responses

- **WHEN** one advance response ends with an interval event with a wait of 5 seconds and the next response, already received, begins with an encounter
- **THEN** that encounter is played 5 seconds after the interval event, not sooner

#### Scenario: The next fight is fetched when the wait ends

- **WHEN** the last event received is an interval with a wait of 5 seconds, nothing else is queued, and the next polling interval is 4 seconds after that wait ends
- **THEN** an advance is sent when the wait ends and the encounter from that response is played without waiting for the polling interval

#### Scenario: A defeated hero sees only the rest plate

- **WHEN** the hero falls and the rest event is played
- **THEN** the rest plate counts down from 20 and no 「下一場」 plate is shown

#### Scenario: An NPC is on the stage

- **WHEN** an NPC encounter is played and its interval of 5 seconds follows at once
- **THEN** no 「下一場」 plate is shown while the NPC stands on the stage

#### Scenario: Nothing known yet

- **WHEN** the adventure screen is entered, no event has been played and no seconds left were reported
- **THEN** no plate is shown

<!-- @trace
source: next-fight-countdown
updated: 2026-12-28
code:
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - tools/assets/src/cli.ts
  - frontend/src/game/stageModel.ts
  - frontend/src/assets/adventure/march-central-plain-far.webp
  - docs/art/README.md
  - tools/assets/src/missing.ts
  - tools/assets/src/preview.ts
  - tools/assets/src/process.ts
  - frontend/src/assets/adventure/march-central-plain-ground.webp
  - frontend/src/assets/content-manifest.json
  - frontend/src/game/battlePlayback.ts
  - frontend/src/render/contentAssets.ts
  - frontend/src/ui/adventure/AdventureStage.css
  - tools/assets/src/marchBackground.ts
  - frontend/src/ui/adventure/AdventureStage.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/render/marchLayers.ts
  - frontend/src/ui/adventure/MarchBackground.tsx
  - frontend/src/assets/adventure/march-central-plain-mid.webp
tests:
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/render/marchLayers.test.ts
  - frontend/src/ui/adventure/MarchBackground.test.tsx
  - tools/assets/src/cli.test.ts
  - tools/assets/src/marchBackground.test.ts
-->