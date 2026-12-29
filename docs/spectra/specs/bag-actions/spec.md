# bag-actions Specification

## Purpose

Defines the bag contents the game API returns for each item and the rules for equipping, unequipping, filling the supply slot and selling items back to the shop. The bag screen relies on these fields and refusals; they describe the existing behaviour plus the item fields and the medal sale rule added with the new bag screen.

## Requirements

### Requirement: Bag contents

`GET /api/inventory` SHALL return the bag as twelve categories in the order Weapon, Head, Body, Hand, Foot, Accessory, Consumable, Stone, RefineStone, Material, Medal, Key, each with its capacity and its items not currently equipped, ordered by inventory id ascending; the equipment as every occupied slot of the six equipment slots; and `bonus`, the sum of the six equipment slots' item bonus, refine bonus and socketed stone bonus. Every item SHALL carry its inventory id, item id, name, category, consumable kind, quantity, bonus, requirements, job id, supply health and mana points, amount, refine level, refine maximum, refine bonus, holes, sockets (hole, stone id, stone name, rolled bonus), price, bound flag, refine stone level, enhanced flag and weapon skill.

#### Scenario: Bag and loadout

- **WHEN** a character with a sword in the bag and an equipped armour requests the inventory
- **THEN** the Weapon category lists the sword, the Body category does not list the armour, the equipment lists the armour in the Body slot and `bonus` includes the armour's bonus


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
### Requirement: Item fields for the bag screen

Every item in inventory responses SHALL also carry:

- `contentOrder`: the item's zero-based position in the content item list;
- `weaponSkill.skillId` alongside the weapon skill's name, level and rate;
- `elixir`: for elixirs, the buff kind, multiplier and seconds; otherwise null;
- `stone`: for stones, whether it is random, the fixed bonus, and for random stones the minimum and maximum bonus; otherwise null;
- `refineRanges`: for refine stones, each stat with a non-null range as the stat's complete field name with minimum and maximum, in the order attack, magicAttack, defense, magicDefense, maxHealthPoints, strength, intelligence, agility, spirit; otherwise empty.

An item SHALL NOT carry `key`: a key is an item of the category `Key` with no effect of its own (see the `region-liberation` capability, "Every place is entered without a key or a pass").

#### Scenario: Content order follows the content file

- **WHEN** a character holding two items whose content positions are 3 and 10 requests the inventory
- **THEN** the items report `contentOrder` 3 and 10

#### Scenario: Effect values of non-equipment items

- **WHEN** a character holding an elixir, a fixed stone, a random stone, a refine stone and a key requests the inventory
- **THEN** each item carries its own effect values and the other effect fields are null or empty, and no item has a `key` field

##### Example: effect fields

| Item (test content) | Field | Value |
| --- | --- | --- |
| `test-exp-elixir` (Experience ×1.5 for 3600 seconds) | `elixir` | `{ kind: "Experience", multiplier: 1.5, seconds: 3600 }` |
| `test-stone` (fixed attack 5) | `stone` | `{ random: false, fixed.attack: 5, minimum: null, maximum: null }` |
| `test-random-stone` (random attack 1～5) | `stone` | `{ random: true, minimum.attack: 1, maximum.attack: 5 }` |
| `test-refine-stone` (Lv 1, attack 1～2, defense 1～2) | `refineRanges` | `[{ stat: "attack", minimum: 1, maximum: 2 }, { stat: "defense", minimum: 1, maximum: 2 }]` |
| `test-key` (category `Key`) | `elixir`, `stone` / `refineRanges` | null / empty |
| `test-sword` | `elixir`, `stone` / `refineRanges` | null / empty |

#### Scenario: Weapon skill carries its skill id

- **WHEN** a character holding a weapon with a skill requests the inventory
- **THEN** the item's weapon skill carries the skill id, name, level and rate

##### Example: test weapon

- **GIVEN** `test-burst-blade` with weapon skill `burst` at level 2 and rate 100
- **WHEN** the inventory is requested
- **THEN** its `weaponSkill` is `{ skillId: "burst", name: <name of burst>, level: 2, rate: 100 }`

#### Scenario: Refine stone that rolls maximum health points

- **WHEN** a character holding a refine stone whose content range is maximum HP 25–50 requests the inventory
- **THEN** its `refineRanges` is `[{ stat: "maxHealthPoints", minimum: 25, maximum: 50 }]`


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
### Requirement: Equipping an item

