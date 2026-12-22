# honour Specification

## Purpose

The honour hall lets a character trade the medals in their bag for equipment, consumables, keys, materials or an honour-only mercenary. This capability covers the exchange rules and the honour API, including the details the honour screen shows for each exchange.

## Requirements

### Requirement: Honour listing

`GET /api/honour` SHALL return every medal item in content order with the quantity in the character's bag, and every exchange in content order with its reward (kind `item` or `mercenary`, reward id and name, quantity), its cost (each medal with the quantity needed and the quantity owned) and `affordable`, which SHALL be true only when every medal in the cost is owned in at least the needed quantity. Medals SHALL be counted from the bag only, not from equipment.

#### Scenario: Listing with medals in the bag

- **WHEN** a character with 14 continent medals and 6 kingdom medals requests the honour listing
- **THEN** the medals list the five medals in content order with owned 14, 6, 0, 0, 0, and each exchange reports its cost with the owned quantities

##### Example: affordability

| Exchange | Cost | Owned | Affordable |
| --- | --- | --- | --- |
| honour-9 (巨石槌) | continent 2 | continent 14 | true |
| honour-12 | continent 12 | continent 14 | true |
| honour-1 (C級傭兵) | continent 13, kingdom 13 | continent 14, kingdom 6 | false |
| honour-142 (劣質打孔石 ×3) | one of each medal | continent 14, kingdom 6, others 0 | false |


<!-- @trace
source: bag-expansion-rules
updated: 2026-12-02
code:
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/EndlessBattle.Application/Economy/DepotService.cs
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - backend/EndlessBattle.Application/Inventory/IDepotRepository.cs
  - backend/EndlessBattle.Api/Endpoints/DepotEndpoints.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterDepot.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/Adventure/DropApplier.cs
  - backend/EndlessBattle.Infrastructure/Persistence/BagExpansionsJson.cs
  - backend/db/ddl/V000000024__remove_bank.sql
  - backend/EndlessBattle.Domain/Characters/CharacterFactory.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/db/ddl/V000000025__remove_depot.sql
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/BagExpansionsTests.cs
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - docs/research/wog45/gaps.md
  - backend/EndlessBattle.Domain/Missions/MissionRewards.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - backend/EndlessBattle.Tests/Api/HonourEndpointsTests.cs
  - backend/EndlessBattle.Tests/Support/InMemoryDepotRepository.cs
  - backend/db/ddl/V000000022__bag_expansions_per_category.sql
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Forge/SynthesisTests.cs
  - backend/EndlessBattle.Api/Program.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - frontend/src/ui/BagScreen.tsx
  - docs/superpowers/specs/2026-10-22-wog-remake-rulings.md
  - backend/EndlessBattle.Domain/Items/BagExpansions.cs
  - admin/src/content/shared/ContentFormModal.tsx
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Api/Endpoints/BankEndpoints.cs
  - backend/EndlessBattle.Domain/Economy/DepotRules.cs
  - backend/EndlessBattle.Tests/Domain/Items/BagExpansionTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/content/items.json
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Domain/Items/InventoryEntry.cs
  - backend/EndlessBattle.Domain/Items/ItemCategory.cs
  - backend/EndlessBattle.Tests/Domain/Economy/DepotRulesTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Infrastructure/Persistence/DepotRepository.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - admin/src/content/items/ItemVo.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Application/Economy/ShopService.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Domain/Economy/Bank.cs
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - frontend/src/ui/BagScreen.css
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Domain/Forge/Synthesis.cs
  - backend/db/ddl/V000000023__replace_bag_items_with_ticket.sql
  - docs/superpowers/specs/2026-10-21-wog-remake-design.md
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Domain/Items/BagExpansion.cs
  - backend/EndlessBattle.Tests/Domain/Items/InventoryRulesTests.cs
  - backend/EndlessBattle.Domain/Items/ConsumableKind.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - backend/content/missions.json
  - backend/EndlessBattle.Tests/Content/ItemTableTests.cs
  - frontend/src/api/schema.ts
  - frontend/src/ui/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Tests/Support/TestCharacters.cs
  - frontend/src/api/client.ts
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - backend/EndlessBattle.Domain/Equipment/Unequipping.cs
  - admin/src/content/items/itemLabels.ts
  - backend/EndlessBattle.Domain/Honour/HonourShop.cs
  - backend/EndlessBattle.Tests/Domain/Economy/BankTests.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Application/Economy/BankService.cs
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - backend/EndlessBattle.Domain/Items/InventoryRules.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/DropApplierTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/api/characterData.ts
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - frontend/src/game/character.ts
  - backend/content/recipes.json
tests:
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/api/characterData.test.ts
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/BagScreen.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/api/inventoryData.test.ts
-->

---
### Requirement: Exchanging medals for a reward

`POST /api/honour/exchange` with an exchange id SHALL take the cost from the bag in the same order as mission delivery (unenhanced rows first, then fewer to more, then lower id), then add the reward: an item reward SHALL go into the bag in the reward's quantity, and a mercenary reward SHALL start a new contract that is resting. The character's version SHALL be written first so a concurrent change conflicts. The response SHALL be the honour listing after the exchange.

#### Scenario: Exchanging for an item

- **WHEN** a character with 14 continent medals exchanges honour-9
- **THEN** the bag has 12 continent medals and one 巨石槌, and the returned listing shows continent owned 12

#### Scenario: Exchanging for a mercenary

- **WHEN** a character without a contract and with 13 continent and 13 kingdom medals exchanges honour-1
- **THEN** both medals are used up and the character has a resting contract for C級傭兵


