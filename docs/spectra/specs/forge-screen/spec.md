# forge-screen Specification

## Purpose

The forge screen is the redesigned forge opened from the town's market: the smith stands behind a counter with three ledgers (refine, socket, synthesis), and each ledger opens into a full page where the player picks equipment, a recipe or a refine stone and works on it in a card. Every roll ends in a result popup that can repeat the same action.

## Requirements

### Requirement: Entering and leaving the forge screen

Clicking "鐵舖" in the town's market SHALL open the forge screen with a circular reveal centred on the stage point (195 + 115kp, 435kp + 19), where kp is the stage height / 756. The back button "市集" SHALL close it with the reverse reveal toward the same point and SHALL show the town at the market segment with the latest character the forge screen holds. The forge screen SHALL make no adventure requests.

#### Scenario: Reveal origin follows the stage height

- **WHEN** the forge is opened
- **THEN** the reveal is centred on the market's forge sign

##### Example: Origins

| Stage height | Origin |
| --- | --- |
| 624 | (289.9, 378.0) |
| 700 | (301.5, 421.8) |
| 780 | (313.7, 467.8) |

#### Scenario: Back returns to the market with the latest money

- **WHEN** the player synthesizes an item and clicks "市集"
- **THEN** the town is shown at the market segment with the money after the synthesis


<!-- @trace
source: town-new-panorama
updated: 2026-12-10
code:
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/ui/temple/TempleScreen.tsx
  - frontend/src/game/missions.ts
  - docs/art/prompts/demo/AssetsJArt.md
  - frontend/src/assets/town/panorama-dusk.webp
  - frontend/src/game/town.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/db/dml/V000000034__fill_character_rebirth_growth.sql
  - frontend/src/assets/companions/barton.webp
  - frontend/src/assets/temple/interior.webp
  - frontend/src/assets/temple/quill.webp
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/assets/town/panorama-dawn.webp
  - frontend/src/game/honour.ts
  - frontend/src/assets/shop/keeper-5.webp
  - frontend/src/assets/shop/keeper-1.webp
  - frontend/src/assets/title/clerk.webp
  - backend/EndlessBattle.Api/Program.cs
  - frontend/src/assets/shop/keeper-4.webp
  - frontend/src/game/stageLayout.ts
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/ui/forge/ForgeScreen.tsx
  - backend/EndlessBattle.Domain/Progression/LevelUp.cs
  - frontend/src/ui/temple/RebirthDonePopup.tsx
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - frontend/src/api/schema.ts
  - frontend/src/game/equipmentActivity.ts
  - docs/art/prompts/demo/AssetsJBg.md
  - frontend/src/game/inn.ts
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/assets/forge/smith.webp
  - frontend/src/assets/town/panorama-day.webp
  - frontend/src/game/shop.ts
  - backend/EndlessBattle.Tests/Api/RebirthEndpointsTests.cs
  - frontend/src/api/rebirthData.ts
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/assets/shop/keeper-3.webp
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/assets/shop/keeper-7.webp
  - docs/art/README.md
  - frontend/src/assets/inn/innkeeper.webp
  - frontend/src/assets/temple/priest.webp
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/game/companions.ts
  - frontend/src/api/client.ts
  - frontend/src/game/forgeScreen.ts
  - backend/EndlessBattle.Domain/Adventure/SavedWait.cs
  - frontend/src/ui/honour/HonourScreen.css
  - backend/db/ddl/V000000033__add_character_rebirth_growth.sql
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - docs/art/prompts/demo/AssetsJSpare.md
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/inn/InnScreen.tsx
  - frontend/src/ui/shop/shopLayout.ts
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - frontend/src/assets/temple/stamp.webp
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthRulesTests.cs
  - frontend/src/ui/inn/InnScreen.css
  - frontend/src/ui/town/TownScreen.css
  - frontend/src/assets/shop/keeper-2.webp
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - frontend/src/ui/temple/TempleScreen.css
  - backend/EndlessBattle.Domain/Progression/Rebirth.cs
  - frontend/src/assets/temple/oath-paper.webp
  - frontend/src/assets/town/panorama-night.webp
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - frontend/src/game/rebirth.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/theme.css
  - frontend/src/assets/companions/mira.webp
  - backend/EndlessBattle.Domain/Characters/RoundGrowth.cs
  - backend/EndlessBattle.Domain/Progression/RebirthRules.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/companions/CompanionsScreen.css
  - frontend/src/ui/temple/RebirthConfirmPopup.tsx
  - frontend/src/assets/shop/keeper-6.webp
tests:
  - frontend/src/game/missions.test.ts
  - frontend/src/game/rebirth.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/temple/TempleScreen.test.tsx
  - frontend/src/game/inn.test.ts
  - frontend/src/ui/town/TownScreen.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/game/honour.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/shop.test.ts
  - frontend/src/game/town.test.ts
-->

---
### Requirement: Loading the forge screen

Opening the forge screen SHALL request the character, the inventory, the recipe list and the refine stone catalogue. While they load, the money SHALL show an empty placeholder, the ledgers SHALL still open, and an opened page SHALL show six blank placeholder rows and no bookmarks. When a request fails, the screen SHALL show the load failure popup with `回城鎮` (see the `action-feedback` capability, "Shared load failure popup"), whether or not a ledger is open; behind it the money and an opened page SHALL keep their loading look, the smith SHALL NOT say a line for the failure and his speech bubble SHALL be hidden while the popup is shown, and pressing `再試一次` SHALL request the four again; after a successful retry the smith SHALL say the ledger's line again.

#### Scenario: Load failure can retry

- **WHEN** the recipe list request fails, the player presses `再試一次` and the second load succeeds
- **THEN** the popup closes and the ledgers show their recipes

#### Scenario: The smith does not speak the failure

- **WHEN** the inventory request fails and no ledger is open
- **THEN** the load failure popup is shown and the smith's speech bubble is not shown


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
### Requirement: Smith and ledger shelf

The top of the screen SHALL show the smith, a speech bubble and the money. The counter SHALL hold three ledgers in this order: 精鍊, 鑲嵌, 合成. The middle ledger SHALL be shown whole with its name label and the two others half visible at the sides. Clicking a side ledger, or swiping horizontally more than 40 px, SHALL bring the next ledger to the middle; clicking the middle ledger SHALL open it. The smith's line SHALL follow the middle ledger and the book state; a "／" in a line marks a line break the speech bubble SHALL keep:

| State | Line |
| --- | --- |
| 精鍊 in the middle | 鐵砧空著呢。放上來，／我幫你把鈍邊都砸平整。 |
| 鑲嵌 in the middle | 裝備上的槽可不是裝飾品。／挑顆合適的石頭放進去吧。 |
| 合成 in the middle | 材料都帶齊了吧？剩下的，／交給我的爐子跟鎚子。 |
| Opening a ledger | 嗯，我瞧瞧。 |
| Ledger open | (bubble hidden) |
| Closing a ledger | 還有要敲的，／隨時拿過來。 |

#### Scenario: Swipe changes the ledger and the line

- **WHEN** the player swipes left 60 px on the shelf with 精鍊 in the middle
- **THEN** 鑲嵌 moves to the middle and the smith says "裝備上的槽可不是裝飾品。／挑顆合適的石頭放進去吧。"

#### Scenario: Short drag is a click

