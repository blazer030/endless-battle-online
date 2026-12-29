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

The shop list SHALL be a panel titled `商店街` showing the seven shops in level order as cards, each with the shop's background, the shopkeeper's portrait, a level tag `Lv N`, the shop name and the shopkeeper's title and name; it SHALL NOT show the number of goods or a price range. Every shop SHALL be enterable regardless of the character's level. The list SHALL scroll inside the panel. The shop data SHALL be defined in the frontend:

| Level | Shop name | Shopkeeper | Greeting |
| --- | --- | --- | --- |
| 1 | 轉角雜貨鋪 | 見習商人・莉可 | 歡迎光臨～冒險要用的小東西，這裡都有喔！ |
| 2 | 鐵砧鍛冶屋 | 矮人鐵匠・巴爾克 | 哼，要買就挑把結實的，別讓鐵砧丟臉。 |
| 3 | 月銀細工坊 | 精靈銀匠・希爾薇 | 每一件都是在月光下細細打磨的作品。 |
| 4 | 冒險者補給站 | 退役冒險者・葛雷 | 出遠門前，背包和捕獸籠記得備齊。 |
| 5 | 魔導具工房 | 魔女・梅露 | 嘿嘿，這些道具可是很危險的唷～小心拿。 |
| 6 | 星鐵商會 | 商會千金・艾蓮娜 | 本商會只經手一流的貨色，價錢自然也是。 |
| 7 | 龍鱗秘庫 | 龍人守庫者・薩格 | 能走到這裡的冒險者……已經不多了。 |

#### Scenario: Cards carry no goods summary

- **WHEN** the shop list is shown
- **THEN** each of the seven cards shows its Lv tag, shop name and shopkeeper name, and no goods count or price

#### Scenario: High-level shop is enterable

- **WHEN** a level 1 character clicks the `龍鱗秘庫` card
- **THEN** the level 7 shop opens


<!-- @trace
source: shop-talk-screen
updated: 2026-12-28
code:
  - frontend/src/ui/shop/PurchaseCard.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/shopGoods.ts
  - frontend/src/render/shopMenuCover.ts
  - frontend/src/ui/forge/SynthesisPanels.tsx
  - frontend/src/ui/shop/StreetPanel.tsx
  - frontend/src/render/bookFlip.ts
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/shop/shopLayout.ts
  - frontend/src/ui/shop/testing.ts
  - frontend/src/ui/feedback/answerOrder.ts
  - frontend/src/ui/shop/GoodsPanel.tsx
  - frontend/src/ui/kit/CardBlock.tsx
  - frontend/src/ui/kit/ListRow.tsx
  - docs/art/README.md
  - frontend/src/motion/timings.ts
  - frontend/src/ui/shop/shopScreenTesting.tsx
  - frontend/src/assets/shop/menu-cover.webp
  - frontend/src/ui/kit/CardHeading.tsx
  - frontend/src/game/shopTalk.ts
  - frontend/src/ui/forge/tagsOf.tsx
  - frontend/src/render/shopMenuBook.ts
  - frontend/src/ui/items/ItemTags.tsx
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/ui/shop/PictureHoles.tsx
  - frontend/src/ui/forge/ForgeTags.tsx
  - frontend/src/ui/forge/ForgePicture.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/shop/ShopInterior.tsx
  - frontend/src/ui/shop/GoodsPicture.tsx
  - frontend/src/ui/items/SocketedItemPicture.tsx
  - frontend/src/ui/items/tagsOf.tsx
  - frontend/src/ui/kit/StatLines.stories.tsx
  - frontend/src/ui/shop/PurchaseConfirmationCard.tsx
  - frontend/src/game/shop.ts
  - frontend/src/game/forgeTalk.ts
  - frontend/src/ui/forge/EquipmentPanels.tsx
  - frontend/src/assets/shop/strap.webp
  - frontend/src/game/book.ts
  - frontend/src/game/itemTags.ts
  - frontend/src/ui/kit/StatLines.tsx
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/game/forgeEquipment.ts
  - frontend/src/game/forgeSynthesis.ts
  - frontend/src/game/forgeTags.ts
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/assets/shop/menu-inside.webp
  - frontend/src/ui/shop/ShopScreen.css
  - frontend/src/ui/forge/ForgeTalkCard.tsx
  - frontend/src/ui/shop/ShopScreen.tsx
  - frontend/src/ui/shop/ShopkeeperTalk.tsx
  - frontend/src/ui/theme.css
tests:
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/ui/shop/ShopGoods.test.tsx
  - frontend/src/game/book.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/shop/ShopStreet.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/game/shopTalk.test.ts
  - frontend/src/ui/feedback/answerOrder.test.ts
  - frontend/src/ui/shop/ShopPurchase.test.tsx
  - frontend/src/ui/shop/ShopScreen.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/shopGoods.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/render/bookFlip.test.ts
  - frontend/src/ui/kit/StatLines.test.tsx
  - frontend/src/game/shop.test.ts
  - frontend/src/ui/shop/ShopArrival.test.tsx
  - frontend/src/ui/shop/ShopMenu.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Loading the shop screen

Opening the shop screen SHALL load the character and the inventory; entering a shop SHALL load that shop's goods. While the character is loading the money SHALL show `—`. While the goods, the character or the inventory are loading, the goods panel SHALL show six blank placeholder rows and no tabs; the greeting SHALL be spoken without waiting for them.