`POST /api/inventory/equip` with an `inventoryId` SHALL equip that bag item and return the inventory. An equipment item SHALL go to the slot of its category; the item previously in that slot SHALL return to the bag, so the category's used slots do not change. The request SHALL be refused with HTTP 400 and SHALL change nothing when: `inventoryId` is missing (`REQUEST_INVALID`); the item is equipped (`ALREADY_EQUIPPED`); the item is not in the character's bag (`ITEM_NOT_FOUND`); the item is not equipment, a supply item included (`NOT_EQUIPMENT`); the item's job id differs from the character's job (`JOB_MISMATCH`), and each of strength, intelligence, agility and charisma below the requirement (`STAT_TOO_LOW:<stat>`), reported together in that order.

#### Scenario: Swapping a weapon in a full category

- **WHEN** a character with a full Weapon category and a sword equipped equips another sword from the bag
- **THEN** the new sword is in the Weapon slot, the old sword is in the bag and the Weapon category still lists the same number of items

#### Scenario: Requirement not met

- **WHEN** a character with strength 10 equips a weapon requiring strength 15
- **THEN** the request is refused with `STAT_TOO_LOW:strength` and nothing is equipped

#### Scenario: A pet egg cannot be equipped

- **WHEN** a character equips a region egg from the bag
- **THEN** the request is refused with `NOT_EQUIPMENT` and nothing changes

#### Scenario: A potion cannot be equipped

- **GIVEN** 12 50HP回復劑 in the bag
- **WHEN** the client sends `POST /api/inventory/equip` with that stack's `inventoryId`
- **THEN** the request is refused with `NOT_EQUIPMENT` and the stack stays in the bag with 12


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
### Requirement: Unequipping an item

`POST /api/inventory/unequip` with a `slot` SHALL return the item in that slot to the bag and return the inventory. `Supply` SHALL NOT be a slot: a request naming it SHALL be refused as an unknown slot. The request SHALL be refused with HTTP 400 and SHALL change nothing when the slot is missing or unknown (`REQUEST_INVALID`), the slot is empty (`SLOT_EMPTY`), or the item does not fit in its bag category (`BAG_FULL`).

#### Scenario: Unequipping into a full category

- **WHEN** a character whose Head category is full unequips the Head slot
- **THEN** the request is refused with `BAG_FULL` and the helmet stays equipped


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
### Requirement: Selling an item

`POST /api/shop/sell` with an `inventoryId` and a `quantity` SHALL remove that quantity from the bag stack, add `floor(price × 0.5 × quantity)` money, and return the inventory; bound items SHALL be sellable. The request SHALL be refused with HTTP 400 and SHALL change nothing when: the item is equipped (`EQUIPPED`); the item is not in the character's bag (`ITEM_NOT_FOUND`); the item is a medal (`NOT_FOR_SALE`); the quantity is not 1 for equipment or not between 1 and the stack's quantity for other items (`INVALID_QUANTITY`). `NOT_FOR_SALE` SHALL be reported before `INVALID_QUANTITY`.

#### Scenario: Selling part of a stack

- **WHEN** a character with 2,000 money sells 3 of 30 small potions priced 20
- **THEN** the bag lists 27 small potions and the character has 2,030 money

#### Scenario: Medals cannot be sold

- **WHEN** a character sells 1 continent medal
- **THEN** the request is refused with `NOT_FOR_SALE`, the medal stays in the bag and the money is unchanged

##### Example: sale refusals

| Request | Reason |
| --- | --- |
| an equipped sword | `EQUIPPED` |
| `inventoryId` 999999 | `ITEM_NOT_FOUND` |
| a medal with quantity 0 | `NOT_FOR_SALE` |
| a sword with quantity 2 | `INVALID_QUANTITY` |
| 31 of 30 small potions | `INVALID_QUANTITY` |

