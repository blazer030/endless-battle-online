# shop-screen Specification

## Purpose

The shop screen is the redesigned shop street opened from the town's market: a list of seven shops, one per shop level, each with its own shopkeeper and a menu book on the counter that opens into a full page of goods sorted by category. The player reads the goods, compares equipment with what is worn and buys; selling stays on the bag screen.

## Requirements

### Requirement: Entering and leaving the shop screen

Clicking "商店街" in the town's market SHALL open the shop screen at the shop list with a circular reveal centred on the stage point (195 − 25kp, 375kp + 19), where kp is the stage height / 756. The list's back button "市集" SHALL close it with the reverse reveal toward the same point and SHALL show the town at the market segment with the latest character the shop screen holds. The shop screen SHALL make no adventure requests.

#### Scenario: Reveal origin follows the stage height

- **WHEN** the shop street is opened
- **THEN** the reveal is centred on the market's shop street sign

##### Example: Origins

| Stage height | Origin |
| --- | --- |
| 624 | (174.4, 328.5) |
| 700 | (171.9, 366.2) |
| 780 | (169.2, 405.9) |

#### Scenario: Back returns to the market with the latest money

- **WHEN** the player buys an item, goes back to the list and clicks "市集"
- **THEN** the town is shown at the market segment with the money after the purchase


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
### Requirement: Shop list

The shop list SHALL show the seven shops in level order as cards, each with the shop's background, the shopkeeper's portrait, a red "Lv N" tag, the shop name and the shopkeeper's name; it SHALL NOT show the number of goods or a price range. Every shop SHALL be enterable regardless of the character's level. The list SHALL scroll within its area and show the scroll hints. The shop data SHALL be defined in the frontend; a "／" in a line marks a line break the speech bubble SHALL keep:

| Level | Shop name | Shopkeeper | Greeting | On opening the menu | On closing the menu |
| --- | --- | --- | --- | --- | --- |
| 1 | 轉角雜貨鋪 | 見習商人・莉可 | 歡迎光臨～冒險要用的小東西，這裡都有喔！ | 請慢慢挑～ | 謝謝光臨，／下次再來喔！ |
| 2 | 鐵砧鍛冶屋 | 矮人鐵匠・巴爾克 | 哼，要買就挑把結實的，別讓鐵砧丟臉。 | 看仔細點。 | 用壞了再來找我。 |
| 3 | 月銀細工坊 | 精靈銀匠・希爾薇 | 每一件都是在月光下細細打磨的作品。 | 請過目。 | 願月光照亮你的路。 |
| 4 | 冒險者補給站 | 退役冒險者・葛雷 | 出遠門前，背包和捕獸籠記得備齊。 | 挑吧，別客氣。 | 路上小心，／別逞強。 |
| 5 | 魔導具工房 | 魔女・梅露 | 嘿嘿，這些道具可是很危險的唷～小心拿。 | 嘿嘿，看中哪個？ | 用的時候可別／炸到自己唷～ |
| 6 | 星鐵商會 | 商會千金・艾蓮娜 | 本商會只經手一流的貨色，價錢自然也是。 | 本商會的目錄，請。 | 期待您再度光臨。 |
| 7 | 龍鱗秘庫 | 龍人守庫者・薩格 | 能走到這裡的冒險者……已經不多了。 | ……看吧。 | 活著回來。 |

#### Scenario: Cards carry no goods summary

- **WHEN** the shop list is shown
- **THEN** each of the seven cards shows its Lv tag, shop name and shopkeeper name, and no goods count or price

#### Scenario: High-level shop is enterable

- **WHEN** a level 1 character clicks the "龍鱗秘庫" card
- **THEN** the level 7 shop opens


