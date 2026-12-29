# battle-simulation Specification

## Purpose

A debug-only way to fight one chosen monster without consequences and inspect the whole fight: the simulation API, what it reports, and the screen that plays and lists it.

## Requirements

### Requirement: A fight against a chosen monster can be simulated

`POST /api/adventure/simulations` SHALL run one fight between the signed-in account's character and a chosen monster and return it without changing anything. The request SHALL carry `placeId`, `subPlace` and `monsterId`. The character SHALL fight as it would in an adventure fight started at that moment — equipment, skill loadout, chosen potions with the quantities in the bag, carried pet, escape setting, buffs in force and the money it holds for skills that cost money — except that its health points and skill points SHALL start at their maximum. The monster's level SHALL be rolled as an adventure encounter rolls it from the encounter row of that monster in that place and sub-place, with the level bonus of the star level the character has currently selected for the place's area. The request SHALL be accepted whatever the character is doing (travelling, resting, waiting or in a fight) and wherever it is, for any place of the content.

The response SHALL carry `placeId`, `subPlace`, `stars` (the star level used), `monster` (`id`, `name`, `level`), `winner`, `rounds`, `escaped`, `events` in the same form as the battle events of the adventure API, and the snapshots of the requirement "A simulation reports both sides after every event".

A request whose place does not exist, whose sub-place is not one of the place, or whose monster has no encounter row in that place and sub-place SHALL be refused with status 404 and the error code `ENCOUNTER_NOT_FOUND`.

#### Scenario: Simulating a monster of another place

- **GIVEN** a character adventuring in place 1 whose selected star level for the area of place 2 is 2, with a level bonus of 12, and an encounter row of the monster 草帽菇 in place 2, sub-place 香茅綠地, with levels 1 to 2
- **WHEN** the client posts a simulation for place 2, 香茅綠地 and that monster
- **THEN** the response has `stars` 2, a monster level of 13 or 14, and events of one whole fight, and the character is still adventuring in place 1

#### Scenario: The character starts full

- **GIVEN** a character with 120 of 1,240 health points and 30 of 310 skill points
- **WHEN** a simulation is run
- **THEN** the character's entry snapshot has 1,240 health points and 310 skill points

#### Scenario: A monster that is not met there

- **GIVEN** a monster with no encounter row in place 2, sub-place 香茅綠地
- **WHEN** the client posts a simulation for that place, sub-place and monster
- **THEN** the response is 404 with the error code `ENCOUNTER_NOT_FOUND`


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
### Requirement: A simulation changes nothing

A simulation SHALL NOT change any stored state: the character's health points, skill points, experience, level, money, proficiency, kill counts, mission and liberation progress, the bag with its potions, the pet's state and growth, the adventure's place, waiting time and battle report, and the random state of the adventure SHALL be the same after the request as before it. Potions SHALL be drunk in the simulated fight under the battle rules, and skills that cost money SHALL be paid in the simulated fight, without either being taken from the character.

#### Scenario: Winning gives nothing

- **GIVEN** a character with 500 experience, 2,000 money and 3 of its chosen health potion in the bag
- **WHEN** a simulation is won in which the character drinks 2 potions
- **THEN** the events show 2 potions drunk, and afterwards the character has 500 experience, 2,000 money, 3 of that potion in the bag, no new item in the bag and no new line in the battle report

#### Scenario: Losing costs nothing

- **GIVEN** a character with 1,240 of 1,240 health points
- **WHEN** a simulation is lost
- **THEN** afterwards the character has 1,240 health points and its adventure is as it was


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
### Requirement: A simulation reports both sides after every event

The simulation response SHALL carry `player` and `monster`, each with `name`, `level`, `element`, the four stats `strength`, `intelligence`, `agility`, `spirit`, and `entryRatings`: the combat ratings as they stand before the first event, with the always-on effects of both sides already counted, equal to the `ratings` of `entry` — `physicalDamage` and `magicDamage` (the maximum of that part, null for a side that deals none), `physicalArmor`, `magicArmor`, `physicalCritical`, `magicCritical`, `physicalCriticalResistance`, `magicCriticalResistance`, `physicalCriticalDamage`, `magicCriticalDamage`, `hit`, `evasion`, `magicResistance`, `statusResistance`, `armorPenetration` and `stability`.

It SHALL carry `entry`, the snapshot before the first event, and `snapshots`, one snapshot per entry of `events` in the same order, each describing the fight right after that event. A snapshot SHALL have `player` and `monster`, each with `healthPoints`, `maxHealthPoints`, `manaPoints`, `maxManaPoints`, `defenceElement`, `ratings` (the same sixteen values as `entryRatings`, as they stand at that moment) and `statuses`. The pet SHALL NOT be reported.