If a shop's goods fail to load, the screen SHALL NOT show the shared load failure popup: the shopkeeper SHALL come to the front as a talk step, replacing the greeting when it is still shown, with the failure result `讀取失敗`, that shopkeeper's `Not bought` line of "Purchase results" and the options `再試一次` and `回商店街`; behind it the goods panel SHALL keep its placeholder rows. `再試一次` SHALL load the goods again and, once they arrive, SHALL show the goods panel; when they fail again the same talk step SHALL be shown again. `回商店街` SHALL return to the shop street as the back control does.

If the character or the inventory fails to load, at the shop street or inside a shop, the screen SHALL show the load failure popup with `回城鎮` (see the `action-feedback` capability, "Shared load failure popup"); behind it the screen SHALL keep its loading look, pressing `再試一次` SHALL load both again, and no shopkeeper SHALL speak a load failure while the popup is shown.

#### Scenario: Goods fail and retry

- **WHEN** loading the level 1 shop's goods fails, the player chooses `再試一次` and the second load succeeds
- **THEN** the dialogue box first shows the failure `讀取失敗` and `咦，帳本卡住了……／等一下再試試看好嗎？` with `再試一次` and `回商店街` and no popup, and then the tabs and goods are shown

#### Scenario: Leaving after the goods fail

- **WHEN** a shop's goods fail to load and the player chooses `回商店街`
- **THEN** the shop street is shown, and entering that shop again requests its goods again

#### Scenario: Goods still loading after the greeting

- **WHEN** the player dismisses the greeting before the goods have arrived
- **THEN** the goods panel shows six blank placeholder rows and no tabs

#### Scenario: Shop list fails

- **WHEN** loading the inventory fails when the shop screen opens
- **THEN** the load failure popup is shown with `再試一次` and `回城鎮`


<!-- @trace
source: shop-talk-screen
updated: 2026-12-28
code:
  - frontend/src/ui/shop/PurchaseCard.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/shopGoods.ts
  - frontend/src/render/shopMenuCover.ts
  - frontend/src/ui/forge/SynthesisPanels.tsx
  - frontend/src/ui/shop/StreetPanel.tsx
  - frontend/src/render/bookFlip.ts
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/shop/shopLayout.ts
  - frontend/src/ui/shop/testing.ts
  - frontend/src/ui/feedback/answerOrder.ts
  - frontend/src/ui/shop/GoodsPanel.tsx
  - frontend/src/ui/kit/CardBlock.tsx
  - frontend/src/ui/kit/ListRow.tsx
  - docs/art/README.md
  - frontend/src/motion/timings.ts
  - frontend/src/ui/shop/shopScreenTesting.tsx
  - frontend/src/assets/shop/menu-cover.webp
  - frontend/src/ui/kit/CardHeading.tsx
  - frontend/src/game/shopTalk.ts
  - frontend/src/ui/forge/tagsOf.tsx
  - frontend/src/render/shopMenuBook.ts
  - frontend/src/ui/items/ItemTags.tsx
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/ui/shop/PictureHoles.tsx
  - frontend/src/ui/forge/ForgeTags.tsx
  - frontend/src/ui/forge/ForgePicture.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/shop/ShopInterior.tsx
  - frontend/src/ui/shop/GoodsPicture.tsx
  - frontend/src/ui/items/SocketedItemPicture.tsx
  - frontend/src/ui/items/tagsOf.tsx
  - frontend/src/ui/kit/StatLines.stories.tsx
  - frontend/src/ui/shop/PurchaseConfirmationCard.tsx
  - frontend/src/game/shop.ts
  - frontend/src/game/forgeTalk.ts
  - frontend/src/ui/forge/EquipmentPanels.tsx
  - frontend/src/assets/shop/strap.webp
  - frontend/src/game/book.ts
  - frontend/src/game/itemTags.ts
  - frontend/src/ui/kit/StatLines.tsx
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/game/forgeEquipment.ts
  - frontend/src/game/forgeSynthesis.ts
  - frontend/src/game/forgeTags.ts
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/assets/shop/menu-inside.webp
  - frontend/src/ui/shop/ShopScreen.css
  - frontend/src/ui/forge/ForgeTalkCard.tsx
  - frontend/src/ui/shop/ShopScreen.tsx
  - frontend/src/ui/shop/ShopkeeperTalk.tsx
  - frontend/src/ui/theme.css
tests:
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/ui/shop/ShopGoods.test.tsx
  - frontend/src/game/book.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/shop/ShopStreet.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/game/shopTalk.test.ts
  - frontend/src/ui/feedback/answerOrder.test.ts
  - frontend/src/ui/shop/ShopPurchase.test.tsx
  - frontend/src/ui/shop/ShopScreen.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/shopGoods.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/render/bookFlip.test.ts
  - frontend/src/ui/kit/StatLines.test.tsx
  - frontend/src/game/shop.test.ts
  - frontend/src/ui/shop/ShopArrival.test.tsx
  - frontend/src/ui/shop/ShopMenu.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Arriving from the forge

When the forge or the missions screen opens the shop screen for a shop level and an item, the shop screen SHALL show that shop from the inside without the shop street and without the greeting: after requesting that shop's goods it SHALL show the goods panel on the tab that lists the item with that item's purchase confirmation open, as if its row had been pressed. When that shop does not sell the item, the goods panel SHALL be shown on its first tab with no confirmation. Cancelling or finishing the purchase SHALL leave the player at the goods panel, where buying works as from the town. While the shop screen was opened this way its back control SHALL read `鐵舖` (`任務板` when the missions screen opened it) and pressing it SHALL return to the screen that opened it with the latest character the shop screen holds; the shop street SHALL NOT be reachable. When the goods fail to load, the second option of the shopkeeper's load failure SHALL read `回鐵舖` (`回任務板` when the missions screen opened it) and SHALL return to the screen that opened it; when the character or the inventory fails to load, the load failure popup's leave button SHALL read `關閉` and SHALL return to the screen that opened it.