- **WHEN** the player drags 20 px on the middle ledger and releases
- **THEN** the ledger opens and does not change


<!-- @trace
source: forge-screen
updated: 2026-12-04
code:
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/ForgePage.tsx
  - frontend/src/assets/forge/ledger-socket.webp
  - frontend/src/ui/bagWidgets.tsx
  - docs/art/README.md
  - frontend/src/assets/forge/ledger-refine.webp
  - frontend/src/game/forgeRecipes.ts
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/game/forgeCards.ts
  - backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs
  - frontend/src/ui/ForgeScreen.css
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/api/forgeData.ts
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/testing.ts
  - frontend/src/api/client.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/game/refreshSignals.ts
  - frontend/src/assets/forge/workshop.webp
  - frontend/src/game/forgeScreen.ts
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/ui/ForgeScreen.tsx
  - frontend/src/ui/ForgePage.css
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/shop/ShopScreen.css
  - frontend/src/render/forgeLedgerBook.ts
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/game/forge.ts
  - frontend/src/ui/bag/categoryIcons.ts
  - frontend/src/api/schema.ts
  - frontend/src/assets/forge/smith.webp
  - frontend/src/ui/bag/BagCell.tsx
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/game/forgeResults.ts
tests:
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/bagWidgets.test.tsx
  - frontend/src/game/forge.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/refreshSignals.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/ForgeScreen.test.tsx
-->

---
### Requirement: Ledger book

Opening a ledger SHALL play the shared PixiJS book animation from the ledger's place on the counter to a full page, and the leather strap at the bottom right SHALL close it back to the counter. Changing a bookmark SHALL turn one page. Clicks SHALL be ignored while the animation plays. When PixiJS cannot start, opening and closing SHALL switch to the result immediately. Only one PixiJS application SHALL exist while the forge screen is shown, and it SHALL be destroyed when the forge screen closes.

#### Scenario: Without PixiJS the book switches at once

- **WHEN** PixiJS fails to start and the player opens the refine ledger
- **THEN** the refine page is shown at once and can be closed with the strap


<!-- @trace
source: forge-screen
updated: 2026-12-04
code:
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/ForgePage.tsx
  - frontend/src/assets/forge/ledger-socket.webp
  - frontend/src/ui/bagWidgets.tsx
  - docs/art/README.md
  - frontend/src/assets/forge/ledger-refine.webp
  - frontend/src/game/forgeRecipes.ts
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/game/forgeCards.ts
  - backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs
  - frontend/src/ui/ForgeScreen.css
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/api/forgeData.ts
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/testing.ts
  - frontend/src/api/client.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/game/refreshSignals.ts
  - frontend/src/assets/forge/workshop.webp
  - frontend/src/game/forgeScreen.ts
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/ui/ForgeScreen.tsx
  - frontend/src/ui/ForgePage.css
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/shop/ShopScreen.css
  - frontend/src/render/forgeLedgerBook.ts
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/game/forge.ts
  - frontend/src/ui/bag/categoryIcons.ts
  - frontend/src/api/schema.ts
  - frontend/src/assets/forge/smith.webp
  - frontend/src/ui/bag/BagCell.tsx
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/game/forgeResults.ts
tests:
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/bagWidgets.test.tsx
  - frontend/src/game/forge.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/refreshSignals.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/ForgeScreen.test.tsx
-->

---
### Requirement: Equipment pages

The refine and socket pages SHALL list equipment as cells in two sections, each under a small heading: `裝備中` with the equipment worn, then `背包` with the equipment in the bag, in bag order. A section with nothing to list, also after a bookmark filters it, SHALL be left out together with its heading; when both are empty the page SHALL show one line, `沒有可精鍊的裝備。` on the refine page and `沒有可鑲嵌的裝備。` on the socket page. The bookmarks SHALL be "全部" followed by the equipment categories in the order 武器, 頭部, 身體, 手部, 腳部, 飾品; the refine page SHALL NOT have "飾品" and SHALL NOT list accessories, because their refine maximum is 0. A cell SHALL NOT carry any mark for being worn; a refined item SHALL carry its "+N". A worn item that is inactive (`active` false in the inventory) SHALL have its whole cell covered by the inactive red, with its tags drawn above the red, and SHALL still open its card and be refined or socketed like any other item. On the refine page an item at its refine maximum SHALL be dimmed and tagged "上限". On the socket page each item SHALL be tagged "stones/holes", or "無孔" and dimmed when it has no hole; a dimmed item SHALL still open its card.

#### Scenario: Refine page leaves out accessories

- **WHEN** the player wears a ring and opens the refine ledger
- **THEN** the bookmarks are 全部, 武器, 頭部, 身體, 手部, 腳部 and the ring is not listed

#### Scenario: Socket page tags holes

- **WHEN** the player opens the socket ledger with a worn staff that has 1 stone in 3 holes and a ring with no hole
- **THEN** the staff is under `裝備中` with "1/3" and no other mark, and the ring is dimmed with "無孔"

#### Scenario: Only the worn section

- **GIVEN** a player wearing a helmet with no other head item in the bag
- **WHEN** the player selects the 頭部 bookmark on the refine page
- **THEN** only `裝備中` and the helmet are shown, with no `背包` heading

#### Scenario: Only the bag section

- **GIVEN** a player wearing nothing with one sword in the bag
- **WHEN** the player opens the refine ledger
- **THEN** only `背包` and the sword are shown, with no `裝備中` heading

#### Scenario: Nothing to refine

- **GIVEN** a player with no equipment worn or in the bag
- **WHEN** the player opens the refine ledger
- **THEN** the page shows `沒有可精鍊的裝備。` and no heading

#### Scenario: Inactive worn item

- **GIVEN** worn boots that are inactive
- **WHEN** the player opens the refine ledger
- **THEN** the boots' cell under `裝備中` is covered in red and pressing it opens the refine card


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
### Requirement: Refine card

Clicking an item on the refine page SHALL open its card with the item, `<category>・上限 +M` under its name (`<category>・裝備中・上限 +M` when the item is worn), "+N → +N+1" (or "上限" at the maximum), "成功率 X%" where X = 101 − 10 × (N + 1), and the refine bonus so far labelled `目前加成` (`無` when none). The card SHALL list only the refine stones in the bag whose level is N + 1, each with its name, stat ranges and "持有 n". The safe refine stone row SHALL show "持有 n" and toggle using it, and SHALL be disabled when n is 0. The "精鍊" seal SHALL be disabled at the refine maximum or when no stone is listed.

When the bag has no refine stone of level N + 1 and the item is below its maximum, the card SHALL show the heading `Lv N+1 精鍊石` and, from the refine stone catalogue, where to get one:

- for level 1: every level 1 stone that has a drop place, in catalogue order, each with its name, stat ranges and its drop places as buttons written and folded as on the recipe card;
- for level 2 and above: the level N + 1 stone of every kind whose level 1 stone has a drop place or of which the bag holds the level N stone, each with its name, stat ranges and the line `合成　<level N stone's name> owned/2`. A row whose owned count is at least 2 SHALL have a button `去合成 ›` and SHALL come before the rows without one; within each group the rows SHALL be in catalogue order.

Pressing `去合成 ›` SHALL close the refine card and open the synthesis ledger at the "精鍊石" bookmark with that level N stone's merge card on 同類; the forge SHALL NOT return to the refine card afterwards.

