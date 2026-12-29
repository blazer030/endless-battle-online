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
4. The player drinks potions as the potion rule says (capability `auto-potions`): the health potion first, then the mana potion, unless the player is stunned.
5. From round 2 on, the escape check, unless the player is stunned.
6. The pet step (capability `pet-combat`): a pet off the field rolls its entry; a pet on the field that is stunned is skipped without a roll, and one that is not stunned rolls its vigor, once — or acts without that roll while a `PetAlwaysActs` effect of the player is in force (capability `skill-effects`). The result decides whether the pet acts in this round and, with it, the monster's target for this round: the pet when it acts, the player otherwise. Without a carried pet, and after the pet has fallen, this step does nothing and rolls nothing, and the target is the player.
7. The support phase: the player, then the pet when it acts in this round, then the monster, whose effects on the opponent fall on its target of this round. A stunned combatant tries no skill here (capability `skill-effects`, "A stunned combatant does nothing"); a stun applied earlier in this phase already holds for the combatants whose turn comes later in it. A `PetEntry` effect of a support skill of the player (capability `skill-effects`) brings the pet onto the field here: from that moment the pet acts in this round and is the monster's target for the rest of this round.
8. The first attacker is decided between the player and the monster — a side that alone has `ActsFirst` in force (capability `skill-effects`) is the first attacker without a roll — then the first attacker's side acts, then the other side acts if it is still standing. On the player's side the player acts first and the pet, when it acts in this round, strikes right after, unless it is stunned by then. When the player's attack skill has a `PetAssist` effect (capability `skill-effects`), the pet on the field throws its extra hit after the skill's strikes, inside the player's action and before its own strike; a pet brought onto the field by a `PetEntry` effect during the player's action strikes right after that action. The monster's hits are resolved against its target of this round, and against the player once the pet has fallen.
9. Skills whose timing is `RoundEnd`: the player's, then the pet's when it acts in this round, then the monster's; a stunned combatant tries none.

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

#### Scenario: The extra hit of the pet comes inside the player's action

- **GIVEN** a pet that acts in this round, the player as first attacker, and a player's attack skill with one strike and a `PetAssist` effect that activates
- **WHEN** nobody falls
- **THEN** the attack events of step 8 are the player's strike, the pet's extra hit, the pet's own strike and then the monster's

#### Scenario: A pet called in the support phase acts in that round

- **GIVEN** a pet off the field whose entry roll failed in the pet step, and a player's support skill with a `PetEntry` effect with `rolled` false that activates
- **WHEN** the round runs
- **THEN** a pet-enter event is recorded in the support phase, the pet casts after the player and strikes after the player's action, and the monster's hits of this round are resolved against the pet

---

#### Scenario: A stun cast in the support phase stops the monster's support skills

- **GIVEN** a player's support skill with a `Stun` of chance 100 for 1 round that is not resisted, and a monster with a support skill and an attack skill at rate 100
- **WHEN** round 1 runs
- **THEN** the monster has no skill event in round 1, its action is an attack event with `stunned` true, and in round 2 its skills are tried as usual

#### Scenario: A stunned player neither drinks nor flees

- **GIVEN** a player stunned for round 2, at HP below both the health potion threshold and the escape threshold
- **WHEN** round 2 runs
- **THEN** no potion event and no escape roll happen in round 2

---
### Requirement: Support skills are all tried in the support phase

In the support phase every equipped `Support` skill whose timing is `BeforeAttack` SHALL be tried in slot order, the player's skills before the monster's. A skill SHALL activate when it is not on cooldown, is not still in effect, its conditions hold, its costs are affordable and its chance roll succeeds, as before this change. Several support skills SHALL be able to activate in the same round. `Attack` skills SHALL NOT be tried in the support phase. A stunned combatant SHALL try no skill in the support phase, and its skills SHALL draw no random number there. A monster brought to 0 HP by the player's support skills SHALL NOT cast.