<!-- @trace
source: shop-screen
updated: 2026-12-03
code:
  - frontend/src/assets/shop/shop-4.webp
  - frontend/src/assets/shop/shop-6.webp
  - frontend/src/assets/shop/keeper-5.webp
  - CLAUDE.md
  - frontend/src/ui/ForgeScreen.css
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/api/schema.ts
  - frontend/src/render/bookFlip.ts
  - frontend/src/assets/shop/shop-1.webp
  - frontend/src/assets/shop/shop-5.webp
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - frontend/src/render/shopMenuBook.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/shop/PurchaseCard.tsx
  - backend/EndlessBattle.Application/Content/IGameContent.cs
  - backend/EndlessBattle.Api/Endpoints/ShopEndpoints.cs
  - frontend/src/assets/shop/keeper-1.webp
  - frontend/src/ui/ShopAndForgeScreen.css
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/assets/shop/item-frame.webp
  - frontend/src/motion/timings.ts
  - frontend/src/ui/shop/ShopScreen.tsx
  - frontend/src/game/format.ts
  - frontend/src/ui/theme.css
  - frontend/src/assets/shop/keeper-6.webp
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/ui/shop/shopImages.ts
  - frontend/src/ui/shop/ShopInterior.tsx
  - frontend/src/assets/shop/keeper-4.webp
  - frontend/src/assets/shop/menu-inside.webp
  - frontend/src/assets/shop/keeper-7.webp
  - frontend/src/assets/shop/street.webp
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/game/shop.ts
  - frontend/src/assets/shop/shop-7.webp
  - frontend/src/ui/bagWidgets.tsx
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/ShopAndForgeScreen.tsx
  - frontend/src/ui/shop/shopLayout.ts
  - backend/EndlessBattle.Tests/TestContent/items.json
  - frontend/src/api/client.ts
  - frontend/src/assets/shop/shop-2.webp
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/ForgeScreen.tsx
  - backend/EndlessBattle.Application/Economy/ShopService.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Tests/Content/ItemTableTests.cs
  - frontend/src/ui/shop/testing.ts
  - frontend/src/ui/shop/ShopScreen.css
  - frontend/src/render/shopMenuCover.ts
  - frontend/src/game/inventory.ts
  - frontend/src/game/book.ts
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - docs/art/README.md
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/assets/shop/menu-cover.webp
  - frontend/src/assets/shop/keeper-2.webp
  - frontend/src/render/pixiHost.ts
  - frontend/src/ui/bag/Difference.tsx
  - frontend/src/assets/shop/shop-3.webp
  - frontend/src/assets/shop/keeper-3.webp
  - frontend/src/assets/shop/strap.webp
  - frontend/src/game/bagText.ts
  - frontend/src/ui/ForgePage.tsx
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
tests:
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/shop.test.ts
  - frontend/src/ui/shop/ShopPurchase.test.tsx
  - frontend/src/render/bookFlip.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/shop/ShopScreen.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/book.test.ts
  - frontend/src/ui/ShopAndForgeScreen.test.tsx
  - frontend/src/ui/shop/ShopMenu.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/ForgeScreen.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/game/format.test.ts
  - frontend/src/test/fixtures.ts
-->

---
### Requirement: Inside a shop

Clicking a card SHALL zoom the card's background to fill the stage and then show the shop: the shopkeeper's portrait, a speech bubble with the shop's greeting, the counter, the character's money at the top right and the closed menu on the counter with "Lv N" and the shop name on its nameplate. The back button "商店街" SHALL return to the shop list, scrolled to where it was when the player entered the shop, with the scroll hints matching that position. Entering a shop SHALL request that shop's goods (`GET /api/shop/{level}`).

#### Scenario: Enter and go back

- **WHEN** the player clicks the "鐵砧鍛冶屋" card, then "商店街"
- **THEN** the shop shows 巴爾克 with "哼，要買就挑把結實的，別讓鐵砧丟臉。" and the menu nameplate "Lv 2 鐵砧鍛冶屋", and going back shows the shop list

#### Scenario: Going back keeps the list position

- **WHEN** the player scrolls the shop list down, enters the "龍鱗秘庫" shop and presses "商店街"
- **THEN** the shop list is shown at the same scroll position as before entering, and the scroll hints match that position

##### Example: Scroll position restored

- **GIVEN** the shop list is scrolled to 490 px
- **WHEN** the player enters the level 7 shop and presses "商店街"
- **THEN** the shop list's scroll position is 490 px


<!-- @trace
source: shop-list-scroll-position
updated: 2026-12-03
tests:
  - frontend/src/ui/bag/useScrollHints.test.tsx
  - frontend/src/ui/shop/ShopMenu.test.tsx
-->

---
### Requirement: Menu book