#### Scenario: Only owned stones of the next level

- **WHEN** the player opens a +1 sword's card with level 2 red ×4 and green ×2 stones and no other level 2 stone
- **THEN** the card shows "+1 → +2", "成功率 81%" and lists exactly the red and green level 2 stones with "持有 4" and "持有 2"

#### Scenario: The maximum is under the name

- **WHEN** the player opens the card of a weapon with refine maximum +5 and no refine bonus
- **THEN** the line under the name reads `武器・上限 +5` and `目前加成` reads `無`

#### Scenario: A worn item says so

- **WHEN** the player opens the card of a worn weapon with refine maximum +3
- **THEN** the line under the name reads `武器・裝備中・上限 +3`

#### Scenario: No level 1 stone

- **GIVEN** 白精鍊石LV1 drops at place 1 and 黑精鍊石LV1 drops nowhere
- **WHEN** the player opens a +0 item's card without level 1 stones
- **THEN** the card shows `Lv 1 精鍊石`, lists 白精鍊石LV1 with its ranges and a button for place 1, does not list 黑精鍊石LV1, and the "精鍊" seal is disabled

#### Scenario: No stone of a higher level

- **GIVEN** 白精鍊石LV1 and 紅精鍊石LV1 drop somewhere, and the bag holds 紅精鍊石LV3 ×4 and 白精鍊石LV3 ×1 and no level 4 stone
- **WHEN** the player opens a +3 item's card
- **THEN** the card shows `Lv 4 精鍊石`, lists 紅精鍊石LV4 first with `合成　紅精鍊石LV3 4/2` and `去合成 ›`, then 白精鍊石LV4 with `合成　白精鍊石LV3 1/2` and no button, and the "精鍊" seal is disabled

#### Scenario: Going to merge

- **WHEN** the player presses `去合成 ›` on 紅精鍊石LV4 in that card
- **THEN** the synthesis ledger is open at "精鍊石" with 紅精鍊石LV3's merge card on 同類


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
### Requirement: Socket card

Clicking an item on the socket page SHALL open its card with a row per hole showing the stone's name and effect, or "空孔". An item without holes SHALL show "沒有孔。". Clicking an empty hole SHALL expand the magic stones in the bag below it, each with its name, effect and "持有 n" and a "鑲嵌" seal; a stone SHALL be disabled with "這件已經鑲了一顆" when this item already holds a stone of its kind, or, for a stone without a kind, the same stone; with no magic stone the hole SHALL show "背包裡沒有魔石。". Clicking a filled hole SHALL expand the remove row: "分離魔石LV1", "持有 n・回收 24%" and a "拆下" seal disabled when n is 0. The drill row SHALL show "劣質打孔石", "持有 n・成功率 8%" (or "孔已滿" at 4 holes), "holes / 4" and a "鑽孔" seal disabled at 4 holes or when n is 0.

#### Scenario: Duplicate stone is disabled

- **WHEN** the player opens an empty hole of a staff that already holds a level 1 physical attack stone, with level 1 and level 3 physical attack stones and a life stone in the bag
- **THEN** both physical attack stones are disabled with "這件已經鑲了一顆" and the life stone can be socketed

#### Scenario: Ring without holes can be drilled

- **WHEN** the player opens a ring with no hole and has 1 hole driller
- **THEN** the card shows "沒有孔。" and the "鑽孔" seal is enabled


<!-- @trace
source: magic-stone-simplification
updated: 2026-12-27
code:
  - backend/EndlessBattle.Tests/Domain/Battle/StatusAilmentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - frontend/src/ui/info/ItemTags.tsx
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - frontend/src/ui/info/DetailRow.tsx
  - frontend/src/ui/info/useInfoRoute.ts
  - scripts/smoke-compose.sh
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Domain/Progression/Rebirth.cs
  - frontend/src/game/infoItemPage.ts
  - backend/EndlessBattle.Application/Skills/EquippedSkills.cs
  - frontend/src/ui/theme.css
  - frontend/src/ui/info/JobDetail.tsx
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - backend/EndlessBattle.Application/World/InfoGuideService.cs
  - backend/EndlessBattle.Tests/Support/SkillCasters.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Application/World/InfoItemService.cs
  - frontend/src/ui/forge/testing.ts
  - frontend/src/api/adventureData.ts
  - frontend/src/ui/info/info.css
  - backend/content/world.json
  - backend/content/monsters.json
  - frontend/src/ui/info/GuideSection.tsx
  - frontend/src/ui/info/DetailTop.tsx
  - tools/content-sheet/src/testing/sampleContent.ts
  - frontend/src/api/infoData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Tests/Api/InfoMonsterEndpointsTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/ui/info/DetailSection.tsx
  - tools/content-sheet/src/tables.ts
  - backend/EndlessBattle.Tests/Api/InfoItemEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - frontend/src/game/forgeCards.ts
  - frontend/src/game/infoJobPage.ts
  - admin/src/content/items/itemsOfEveryShape.ts
  - backend/EndlessBattle.Tests/Domain/Battle/BattleEventTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/info/InfoTag.tsx
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - frontend/src/ui/info/DetailWindow.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - frontend/src/ui/info/ItemDetail.tsx
  - CLAUDE.md
  - backend/EndlessBattle.Domain/Equipment/EquipmentRules.cs
  - backend/content/items.json
  - frontend/src/game/infoJobs.ts
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Domain/World/ItemSources.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCooldownEventTests.cs
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetAlwaysActsTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyCleanseTests.cs
  - frontend/src/ui/info/classes.ts
  - frontend/src/ui/info/sex.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleGuaranteedStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleReflectTests.cs
  - frontend/src/ui/info/useReturnFocus.ts
  - frontend/src/ui/info/StarSwitch.tsx
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/info/JobSection.tsx
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StunnedCombatantTests.cs
  - admin/src/content/items/ItemConverter.ts
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetFallClearsEffectsTests.cs
  - backend/db/dml/V000000045__convert_magic_stones.sql
  - frontend/src/ui/info/SectionList.tsx
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - backend/content/recipes.json
  - frontend/src/ui/info/SectionStatus.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/OpeningRoundsTests.cs
  - frontend/src/api/infoGuideData.ts
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - frontend/src/game/infoGuidePage.ts
  - backend/EndlessBattle.Domain/Items/StoneKinds.cs
  - frontend/src/game/infoMonsterPage.ts
  - frontend/src/ui/App.tsx
  - frontend/src/game/jobPages.ts
  - frontend/src/ui/info/JobCard.tsx
  - frontend/src/ui/info/SegmentedSwitch.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Application/Inventory/HealthPointsCap.cs
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - backend/EndlessBattle.Application/Jobs/InfoJobService.cs
  - frontend/src/game/inventory.ts
  - frontend/src/ui/info/PhrasedText.tsx
  - frontend/src/game/infoItems.ts
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Support/CombatantStates.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Application/World/InfoWorld.cs
  - frontend/src/ui/adventure/AdventureStatus.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - frontend/src/ui/info/MonsterDetail.tsx
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/nginx.conf
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - frontend/src/api/infoItemData.ts
  - frontend/src/ui/info/InfoPage.tsx
  - frontend/src/ui/info/ItemSection.tsx
  - frontend/src/ui/info/MonsterSection.tsx
  - frontend/src/ui/info/SkillRow.tsx
  - admin/src/content/items/ItemVo.ts
  - backend/EndlessBattle.Tests/Api/InfoGuideEndpointsTests.cs
  - frontend/src/ui/info/InfoHeader.tsx
  - backend/EndlessBattle.Application/Admin/Content/ItemStoneKindCheck.cs
  - backend/EndlessBattle.Application/Inventory/EquipmentBonusLoader.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Forge/SocketTests.cs
  - frontend/src/api/schema.ts
  - frontend/src/ui/info/InfoWindow.tsx
  - frontend/src/ui/info/GrowthTable.tsx
  - backend/EndlessBattle.Domain/Adventure/DropRoller.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - frontend/src/ui/info/JobArt.tsx
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/api/infoMonsterData.ts
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - frontend/src/game/infoMonsters.ts
  - backend/EndlessBattle.Domain/Items/SocketBonus.cs
  - admin/src/content/items/ItemFormModal.tsx
  - admin/src/content/items/itemFormValues.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - backend/EndlessBattle.Application/World/InfoMonsterService.cs
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - frontend/src/ui/info/GuideBlocks.tsx
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Domain/Forge/Socket.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - frontend/src/ui/adventure/SkillEffects.stories.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - frontend/src/ui/adventure/AdventureStatus.css
  - frontend/src/ui/info/SkillEntry.tsx
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - frontend/src/ui/info/useSectionData.ts
  - frontend/src/game/infoPath.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/ui/info/FilterPanel.tsx
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - frontend/src/motion/timings.ts
  - frontend/src/ui/info/UnderlineTabs.tsx
  - frontend/src/game/infoGuide.ts
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
tests:
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/bag/BagInactiveMarks.test.tsx
  - frontend/src/game/infoJobPage.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/game/stageEffects.test.ts
  - frontend/src/ui/info/GuideSection.test.tsx
  - frontend/src/game/infoPath.test.ts
  - frontend/src/game/infoGuidePage.test.ts
  - frontend/src/ui/info/InfoPage.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/api/infoGuideData.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/game/infoMonsterPage.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/ui/info/ItemSection.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/petPose.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/ui/info/MonsterSection.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/infoMonsterData.test.ts
  - frontend/src/api/infoData.test.ts
  - frontend/src/game/battlePlayback.test.ts
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/game/skillEffects.test.ts
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/api/infoItemData.test.ts
-->