#### Scenario: Two support skills in one round

- **GIVEN** a player with two `Support` skills with `Chance` 100, both affordable
- **WHEN** round 1 runs
- **THEN** two skill events with caster `Player` are recorded before the first attack, in slot order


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
### Requirement: An action is thrown in full at the target it began with

Every hit of one action — the hits of a normal attack, every entry and hit of an attack skill's strikes, the follow-up hits they start, a `PetAssist` hit of the hero's attack skill, and every hit of one set of delayed strikes when it lands — SHALL be thrown at the combatant the action was aimed at when it began. The target reaching 0 HP on the way SHALL NOT stop the action and SHALL NOT turn its remaining hits to another combatant; the rule SHALL be the same for the hero, the pet and the monster as attacker and as target.

A hit thrown at a target at 0 HP SHALL be resolved like any other hit: it SHALL be rolled for hit, evasion, critical and magic resistance, its damage SHALL be worked out as usual and recorded in its attack event, and the target's HP SHALL stay 0. Everything the hit gives its attacker SHALL work as on a standing target, from the damage of the hit and not from the HP the target had left: a restore of a share of the damage, `onHit` effects, layers, extensions, effects that wait for the strikes to be done, and follow-up skills.

A combatant at 0 HP SHALL do nothing further: it SHALL NOT reflect, endure, be rescued, or answer a hit in any way, and no effect SHALL execute it. Its effects that answer a hit SHALL NOT work either: a `DamageToSkillPoints` effect SHALL NOT move any of the damage to its SP, so the hit's damage is the whole amount, and its evade trigger SHALL NOT start on a miss.

The fall SHALL be settled when the action is over: the defeat event of the hero or the monster, or the pet-defeat event and what follows it (a `PetRevive`, capability `skill-effects`), SHALL be recorded after the last hit of the action, at that hit's battle time, and the fight SHALL end, or the monster's target SHALL change to the hero (capability `pet-combat`), only then.

An action SHALL still stop when its attacker reaches 0 HP — a reflection can fell it: its remaining hits SHALL NOT be thrown and no random number SHALL be used for them. Actions that had not begun when the target fell are not part of this rule: a monster's later action in the round is aimed at its target of that moment, and delayed strikes that were waiting for a pet that has since fallen land on the hero, as before.

#### Scenario: Three hits on a monster that falls to the first

- **GIVEN** a monster with 100 HP and a hero whose attack skill has one entry of 3 hits of 8000 each that all land
- **WHEN** the hero acts
- **THEN** three attack events are recorded with `targetHealthPointsAfter` 0, each with damage 8000, and the monster's defeat event follows the third at the third hit's battle time

#### Scenario: A restore reads the damage of the hit

- **GIVEN** the same hero with an effect that restores 10% of each hit's damage, and 5000 HP missing
- **WHEN** the three hits land
- **THEN** the hero is restored 800 by each hit, 2400 in all

#### Scenario: The hero falls to the first of three hits

- **GIVEN** a hero with 50 HP and a monster whose attack has three hits of 80 after armor
- **WHEN** the monster attacks and all three land
- **THEN** three attack events with `target` `Player` are recorded and the hero's defeat follows the third

#### Scenario: A fallen holder does not reflect

- **GIVEN** a hero with a `Reflect` in force and 50 HP, and a monster whose attack has three hits of 80 after armor
- **WHEN** the monster attacks
- **THEN** no hit is reflected: the first leaves the hero at 0 HP and the other two land on a hero at 0 HP

#### Scenario: A fallen target pays nothing with its SP

- **GIVEN** a monster with 100 HP and a `DamageToSkillPoints` of 50 percent in force, and a hero whose attack skill has 2 hits of 8000 each that land
- **WHEN** the hero acts
- **THEN** the second attack event has damage 8000 and the monster's SP does not change at that hit

#### Scenario: The attacker falls to a reflection