#### Scenario: Opened on the item

- **WHEN** the forge opens the shop for level 6 and an item that shop sells
- **THEN** the level 6 shop is shown with that item's purchase confirmation open and no greeting was spoken, and the back control reads `鐵舖` once the confirmation is closed

#### Scenario: Back returns to the forge

- **WHEN** the player cancels the confirmation and presses `鐵舖`
- **THEN** the forge is shown, not the shop street

#### Scenario: The item is no longer sold there

- **WHEN** the forge opens the shop for level 6 and an item that shop does not sell
- **THEN** the goods panel is shown on its first tab and no confirmation is open

#### Scenario: Goods fail when arriving from the forge

- **WHEN** the forge opens the shop and the goods fail to load
- **THEN** the shopkeeper's load failure offers `再試一次` and `回鐵舖`, and `回鐵舖` shows the forge

#### Scenario: Opened from the missions screen

- **WHEN** the missions screen opens the shop for level 2 and an item that shop sells, and the player cancels the confirmation and presses `任務板`
- **THEN** no greeting was spoken in the shop, and the missions screen is shown, not the shop street

#### Scenario: Goods fail when arriving from the missions screen

- **WHEN** the missions screen opens the shop and the goods fail to load
- **THEN** the shopkeeper's load failure offers `再試一次` and `回任務板`, and `回任務板` shows the missions screen


<!-- @trace
source: mission-talk-screen
updated: 2026-12-30
code:
  - frontend/src/ui/shop/ShopScreen.tsx
  - frontend/src/ui/forge/forgeScreenTesting.tsx
  - frontend/src/ui/honour/honourScreenTesting.tsx
  - frontend/src/assets/missions/board-frame.webp
  - frontend/src/ui/companions/HeadCard.tsx
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - frontend/src/api/forgeData.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/assets/missions/pin-red.webp
  - frontend/src/game/shopTalk.ts
  - frontend/src/game/companionsPlaces.ts
  - frontend/src/ui/SourceVisit.tsx
  - frontend/src/ui/forge/ItemSources.tsx
  - frontend/src/ui/forge/SmithTalk.tsx
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/kit/Tabs.stories.tsx
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/missions/MissionBoard.tsx
  - frontend/src/ui/missions/MissionHand.tsx
  - frontend/src/game/forgePlaces.ts
  - frontend/src/ui/missions/MissionPanel.tsx
  - frontend/src/api/missionData.ts
  - backend/EndlessBattle.Domain/Pets/EggHatching.cs
  - frontend/src/assets/missions/board-wall.webp
  - frontend/src/ui/missions/MissionSheet.tsx
  - frontend/src/api/schema.ts
  - frontend/src/ui/companions/PetFeedingPanel.tsx
  - frontend/src/ui/companions/PetPanel.tsx
  - frontend/src/ui/honour/ClerkTalk.tsx
  - frontend/src/ui/feedback/useLoad.ts
  - frontend/src/ui/theme.css
  - frontend/src/ui/stage/screenImages.ts
  - docs/art/README.md
  - frontend/src/ui/kit/HeadCard.tsx
  - frontend/src/ui/missions/MissionsWithSources.tsx
  - frontend/src/ui/missions/missionScreenTesting.tsx
  - backend/EndlessBattle.Application/World/ItemSourceReader.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/companions/PetMeters.tsx
  - frontend/src/ui/forge/ForgeWithSources.tsx
  - backend/EndlessBattle.Application/Forge/ForgeListService.cs
  - frontend/src/ui/missions/LiseSay.tsx
  - frontend/src/ui/missions/CompletedPanel.tsx
  - frontend/src/ui/items/SourceLines.tsx
  - frontend/src/ui/missions/MissionPicture.tsx
  - frontend/src/ui/kit/ConditionTag.tsx
  - backend/EndlessBattle.Tests/Api/MissionEndpointsTests.cs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/ui/missions/MissionPage.tsx
  - backend/EndlessBattle.Domain/World/ItemSources.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/assets/missions/cork.webp
  - frontend/src/ui/honour/HonourScreen.tsx
  - frontend/src/ui/missions/MissionTalkCards.tsx
  - frontend/src/game/itemSources.ts
  - frontend/src/assets/missions/guild-wall.webp
  - frontend/src/ui/companions/ContractPanel.tsx
  - frontend/src/ui/clerk/ClerkTalk.tsx
  - frontend/src/game/missionTalk.ts
  - frontend/src/ui/companions/PetFruitsPanel.tsx
  - frontend/src/game/missions.ts
  - frontend/src/ui/kit/ProgressBar.tsx
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - frontend/src/ui/kit/StatusTag.tsx
  - frontend/src/ui/kit/Tabs.tsx
  - frontend/src/ui/missions/HandCards.tsx
  - frontend/src/ui/missions/MissionsScreen.css
  - frontend/src/ui/missions/MissionsScreen.tsx
  - backend/EndlessBattle.Domain/Missions/MissionBoard.cs
  - frontend/src/ui/GameScreen.tsx