---
### Requirement: Recipe pages

The synthesis ledger SHALL have six text bookmarks; the first five group recipes by the result item's category and the last lists refine stones:

| Bookmark | Result categories |
| --- | --- |
| 魔石 | Stone |
| 武器 | Weapon |
| 防具 | Head, Body, Hand, Foot |
| 飾品 | Accessory |
| 其他 | every other category |
| 精鍊石 | (refine stone page) |

A recipe page SHALL list every recipe of its bookmark in content order and SHALL scroll within the page. Each row SHALL show the result (with "×q" when the result quantity is above 1), its name, each material as "name owned/needed" (red when short), the success rate, and "可做 N", "材料不足" or "金錢不足", where N = min(⌊money / 1,000⌋, ⌊owned / needed⌋ for each material, adding up a material listed more than once) counting only the bag. A row with N = 0 SHALL be dimmed and SHALL still open. A recipe whose required mission is not completed SHALL be dimmed, SHALL show "需完成「mission title」" under the materials and SHALL NOT show the make count.

#### Scenario: Armour bookmark groups four categories

- **WHEN** the player opens the "防具" bookmark
- **THEN** the page lists the recipes whose results are head, body, hand or foot items, in content order

#### Scenario: Locked recipe shows its mission

- **WHEN** the player has not completed "玉鋼之力" and opens the "武器" bookmark
- **THEN** the recipes requiring it are dimmed with "需完成「玉鋼之力」" and no make count


<!-- @trace
source: forge-screen
updated: 2026-12-04
code:
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/ForgePage.tsx
  - frontend/src/assets/forge/ledger-socket.webp
  - frontend/src/ui/bagWidgets.tsx
  - docs/art/README.md
  - frontend/src/assets/forge/ledger-refine.webp
  - frontend/src/game/forgeRecipes.ts
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/game/forgeCards.ts
  - backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs
  - frontend/src/ui/ForgeScreen.css
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/api/forgeData.ts
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/testing.ts
  - frontend/src/api/client.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/game/refreshSignals.ts
  - frontend/src/assets/forge/workshop.webp
  - frontend/src/game/forgeScreen.ts
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/ui/ForgeScreen.tsx
  - frontend/src/ui/ForgePage.css
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/shop/ShopScreen.css
  - frontend/src/render/forgeLedgerBook.ts
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/game/forge.ts
  - frontend/src/ui/bag/categoryIcons.ts
  - frontend/src/api/schema.ts
  - frontend/src/assets/forge/smith.webp
  - frontend/src/ui/bag/BagCell.tsx
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/game/forgeResults.ts
tests:
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/bagWidgets.test.tsx
  - frontend/src/game/forge.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/refreshSignals.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/ForgeScreen.test.tsx
-->

---
### Requirement: Recipe card

Clicking a recipe SHALL open its card with the result, "成功率 X%", the result's details, each material, a count with "−", "+" and "最多" between 1 and the make count, the cost labelled "花費", and a "合成" seal. The seal SHALL be disabled when the make count is 0. For a locked recipe the seal SHALL be disabled and the line "需完成「mission title」" SHALL be shown in red above it.

The result's details SHALL be: for equipment, every stat of its bonus as name and signed value (`+21`, `-3`; negative values included), followed by one line `需要 <requirements>　N 孔　精鍊上限 +N` (`需要 無` when it has no requirement); for a magic stone, the effect it gives when socketed, written as the bag's item details write it; for every other result, nothing.

Each material SHALL show its picture, its name and, at the right, `owned/needed` where needed is the recipe's quantity × the count and owned counts only the bag, red when owned is below needed. Under the name the material's sources SHALL be listed as buttons (see "Material sources on the recipe card").

The cost SHALL be the cost per attempt × the count: written as that amount when the success rate is 100%, and as `0～<amount>` when it is below 100%.

#### Scenario: Count is limited by money and materials

- **WHEN** the player has 2,500 money and 9 of the 3 ore a recipe needs
- **THEN** the count can go up to 2 and "最多" sets it to 2

#### Scenario: Owned and needed follow the count

- **WHEN** the count is 2 on that recipe
- **THEN** the ore's line reads `9/6`, not red

#### Scenario: A short material is red

- **WHEN** a recipe needs 1 fang and the bag has none
- **THEN** the fang's line reads `0/1` in red

#### Scenario: Cost of a recipe that can fail

- **WHEN** the count is 2 on a recipe with success rate 60% and cost 1,000 per attempt
- **THEN** the cost reads `花費` `0～2,000`

#### Scenario: Cost of a recipe that always succeeds

- **WHEN** the count is 2 on a recipe with success rate 100% and cost 1,000 per attempt
- **THEN** the cost reads `花費` `2,000`

#### Scenario: Details of an equipment result

- **WHEN** the player opens the recipe of a weapon with physical attack 21, a strength requirement of 19, 1 hole and refine maximum 3
- **THEN** the card lists the physical attack as `+21` and the line `需要 力量 19　1 孔　精鍊上限 +3`