- **GIVEN** a monster with 30 HP whose skill has 3 hits, and a hero with a `Reflect` of 50 percent who survives a hit of 100 before armor
- **WHEN** the first hit lands
- **THEN** the monster falls to the reflection and its other two hits are not thrown

#### Scenario: The monster's next action goes to the hero

- **GIVEN** a pet with 30 HP that is the monster's target, and a monster that acts twice in the round with attacks of three hits of 80 after armor
- **WHEN** the first action's first hit brings the pet to 0 HP
- **THEN** all three hits of the first action have `target` `Pet`, the pet-defeat event follows the third, and the hits of the second action have `target` `Player`

<!-- @trace
source: actions-finish-on-target
updated: 2026-12-26
code:
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleExecuteTests.cs
  - frontend/src/game/monsterPose.ts
  - frontend/src/game/petPose.ts
  - frontend/src/ui/adventure/AdventurePet.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - frontend/src/ui/adventure/useStageMarks.ts
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterTargetTests.cs
  - DESIGN.md
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Tests/Domain/Battle/ActionFinishTests.cs
  - frontend/src/game/battleSprites.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - frontend/src/ui/adventure/AdventureStage.css
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveSettlementTests.cs
  - frontend/src/ui/theme.css
  - frontend/src/game/stageModel.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/adventure/AdventureStage.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/adventure/AdventurePet.css
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RandomElementTests.cs
  - docs/art/prompts/demo/AssetsJBg.md
  - backend/EndlessBattle.Tests/Domain/Battle/PetAssistTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveTests.cs
tests:
  - frontend/src/game/monsterPose.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/game/battleSprites.test.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/petPose.test.ts
-->

---
### Requirement: Skills triggered by a hit are reported as triggered

A skill event of a skill whose timing is `AfterHit`, `AfterMagicHit` or `AfterNormalAttackHit` SHALL have `triggered` true, whatever the skill's conditions and whichever combatant holds it; its `triggerKind` SHALL stay as it is today (`FollowUp` for a skill of timing `AfterNormalAttackHit` that throws strikes, null otherwise). The other fields of the event SHALL NOT change. Such an event SHALL be played and written as every triggered skill event is (capability `adventure-screen`): not as a new use of the skill, so the stage shows no skill name for it.

#### Scenario: A passive that restores SP on a magic hit

- **GIVEN** a player with an always-on skill of timing `AfterMagicHit` that restores SP by a share of the damage
- **WHEN** the player's magic hit lands
- **THEN** the skill event that follows the attack event has `triggered` true and `triggerKind` null, and carries the SP gained as before

#### Scenario: A hit-triggered skill with a chance

- **GIVEN** a monster's skill of timing `AfterHit` at rate 100
- **WHEN** the monster's hit lands
- **THEN** its skill event has `triggered` true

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

---
### Requirement: Battle events report the player's skill cooldowns

Every round event SHALL carry `skillCooldowns`: one entry for each of the player's equipped skills that cannot be activated in that round because it is on cooldown, in slot order, each with `slot` (1 to 5), `remainingRounds` and `totalRounds`. `remainingRounds` SHALL be the number of rounds, counting that round, in which the skill stays on cooldown if nothing changes it — the cooldown as it stands after that round's countdown (step 3 of "A round runs in a fixed order"). `totalRounds` SHALL be the cooldown of the skill's equipped level. A skill that can be activated in that round SHALL have no entry, and the list SHALL be empty when none is on cooldown. The round event SHALL keep its place as the first event of the round. The pet's and the monster's cooldowns SHALL NOT be reported.

A skill event that records a new activation by the player SHALL carry `slot`, the slot of the activated skill, and `cooldownRounds`, the cooldown of its equipped level, 0 when the level has none. Skill events of the pet and of the monster, and the player's skill events with `lasting` or `triggered` true, SHALL carry null for both.