Clicking the menu on the counter SHALL open it into a full page with a PixiJS animation of the cover opening and the pages flying, and the leather strap at the bottom right of the open page SHALL close it back onto the counter with the reverse animation. Choosing another category SHALL turn one page with a PixiJS animation. While an animation plays, the menu SHALL ignore further open, close and category clicks. The speech bubble SHALL show the shop's opening line while the menu opens, the closing line while it closes and the greeting while it is closed; while the menu is open the bubble SHALL be hidden. If PixiJS cannot start, the menu SHALL switch to the end state without the animation. The book animation SHALL live in a shared module so the forge can reuse it, and at most one PixiJS `Application` SHALL exist at a time.

#### Scenario: Opening and closing lines

- **WHEN** the player opens the menu in the level 1 shop and later closes it
- **THEN** the bubble says "請慢慢挑～" while it opens, is hidden while it is open, and says "謝謝光臨，" and "下次再來喔！" on two lines while it closes

#### Scenario: Animation fallback

- **WHEN** PixiJS fails to start and the player opens the menu
- **THEN** the open page is shown at once


<!-- @trace
source: shop-screen
updated: 2026-12-03
code:
  - frontend/src/assets/shop/shop-4.webp
  - frontend/src/assets/shop/shop-6.webp
  - frontend/src/assets/shop/keeper-5.webp
  - CLAUDE.md
  - frontend/src/ui/ForgeScreen.css
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/api/schema.ts
  - frontend/src/render/bookFlip.ts
  - frontend/src/assets/shop/shop-1.webp
  - frontend/src/assets/shop/shop-5.webp
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - frontend/src/render/shopMenuBook.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/shop/PurchaseCard.tsx
  - backend/EndlessBattle.Application/Content/IGameContent.cs
  - backend/EndlessBattle.Api/Endpoints/ShopEndpoints.cs
  - frontend/src/assets/shop/keeper-1.webp
  - frontend/src/ui/ShopAndForgeScreen.css
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/assets/shop/item-frame.webp
  - frontend/src/motion/timings.ts
  - frontend/src/ui/shop/ShopScreen.tsx
  - frontend/src/game/format.ts
  - frontend/src/ui/theme.css
  - frontend/src/assets/shop/keeper-6.webp
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/ui/shop/shopImages.ts
  - frontend/src/ui/shop/ShopInterior.tsx
  - frontend/src/assets/shop/keeper-4.webp
  - frontend/src/assets/shop/menu-inside.webp
  - frontend/src/assets/shop/keeper-7.webp
  - frontend/src/assets/shop/street.webp
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/game/shop.ts
  - frontend/src/assets/shop/shop-7.webp
  - frontend/src/ui/bagWidgets.tsx
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/ShopAndForgeScreen.tsx
  - frontend/src/ui/shop/shopLayout.ts
  - backend/EndlessBattle.Tests/TestContent/items.json
  - frontend/src/api/client.ts
  - frontend/src/assets/shop/shop-2.webp
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/ForgeScreen.tsx
  - backend/EndlessBattle.Application/Economy/ShopService.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Tests/Content/ItemTableTests.cs
  - frontend/src/ui/shop/testing.ts
  - frontend/src/ui/shop/ShopScreen.css
  - frontend/src/render/shopMenuCover.ts
  - frontend/src/game/inventory.ts
  - frontend/src/game/book.ts
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - docs/art/README.md
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/assets/shop/menu-cover.webp
  - frontend/src/assets/shop/keeper-2.webp
  - frontend/src/render/pixiHost.ts
  - frontend/src/ui/bag/Difference.tsx
  - frontend/src/assets/shop/shop-3.webp
  - frontend/src/assets/shop/keeper-3.webp
  - frontend/src/assets/shop/strap.webp
  - frontend/src/game/bagText.ts
  - frontend/src/ui/ForgePage.tsx
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
tests:
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/shop.test.ts
  - frontend/src/ui/shop/ShopPurchase.test.tsx
  - frontend/src/render/bookFlip.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/shop/ShopScreen.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/book.test.ts
  - frontend/src/ui/ShopAndForgeScreen.test.tsx
  - frontend/src/ui/shop/ShopMenu.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/ForgeScreen.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/game/format.test.ts
  - frontend/src/test/fixtures.ts
-->

---
### Requirement: Menu page

