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

Each exchange in the honour listing SHALL carry exactly one of `item` and `mercenary` according to its kind. `item` SHALL give the reward item's category, consumable kind, stat bonus, equipment requirements, holes, refine maximum, bound flag, supply HP and SP, amount, the elixir (kind, multiplier, seconds) when it is an elixir, and the key (place name, seconds) when it is a key. Equipment requirements SHALL list only stats with a minimum above zero, each with `stat` (`strength`, `intelligence`, `agility` or `spirit`), `minimum` and `met`, where `met` SHALL compare the character's base stats without equipment bonuses, as when equipping. `mercenary` SHALL give the catalogue's fights, money, drop and experience percents and death cost. The listing SHALL also give `hiredMercenaryName`, the current contract's name, or null without a contract.

#### Scenario: Weapon requirement not met

- **WHEN** a character with base strength 300 requests the honour listing
- **THEN** honour-11 (刺心者) has category `Weapon`, holes 2, refine maximum 4, bound true, and requirements `[strength 435 met false]`

##### Example: details

| Exchange | Detail |
| --- | --- |
| honour-9 (巨石槌) | Weapon; bonus strength 5, intelligence 13, spirit 15, attack 225, defense 14, magic defense 16; requirement strength 145; holes 2; refine maximum 5; bound |
| honour-133 (90000HP回復劑 ×10) | Consumable, consumable kind Supply, supply HP 90000, no requirements |
| honour-29 (靜止鑰匙) | Key; key place 靜止之城, 86400 seconds; bound |
| honour-1 (C級傭兵) | mercenary: fights 900, money 70, drop 70, experience 100, death cost 2 |

#### Scenario: Hired mercenary name

- **WHEN** a character whose contract was renamed 葛雷 requests the honour listing
- **THEN** `hiredMercenaryName` is `葛雷`; without a contract it is null

<!-- @trace
source: stats-seven-to-four
updated: 2026-12-07
code:
  - backend/EndlessBattle.Tests/Support/ApiClientExtensions.cs
  - frontend/src/game/jobPages.ts
  - admin/src/content/items/ItemVo.ts
  - backend/db/ddl/V000000030__drop_removed_character_stats_columns.sql
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - frontend/src/ui/create/JobBook.css
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - frontend/src/ui/create/JobBook.tsx
  - backend/EndlessBattle.Domain/Pets/PetBattle.cs
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Application/Jobs/JobService.cs
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - frontend/src/game/battleLog.ts
  - frontend/src/ui/create/flavor.ts
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentRulesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Application/Honour/HonourService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/db/dml/V000000028__convert_characters_to_four_stats.sql
  - frontend/src/ui/character/CharacterScreen.css
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - frontend/src/api/publicData.ts
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - admin/src/content/jobs/JobVo.ts
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Domain/Forge/Socket.cs
  - admin/src/content/shared/stats.ts
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/db/ddl/V000000029__drop_removed_character_stats.sql
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Domain/Characters/DerivedStats.cs
  - backend/EndlessBattle.Domain/Characters/CreateCharacterCommand.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/ui/character/JobPages.css
  - backend/EndlessBattle.Tests/Domain/Pets/PetBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/DerivedStatsTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - backend/EndlessBattle.Domain/Forge/Refine.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/create/CreateScreen.tsx
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Tests/Domain/World/PlaceMonstersTests.cs
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Domain/Rest/Hotel.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/game/jobTexts.ts
  - frontend/src/game/bag.ts
  - backend/EndlessBattle.Domain/Equipment/EquipmentRules.cs
  - backend/EndlessBattle.Tests/Domain/Forge/SocketTests.cs
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - frontend/src/ui/shop/testing.ts
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Tests/Domain/Forge/StoneMergeTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - frontend/src/game/inventory.ts
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Domain/BaseStatsTests.cs
  - frontend/src/ui/character/AbilitiesPage.tsx
  - backend/EndlessBattle.Tests/Domain/Rest/InnTests.cs
  - frontend/src/ui/forge/testing.ts
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Tests/Api/HonourResponseTests.cs
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - backend/db/ddl/V000000027__character_stats_to_four.sql
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - frontend/src/ui/bag/StatsPanel.tsx
  - frontend/src/ui/character/JobDetail.tsx
  - admin/src/report/ReportPage.tsx
  - frontend/src/game/creationDraft.ts
  - backend/EndlessBattle.Domain/Characters/CharacterFactory.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - admin/src/content/monsters/MonsterVo.ts
  - backend/EndlessBattle.Domain/Characters/BaseStats.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReport.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Rest/HotelTests.cs
  - backend/content/skills.json
  - frontend/src/game/honour.ts
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/game/skillOverview.ts
  - frontend/src/api/characterData.ts
  - admin/src/content/monsters/monsterFormValues.ts
  - frontend/src/ui/bag/testing.ts
  - backend/EndlessBattle.Tests/Api/ErrorCodeFormatTests.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Support/TestSkills.cs
  - backend/openapi/EndlessBattle.Api.json
  - admin/src/content/items/testData.ts
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Domain/Progression/LevelUp.cs
  - backend/EndlessBattle.Tests/Content/OfficialItemStatsTests.cs
  - frontend/src/game/stats.ts
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - frontend/src/game/pets.ts
  - backend/EndlessBattle.Tests/Domain/Items/BuffsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/EnhancementJson.cs
  - backend/EndlessBattle.Tests/Domain/Forge/RefineTests.cs
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/content/items.json
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - frontend/src/game/characterScreen.ts
  - frontend/src/game/errorText.ts
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Tests/Application/PetServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - admin/src/content/items/itemLabels.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/game/jobBook.ts
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Application/Admin/Content/ContentRecords.cs
  - backend/EndlessBattle.Api/Endpoints/JobEndpoints.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Support/TestCharacters.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - admin/src/content/monsters/MonsterConverter.ts
tests:
  - frontend/src/api/publicData.test.ts
  - admin/src/report/compare.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/game/jobPages.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/stats.test.ts
  - frontend/src/game/inventory.test.ts
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/shop.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/ui/create/CreateSubmit.test.tsx
  - frontend/src/game/skills.test.ts
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/create/JobBook.test.tsx
  - admin/src/report/ReportPage.test.tsx
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/game/creationDraft.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/errorText.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/honour.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/create/CreateScreen.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/api/skillData.test.ts
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - admin/src/content/jobs/JobListPage.test.tsx
-->