Every skill event SHALL carry `cooldownReductions`, a list. For a skill event of the player with `triggered` true that was recorded because a `ReduceCooldown` effect came into force (see "Reducing cooldowns when a normal attack lands" in the `skill-effects` capability), the list SHALL have one entry for each of the player's skills in slots 1 to 5 whose remaining cooldown the effect lowered, in slot order, each with `slot`, `skillId` and `rounds`, the number of rounds it took off (at least 1; a skill with no cooldown left has no entry). For every other skill event the list SHALL be empty.

Cooldown rules do not change: this requirement only reports them.

#### Scenario: A cooldown counts down over the rounds

- **GIVEN** the player's slot 2 holds a skill whose level has a cooldown of 3, always activating, and no other skill
- **WHEN** the skill is activated in round 1 and the battle runs to round 5
- **THEN** the skill event of round 1 has `slot` 2 and `cooldownRounds` 3, and the round events carry the cooldowns of the example

##### Example: what each round event carries

| Round | `skillCooldowns` | The skill in that round |
| --- | --- | --- |
| 1 | empty | activated |
| 2 | `slot` 2, `remainingRounds` 3, `totalRounds` 3 | not activated |
| 3 | `slot` 2, `remainingRounds` 2, `totalRounds` 3 | not activated |
| 4 | `slot` 2, `remainingRounds` 1, `totalRounds` 3 | not activated |
| 5 | empty | activated again |

#### Scenario: A shortened cooldown shows in the next round

- **GIVEN** the player's slot 1 holds a skill with a cooldown of 6 and a `ShortenCooldown` of 50 percent that takes effect in the activation
- **WHEN** the skill is activated in round 1
- **THEN** its skill event has `cooldownRounds` 6, and the round event of round 2 has `slot` 1 with `remainingRounds` 3 and `totalRounds` 6

#### Scenario: Events that are not a new activation by the player

- **WHEN** the monster activates a skill, the pet activates a skill, and a damage over time of the player's skill is settled
- **THEN** each of those skill events has null `slot` and null `cooldownRounds`

#### Scenario: A reduction is reported when it happens

- **GIVEN** the player's slot 1 holds the attack skill `skill-7` with 3 rounds of cooldown left, slot 2 a support skill on cooldown, slot 3 an attack skill that is ready, and an always-on `ReduceCooldown` `Attack` 1 on `NormalAttackHit`
- **WHEN** the player's normal attack lands
- **THEN** the triggered skill event has `cooldownReductions` with the single entry `slot` 1, `skillId` `skill-7`, `rounds` 1, and the round event of the next round lists slot 1 with `remainingRounds` 1

#### Scenario: Other skill events report none

- **WHEN** the player activates a skill, a damage over time is settled, and the monster activates a skill
- **THEN** each of those skill events has an empty `cooldownReductions`

#### Scenario: Several skills on cooldown

- **GIVEN** the player's slots 1 and 3 on cooldown with 2 and 4 rounds remaining and slot 2 ready
- **WHEN** the round event is recorded
- **THEN** `skillCooldowns` has the entry of slot 1 and then the entry of slot 3, and none for slot 2