The open page SHALL show bookmarks along its top edge for the categories this shop sells, in the order 武器, 頭部, 身體, 手部, 腳部, 道具, 材料, each bookmark showing only the category icon with the label as its accessible name, the first one selected. Below SHALL be the shop name and the character's money, then the goods of the selected category in the order returned by the server. Each row SHALL show the item picture (or the category placeholder), the name, the price, and below them the effect line and, for equipment with requirements, a requirement line "需要 力量 211、智力 85". The effect line SHALL list the bonus of equipment with full names as "物理攻擊 +280、魔法攻擊 +100", SHALL take at most two lines, SHALL NOT split a name from its value and SHALL NOT mention holes; equipment with holes SHALL show them as empty sockets along the bottom of the item picture, drawn like the bag screen's cells. The effect line SHALL use the bag screen's effect text for consumables; materials have no effect line. The price SHALL be red when it is more than the money; the requirement line SHALL be red when any requirement is not met by the character's base stats. The list SHALL scroll within the page and show the scroll hints.

#### Scenario: Bookmarks follow the stock

- **WHEN** the player opens the menu of each shop
- **THEN** the bookmarks match the categories that shop sells

##### Example: Bookmarks per shop (current content)

| Level | Bookmarks |
| --- | --- |
| 1 | 武器、頭部、身體、手部、腳部、道具、材料 |
| 2, 3, 5, 6 | 武器、頭部、身體、手部、腳部 |
| 4 | 武器、頭部、身體、手部、腳部、道具、材料 |
| 7 | 武器 |

#### Scenario: Holes on the picture

- **WHEN** the menu lists a weapon with physical attack 2,000 and 1 hole
- **THEN** its effect line reads "物理攻擊 +2,000" and its picture shows one empty socket

#### Scenario: Row colours

- **WHEN** a character with 52,300 money and strength 48 views a weapon priced 54,760 that needs strength 470
- **THEN** the price and the requirement line are red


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
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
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
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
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
  - backend/EndlessBattle.Tests/Content/OfficialSkillValueNamesTests.cs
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
  - backend/EndlessBattle.Tests/Content/OfficialItemStatsTests.cs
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
### Requirement: Purchase card

Clicking a row SHALL open the purchase card over the page; clicking the same row again or "×" SHALL close it. The card SHALL show the item picture, name, category, and its holes drawn as empty sockets along the bottom of the picture (the category line SHALL NOT mention holes), and:

- for equipment: every stat that the item or the item worn in the same slot has, with the item's value and the difference against the worn item ("▲N" green when higher, "▼N" red when lower, "—" when equal), using the same comparison as the bag screen's item details; and the equipment requirements, red when the character's base stats do not meet them (or "無" when there are none). Unmet requirements SHALL NOT disable buying.
- for other items: the effect line.
- for stackable items: a quantity row with "−", "+" and "+10", between 1 and 99, "−" disabled at 1 and "+" and "+10" disabled at 99. Equipment has no quantity row and buys one.
- the total, price × quantity, and the "購買" seal.

When the total is more than the money, the total SHALL be red and the seal SHALL be disabled with no press feedback.

#### Scenario: Comparing with the worn weapon

- **WHEN** a character wearing a weapon with attack +37 opens the purchase card of a weapon with attack +50
- **THEN** the card shows "物理攻擊 +50" with "▲13"

#### Scenario: Quantity limits

- **WHEN** the player opens the purchase card of a supply item, presses "+10" ten times and then "+" once
- **THEN** the quantity is 99 and "+" and "+10" are disabled

#### Scenario: Not enough money

- **WHEN** the total is more than the character's money
- **THEN** the total is red and the seal cannot be pressed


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
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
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
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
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
  - backend/EndlessBattle.Tests/Content/OfficialSkillValueNamesTests.cs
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
  - backend/EndlessBattle.Tests/Content/OfficialItemStatsTests.cs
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
### Requirement: Purchase feedback

Pressing the seal SHALL call `POST /api/shop/buy` with the item and quantity. While the request is pending the shared waiting dots SHALL block input. On failure the shared failure popup SHALL show the reason text and the purchase card SHALL stay open: `BAG_FULL` SHALL read "哎呀，（分類）的格子已經滿了……" with the item's category label, and other reasons SHALL use the existing reason texts. On success the screen SHALL take the returned inventory, reload the character, close the purchase card and show the one-line notice "買了 X，放進背包" (with " ×N" after the name when N is more than 1) for 2.4 seconds.

#### Scenario: Buying several

- **WHEN** the player buys 5 of "300HP回復劑" successfully
- **THEN** the card closes, the money shown drops by the total and the notice reads "買了 300HP回復劑 ×5，放進背包"

#### Scenario: Bag full