#### Scenario: A material result has no details

- **WHEN** the player opens a recipe whose result is a material
- **THEN** the card shows no stat and no requirement line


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
### Requirement: Refine stone merge card

The "精鍊石" bookmark SHALL list the refine stones in the bag ordered by level and then kind, each with its name, stat ranges and "持有 n". Clicking one SHALL open its card with a "同類／異類" switch:

- 同類 SHALL show the same-kind stone one level higher as the result with "×pairs", a pair count with "−", "+" and "最多" up to ⌊owned / 2⌋, and "用掉 2×pairs 顆". It SHALL be disabled with "已是最高級" for a level 10 stone.
- 異類 SHALL list the other refine stones in the bag of the same level to pick one, show "Lv N−1 精鍊石" and "種類隨機（不會是這兩種）" as the result, a pair count up to the smaller of the two owned counts, and "兩種各用掉 pairs 顆". It SHALL be disabled with "Lv 2 起" for a level 1 stone, and show "背包裡沒有其他 Lv N 精鍊石。" when no partner exists.

Merging SHALL cost no money. The "合成" seal SHALL be disabled when the chosen merge cannot run.

#### Scenario: Level 1 stone only merges with its kind

- **WHEN** the player opens a level 1 white stone ×5
- **THEN** 同類 shows the level 2 white stone with a pair count up to 2, and 異類 is disabled with "Lv 2 起"

#### Scenario: Cross merge needs a partner

- **WHEN** the player opens a level 3 yellow stone and holds no other level 3 stone
- **THEN** 異類 shows "背包裡沒有其他 Lv 3 精鍊石。" and its seal is disabled


<!-- @trace
source: forge-screen
updated: 2026-12-04
code:
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/ForgePage.tsx
  - frontend/src/assets/forge/ledger-socket.webp
  - frontend/src/ui/bagWidgets.tsx
  - docs/art/README.md
  - frontend/src/assets/forge/ledger-refine.webp
  - frontend/src/game/forgeRecipes.ts
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/game/forgeCards.ts
  - backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs
  - frontend/src/ui/ForgeScreen.css
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/api/forgeData.ts
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/testing.ts
  - frontend/src/api/client.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/game/refreshSignals.ts
  - frontend/src/assets/forge/workshop.webp
  - frontend/src/game/forgeScreen.ts
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/ui/ForgeScreen.tsx
  - frontend/src/ui/ForgePage.css
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/shop/ShopScreen.css
  - frontend/src/render/forgeLedgerBook.ts
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/game/forge.ts
  - frontend/src/ui/bag/categoryIcons.ts
  - frontend/src/api/schema.ts
  - frontend/src/assets/forge/smith.webp
  - frontend/src/ui/bag/BagCell.tsx
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/game/forgeResults.ts
tests:
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/bagWidgets.test.tsx
  - frontend/src/game/forge.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/refreshSignals.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/ForgeScreen.test.tsx
-->

---
### Requirement: Cards stay open after an action

After a forge action returns, the card SHALL stay open and SHALL update in place from the returned inventory: the refine card SHALL move to the next level and list the stones of the new next level, a count or pair count above its new maximum SHALL drop to that maximum, and an expanded hole SHALL collapse after socketing or removing. A refine stone card SHALL close only when that stone is used up.

#### Scenario: Refine again from the same card

- **WHEN** a +1 sword is refined to +2 and the result popup is closed
- **THEN** the card still shows the sword with "+2 → +3" and the level 3 stones in the bag


<!-- @trace
source: forge-screen
updated: 2026-12-04
code:
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/ForgePage.tsx
  - frontend/src/assets/forge/ledger-socket.webp
  - frontend/src/ui/bagWidgets.tsx
  - docs/art/README.md
  - frontend/src/assets/forge/ledger-refine.webp
  - frontend/src/game/forgeRecipes.ts
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/game/forgeCards.ts
  - backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs
  - frontend/src/ui/ForgeScreen.css
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/api/forgeData.ts
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/testing.ts
  - frontend/src/api/client.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/game/refreshSignals.ts
  - frontend/src/assets/forge/workshop.webp
  - frontend/src/game/forgeScreen.ts
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/ui/ForgeScreen.tsx
  - frontend/src/ui/ForgePage.css
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/shop/ShopScreen.css
  - frontend/src/render/forgeLedgerBook.ts
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/game/forge.ts
  - frontend/src/ui/bag/categoryIcons.ts
  - frontend/src/api/schema.ts
  - frontend/src/assets/forge/smith.webp
  - frontend/src/ui/bag/BagCell.tsx
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/game/forgeResults.ts
tests:
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/bagWidgets.test.tsx
  - frontend/src/game/forge.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/refreshSignals.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/ForgeScreen.test.tsx
-->

---
### Requirement: Result popup

Every forge action that returns SHALL open a result popup in the shared popup frame. Its title SHALL be ink for a success and red for a failure, and the item picture SHALL carry a stamp: "成" for a success, a grey "碎" when a refine stone, a magic stone or a hole driller broke, and a grey "敗" when every synthesis attempt failed. The content SHALL be:

| Action | Title | Content |
| --- | --- | --- |
| Refine success | 精鍊成功 | item, "+N → +N+1"; 擲出 (the stats rolled this time, green), 加成合計, 用掉 (the refine stone) |
| Refine failure | 精鍊失敗 | item, "+N" and "維持"; 碎了 (the refine stone), or 碎了 安全精鍊石 and 還在 (the refine stone) when the safe stone was used |
| Socket | 鑲嵌完成 | item, the row of holes with the new stone glowing; 鑲上 (stone), 效果 (green) |
| Remove, recovered | 魔石回收了 | stone; 回收 "回到背包", 用掉 分離魔石LV1 |
| Remove, lost | 魔石碎了 | stone; 碎了 (stone), 用掉 分離魔石LV1 |
| Drill success | 鑽孔成功 | item, "孔 N → 孔 N+1"; 用掉 劣質打孔石 |
| Drill failure | 鑽孔失敗 | item, "孔 N" and "維持"; 碎了 劣質打孔石 |
| Synthesis | 合成結果, or 合成失敗 when every attempt failed | result; one dot per attempt (green for a success, at most 20 drawn), "成功 S　失敗 F", the results gained "×count", 用掉 each material × total, 花費 (money) |
| Same-kind merge | 合成完成 | the stone gained "×pairs"; 用掉 (source stone × 2×pairs), 效果 (green) |
| Cross merge | 異類合成 | each stone gained "×count" as reported by the API; 用掉 both source stones × pairs |

The rolled stats of a refine SHALL be the difference between the item's refine bonus before and after the action.

#### Scenario: Refine success shows the rolled stats

- **WHEN** a +1 sword with refine bonus attack +3 is refined and its bonus becomes attack +3 and spirit +7
- **THEN** the popup shows "精鍊成功", "+1 → +2", 擲出 "精神 +7", 加成合計 "物理攻擊 +3、精神 +7" and the stamp "成"

#### Scenario: Synthesis with no success

- **WHEN** a synthesis of 3 attempts returns 0 successes
- **THEN** the popup title is "合成失敗" in red with three grey dots, "成功 0　失敗 3", 花費 "0" and the stamp "敗"