<!-- @trace
source: next-hit-whole-action
updated: 2026-12-29
code:
  - frontend/src/ui/skills/SkillInformation.css
  - frontend/src/game/jobTiers.ts
  - backend/EndlessBattle.Application/Adventure/SupplySlot.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleSnapshotTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - frontend/src/ui/character/JobListPanel.tsx
  - tools/content-sheet/src/tables.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/assets/character/journal.webp
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsBesideOthersTests.cs
  - frontend/src/api/simulationData.ts
  - frontend/src/ui/character/CharacterSummary.tsx
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolStarsTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.Statuses.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - frontend/src/ui/simulation/SimulationLog.tsx
  - backend/EndlessBattle.Application/World/InfoWorld.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OpponentCriticalDamageTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/ui/stage/fitStage.ts
  - backend/EndlessBattle.Tests/Domain/Battle/TrueDamageShareTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Support/EditedTestContent.cs
  - backend/EndlessBattle.Tests/Api/BattleSimulationEndpointsTests.cs
  - frontend/src/ui/simulation/SimulationControls.tsx
  - admin/src/content/world/AreaListPage.tsx
  - frontend/src/ui/character/CharacterTalkLayer.tsx
  - frontend/src/ui/simulation/SimulationSide.tsx
  - frontend/src/ui/character/SkillCard.tsx
  - frontend/src/render/portraitPoints.ts
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCooldownEventTests.cs
  - frontend/src/game/simulationLayout.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - frontend/src/ui/stage/StageFrame.tsx
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminWorldTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/game/panelSlide.ts
  - frontend/src/ui/simulation/SimulationScreen.css
  - frontend/src/game/march.ts
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - frontend/src/game/skills.ts
  - frontend/src/ui/character/CharacterScreen.css
  - backend/EndlessBattle.Domain/Battle/BattleOutcome.cs
  - frontend/src/ui/stage/BesideStage.tsx
  - frontend/src/assets/character/guild-hall.webp
  - frontend/src/assets/character/level-pip-lit.webp
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/game/simulationLog.ts
  - frontend/src/game/characterStage.ts
  - frontend/src/ui/simulation/SimulationFight.tsx
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Tests/Infrastructure/AreaPublishedContentTests.cs
  - frontend/src/ui/simulation/useSimulationPlayback.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Tests/Api/InfoMonsterEndpointsTests.cs
  - admin/src/content/world/WorldVo.ts
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/ui/stage/StageFrame.css
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - frontend/src/game/templeJobs.ts
  - backend/EndlessBattle.Domain/Battle/BattleSnapshots.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - frontend/src/ui/character/CharacterPortrait.tsx
  - frontend/src/ui/character/RegistrationCard.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/NextHitTests.cs
  - frontend/src/game/battleSimulation.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureMap.css
  - frontend/src/ui/character/StatDetailPage.tsx
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/game/town.ts
  - backend/balance-baseline/report.json
  - frontend/src/ui/simulation/FighterCard.tsx
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/game/characterSkills.ts
  - backend/EndlessBattle.Api/Endpoints/BattleSimulationContracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleGuaranteedStrikeTests.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/game/characterScreen.ts
  - backend/EndlessBattle.Domain/World/MonsterPool.cs
  - frontend/src/ui/adventure/AdventureMap.tsx
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/game/infoItemPage.ts
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/world.ts
  - frontend/src/assets/character/room.webp
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - frontend/src/assets/character/level-pip.webp
  - frontend/src/ui/kit/TopBar.tsx
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - frontend/src/render/portraitFigure.ts
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/InfoGuideEndpointsTests.cs
  - frontend/src/ui/character/SkillCard.css
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - frontend/src/game/infoGuidePage.ts
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/src/ui/character/usePanelSlide.ts
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - admin/src/content/world/WorldConverter.ts
  - backend/EndlessBattle.Tests/Api/InfoItemEndpointsTests.cs
  - frontend/src/assets/character/tier-shield-selected.webp
  - frontend/src/ui/skills/SkillInformation.tsx
  - frontend/src/ui/stage/stageContext.ts
  - frontend/src/ui/simulation/RowPicture.tsx
  - frontend/src/ui/temple/JobListPanel.tsx
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - frontend/src/api/adventureData.ts
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/assets/character/tier-shield.webp
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/assets/character/tab.webp
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - frontend/src/game/characterTalk.ts
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - frontend/src/ui/character/LearnedPopup.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/adventure/useStageMarks.ts
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/ui/character/AbilitiesPage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/api/infoItemData.ts
  - backend/EndlessBattle.Domain/Battle/SnapshotRecorder.cs
  - frontend/src/ui/adventure/AdventureStage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/infoItems.ts
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Application/World/InfoItemService.cs
  - frontend/src/ui/adventure/SkillEffects.stories.tsx
  - frontend/src/assets/character/job-button.webp
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - frontend/src/ui/character/characterScreenTesting.tsx
  - frontend/src/game/simulationSide.ts
  - frontend/src/ui/character/panelBox.ts
  - frontend/src/ui/simulation/SimulationScreen.tsx
  - backend/EndlessBattle.Domain/Adventure/AdventureFight.cs
  - admin/src/content/world/testData.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/ui/kit/Tabs.tsx
  - backend/EndlessBattle.Application/Adventure/BattleSimulationService.cs
  - frontend/src/ui/skills/SkillPicture.tsx
  - frontend/src/ui/character/CharacterPanel.tsx
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
tests:
  - frontend/src/ui/App.test.tsx
  - frontend/src/api/infoItemData.test.ts
  - frontend/src/game/town.test.ts
  - frontend/src/game/world.test.ts
  - frontend/src/game/characterSkills.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/ui/simulation/useSimulationPlayback.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/ui/simulation/SimulationScreen.test.tsx
  - frontend/src/test/simulation.ts
  - admin/src/content/world/WorldPages.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/game/characterTalk.test.ts
  - frontend/src/ui/character/CharacterSkills.test.tsx
  - frontend/src/game/characterStage.test.ts
  - frontend/src/game/petPose.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/game/monsterPose.test.ts
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/ui/info/ItemSection.test.tsx
  - frontend/src/game/simulationLog.test.ts
  - frontend/src/game/simulationSide.test.ts
  - frontend/src/game/skillEffects.test.ts
  - frontend/src/render/portraitPoints.test.ts
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/stage/fitStage.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/api/simulationData.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/game/panelSlide.test.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
-->