- **WHEN** a purchase of a weapon is refused with `BAG_FULL`
- **THEN** the failure popup says "哎呀，武器的格子已經滿了……" and after "確定" the purchase card is still open


<!-- @trace
source: shop-screen
updated: 2026-12-03
code:
  - frontend/src/assets/shop/shop-4.webp
  - frontend/src/assets/shop/shop-6.webp
  - frontend/src/assets/shop/keeper-5.webp
  - CLAUDE.md
  - frontend/src/ui/ForgeScreen.css
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/api/schema.ts
  - frontend/src/render/bookFlip.ts
  - frontend/src/assets/shop/shop-1.webp
  - frontend/src/assets/shop/shop-5.webp
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - frontend/src/render/shopMenuBook.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/shop/PurchaseCard.tsx
  - backend/EndlessBattle.Application/Content/IGameContent.cs
  - backend/EndlessBattle.Api/Endpoints/ShopEndpoints.cs
  - frontend/src/assets/shop/keeper-1.webp
  - frontend/src/ui/ShopAndForgeScreen.css
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/assets/shop/item-frame.webp
  - frontend/src/motion/timings.ts
  - frontend/src/ui/shop/ShopScreen.tsx
  - frontend/src/game/format.ts
  - frontend/src/ui/theme.css
  - frontend/src/assets/shop/keeper-6.webp
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/ui/shop/shopImages.ts
  - frontend/src/ui/shop/ShopInterior.tsx
  - frontend/src/assets/shop/keeper-4.webp
  - frontend/src/assets/shop/menu-inside.webp
  - frontend/src/assets/shop/keeper-7.webp
  - frontend/src/assets/shop/street.webp
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/game/shop.ts
  - frontend/src/assets/shop/shop-7.webp
  - frontend/src/ui/bagWidgets.tsx
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/ShopAndForgeScreen.tsx
  - frontend/src/ui/shop/shopLayout.ts
  - backend/EndlessBattle.Tests/TestContent/items.json
  - frontend/src/api/client.ts
  - frontend/src/assets/shop/shop-2.webp
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/ForgeScreen.tsx
  - backend/EndlessBattle.Application/Economy/ShopService.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Tests/Content/ItemTableTests.cs
  - frontend/src/ui/shop/testing.ts
  - frontend/src/ui/shop/ShopScreen.css
  - frontend/src/render/shopMenuCover.ts
  - frontend/src/game/inventory.ts
  - frontend/src/game/book.ts
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - docs/art/README.md
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/assets/shop/menu-cover.webp
  - frontend/src/assets/shop/keeper-2.webp
  - frontend/src/render/pixiHost.ts
  - frontend/src/ui/bag/Difference.tsx
  - frontend/src/assets/shop/shop-3.webp
  - frontend/src/assets/shop/keeper-3.webp
  - frontend/src/assets/shop/strap.webp
  - frontend/src/game/bagText.ts
  - frontend/src/ui/ForgePage.tsx
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
tests:
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/shop.test.ts
  - frontend/src/ui/shop/ShopPurchase.test.tsx
  - frontend/src/render/bookFlip.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/shop/ShopScreen.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/book.test.ts
  - frontend/src/ui/ShopAndForgeScreen.test.tsx
  - frontend/src/ui/shop/ShopMenu.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/ForgeScreen.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/game/format.test.ts
  - frontend/src/test/fixtures.ts
-->

---
### Requirement: Loading the shop screen

Opening the shop screen SHALL load the character and the inventory; entering a shop SHALL load that shop's goods. While the character is loading the money tags SHALL keep their space and show no text. While the goods are loading the menu SHALL still open and the page SHALL show six pale empty rows and no bookmarks. If the goods fail to load, the screen SHALL at once, whether or not the menu is open, hide the shopkeeper's speech bubble and show the load failure popup with `關閉` (see the `action-feedback` capability, "Shared load failure popup"); behind it the page SHALL keep its six pale empty rows, pressing `再試一次` SHALL load the goods again and pressing `關閉` SHALL return to the shop list. If the character or inventory fails to load, the screen SHALL show the load failure popup with `回城鎮`; behind it the shop list SHALL keep its loading look and pressing `再試一次` SHALL load both again.

#### Scenario: Goods fail and retry

- **WHEN** loading a shop's goods fails and the player presses "再試一次" and the second load succeeds
- **THEN** the popup is shown first, and then the bookmarks and goods