<!-- @trace
source: combat-formula-revamp
updated: 2026-12-08
code:
  - frontend/src/ui/bag/BagScreen.css
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - backend/EndlessBattle.Tests/Support/TestSkills.cs
  - backend/EndlessBattle.Tests/Api/HonourResponseTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/SocketTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/character/AbilitiesPage.tsx
  - backend/EndlessBattle.Tests/Support/Damage.cs
  - frontend/src/ui/adventure/DamageNumbers.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/TestContent/inn.json
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/content/skills.json
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Domain/Characters/DerivedStats.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - docs/superpowers/specs/2026-10-22-wog-remake-rulings.md
  - backend/EndlessBattle.Tests/Domain/Items/BuffsTests.cs
  - frontend/src/game/character.ts
  - admin/src/api/schema.ts
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Tests/Support/TestJobs.cs
  - admin/src/content/skills/SkillConverter.ts
  - admin/src/content/items/testData.ts
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - frontend/src/ui/shop/PurchaseCard.tsx
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleRatings.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - frontend/src/game/settings.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Domain/Pets/PetCare.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - frontend/src/game/characterScreen.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Tests/Application/PetServiceTests.cs
  - frontend/src/motion/timings.ts
  - frontend/src/ui/bag/Difference.tsx
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - frontend/src/game/buffs.ts
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Support/TestAttacks.cs
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/game/format.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetBattleTests.cs
  - backend/content/mercenaries.json
  - frontend/src/api/adventureData.ts
  - frontend/src/ui/shop/PictureHoles.tsx
  - backend/EndlessBattle.Infrastructure/Content/AbbreviatedContentKeys.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - frontend/src/ui/theme.css
  - frontend/src/game/shop.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/character/testing.ts
  - backend/content/monsters.json
  - frontend/src/ui/forge/testing.ts
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - frontend/src/ui/bag/testing.ts
  - backend/EndlessBattle.Domain/Battle/WogDamage.cs
  - backend/EndlessBattle.Tests/Domain/AdventureSettingsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - frontend/src/ui/shop/MenuPage.tsx
  - admin/src/content/items/itemLabels.ts
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/api/characterData.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetCareTests.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Domain/Characters/AdventureSettings.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/EscapeRulesTests.cs
  - backend/content/items.json
  - admin/src/content/items/ItemVo.ts
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/api/schema.ts
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/ui/shop/testing.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Rest/InnTests.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - frontend/src/game/battleEvents.ts
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/content/inn.json
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Tests/Domain/Adventure/RestRulesTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureStage.css
  - frontend/src/ui/character/CharacterScreen.css
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - frontend/src/ui/adventure/AdventureSettings.tsx
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillDefinitionTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogDamageTests.cs
  - frontend/src/ui/shop/ShopInterior.css
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - admin/src/content/monsters/MonsterVo.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Support/ApiClientExtensions.cs
  - frontend/src/game/inventory.ts
  - frontend/src/ui/adventure/useStageMarks.ts
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - backend/EndlessBattle.Domain/Rest/Hotel.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - frontend/src/ui/create/flavor.ts
  - frontend/src/ui/adventure/AdventureSettings.css
  - backend/EndlessBattle.Domain/Forge/Socket.cs
  - admin/src/content/items/itemFormValues.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EnhancementJson.cs
  - frontend/src/ui/adventure/AdventureStage.tsx
  - admin/src/content/jobs/JobVo.ts
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Domain/Pets/PetOwnerLimits.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/StatsPanel.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - admin/src/content/skills/testData.ts
  - backend/EndlessBattle.Tests/Domain/DerivedStatsTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Domain/Battle/EscapeRules.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/Items/Buffs.cs
  - backend/EndlessBattle.Domain/Pets/PetBattle.cs
  - backend/EndlessBattle.Domain/Forge/Refine.cs
  - backend/EndlessBattle.Tests/TestContent/mercenaries.json
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - backend/EndlessBattle.Application/Admin/Content/RatingChecks.cs
  - frontend/src/game/bag.ts
tests:
  - frontend/src/api/companionData.test.ts
  - frontend/src/ui/shop/ShopMenu.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/town/TownScreen.test.tsx
  - frontend/src/api/skillData.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/game/inn.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/characterData.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/game/shop.test.ts
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/game/jobPages.test.ts
  - frontend/src/test/apiDto.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - tools/content-sheet/src/workbook.test.ts
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/api/publicData.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/inn/InnScreen.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/api/missionData.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/game/honour.test.ts
  - frontend/src/api/lodgingData.test.ts
  - frontend/src/game/settings.test.ts
  - frontend/src/ui/create/JobBook.test.tsx
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/game/buffs.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/ui/shop/ShopPurchase.test.tsx
  - frontend/src/api/forgeData.test.ts
-->

---
### Requirement: Do it again

The result popups of refine, drill, synthesis and refine stone merges SHALL have a "確定" button and a red button "再精鍊", "再鑽孔" or "再合成" that repeats the action with the card's current choices (stone, safe stone, count, pairs, partner). The line above the buttons SHALL show the next attempt, or the reason it cannot run, in which case the red button SHALL be disabled:

| Action | Next attempt | Reasons |
| --- | --- | --- |
| Refine | 下一次　+N → +N+1・成功率 X% | 已達上限 +M; 背包裡沒有 Lv N+1 精鍊石。 |
| Drill | 下一次　持有 n・成功率 8% | 孔已滿; 劣質打孔石用完了 |
| Synthesis | 下一次　C 次・花費 (money, written as on the recipe card) | 需完成「mission title」; 材料不夠了; 金錢不夠了 |
| Merge | 下一次　P 組・用掉 … | 精鍊石不夠了 |

When the stone used last time is gone, the refine card SHALL pick the next level of the same kind (same name without the "LV" suffix) before the first listed stone, and the merge card SHALL pick another stack of the same partner before the first listed partner. When the next refine uses another kind of stone, or the next cross merge another partner, the next-attempt line SHALL end with "・改用 (stone name)". When the last refine used the safe refine stone and none is left, the refine line SHALL end with "・沒有安全精鍊石了".

Pressing the red button SHALL close the popup, run the action with the shared waiting, and open a new result popup. The socket and remove popups SHALL have only "確定". "確定" or clicking outside SHALL return to the card.

#### Scenario: Refine again until the maximum

- **WHEN** a sword with refine maximum +3 reaches +3 from the result popup's "再精鍊"
- **THEN** the next popup's "再精鍊" is disabled with "已達上限 +3"

#### Scenario: Partner ran out

- **WHEN** a cross merge of 白精鍊石LV3 with the only 藍精鍊石LV3 succeeds and 紅精鍊石LV3 is still in the bag
- **THEN** the line reads "下一次　1 組・兩種各用掉 1 顆・改用 紅精鍊石LV3"

#### Scenario: Safe refine stone ran out

- **WHEN** a refine with the last safe refine stone fails
- **THEN** the line ends with "・沒有安全精鍊石了"

#### Scenario: Socket has no repeat

- **WHEN** a stone is socketed
- **THEN** the result popup has only "確定"

#### Scenario: Next synthesis of a recipe that can fail

- **WHEN** a synthesis of 2 attempts at success rate 60% and 1,000 per attempt returns and can run again
- **THEN** the line reads "下一次　2 次・花費 0～2,000"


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
### Requirement: Waiting and failures