<!-- @trace
source: honour-screen
updated: 2026-11-14
code:
  - frontend/src/assets/honour/felt.webp
  - backend/EndlessBattle.Tests/Api/HonourEndpointsTests.cs
  - frontend/src/ui/honour/HonourSheet.tsx
  - frontend/src/assets/placeholders/items/head.svg
  - frontend/src/assets/placeholders/items/medal.svg
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Api/Endpoints/HonourEndpoints.cs
  - frontend/src/assets/placeholders/items/weapon.svg
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/assets/honour/rack-frame.webp
  - docs/art/README.md
  - frontend/src/game/inventory.ts
  - frontend/src/ui/honour/testing.ts
  - frontend/src/assets/placeholders/items/hand.svg
  - frontend/src/ui/honour/HonourScreen.css
  - docs/art/prompts/demo/generations.jsonl
  - frontend/src/ui/honour/RewardPicture.tsx
  - backend/EndlessBattle.Application/Honour/HonourService.cs
  - frontend/src/assets/placeholders/items/key.svg
  - docs/art/prompts/demo/AssetsJ.md
  - frontend/src/api/companionData.ts
  - frontend/src/assets/placeholders/items/foot.svg
  - frontend/src/assets/honour/tag.webp
  - frontend/src/assets/placeholders/items/consumable.svg
  - frontend/src/ui/honour/HonourRack.tsx
  - frontend/src/ui/honour/HonourScreen.tsx
  - frontend/src/assets/content-manifest.json
  - frontend/src/ui/companions/KeeperSay.tsx
  - frontend/src/assets/honour/mercenary-helmet.webp
  - docs/art/prompts/demo/AssetsJSpare.md
  - backend/EndlessBattle.Tests/Domain/Honour/HonourShopTests.cs
  - frontend/src/ui/theme.css
  - frontend/src/ui/BagScreen.tsx
  - frontend/src/ui/companions/BackButton.tsx
  - frontend/src/assets/placeholders/items/stone.svg
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - frontend/src/api/schema.ts
  - frontend/src/assets/placeholders/items/refine-stone.svg
  - frontend/src/assets/placeholders/items/accessory.svg
  - backend/EndlessBattle.Tests/Api/HonourResponseTests.cs
  - docs/art/prompts/demo/AssetsJItem.md
  - frontend/src/assets/honour/medal-case.webp
  - frontend/src/assets/placeholders/items/body.svg
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/assets/placeholders/items/material.svg
tests:
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/api/companionData.test.ts
  - frontend/src/ui/BagScreen.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/test/honourContent.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/test/fixtures.ts
-->

---
### Requirement: Exchange refusals

An exchange SHALL be refused with reasons and SHALL change nothing. An unknown exchange id SHALL be refused with `HONOUR_UNKNOWN` alone. Otherwise the reasons SHALL be listed in this order: `MEDALS_MISSING` when any medal is short, `MERCENARY_HIRED` when the reward is a mercenary and a contract already exists, `BAG_FULL` when the item reward does not fit in its category of the bag after the medals are paid.

#### Scenario: Short of medals and already hired

- **WHEN** a character with a contract and 5 continent medals exchanges honour-1
- **THEN** the exchange is refused with `MEDALS_MISSING`, `MERCENARY_HIRED` and the bag is unchanged

##### Example: refusals

| Situation | Reasons |
| --- | --- |
| exchange id `honour-999` | `HONOUR_UNKNOWN` |
| honour-10 with 4 continent medals | `MEDALS_MISSING` |
| honour-1 with enough medals and a contract | `MERCENARY_HIRED` |
| honour-1 with 5 continent medals and a contract | `MEDALS_MISSING`, `MERCENARY_HIRED` |
| honour-9 with enough medals and the weapon bag full | `BAG_FULL` |

---
### Requirement: Exchange details in the listing

Each exchange in the honour listing SHALL carry exactly one of `item` and `mercenary` according to its kind. `item` SHALL give the reward item's category, consumable kind, stat bonus, equipment requirements, holes, refine maximum, bound flag, supply HP and SP, amount, and the elixir (kind, multiplier, seconds) when it is an elixir; it SHALL NOT give a `key`. Equipment requirements SHALL list only stats with a minimum above zero, each with `stat` (`strength`, `intelligence`, `agility` or `spirit`), `minimum` and `met`, where `met` SHALL compare the character's base stats without equipment bonuses, as when equipping. `mercenary` SHALL give the catalogue's fights, money, drop and experience percents and death cost. The listing SHALL also give `hiredMercenaryName`, the current contract's name, or null without a contract.

#### Scenario: Weapon requirement not met

- **WHEN** a character with base strength 300 requests the honour listing
- **THEN** honour-11 (刺心者) has category `Weapon`, holes 2, refine maximum 4, bound true, and requirements `[strength 435 met false]`

##### Example: details

| Exchange | Detail |
| --- | --- |
| honour-9 (巨石槌) | Weapon; bonus strength 5, intelligence 13, spirit 15, attack 225, defense 14, magic defense 16; requirement strength 145; holes 2; refine maximum 5; bound |
| honour-133 (90000HP回復劑 ×10) | Consumable, consumable kind Supply, supply HP 90000, no requirements |
| honour-29 (靜止鑰匙) | Key; no key place or seconds; bound |
| honour-1 (C級傭兵) | mercenary: fights 900, money 70, drop 70, experience 100, death cost 2 |

#### Scenario: Hired mercenary name

- **WHEN** a character whose contract was renamed 葛雷 requests the honour listing
- **THEN** `hiredMercenaryName` is `葛雷`; without a contract it is null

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
  - backend/EndlessBattle.Tests/Content/ItemTableTests.cs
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
  - backend/EndlessBattle.Tests/Content/CompanionTableTests.cs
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
  - backend/EndlessBattle.Tests/Content/OfficialLiberationContentTests.cs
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
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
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