tests:
  - frontend/src/ui/forge/ForgeArrival.test.tsx
  - frontend/src/ui/feedback/useLoad.test.tsx
  - frontend/src/ui/missions/LiseSay.test.tsx
  - frontend/src/ui/companions/CompanionsScreen.test.tsx
  - frontend/src/game/missions.test.ts
  - frontend/src/ui/shop/ShopArrival.test.tsx
  - frontend/src/game/companionsPlaces.test.ts
  - frontend/src/api/missionData.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/game/shopTalk.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/game/forgePlaces.test.ts
  - frontend/src/ui/forge/ForgeActions.test.tsx
  - frontend/src/game/missionTalk.test.ts
  - frontend/src/ui/MissionSourceVisits.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Shopkeeper greeting and layers

The shop screen SHALL show the back control at the top left and the character's money at the top right at every place. It SHALL be at one of two places: the shop street (the shop list) or inside a shop (that shop's goods panel). The background SHALL be the street at the shop street and the shop's own background inside a shop.

Pressing a shop's card SHALL enter that shop and request its goods (`GET /api/shop/{level}`) unless they were already received since the shop screen was opened. Entering SHALL first show the greeting: the shopkeeper's portrait and the dialogue box with the shopkeeper's name (the part of the shopkeeper's title after `・`) and the shop's greeting, with no options, no result line and nothing dimmed behind; the goods panel SHALL NOT be shown yet. Pressing the dialogue box or the background SHALL put the shopkeeper and the dialogue box away and show the goods panel. The greeting SHALL be spoken every time a shop is entered from the shop street.

Inside a shop the back control SHALL read `商店街`; pressing it, during the greeting included, SHALL return to the shop street scrolled to where it was when the player entered the shop. While a purchase confirmation, a purchase result or a load failure is spoken, the back control SHALL NOT be pressable.

#### Scenario: Greeting before the goods

- **WHEN** the player presses the `鐵砧鍛冶屋` card
- **THEN** the dialogue box names `巴爾克` and says `哼，要買就挑把結實的，別讓鐵砧丟臉。` with no options, and no goods are shown

#### Scenario: Dismissing the greeting

- **WHEN** the greeting is shown and the player presses the background
- **THEN** the dialogue box is put away and the goods panel titled `鐵砧鍛冶屋` is shown

#### Scenario: Back during the greeting

- **WHEN** the greeting of the level 2 shop is shown and the player presses `商店街`
- **THEN** the shop street is shown

#### Scenario: Going back keeps the list position

- **WHEN** the player scrolls the shop list down, enters the `龍鱗秘庫` shop and presses `商店街`
- **THEN** the shop list is shown at the same scroll position as before entering

##### Example: Scroll position restored

- **GIVEN** the shop list is scrolled to 490 px
- **WHEN** the player enters the level 7 shop and presses `商店街`
- **THEN** the shop list's scroll position is 490 px

#### Scenario: Greeting again on re-entering

- **WHEN** the player enters the level 1 shop, goes back to the shop street and enters it again
- **THEN** the greeting is spoken again and the goods are not requested a second time


<!-- @trace
source: shop-talk-screen
updated: 2026-12-28
code:
  - frontend/src/ui/shop/PurchaseCard.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/shopGoods.ts
  - frontend/src/render/shopMenuCover.ts
  - frontend/src/ui/forge/SynthesisPanels.tsx
  - frontend/src/ui/shop/StreetPanel.tsx
  - frontend/src/render/bookFlip.ts
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/shop/shopLayout.ts
  - frontend/src/ui/shop/testing.ts
  - frontend/src/ui/feedback/answerOrder.ts
  - frontend/src/ui/shop/GoodsPanel.tsx
  - frontend/src/ui/kit/CardBlock.tsx
  - frontend/src/ui/kit/ListRow.tsx
  - docs/art/README.md
  - frontend/src/motion/timings.ts
  - frontend/src/ui/shop/shopScreenTesting.tsx
  - frontend/src/assets/shop/menu-cover.webp
  - frontend/src/ui/kit/CardHeading.tsx
  - frontend/src/game/shopTalk.ts
  - frontend/src/ui/forge/tagsOf.tsx
  - frontend/src/render/shopMenuBook.ts
  - frontend/src/ui/items/ItemTags.tsx
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/ui/shop/PictureHoles.tsx
  - frontend/src/ui/forge/ForgeTags.tsx
  - frontend/src/ui/forge/ForgePicture.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/shop/ShopInterior.tsx
  - frontend/src/ui/shop/GoodsPicture.tsx
  - frontend/src/ui/items/SocketedItemPicture.tsx
  - frontend/src/ui/items/tagsOf.tsx
  - frontend/src/ui/kit/StatLines.stories.tsx
  - frontend/src/ui/shop/PurchaseConfirmationCard.tsx
  - frontend/src/game/shop.ts
  - frontend/src/game/forgeTalk.ts
  - frontend/src/ui/forge/EquipmentPanels.tsx
  - frontend/src/assets/shop/strap.webp
  - frontend/src/game/book.ts
  - frontend/src/game/itemTags.ts
  - frontend/src/ui/kit/StatLines.tsx
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/game/forgeEquipment.ts
  - frontend/src/game/forgeSynthesis.ts
  - frontend/src/game/forgeTags.ts
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/assets/shop/menu-inside.webp
  - frontend/src/ui/shop/ShopScreen.css
  - frontend/src/ui/forge/ForgeTalkCard.tsx
  - frontend/src/ui/shop/ShopScreen.tsx
  - frontend/src/ui/shop/ShopkeeperTalk.tsx
  - frontend/src/ui/theme.css