A forge action SHALL use the shared action waiting: clicks are blocked at once, and the ink dots appear when the answer takes longer than 0.45 seconds and stay at least 0.3 seconds. A rejected or failed action SHALL open the shared failure popup and SHALL leave the card as it was. The failure line SHALL be:

| Reason | Line |
| --- | --- |
| `BAG_FULL` | 哎呀，(category)的格子已經滿了…… — 魔石 for removing, the result's category for synthesis, 精鍊石 for merges |
| `NOT_ENOUGH_MONEY` | 金錢不足 |
| `ITEM_NOT_FOUND` | 找不到這件道具 |
| Network failure | 連線失敗 |
| Other reasons | the existing reason text |

#### Scenario: Stone category full on removing

- **WHEN** the player removes a stone and the response is `BAG_FULL`
- **THEN** the failure popup says "哎呀，魔石的格子已經滿了……" and the stone is still shown in its hole


<!-- @trace
source: forge-screen
updated: 2026-12-04
code:
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/ForgePage.tsx
  - frontend/src/assets/forge/ledger-socket.webp
  - frontend/src/ui/bagWidgets.tsx
  - docs/art/README.md
  - frontend/src/assets/forge/ledger-refine.webp
  - frontend/src/game/forgeRecipes.ts
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/game/forgeCards.ts
  - backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs
  - frontend/src/ui/ForgeScreen.css
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/api/forgeData.ts
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/testing.ts
  - frontend/src/api/client.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/game/refreshSignals.ts
  - frontend/src/assets/forge/workshop.webp
  - frontend/src/game/forgeScreen.ts
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/ui/ForgeScreen.tsx
  - frontend/src/ui/ForgePage.css
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/shop/ShopScreen.css
  - frontend/src/render/forgeLedgerBook.ts
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/game/forge.ts
  - frontend/src/ui/bag/categoryIcons.ts
  - frontend/src/api/schema.ts
  - frontend/src/assets/forge/smith.webp
  - frontend/src/ui/bag/BagCell.tsx
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/game/forgeResults.ts
tests:
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/bagWidgets.test.tsx
  - frontend/src/game/forge.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/refreshSignals.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/ForgeScreen.test.tsx
-->

---
### Requirement: Forge scroll hints

The equipment cells, the recipe list, the refine stone list and the card body SHALL scroll within their areas and show the shared scroll hints at the top and bottom edges: the hint at an edge SHALL show only when there is more content beyond that edge.

#### Scenario: Long recipe list

- **WHEN** the player opens the "魔石" bookmark at the top of its 105 recipes
- **THEN** only the bottom hint is shown


<!-- @trace
source: forge-screen
updated: 2026-12-04
code:
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/ForgePage.tsx
  - frontend/src/assets/forge/ledger-socket.webp
  - frontend/src/ui/bagWidgets.tsx
  - docs/art/README.md
  - frontend/src/assets/forge/ledger-refine.webp
  - frontend/src/game/forgeRecipes.ts
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/game/forgeCards.ts
  - backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs
  - frontend/src/ui/ForgeScreen.css
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/api/forgeData.ts
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/testing.ts
  - frontend/src/api/client.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/game/refreshSignals.ts
  - frontend/src/assets/forge/workshop.webp
  - frontend/src/game/forgeScreen.ts
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/ui/ForgeScreen.tsx
  - frontend/src/ui/ForgePage.css
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/shop/ShopScreen.css
  - frontend/src/render/forgeLedgerBook.ts
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/game/forge.ts
  - frontend/src/ui/bag/categoryIcons.ts
  - frontend/src/api/schema.ts
  - frontend/src/assets/forge/smith.webp
  - frontend/src/ui/bag/BagCell.tsx
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/game/forgeResults.ts
tests:
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/bagWidgets.test.tsx
  - frontend/src/game/forge.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/refreshSignals.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/ForgeScreen.test.tsx
-->

---
### Requirement: Forge screen layout

The forge screen SHALL fit stages 390 wide and 624–780 high. The smith, the speech bubble (13 px), the counter's back edge and the money SHALL be fixed in the top 336 px. The three ledgers SHALL scale by s = 0.76 + (H − 624) / 156 × 0.24 around the stage centre line, with the middle ledger 222s × 340s and its top at 344 + (H − 624) / 156 × 39; the name label SHALL NOT scale and SHALL be pinned at 76% of the cover height. An opened ledger SHALL fill the stage, with the bookmarks in the top 120 px, the list from 150 px to 76 px above the bottom and the card from 150 px to 74 px above the bottom.

#### Scenario: Ledger size by stage height

- **WHEN** the forge screen is shown at stage heights 624, 700 and 780
- **THEN** the middle ledger scales and moves as in the example

##### Example: Ledger scale

| Stage height | s | Middle ledger top |
| --- | --- | --- |
| 624 | 0.76 | 344 |
| 700 | 0.8769 | 363.0 |
| 780 | 1.0 | 383 |

<!-- @trace
source: forge-screen
updated: 2026-12-04
code:
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/ui/forge/RecipeCard.tsx
  - frontend/src/ui/ForgePage.tsx
  - frontend/src/assets/forge/ledger-socket.webp
  - frontend/src/ui/bagWidgets.tsx
  - docs/art/README.md
  - frontend/src/assets/forge/ledger-refine.webp
  - frontend/src/game/forgeRecipes.ts
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - frontend/src/ui/forge/forgeAction.ts
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/game/forgeCards.ts
  - backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs
  - frontend/src/ui/ForgeScreen.css
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/forge/ForgeResultDialog.tsx
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - frontend/src/api/forgeData.ts
  - frontend/src/assets/forge/ledger-synthesis.webp
  - frontend/src/ui/forge/RecipeLedger.tsx
  - frontend/src/ui/forge/testing.ts
  - frontend/src/api/client.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/forge/ForgeCard.tsx
  - frontend/src/game/refreshSignals.ts
  - frontend/src/assets/forge/workshop.webp
  - frontend/src/game/forgeScreen.ts
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/ui/ForgeScreen.tsx
  - frontend/src/ui/ForgePage.css
  - frontend/src/ui/forge/LedgerPage.tsx
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/shop/ShopScreen.css
  - frontend/src/render/forgeLedgerBook.ts
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/game/forge.ts
  - frontend/src/ui/bag/categoryIcons.ts
  - frontend/src/api/schema.ts
  - frontend/src/assets/forge/smith.webp
  - frontend/src/ui/bag/BagCell.tsx
  - frontend/src/ui/forge/SocketCard.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/RefineCard.tsx
  - frontend/src/game/forgeResults.ts
tests:
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/bagWidgets.test.tsx
  - frontend/src/game/forge.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/refreshSignals.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/render/forgeLedgerBook.test.ts
  - frontend/src/ui/ForgeScreen.test.tsx
-->

---
### Requirement: Back button while a ledger is open

While a ledger is not closed (opening, open or closing), the "市集" back button SHALL be disabled and drawn at 0.45 opacity; once the ledger is closed it SHALL be enabled again and return to the market.

#### Scenario: Back is disabled while a ledger is open

- **WHEN** the player opens the refine ledger
- **THEN** the "市集" button is disabled, and after the ledger is closed pressing it returns to the market

