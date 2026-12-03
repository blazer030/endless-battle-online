# shop-screen Specification

## Purpose

The shop screen is the redesigned shop street opened from the town's market: a list of seven shops, one per shop level, each with its own shopkeeper and a menu book on the counter that opens into a full page of goods sorted by category. The player reads the goods, compares equipment with what is worn and buys; selling stays on the bag screen.

## Requirements

### Requirement: Entering and leaving the shop screen

Clicking "商店街" in the town's market SHALL open the shop screen at the shop list with a circular reveal centred on the stage point (195 + 86.5k, 420k + 19), where k is the stage height / 844. The list's back button "市集" SHALL close it with the reverse reveal toward the same point and SHALL show the town at the market segment with the latest character the shop screen holds. The shop screen SHALL make no adventure requests.

#### Scenario: Reveal origin follows the stage height

- **WHEN** the shop street is opened
- **THEN** the reveal is centred on the market's shop street sign

##### Example: Origins

| Stage height | Origin |
| --- | --- |
| 624 | (259.0, 329.5) |
| 700 | (266.7, 367.3) |
| 780 | (274.9, 407.2) |

#### Scenario: Back returns to the market with the latest money

- **WHEN** the player buys an item, goes back to the list and clicks "市集"
- **THEN** the town is shown at the market segment with the money after the purchase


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

Clicking a card SHALL zoom the card's background to fill the stage and then show the shop: the shopkeeper's portrait, a speech bubble with the shop's greeting, the counter, the character's money at the top right and the closed menu on the counter with "Lv N" and the shop name on its nameplate. The back button "商店街" SHALL return to the shop list. Entering a shop SHALL request that shop's goods (`GET /api/shop/{level}`).

#### Scenario: Enter and go back

- **WHEN** the player clicks the "鐵砧鍛冶屋" card, then "商店街"
- **THEN** the shop shows 巴爾克 with "哼，要買就挑把結實的，別讓鐵砧丟臉。" and the menu nameplate "Lv 2 鐵砧鍛冶屋", and going back shows the shop list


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

The open page SHALL show bookmarks along its top edge for the categories this shop sells, in the order 武器, 頭部, 身體, 手部, 腳部, 道具, 材料, each bookmark showing only the category icon with the label as its accessible name, the first one selected. Below SHALL be the shop name and the character's money, then the goods of the selected category in the order returned by the server. Each row SHALL show the item picture (or the category placeholder), the name, the price, and below them the effect line and, for equipment with requirements, a requirement line "需要 力量 211、智力 85". The effect line SHALL list the bonus of equipment as "物攻 +280、魔攻 +100" followed by "・N 孔" when it has holes, and SHALL use the bag screen's effect text for consumables; materials have no effect line. The price SHALL be red when it is more than the money; the requirement line SHALL be red when any requirement is not met by the character's base stats. The list SHALL scroll within the page and show the scroll hints.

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

#### Scenario: Row colours

- **WHEN** a character with 52,300 money and strength 48 views a weapon priced 54,760 that needs strength 470
- **THEN** the price and the requirement line are red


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
### Requirement: Purchase card

Clicking a row SHALL open the purchase card over the page; clicking the same row again or "×" SHALL close it. The card SHALL show the item picture, name, category (with "・N 孔" when it has holes), and:

- for equipment: every stat that the item or the item worn in the same slot has, with the item's value and the difference against the worn item ("▲N" green when higher, "▼N" red when lower, "—" when equal), using the same comparison as the bag screen's item details; and the equipment requirements, red when the character's base stats do not meet them (or "無" when there are none). Unmet requirements SHALL NOT disable buying.
- for other items: the effect line.
- for stackable items: a quantity row with "−", "+" and "+10", between 1 and 99, "−" disabled at 1 and "+" and "+10" disabled at 99. Equipment has no quantity row and buys one.
- the total, price × quantity, and the "購買" seal.

When the total is more than the money, the total SHALL be red and the seal SHALL be disabled with no press feedback.

#### Scenario: Comparing with the worn weapon

- **WHEN** a character wearing a weapon with attack +37 opens the purchase card of a weapon with attack +50
- **THEN** the card shows "物攻 +50" with "▲13"

#### Scenario: Quantity limits

- **WHEN** the player opens the purchase card of a supply item, presses "+10" ten times and then "+" once
- **THEN** the quantity is 99 and "+" and "+10" are disabled

#### Scenario: Not enough money

- **WHEN** the total is more than the character's money
- **THEN** the total is red and the seal cannot be pressed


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

Opening the shop screen SHALL load the character and the inventory; entering a shop SHALL load that shop's goods. While the character is loading the money tags SHALL keep their space and show no text. While the goods are loading the menu SHALL still open and the page SHALL show six pale empty rows and no bookmarks. If the goods fail to load the page SHALL show "商品的資料讀不到。" and a "再試一次" seal that loads them again. If the character or inventory fails to load the shop list SHALL show the same kind of message with "再試一次".

#### Scenario: Goods fail and retry

- **WHEN** loading a shop's goods fails and the player presses "再試一次" and the second load succeeds
- **THEN** the page first shows "商品的資料讀不到。" and then the bookmarks and goods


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