tests:
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/ui/shop/ShopGoods.test.tsx
  - frontend/src/game/book.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/shop/ShopStreet.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/game/shopTalk.test.ts
  - frontend/src/ui/feedback/answerOrder.test.ts
  - frontend/src/ui/shop/ShopPurchase.test.tsx
  - frontend/src/ui/shop/ShopScreen.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/shopGoods.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/render/bookFlip.test.ts
  - frontend/src/ui/kit/StatLines.test.tsx
  - frontend/src/game/shop.test.ts
  - frontend/src/ui/shop/ShopArrival.test.tsx
  - frontend/src/ui/shop/ShopMenu.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Goods panel

The goods panel SHALL be a panel titled with the shop's name. Under the title it SHALL show tabs for the categories this shop sells, in the order 武器, 頭部, 身體, 手部, 腳部, 道具, 材料, with no tab for all goods and the first tab selected when the shop is entered. Selecting a tab SHALL show that category's goods in the order returned by the server, scrolled to the top. The goods SHALL scroll inside the panel. A shop that sells nothing SHALL show the panel with its title, no tabs and no rows.

Each row SHALL show the item picture (or the category placeholder) with the item's holes drawn as empty sockets along the bottom of the picture, the name, and the price beside the money icon. Under the name:

- equipment SHALL show one tag per bonus with the full stat name and the signed value (`物理攻擊 +280`), rating bonuses after the others, and SHALL NOT mention holes;
- a consumable SHALL show its effect as tags carrying the words of the bag screen's effect text, one tag per part that the text joins with `、`;
- a material SHALL show no tags.