#### Scenario: Shop list fails

- **WHEN** loading the inventory fails when the shop screen opens
- **THEN** the load failure popup is shown with `再試一次` and `回城鎮`


<!-- @trace
source: load-failure-popup
updated: 2026-12-05
code:
  - docs/art/prompts/demo/AssetsJArt.md
  - docs/art/prompts/demo/AssetsJSpare.md
  - docs/art/prompts/demo/AssetsJ.md
-->

---
### Requirement: Shop screen layout

The shop screen SHALL lay out on the 390-wide stage of height H from 624 to 780. Inside a shop, the area above y 336 (shopkeeper, bubble, counter back plank, money tag at top 318) SHALL keep its size and position at every height; the closed menu (222 × 315, not scaled) SHALL sit at top 356 + (H − 624) × 0.1795; when it does not fit, the stage bottom SHALL clip only the part below its nameplate. The open page SHALL fill 390 × H: bookmarks in y 0–120, the shop name row at top 96, the goods list from y 150 to H − 76, the purchase card from y 150 to H − 74 and the strap at bottom 20. The success notice SHALL sit at bottom 106. Text SHALL be at least 11px at the base size and no part of the screen SHALL extend outside the stage.

#### Scenario: Closed menu position

- **WHEN** a shop is shown on stages 624 and 780 tall
- **THEN** the closed menu's top is at 356 and at 384


<!-- @trace
source: shop-screen
updated: 2026-12-03
code:
  - frontend/src/assets/shop/shop-4.webp
  - frontend/src/assets/shop/shop-6.webp
  - frontend/src/assets/shop/keeper-5.webp
  - CLAUDE.md
  - frontend/src/ui/ForgeScreen.css
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/api/schema.ts
  - frontend/src/render/bookFlip.ts
  - frontend/src/assets/shop/shop-1.webp
  - frontend/src/assets/shop/shop-5.webp
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - frontend/src/render/shopMenuBook.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/shop/PurchaseCard.tsx
  - backend/EndlessBattle.Application/Content/IGameContent.cs
  - backend/EndlessBattle.Api/Endpoints/ShopEndpoints.cs
  - frontend/src/assets/shop/keeper-1.webp
  - frontend/src/ui/ShopAndForgeScreen.css
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/assets/shop/item-frame.webp
  - frontend/src/motion/timings.ts
  - frontend/src/ui/shop/ShopScreen.tsx
  - frontend/src/game/format.ts
  - frontend/src/ui/theme.css
  - frontend/src/assets/shop/keeper-6.webp
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/ui/shop/shopImages.ts
  - frontend/src/ui/shop/ShopInterior.tsx
  - frontend/src/assets/shop/keeper-4.webp
  - frontend/src/assets/shop/menu-inside.webp
  - frontend/src/assets/shop/keeper-7.webp
  - frontend/src/assets/shop/street.webp
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/game/shop.ts
  - frontend/src/assets/shop/shop-7.webp
  - frontend/src/ui/bagWidgets.tsx
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/ShopAndForgeScreen.tsx
  - frontend/src/ui/shop/shopLayout.ts
  - backend/EndlessBattle.Tests/TestContent/items.json
  - frontend/src/api/client.ts
  - frontend/src/assets/shop/shop-2.webp
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/ForgeScreen.tsx
  - backend/EndlessBattle.Application/Economy/ShopService.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Tests/Content/ItemTableTests.cs
  - frontend/src/ui/shop/testing.ts
  - frontend/src/ui/shop/ShopScreen.css
  - frontend/src/render/shopMenuCover.ts
  - frontend/src/game/inventory.ts
  - frontend/src/game/book.ts
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - docs/art/README.md
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/assets/shop/menu-cover.webp
  - frontend/src/assets/shop/keeper-2.webp
  - frontend/src/render/pixiHost.ts
  - frontend/src/ui/bag/Difference.tsx
  - frontend/src/assets/shop/shop-3.webp
  - frontend/src/assets/shop/keeper-3.webp
  - frontend/src/assets/shop/strap.webp
  - frontend/src/game/bagText.ts
  - frontend/src/ui/ForgePage.tsx
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
tests:
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/shop.test.ts
  - frontend/src/ui/shop/ShopPurchase.test.tsx
  - frontend/src/render/bookFlip.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/shop/ShopScreen.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/book.test.ts
  - frontend/src/ui/ShopAndForgeScreen.test.tsx
  - frontend/src/ui/shop/ShopMenu.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/ForgeScreen.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/game/format.test.ts
  - frontend/src/test/fixtures.ts