<!-- @trace
source: bag-screen
updated: 2026-12-03
code:
  - frontend/src/ui/ShopAndForgeScreen.css
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/bag/DetailActions.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/bag/icon-foot.webp
  - frontend/src/ui/ShopAndForgeScreen.tsx
  - frontend/src/assets/bag/icon-consumable.webp
  - frontend/src/ui/stage/screenImages.ts
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/assets/bag/gem-purple.webp
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/bag/ExpansionDialog.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/StatsPanel.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - docs/superpowers/specs/2026-10-23-deferred-backlog.md
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/assets/bag/socket-empty.webp
  - frontend/src/game/bagText.ts
  - frontend/src/ui/theme.css
  - frontend/src/assets/bag/icon-refine-stone.webp
  - frontend/src/assets/bag/gem-yellow.webp
  - frontend/src/ui/ForgePage.tsx
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/assets/bag/icon-hand.webp
  - frontend/src/assets/bag/tray-wood.webp
  - frontend/src/assets/bag/icon-body.webp
  - frontend/src/ui/bag/BagCell.tsx
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Economy/ShopTests.cs
  - frontend/src/ui/bag/useScrollHints.ts
  - frontend/src/assets/bag/gem-white.webp
  - frontend/src/assets/bag/tag.webp
  - frontend/src/assets/bag/armory.webp
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/bag/BagDialog.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - frontend/src/assets/bag/icon-medal.webp
  - frontend/src/api/inventoryData.ts
  - frontend/src/game/bag.ts
  - frontend/src/assets/bag/gem-red.webp
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - frontend/src/assets/bag/icon-weapon.webp
  - frontend/src/assets/bag/icon-key.webp
  - frontend/src/assets/bag/gem-green.webp
  - frontend/src/ui/bag/gemImages.ts
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/bagWidgets.tsx
  - frontend/src/assets/bag/icon-accessory.webp
  - frontend/src/assets/bag/icon-material.webp
  - docs/superpowers/specs/2026-10-21-wog-remake-design.md
  - frontend/src/ui/BagScreen.css
  - frontend/src/ui/BagScreen.tsx
  - frontend/src/api/schema.ts
  - frontend/src/ui/bag/SaleDialog.tsx
  - frontend/src/ui/bag/SortSlip.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - docs/art/README.md
  - frontend/src/ui/bag/BagScreen.css
  - frontend/src/assets/bag/icon-stone.webp
  - frontend/src/assets/bag/icon-head.webp
  - frontend/src/assets/bag/gem-blue.webp
tests:
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/bagWidgets.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/BagScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/ShopAndForgeScreen.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Selling several items at once

`POST /api/shop/sell-batch` with `sales`, a list of entries each holding an `inventoryId` and a `quantity`, SHALL sell every entry in one step: remove each quantity from its bag stack, add the sum over the entries of `floor(price × 0.5 × quantity)` money, and return the inventory. Every entry SHALL follow the rules of selling a single item. When any entry is refused the whole request SHALL be refused with HTTP 400, SHALL change nothing, and SHALL carry the reason codes of the first refused entry in request order. The request SHALL be refused with `REQUEST_INVALID` and SHALL change nothing when `sales` is missing or empty, or names the same `inventoryId` twice. The number of entries SHALL NOT be limited beyond that, and the stacks of one request SHALL be written to the database together, not one save per entry.

#### Scenario: Selling three kinds in one request

- **GIVEN** a character with 2,000 money, 30 small potions priced 20, a wooden sword priced 15 and 7 iron ore priced 5
- **WHEN** the character sends the sales in the example
- **THEN** the bag lists 20 small potions and no wooden sword and no iron ore, and the character has 2,124 money

##### Example: money is floored per entry

| Entry | Quantity | Price | Money |
| --- | --- | --- | --- |
| small potion | 10 | 20 | 100 |
| wooden sword | 1 | 15 | 7 |
| iron ore | 7 | 5 | 17 |
| total | | | 124 |

#### Scenario: One refused entry refuses the whole request

- **GIVEN** a character with 2,000 money, 30 small potions and 1 continent medal
- **WHEN** the character sends sales for 10 small potions and then 1 continent medal
- **THEN** the request is refused with `NOT_FOR_SALE`, the bag still lists 30 small potions and the medal, and the money is 2,000

#### Scenario: Refusals of the request as a whole

- **WHEN** the request is one of the rows in the example
- **THEN** it is refused with the reason shown and nothing changes

##### Example: batch refusals

| Request | Reason |
| --- | --- |
| no `sales` field | `REQUEST_INVALID` |
| `sales` is an empty list | `REQUEST_INVALID` |
| two entries with the same `inventoryId` | `REQUEST_INVALID` |
| an entry for an equipped sword | `EQUIPPED` |
| an entry with `inventoryId` 999999 | `ITEM_NOT_FOUND` |
| an entry selling 31 of 30 small potions | `INVALID_QUANTITY` |
| an entry selling 2 of one sword | `INVALID_QUANTITY` |