Equipment with requirements SHALL show, under the tags, `需要` followed by one tag per requirement with the stat name and the required value. A requirement the character would not meet with the item worn (the same check as the bag screen's item details) SHALL be marked unmet, and a row with any unmet requirement SHALL draw its picture frame in the error colour. The price SHALL be marked as short when it is more than the character's money. Every row SHALL be pressable whatever its price and requirements.

#### Scenario: Tabs follow the stock

- **WHEN** the player opens the goods panel of each shop
- **THEN** the tabs match the categories that shop sells

##### Example: Tabs per shop (current content)

| Level | Tabs |
| --- | --- |
| 1 | 武器、頭部、身體、手部、腳部、道具、材料 |
| 2, 3, 5, 6 | 武器、頭部、身體、手部、腳部 |
| 4 | 武器、頭部、身體、手部、腳部、道具、材料 |
| 7 | 武器 |

#### Scenario: Changing the tab goes back to the top

- **WHEN** the weapon list is scrolled down and the player selects 頭部 and then 武器
- **THEN** the weapon list is shown from its first row

#### Scenario: Holes on the picture

- **WHEN** the panel lists a weapon with physical attack 2,000 and 1 hole
- **THEN** its row shows the tag `物理攻擊 +2,000` and one empty socket on its picture

#### Scenario: A consumable's effect

- **WHEN** the panel lists `背包擴充券`
- **THEN** its row shows the tag `背包任一分類 +5 格`

#### Scenario: Short of money and of a requirement

- **WHEN** a character with 52,300 money and strength 48 views a weapon priced 54,760 that needs strength 470 and agility 10, with agility met
- **THEN** the price is marked short, only the 力量 tag is marked unmet, the picture frame is in the error colour, and pressing the row opens its confirmation


<!-- @trace
source: shop-talk-screen
updated: 2026-12-28
code:
  - frontend/src/ui/shop/PurchaseCard.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/shopGoods.ts
  - frontend/src/render/shopMenuCover.ts
  - frontend/src/ui/forge/SynthesisPanels.tsx
  - frontend/src/ui/shop/StreetPanel.tsx
  - frontend/src/render/bookFlip.ts
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/shop/shopLayout.ts
  - frontend/src/ui/shop/testing.ts
  - frontend/src/ui/feedback/answerOrder.ts
  - frontend/src/ui/shop/GoodsPanel.tsx
  - frontend/src/ui/kit/CardBlock.tsx
  - frontend/src/ui/kit/ListRow.tsx
  - docs/art/README.md
  - frontend/src/motion/timings.ts
  - frontend/src/ui/shop/shopScreenTesting.tsx
  - frontend/src/assets/shop/menu-cover.webp
  - frontend/src/ui/kit/CardHeading.tsx
  - frontend/src/game/shopTalk.ts
  - frontend/src/ui/forge/tagsOf.tsx
  - frontend/src/render/shopMenuBook.ts
  - frontend/src/ui/items/ItemTags.tsx
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/ui/shop/PictureHoles.tsx
  - frontend/src/ui/forge/ForgeTags.tsx
  - frontend/src/ui/forge/ForgePicture.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/shop/ShopInterior.tsx
  - frontend/src/ui/shop/GoodsPicture.tsx
  - frontend/src/ui/items/SocketedItemPicture.tsx
  - frontend/src/ui/items/tagsOf.tsx
  - frontend/src/ui/kit/StatLines.stories.tsx
  - frontend/src/ui/shop/PurchaseConfirmationCard.tsx
  - frontend/src/game/shop.ts
  - frontend/src/game/forgeTalk.ts
  - frontend/src/ui/forge/EquipmentPanels.tsx
  - frontend/src/assets/shop/strap.webp
  - frontend/src/game/book.ts
  - frontend/src/game/itemTags.ts
  - frontend/src/ui/kit/StatLines.tsx
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/game/forgeEquipment.ts
  - frontend/src/game/forgeSynthesis.ts
  - frontend/src/game/forgeTags.ts
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/assets/shop/menu-inside.webp
  - frontend/src/ui/shop/ShopScreen.css
  - frontend/src/ui/forge/ForgeTalkCard.tsx
  - frontend/src/ui/shop/ShopScreen.tsx
  - frontend/src/ui/shop/ShopkeeperTalk.tsx
  - frontend/src/ui/theme.css
tests:
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/ui/shop/ShopGoods.test.tsx
  - frontend/src/game/book.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/shop/ShopStreet.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/game/shopTalk.test.ts
  - frontend/src/ui/feedback/answerOrder.test.ts
  - frontend/src/ui/shop/ShopPurchase.test.tsx
  - frontend/src/ui/shop/ShopScreen.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/shopGoods.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/render/bookFlip.test.ts
  - frontend/src/ui/kit/StatLines.test.tsx
  - frontend/src/game/shop.test.ts
  - frontend/src/ui/shop/ShopArrival.test.tsx
  - frontend/src/ui/shop/ShopMenu.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Purchase confirmation

Pressing a goods row SHALL open the purchase confirmation without sending a request: the shopkeeper and the dialogue box come to the front with what lies behind dimmed, a card above the options, and the options `購買` (primary, carrying the total price beside the money icon) and `取消`. Choosing `取消` SHALL close the confirmation and show the goods panel on the same tab at the same scroll position. Pressing the background SHALL do nothing while the options are shown.

The card SHALL show the item picture with its holes, the name and the category, and:

- for equipment: one line for every stat that the item or the item worn in the same slot has, with the stat name, the item's signed value and the difference against the worn item (`▲N` when higher, `▼N` when lower, `—` when equal; an empty slot counts as 0), using the same comparison as the bag screen's item details, with thousands separators; then, only when the item has requirements, one line per requirement reading `需要<stat>` and the value, marked unmet by the same check as the goods row. Unmet requirements SHALL NOT disable buying.
- for a consumable: its effect tags as on the goods row. A material has no such block.
- for a consumable or a material: the quantity, with `−`, `+` and a slider. The quantity SHALL start at 1 and range from 1 to the number the character's money pays for, at most 99 and never less than 1; `−` SHALL be disabled at 1 and `+` at the upper end. Equipment has no quantity and buys one.

The total SHALL be the price times the quantity and SHALL follow the quantity.

When the character's money pays for the item at least once, the dialogue box SHALL say the shopkeeper's confirmation line. Otherwise the confirmation SHALL open all the same with `購買` disabled, the failure result `金錢不足` and the shopkeeper's line for too little money.

| Level | Shopkeeper | Confirmation line | Line for too little money |
| --- | --- | --- | --- |
| 1 | 莉可 | 要帶這個嗎？／我幫你包起來～ | 啊……金幣好像／還差一點點耶。 |
| 2 | 巴爾克 | 眼光不差。／就這個了？ | 錢不夠。／攢夠了再來。 |
| 3 | 希爾薇 | 它似乎也很喜歡你。／要帶走嗎？ | 還差一些呢。／它會在這裡等你。 |
| 4 | 葛雷 | 這個不錯，實用。／來一份？ | 錢不夠啊。／別勉強，下次再說。 |
| 5 | 梅露 | 嘿嘿，真的要買？／後果自負唷～ | 嘿嘿，錢包空空的呢。／賺夠了再來唷～ |
| 6 | 艾蓮娜 | 這件相當適合您。／需要為您包起來嗎？ | 很抱歉，／本商會不賒帳的。 |
| 7 | 薩格 | ……要這個？ | ……還不夠。 |

A `／` marks a line break the dialogue box SHALL keep.

#### Scenario: Comparing with the worn weapon

- **WHEN** a character wearing a weapon with attack +37 opens the confirmation of a weapon with attack +50 in the level 1 shop
- **THEN** the card shows `物理攻擊` `+50` `▲13`, the dialogue box says `要帶這個嗎？／我幫你包起來～`, and the options are `購買` with the weapon's price and `取消`

#### Scenario: No requirements, no requirement lines

- **WHEN** the confirmation of a weapon without requirements is opened
- **THEN** the card shows no line starting with `需要`

#### Scenario: Quantity follows the money

- **WHEN** a character with 35,000 money opens the confirmation of `背包擴充券` (10,000) and presses `+` three times
- **THEN** the quantity is 3, `+` is disabled and `購買` carries `30,000`

##### Example: Upper end of the quantity

| Money | Price | Upper end |
| --- | --- | --- |
| 35,000 | 10,000 | 3 |
| 9,999,999 | 8 | 99 |
| 10,000 | 10,000 | 1 |
| 5 | 8 | 1 (and `購買` disabled) |

#### Scenario: Too little money for one

- **WHEN** a character with 1,250 money presses the row of `靈爪` (14,366) in the level 5 shop
- **THEN** the confirmation opens with the failure `金錢不足` and `嘿嘿，錢包空空的呢。／賺夠了再來唷～`, `購買` is disabled and `取消` closes it

#### Scenario: Cancelling keeps the place

- **WHEN** the player scrolls the 身體 tab down, opens a row's confirmation and chooses `取消`
- **THEN** the goods panel shows the 身體 tab at the same scroll position and no request was sent


<!-- @trace
source: shop-talk-screen
updated: 2026-12-28
code:
  - frontend/src/ui/shop/PurchaseCard.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/shopGoods.ts
  - frontend/src/render/shopMenuCover.ts
  - frontend/src/ui/forge/SynthesisPanels.tsx
  - frontend/src/ui/shop/StreetPanel.tsx
  - frontend/src/render/bookFlip.ts
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/shop/shopLayout.ts
  - frontend/src/ui/shop/testing.ts
  - frontend/src/ui/feedback/answerOrder.ts
  - frontend/src/ui/shop/GoodsPanel.tsx
  - frontend/src/ui/kit/CardBlock.tsx
  - frontend/src/ui/kit/ListRow.tsx
  - docs/art/README.md
  - frontend/src/motion/timings.ts
  - frontend/src/ui/shop/shopScreenTesting.tsx
  - frontend/src/assets/shop/menu-cover.webp
  - frontend/src/ui/kit/CardHeading.tsx
  - frontend/src/game/shopTalk.ts
  - frontend/src/ui/forge/tagsOf.tsx
  - frontend/src/render/shopMenuBook.ts
  - frontend/src/ui/items/ItemTags.tsx
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/ui/shop/PictureHoles.tsx
  - frontend/src/ui/forge/ForgeTags.tsx
  - frontend/src/ui/forge/ForgePicture.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/shop/ShopInterior.tsx
  - frontend/src/ui/shop/GoodsPicture.tsx
  - frontend/src/ui/items/SocketedItemPicture.tsx
  - frontend/src/ui/items/tagsOf.tsx
  - frontend/src/ui/kit/StatLines.stories.tsx
  - frontend/src/ui/shop/PurchaseConfirmationCard.tsx
  - frontend/src/game/shop.ts
  - frontend/src/game/forgeTalk.ts
  - frontend/src/ui/forge/EquipmentPanels.tsx
  - frontend/src/assets/shop/strap.webp
  - frontend/src/game/book.ts
  - frontend/src/game/itemTags.ts
  - frontend/src/ui/kit/StatLines.tsx
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/game/forgeEquipment.ts
  - frontend/src/game/forgeSynthesis.ts
  - frontend/src/game/forgeTags.ts
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/assets/shop/menu-inside.webp
  - frontend/src/ui/shop/ShopScreen.css
  - frontend/src/ui/forge/ForgeTalkCard.tsx
  - frontend/src/ui/shop/ShopScreen.tsx
  - frontend/src/ui/shop/ShopkeeperTalk.tsx
  - frontend/src/ui/theme.css
tests:
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/ui/shop/ShopGoods.test.tsx
  - frontend/src/game/book.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/shop/ShopStreet.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/game/shopTalk.test.ts
  - frontend/src/ui/feedback/answerOrder.test.ts
  - frontend/src/ui/shop/ShopPurchase.test.tsx
  - frontend/src/ui/shop/ShopScreen.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/shopGoods.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/render/bookFlip.test.ts
  - frontend/src/ui/kit/StatLines.test.tsx
  - frontend/src/game/shop.test.ts
  - frontend/src/ui/shop/ShopArrival.test.tsx
  - frontend/src/ui/shop/ShopMenu.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Purchase results

Choosing `購買` SHALL call `POST /api/shop/buy` with the item and the quantity, using the shared action waiting (see the `action-feedback` capability, "Waiting ink dots while an action is sent"); the options SHALL keep their look while waiting. The outcome SHALL be a talk step with a result line above the shopkeeper's line, no options and no card; pressing the dialogue box or the background SHALL close it and show the goods panel on the same tab at the same scroll position, after a failure as well as after a success. No popup and no timed notice SHALL be shown.

| Outcome | Result line |
| --- | --- |
| The purchase succeeded | success `買到 <name>`, with ` ×N` after the name when N is more than 1 |
| Rejected with `NOT_ENOUGH_MONEY` | failure `金錢不足` |
| Rejected with `BAG_FULL` | failure `<category>的格子滿了`, with the item's category label |
| Any other failure, a request that did not reach the server included | failure `沒有買成` |

| Level | Shopkeeper | Bought | Too little money | Category full | Not bought |
| --- | --- | --- | --- | --- | --- |
| 1 | 莉可 | 謝謝惠顧！／還有想要的嗎？ | 啊……金幣好像／還差一點點耶。 | 哎呀，背包塞不下了。／先整理一下再來吧！ | 咦，帳本卡住了……／等一下再試試看好嗎？ |
| 2 | 巴爾克 | 拿去。／好好用，別讓它生鏽。 | 錢不夠。／攢夠了再來。 | 你那背包都滿了，／塞哪去？ | 哼，爐子鬧脾氣。／等會兒再來。 |
| 3 | 希爾薇 | 願它一路陪著你。 | 還差一些呢。／它會在這裡等你。 | 背包已經滿了，／先為它騰個位置吧。 | 月光被雲遮住了……／請稍後再試。 |
| 4 | 葛雷 | 收好了。／路上用得著。 | 錢不夠啊。／別勉強，下次再說。 | 背包滿了就別硬塞，／先清一清。 | 補給單沒送出去。／等等再來一次。 |
| 5 | 梅露 | 成交～／小心別弄炸了唷。 | 嘿嘿，錢包空空的呢。／賺夠了再來唷～ | 背包滿滿的，／再塞可是會爆炸的唷～ | 哎呀，魔法陣斷線了。／再試一次唷～ |
| 6 | 艾蓮娜 | 感謝您的惠顧。 | 很抱歉，／本商會不賒帳的。 | 您的背包似乎滿了，／請先整理一下。 | 帳目沒有送達，／請您稍後再試。 |
| 7 | 薩格 | ……好好使用它。 | ……還不夠。 | ……你帶不走。／先放下一些。 | ……門沒開。／等一下。 |

After a success the screen SHALL take the returned inventory, request the character again and show its money, and report the character to the game screen; when that request fails the money SHALL stay as it was. After a rejection with `NOT_ENOUGH_MONEY` the screen SHALL reload the character and show the reloaded money (see the `action-feedback` capability, "Money is reloaded after NOT_ENOUGH_MONEY"). The price marks and requirement marks of the goods rows SHALL follow the new money and inventory.

#### Scenario: Buying several

- **WHEN** the player buys 5 of `300HP回復劑` in the level 1 shop successfully
- **THEN** the dialogue box shows the success `買到 300HP回復劑 ×5` and `謝謝惠顧！／還有想要的嗎？`, the money drops by the total, and after pressing the background the goods panel is shown on the same tab

#### Scenario: Buying one

- **WHEN** the player buys `短劍` successfully
- **THEN** the result line reads `買到 短劍`

#### Scenario: Category full returns to the list

- **WHEN** a purchase of a weapon in the level 2 shop is rejected with `BAG_FULL`
- **THEN** the dialogue box shows the failure `武器的格子滿了` and `你那背包都滿了，／塞哪去？`, no popup is shown, and after pressing the dialogue box the goods panel is shown without the confirmation

#### Scenario: Money spent elsewhere

- **WHEN** the shop shows 5,000 money, the stored character has 800, and buying an item costing 1,000 is rejected with `NOT_ENOUGH_MONEY`
- **THEN** the dialogue box shows the failure `金錢不足` with the shopkeeper's line for too little money, and the money shows `800`

#### Scenario: Connection failure

- **WHEN** a purchase in the level 7 shop fails with a network error
- **THEN** the dialogue box shows the failure `沒有買成` and `……門沒開。／等一下。`, and no popup is shown

#### Scenario: Slow purchase shows the waiting ink dots

- **WHEN** the player chooses `購買` and the purchase has not answered after 0.45 seconds
- **THEN** the waiting ink dots named `等待中` are shown, and the result is shown only after the answer arrives and the ink dots are removed

<!-- @trace
source: shop-talk-screen
updated: 2026-12-28
code:
  - frontend/src/ui/shop/PurchaseCard.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/shopGoods.ts
  - frontend/src/render/shopMenuCover.ts
  - frontend/src/ui/forge/SynthesisPanels.tsx
  - frontend/src/ui/shop/StreetPanel.tsx
  - frontend/src/render/bookFlip.ts
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/shop/shopLayout.ts
  - frontend/src/ui/shop/testing.ts
  - frontend/src/ui/feedback/answerOrder.ts
  - frontend/src/ui/shop/GoodsPanel.tsx
  - frontend/src/ui/kit/CardBlock.tsx
  - frontend/src/ui/kit/ListRow.tsx
  - docs/art/README.md
  - frontend/src/motion/timings.ts
  - frontend/src/ui/shop/shopScreenTesting.tsx
  - frontend/src/assets/shop/menu-cover.webp
  - frontend/src/ui/kit/CardHeading.tsx
  - frontend/src/game/shopTalk.ts
  - frontend/src/ui/forge/tagsOf.tsx
  - frontend/src/render/shopMenuBook.ts
  - frontend/src/ui/items/ItemTags.tsx
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/ui/shop/PictureHoles.tsx
  - frontend/src/ui/forge/ForgeTags.tsx
  - frontend/src/ui/forge/ForgePicture.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/shop/ShopInterior.tsx
  - frontend/src/ui/shop/GoodsPicture.tsx
  - frontend/src/ui/items/SocketedItemPicture.tsx
  - frontend/src/ui/items/tagsOf.tsx
  - frontend/src/ui/kit/StatLines.stories.tsx
  - frontend/src/ui/shop/PurchaseConfirmationCard.tsx
  - frontend/src/game/shop.ts
  - frontend/src/game/forgeTalk.ts
  - frontend/src/ui/forge/EquipmentPanels.tsx
  - frontend/src/assets/shop/strap.webp
  - frontend/src/game/book.ts
  - frontend/src/game/itemTags.ts
  - frontend/src/ui/kit/StatLines.tsx
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/game/forgeEquipment.ts
  - frontend/src/game/forgeSynthesis.ts
  - frontend/src/game/forgeTags.ts
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/assets/shop/menu-inside.webp
  - frontend/src/ui/shop/ShopScreen.css
  - frontend/src/ui/forge/ForgeTalkCard.tsx
  - frontend/src/ui/shop/ShopScreen.tsx
  - frontend/src/ui/shop/ShopkeeperTalk.tsx
  - frontend/src/ui/theme.css
tests:
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/ui/shop/ShopGoods.test.tsx
  - frontend/src/game/book.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/shop/ShopStreet.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/game/shopTalk.test.ts
  - frontend/src/ui/feedback/answerOrder.test.ts
  - frontend/src/ui/shop/ShopPurchase.test.tsx
  - frontend/src/ui/shop/ShopScreen.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/shopGoods.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/render/bookFlip.test.ts
  - frontend/src/ui/kit/StatLines.test.tsx
  - frontend/src/game/shop.test.ts
  - frontend/src/ui/shop/ShopArrival.test.tsx
  - frontend/src/ui/shop/ShopMenu.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->