---
### Requirement: Reported cooldowns name their skill

Each entry of a round event's `skillCooldowns` SHALL also carry `skillId`, the id of the skill equipped in that slot when the battle was fought.

#### Scenario: The entry names the skill

- **GIVEN** the player's slot 2 holds the skill `skill-7`, whose level has a cooldown of 3, always activating
- **WHEN** the skill is activated in round 1
- **THEN** the entry of slot 2 in the round events that list it has `skillId` `skill-7`

<!-- @trace
source: review-gaps-batch
updated: 2026-12-27
code:
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/Domain/Battle/StatusAilmentTests.cs
  - frontend/src/ui/info/StarSwitch.tsx
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - frontend/src/api/schema.ts
  - frontend/src/ui/info/useInfoRoute.ts
  - frontend/src/game/infoPath.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/info/MonsterSection.tsx
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - frontend/src/ui/info/ItemDetail.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCooldownEventTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - frontend/src/game/infoItemPage.ts
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Application/World/InfoMonsterService.cs
  - backend/EndlessBattle.Tests/Api/InfoItemEndpointsTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - docs/art/prompts/demo/MagicStones.md
  - backend/EndlessBattle.Tests/Application/InfoItemServiceTests.cs
  - backend/EndlessBattle.Tests/Application/InfoMonsterServiceTests.cs
  - backend/EndlessBattle.Tests/Api/InfoMonsterEndpointsTests.cs
  - frontend/src/game/infoItems.ts
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - tools/content-sheet/src/tables.ts
  - frontend/src/game/infoMonsters.ts
  - frontend/src/api/infoMonsterData.ts
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/ui/info/MonsterDetail.tsx
  - CLAUDE.md
  - frontend/src/game/infoMonsterPage.ts
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - frontend/src/ui/info/InfoPage.tsx
  - backend/EndlessBattle.Application/World/InfoItemService.cs
  - frontend/src/api/infoItemData.ts
tests:
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/infoPath.test.ts
  - frontend/src/ui/info/MonsterSection.test.tsx
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/api/infoMonsterData.test.ts
  - frontend/src/api/infoItemData.test.ts
  - frontend/src/ui/info/ItemSection.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/infoMonsterPage.test.ts
-->