-->

---
### Requirement: Scroll hints

The shop list, the goods list and the purchase card SHALL show a fade at the edge that has more content beyond it, and no fade at an edge that is already at the end; the shop list and the goods list SHALL also show a small arrow at each faded end. A list that cannot scroll SHALL show no hints.

#### Scenario: Goods list at the top

- **WHEN** the level 5 weapon page (28 rows) is opened at the top
- **THEN** only the bottom fade and the down arrow are shown

<!-- @trace
source: shop-screen
updated: 2026-12-03
code:
  - frontend/src/assets/shop/shop-4.webp
  - frontend/src/assets/shop/shop-6.webp
  - frontend/src/assets/shop/keeper-5.webp
  - CLAUDE.md
  - frontend/src/ui/ForgeScreen.css
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/api/schema.ts
  - frontend/src/render/bookFlip.ts
  - frontend/src/assets/shop/shop-1.webp
  - frontend/src/assets/shop/shop-5.webp
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - frontend/src/render/shopMenuBook.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/shop/PurchaseCard.tsx
  - backend/EndlessBattle.Application/Content/IGameContent.cs
  - backend/EndlessBattle.Api/Endpoints/ShopEndpoints.cs
  - frontend/src/assets/shop/keeper-1.webp
  - frontend/src/ui/ShopAndForgeScreen.css
  - frontend/src/ui/bag/ItemDetails.tsx
  - frontend/src/assets/shop/item-frame.webp
  - frontend/src/motion/timings.ts
  - frontend/src/ui/shop/ShopScreen.tsx
  - frontend/src/game/format.ts
  - frontend/src/ui/theme.css
  - frontend/src/assets/shop/keeper-6.webp
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/ui/shop/shopImages.ts
  - frontend/src/ui/shop/ShopInterior.tsx
  - frontend/src/assets/shop/keeper-4.webp
  - frontend/src/assets/shop/menu-inside.webp
  - frontend/src/assets/shop/keeper-7.webp
  - frontend/src/assets/shop/street.webp
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/game/shop.ts
  - frontend/src/assets/shop/shop-7.webp
  - frontend/src/ui/bagWidgets.tsx
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/ShopAndForgeScreen.tsx
  - frontend/src/ui/shop/shopLayout.ts
  - backend/EndlessBattle.Tests/TestContent/items.json
  - frontend/src/api/client.ts
  - frontend/src/assets/shop/shop-2.webp
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/ForgeScreen.tsx
  - backend/EndlessBattle.Application/Economy/ShopService.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Tests/Content/ItemTableTests.cs
  - frontend/src/ui/shop/testing.ts
  - frontend/src/ui/shop/ShopScreen.css
  - frontend/src/render/shopMenuCover.ts
  - frontend/src/game/inventory.ts
  - frontend/src/game/book.ts
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - docs/art/README.md
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/assets/shop/menu-cover.webp
  - frontend/src/assets/shop/keeper-2.webp
  - frontend/src/render/pixiHost.ts
  - frontend/src/ui/bag/Difference.tsx
  - frontend/src/assets/shop/shop-3.webp
  - frontend/src/assets/shop/keeper-3.webp
  - frontend/src/assets/shop/strap.webp
  - frontend/src/game/bagText.ts
  - frontend/src/ui/ForgePage.tsx
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
tests:
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/shop.test.ts
  - frontend/src/ui/shop/ShopPurchase.test.tsx
  - frontend/src/render/bookFlip.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/shop/ShopScreen.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/book.test.ts
  - frontend/src/ui/ShopAndForgeScreen.test.tsx
  - frontend/src/ui/shop/ShopMenu.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/ForgeScreen.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/game/format.test.ts
  - frontend/src/test/fixtures.ts
-->

---
### Requirement: Back button while the menu book is open

While the menu book inside a shop is not closed (opening, open, turning or closing), the "商店街" back button SHALL be disabled and drawn at 0.45 opacity; once the book is closed it SHALL be enabled again and leave the shop.

#### Scenario: Back is disabled while the menu is open

- **WHEN** the player opens the menu book inside a shop
- **THEN** the "商店街" button is disabled, and after the book is closed pressing it returns to the shop list