<!-- @trace
source: town-new-panorama
updated: 2026-12-10
code:
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/ui/temple/TempleScreen.tsx
  - frontend/src/game/missions.ts
  - docs/art/prompts/demo/AssetsJArt.md
  - frontend/src/assets/town/panorama-dusk.webp
  - frontend/src/game/town.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/db/dml/V000000034__fill_character_rebirth_growth.sql
  - frontend/src/assets/companions/barton.webp
  - frontend/src/assets/temple/interior.webp
  - frontend/src/assets/temple/quill.webp
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/assets/town/panorama-dawn.webp
  - frontend/src/game/honour.ts
  - frontend/src/assets/shop/keeper-5.webp
  - frontend/src/assets/shop/keeper-1.webp
  - frontend/src/assets/title/clerk.webp
  - backend/EndlessBattle.Api/Program.cs
  - frontend/src/assets/shop/keeper-4.webp
  - frontend/src/game/stageLayout.ts
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/ui/forge/ForgeScreen.tsx
  - backend/EndlessBattle.Domain/Progression/LevelUp.cs
  - frontend/src/ui/temple/RebirthDonePopup.tsx
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - frontend/src/api/schema.ts
  - frontend/src/game/equipmentActivity.ts
  - docs/art/prompts/demo/AssetsJBg.md
  - frontend/src/game/inn.ts
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/assets/forge/smith.webp
  - frontend/src/assets/town/panorama-day.webp
  - frontend/src/game/shop.ts
  - backend/EndlessBattle.Tests/Api/RebirthEndpointsTests.cs
  - frontend/src/api/rebirthData.ts
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/assets/shop/keeper-3.webp
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/assets/shop/keeper-7.webp
  - docs/art/README.md
  - frontend/src/assets/inn/innkeeper.webp
  - frontend/src/assets/temple/priest.webp
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/game/companions.ts
  - frontend/src/api/client.ts
  - frontend/src/game/forgeScreen.ts
  - backend/EndlessBattle.Domain/Adventure/SavedWait.cs
  - frontend/src/ui/honour/HonourScreen.css
  - backend/db/ddl/V000000033__add_character_rebirth_growth.sql
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - docs/art/prompts/demo/AssetsJSpare.md
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/inn/InnScreen.tsx
  - frontend/src/ui/shop/shopLayout.ts
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - frontend/src/assets/temple/stamp.webp
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthRulesTests.cs
  - frontend/src/ui/inn/InnScreen.css
  - frontend/src/ui/town/TownScreen.css
  - frontend/src/assets/shop/keeper-2.webp
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - frontend/src/ui/temple/TempleScreen.css
  - backend/EndlessBattle.Domain/Progression/Rebirth.cs
  - frontend/src/assets/temple/oath-paper.webp
  - frontend/src/assets/town/panorama-night.webp
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - frontend/src/game/rebirth.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/theme.css
  - frontend/src/assets/companions/mira.webp
  - backend/EndlessBattle.Domain/Characters/RoundGrowth.cs
  - backend/EndlessBattle.Domain/Progression/RebirthRules.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/companions/CompanionsScreen.css
  - frontend/src/ui/temple/RebirthConfirmPopup.tsx
  - frontend/src/assets/shop/keeper-6.webp
tests:
  - frontend/src/game/missions.test.ts
  - frontend/src/game/rebirth.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/temple/TempleScreen.test.tsx
  - frontend/src/game/inn.test.ts
  - frontend/src/ui/town/TownScreen.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/game/honour.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/shop.test.ts
  - frontend/src/game/town.test.ts
-->

---
### Requirement: Material sources on the recipe card

Under each material's name the recipe card SHALL list the material's sources from the recipe list, in this order, each as a button:

| Source | Label before | Button | After the button |
| --- | --- | --- | --- |
| each drop place | `掉落` (once) | `<place name> Lv <recommendedMinimum> ›` | |
| the shop | `商店` | `Lv <level> ›` | `<price> 金錢` with thousands separators |
| the honour hall | `兌換` | `勳章所 ›` | |
| a recipe | | `配方 ›` | |

The drop places SHALL be in the order the recipe list gives. With more than 4 drop places the card SHALL show the first 3 and a button `其他 N 處` (N is the number not shown); pressing it SHALL show every place in the card without leaving it. A material with no source SHALL show `目前沒有取得方式` and no button.

Pressing `配方 ›` SHALL replace the card's content with that recipe's card and show `‹ 上一張` under the result's name; pressing `‹ 上一張` SHALL return to the previous recipe's card with the count it had, through as many recipes as were opened this way. The close button SHALL close the card and return to the list whatever was opened. The page behind the card SHALL NOT change bookmark.

Pressing a place, the shop or the honour hall button SHALL leave the forge as "Opening a source outside the forge" describes.

#### Scenario: Sources of a material

- **WHEN** a material drops at 水晶之間 (minimum 16) and is sold at the level 6 shop for 64,348
- **THEN** its sources read `掉落` `水晶之間 Lv 16 ›` and `商店` `Lv 6 ›` `64,348 金錢`

#### Scenario: More than four drop places

- **WHEN** a material drops at 11 places
- **THEN** the card shows the 3 places with the lowest minimum and `其他 8 處`, and pressing it shows all 11

#### Scenario: Exactly four drop places

- **WHEN** a material drops at 4 places
- **THEN** the card shows the 4 places and no `其他` button

#### Scenario: A material without a source

- **WHEN** a material has no drop place, shop, honour exchange or recipe
- **THEN** the card shows `目前沒有取得方式` under its name

#### Scenario: Following a recipe and coming back

- **GIVEN** the card of recipe A with the count at 3, and a material of A that recipe B makes
- **WHEN** the player presses `配方 ›` on that material and then `‹ 上一張`
- **THEN** the card shows recipe B with `‹ 上一張`, and then recipe A with the count at 3 and no `‹ 上一張`

#### Scenario: Closing from a followed recipe

- **WHEN** the player presses the close button on recipe B's card
- **THEN** the card closes and the recipe list is shown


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
### Requirement: Opening a source outside the forge

Pressing a source button SHALL take the player straight to that source without showing the town in between:

- a drop place SHALL open the map as "Map opened from another screen" of the `adventure-screen` capability describes, for that place and sub place;
- the shop SHALL open the shop screen as "Arriving from the forge" of the `shop-screen` capability describes, for that shop level and item;
- the honour hall SHALL open the honour screen as "Arriving from the forge" of the `honour-screen` capability describes, for that exchange.

When the player comes back from any of them, the forge SHALL show the same ledger, bookmark and card (including the recipes opened through `配方 ›` and the count) with the list scrolled where it was, SHALL request the character and the inventory again, and SHALL show the new money and owned counts once they arrive. When the player moved to the place instead, the forge SHALL NOT come back and the adventure screen SHALL be shown as when entered from the town.

`去合成 ›` on the refine card stays inside the forge (see "Refine card").

#### Scenario: Back from the shop

- **GIVEN** the card of recipe A showing a material as `0/1`
- **WHEN** the player presses the material's shop button, buys one and presses the shop's back button
- **THEN** the forge shows recipe A's card again and the material reads `1/1`

#### Scenario: Closing the map without moving

- **WHEN** the player presses a drop place and closes the map
- **THEN** the forge shows the same card and no battle was started

#### Scenario: Moving to the place

- **WHEN** the player presses a drop place and then `前往`
- **THEN** the adventure screen is shown at the new place and the forge is closed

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