`statuses` SHALL list everything in force on that side at that moment: effects put on it by the opponent (lowered ratings, damage over time, stun, silence and the like, including the opponent's always-on skills that lower it), its own lasting effects, a `NextHit` in force, its always-on passive skills, and for the player the effects the pet's skills put on the player. Each entry SHALL have `skillId`, `skillName`, `kind` (`debuff` for an effect put on the side by its opponent, `buff` for its own lasting effect or next hit or a lasting effect given by the pet, `permanent` for an always-on passive of its own or of the pet), `remainingRounds` (null for `permanent`, for a next hit, and for a `debuff` that comes from an opponent's always-on skill and has no end; an always-on effect limited to the first rounds of the fight SHALL carry the rounds left and SHALL leave the list when they are over), `untilNextHit` (true only for a next hit), `stacks` (null unless the effect stacks), `effects` (one line of text per effect, produced by the same generator as the skill information: for `debuff` and `buff` only the effects of the skill that are in force on that side at that moment, for `permanent` every effect of the skill at its rank) and `added` (true when this event put it there or renewed it). Entries SHALL be ordered `debuff`, then `buff`, then `permanent`, and within a kind in the order they came into force. A `NextHit` SHALL leave the list with the first attack event of the action that takes it; the later hits of that action are told by the `nextHit` of their events.

A rating changed by an effect SHALL show in `ratings`; an effect that changes a chance in percentage points SHALL show only in `statuses`.

#### Scenario: A lowered armour shows in the ratings and the statuses

- **GIVEN** a monster with a physical armour of 64 and a player skill 十字斬 that lowers the opponent's physical armour by 20% for this round
- **WHEN** a simulation is run and 十字斬 is activated in event 5
- **THEN** the monster's `entryRatings.physicalArmor` is 64, snapshot 5 has the monster's `ratings.physicalArmor` 51 and a status of 十字斬 with `kind` `debuff`, `remainingRounds` 1 and `added` true, and the first snapshot after the effect ends has `ratings.physicalArmor` 64 and no status of 十字斬

#### Scenario: A passive is listed from the start

- **GIVEN** a character whose passive slot holds the always-on skill 劍意
- **WHEN** a simulation is run
- **THEN** the player's `statuses` in `entry` and in every snapshot hold 劍意 with `kind` `permanent`, `remainingRounds` null and `added` false

#### Scenario: A next hit in force

- **GIVEN** a character whose skill 元素汲取 gives a next hit in event 8 and whose next hit-throwing action is event 11
- **WHEN** a simulation is run
- **THEN** the player's statuses in snapshots 8 to 10 hold 元素汲取 with `kind` `buff`, `untilNextHit` true and `remainingRounds` null, and snapshot 11 does not

#### Scenario: An opponent's always-on skill is a debuff without an end

- **GIVEN** a monster with an always-on skill 凜然 that lowers the opponent's hit by 10%, and a character with a hit of 200 without it
- **WHEN** a simulation is run
- **THEN** the player's `entryRatings.hit` is 180, and the player's `statuses` in `entry` and in every snapshot hold 凜然 with `kind` `debuff`, `remainingRounds` null and `added` false

#### Scenario: Only the effects on that side are listed

- **GIVEN** a player skill that raises its caster's physical damage by 20% and lowers the opponent's physical armor by 20%, both for 3 rounds
- **WHEN** the skill is activated in a simulation
- **THEN** the status of that skill on the monster has one effect line, for the armor, and the status on the player has one effect line, for the damage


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
### Requirement: The map offers the simulation in debug mode

In debug mode (the page address carries `debug`), every monster row of a place's detail on the adventure map SHALL end with a button 模擬; without debug mode the rows SHALL be as before and no simulation SHALL be reachable. Pressing it SHALL request a simulation of that monster for the place and sub-place being shown, without travelling there, and SHALL open the simulation screen. The adventure screen itself SHALL have no entry to the simulation.

#### Scenario: Debug mode shows the button

- **GIVEN** the adventure map opened with `?debug`, showing the detail of 中央平原, sub-place 香茅綠地
- **WHEN** the monster rows are shown
- **THEN** every row ends with 模擬, and pressing the one of 草帽菇 posts a simulation for 中央平原, 香茅綠地 and 草帽菇

#### Scenario: No button without debug mode

- **GIVEN** the adventure map opened without `debug`
- **WHEN** a place's detail is shown
- **THEN** no row has a 模擬 button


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
### Requirement: The simulation screen plays the fight and lists it

The simulation screen SHALL show the place's battle background and the two fighters on the adventure stage in its upper part and the whole log in a panel in its lower part, both at once. The top right SHALL show the label 模擬 with the place, the sub-place and `★N` for the star level used; the back button SHALL read 地圖. While the response is awaited the screen SHALL show the waiting dots; when it arrives the fight SHALL play from the first event by itself. The screen SHALL show no experience, drop, level-up or battle record.

The control row SHALL have: previous action, play or pause, next action, the round and the position of the current action among all actions, 再打一場, and a button that expands the log to the whole screen below the top bar. When the last action has played, the play button SHALL restart from the first action. 再打一場 SHALL request a new simulation of the same monster, place, sub-place and star level.

The log SHALL list the fight from the first action to the last, grouped by round, each round under a heading that stays at the top of the list and gives the player's health points and skill points and the monster's health points at the start of that round. The first row SHALL name the monster with its actual level, for example `遇到 草帽菇（Lv 14）`. Each action SHALL be one block, marked by a coloured bar for who acts (player, monster or pet), holding: the skill's icon, name, skill point cost and cooldown when a skill is activated; one line per hit, numbered when there are several; for each hit its physical, magic and true damage in their damage colours, the total when it has two or more parts, and 暴擊, 抵抗 or 落空; a line for each cooldown reduction in the form `劍意　元素斬 冷卻 2 → 1` right under the hit that caused it; `下一擊` on an action whose attack events carry `nextHit`; and at the right the health points left on the side that was hit, or the skill points when skill points were restored. Every other kind of battle event (a potion, damage over time with its stacks, reflection, enduring, a follow-up, a delayed strike, an execution, a rescue, an amplification, a block, a stunned turn, the pet standing still or leaving, an escape, an element factor other than 1, a cost in health points or money) SHALL have a row of the same form, placed under the action that caused it when it was triggered by one.

Pressing a row SHALL jump to that action, play it once and stop; when the log is expanded it SHALL first fold back. The row of the current action SHALL be framed in gold and the list SHALL scroll to keep it in view until the player scrolls the list, after which a button 回到目前 SHALL be shown that scrolls back to it. The health points and skill points shown above the fighters and the cooldowns on the skill slots SHALL always be those right after the current action.

Pressing a skill slot SHALL filter the log to the actions that involve that skill and show how many there are; pressing it again or 全部紀錄 SHALL show the whole log. A passive skill SHALL count the times it was triggered. A skill with no action in the fight SHALL show 這場沒有紀錄.

Going back SHALL return to the map with the same place and sub-place detail open. When the request fails, the player's character SHALL say `這一場沒打成……` with the options 再試一次 (primary) and 返回, which also returns to the map.

#### Scenario: The fight plays by itself and stops on a pressed row

- **GIVEN** a simulation of 28 actions that has just arrived
- **WHEN** the screen is left alone, and then the row of action 12 is pressed while action 20 is playing
- **THEN** the actions play in order from the first, and after the press action 12 plays once, the playback is paused, row 12 is framed in gold and the bars above the fighters show the values of snapshot 12

#### Scenario: Filtering by a passive skill

- **GIVEN** a simulation in which 劍意 was triggered 3 times and 元素汲取 never was
- **WHEN** the slot of 劍意 is pressed, and then the slot of 元素汲取
- **THEN** the log first shows only the 3 actions that triggered 劍意 with the count 3, and then 這場沒有紀錄

#### Scenario: Fighting again keeps the monster

- **GIVEN** a simulation of 草帽菇 in 中央平原, 香茅綠地 at star level 2
- **WHEN** 再打一場 is pressed
- **THEN** a new simulation is requested for the same monster, place and sub-place, and the first row of the new log names 草帽菇 with the level of the new response

#### Scenario: Back returns to the same detail

- **GIVEN** a simulation opened from the detail of 中央平原, 香茅綠地
- **WHEN** 地圖 is pressed
- **THEN** the map is shown with the detail of 中央平原 open on 香茅綠地

#### Scenario: A failed request is spoken

- **GIVEN** a simulation request that does not reach the server
- **WHEN** the simulation screen is opened
- **THEN** the player's character says `這一場沒打成……` with 再試一次 and 返回, no popup is shown, and 返回 shows the map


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
### Requirement: Wide windows show both sides' ratings and statuses beside the stage

While a simulation is shown, a panel for the player at the left of the stage and one for the monster at the right SHALL show that side as it stands right after the current action: name, level and element; the four stats; the physical and magic values of damage, armour, critical, critical resistance and critical damage side by side; hit, evasion, magic resistance, status resistance, armour penetration and stability; and the statuses with their count. A rating that differs from its entry value SHALL show the entry value struck through before the current value, the current value in the lowered colour when it is lower and in the raised colour when it is higher. Each status SHALL be one block with the skill's icon (技 for a monster's skill), its name, what is left of it — `剩 N 回合`, `這回合`, `到下一擊`, or `常駐` when `remainingRounds` is null and it is not a next hit — and its effect lines, a status with `added` true on a pale gold ground, and `沒有狀態` when the list is empty. Only the status list SHALL scroll.

Each panel SHALL be 300 wide and as tall as the stage, 12 from the stage's edge, drawn straight on the shared background and scaled with the stage. The panels SHALL be shown only when the window is at least 1,014 times the stage's scale wide and at least 624 high; otherwise neither SHALL be shown and the stage SHALL be unchanged. They SHALL NOT be shown while the simulation is being awaited or has failed, nor on any other screen.

#### Scenario: A wide window shows the panels

- **GIVEN** a simulation shown in a 1440×720 window
- **WHEN** the action that lowers the monster's physical armour from 64 to 51 has just played
- **THEN** the right panel shows physical armour as 64 struck through followed by 51 in the lowered colour, and the status of that skill on a pale gold ground

#### Scenario: Window sizes

- **WHEN** a simulation is shown in each of these windows
- **THEN** the panels are shown or not as follows:

| Window | Panels |
| ------ | ------ |
| 1440×720 | shown |
| 1920×950 | shown |
| 960×950 | not shown |
| 844×390 | not shown |
| 390×780 | not shown |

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