<!-- @trace
source: screen-consistency
updated: 2026-12-04
code:
  - frontend/src/ui/companions/useKeeperPage.ts
  - frontend/src/ui/missions/MissionSheet.tsx
  - frontend/src/ui/companions/PenButton.tsx
  - frontend/src/ui/companions/StablePage.tsx
  - frontend/src/ui/character/JobPages.css
  - frontend/src/ui/honour/HonourScreen.tsx
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/game/shop.ts
  - frontend/src/game/forgeScreen.ts
  - frontend/src/ui/missions/MissionsScreen.css
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/ui/honour/HonourScreen.css
  - frontend/src/ui/companions/CompanionsScreen.css
  - frontend/src/ui/feedback/Popup.css
  - frontend/src/ui/honour/HonourSheet.tsx
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/feedback/LoadingStatus.tsx
  - frontend/src/ui/missions/MissionsScreen.tsx
  - frontend/src/ui/shop/ShopScreen.tsx
  - frontend/src/ui/inn/InnScreen.css
  - frontend/src/ui/bag/BagScreen.css
  - frontend/src/ui/feedback/LoadingStatus.css
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/feedback/reloadCharacter.ts
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/shop/ShopInterior.tsx
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - frontend/src/ui/companions/HallPage.tsx
  - frontend/src/ui/companions/RenameField.tsx
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/inn/InnScreen.tsx
  - frontend/src/game/companions.ts
  - frontend/src/ui/feedback/HiddenAlert.tsx
  - frontend/src/ui/theme.css
  - frontend/src/game/inventory.ts
  - frontend/src/game/forgeResults.ts
  - frontend/src/game/inn.ts
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/ui/companions/KeeperSay.tsx
  - frontend/src/ui/missions/MissionBoard.tsx
  - frontend/src/game/errorText.ts
  - frontend/src/ui/feedback/useActionFeedback.ts
tests:
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/ui/shop/ShopMenu.test.tsx
  - frontend/src/ui/companions/KeeperSay.test.tsx
  - frontend/src/game/companions.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/ui/inn/InnScreen.test.tsx
  - frontend/src/ui/companions/CompanionsScreen.test.tsx
  - frontend/src/ui/shop/ShopPurchase.test.tsx
  - frontend/src/ui/companions/HallPage.test.tsx
  - frontend/src/ui/companions/RenameField.test.tsx
  - frontend/src/ui/companions/StablePage.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/shop/ShopScreen.test.tsx
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/inventory.test.ts
-->

---
### Requirement: Arriving from the forge

When the forge opens the shop screen for a shop level and an item, the shop screen SHALL show that shop from the inside with its menu open on the page that lists the item and the item's purchase card open, after requesting that shop's goods, without showing the shop list and without the shopkeeper's lines for entering and opening the menu being required first. While the shop screen was opened this way its back button SHALL read `鐵舖` in every state (purchase card open, menu open, menu closed) and pressing it SHALL return to the forge with the latest character the shop screen holds; the shop list SHALL NOT be reachable. Buying SHALL work as from the town. When the goods fail to load, the shared load failure popup's leave button SHALL return to the forge.

#### Scenario: Opened on the item

- **WHEN** the forge opens the shop for level 6 and an item that shop sells
- **THEN** the level 6 shop is shown with its menu open and that item's purchase card open, and the back button reads `鐵舖`

#### Scenario: Back returns to the forge

- **WHEN** the player closes the purchase card and presses `鐵舖`
- **THEN** the forge is shown, not the shop list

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
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - backend/EndlessBattle.Tests/Content/KnightSkillsTests.cs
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
  - backend/EndlessBattle.Tests/Content/FighterSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - frontend/src/ui/character/JobPages.css
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - backend/content/jobs.json
  - frontend/src/game/statDetail.ts
  - backend/EndlessBattle.Tests/Content/MonsterValueFormat.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - frontend/src/game/jobTexts.ts
  - frontend/src/ui/forge/SourceList.tsx
  - frontend/src/ui/honour/HonourScreen.tsx
  - frontend/src/game/forgeRecipes.ts
  - frontend/src/ui/forge/testing.ts
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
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
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - backend/EndlessBattle.Tests/Content/MagicKingdomMonstersTests.cs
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
  - backend/EndlessBattle.Tests/Content/CentralContinentMonstersTests.cs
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
  - backend/EndlessBattle.Tests/Content/CentralContinentTables.cs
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