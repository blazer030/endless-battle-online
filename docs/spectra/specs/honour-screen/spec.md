# honour-screen Specification

## Purpose

The honour screen is the redesigned honour hall, opened from the town's guild square segment: a counter where the clerk Lise greets the player over a case of five medals, a display rack of hanging tags for the rewards one medal buys, and a parchment sheet for the details and the exchange. Feedback and errors are spoken by Lise rather than shown as system messages.

## Requirements

### Requirement: Enter and leave the honour screen

Clicking "勳章所" at the town's guild square segment SHALL open the honour screen with a circular reveal of 0.55 seconds centred on that sign. The back control SHALL read `公會前`; pressing it, during the greeting included, SHALL close the screen toward the same point and show the town at the guild square segment with the latest character. The honour screen SHALL make no adventure requests.

With stage height H and kp = H / 756, the reveal centre SHALL be (390 − 292kp, 277kp + 19), rounded to whole pixels.

#### Scenario: Back from the list

- **WHEN** the player opens "勳章所", dismisses the greeting and presses `公會前`
- **THEN** the town is shown at the guild square segment

#### Scenario: Back during the greeting

- **WHEN** the greeting is shown and the player presses `公會前`
- **THEN** the town is shown at the guild square segment

#### Scenario: No adventure requests

- **WHEN** the honour screen is open
- **THEN** no adventure request is sent


<!-- @trace
source: honour-talk-screen
updated: 2026-12-28
code:
  - frontend/src/game/shopGoods.ts
  - frontend/src/ui/items/RequirementLines.tsx
  - frontend/src/ui/honour/HonourScreen.css
  - frontend/src/ui/feedback/useLoad.ts
  - frontend/src/ui/honour/RepeatCard.css
  - frontend/src/ui/theme.css
  - frontend/src/ui/honour/HonourRack.tsx
  - frontend/src/ui/honour/honourScreenTesting.tsx
  - frontend/src/assets/honour/mercenary-helmet.webp
  - frontend/src/assets/honour/felt.webp
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/honour/HonourSheet.tsx
  - frontend/src/ui/honour/RewardPicture.tsx
  - frontend/src/ui/stage/screenImages.ts
  - docs/art/README.md
  - frontend/src/assets/honour/tag.webp
  - frontend/src/motion/timings.ts
  - frontend/src/ui/shop/PurchaseConfirmationCard.tsx
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/ui/shop/GoodsPanel.tsx
  - frontend/src/game/honour.ts
  - frontend/src/assets/honour/rack-frame.webp
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/honour/MedalCosts.tsx
  - frontend/src/ui/honour/HonourScreen.tsx
  - frontend/src/ui/honour/ExchangePanel.tsx
  - frontend/src/assets/honour/medal-case.webp
  - frontend/src/ui/kit/CardHeading.tsx
  - frontend/src/assets/honour/hall.webp
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - frontend/src/ui/honour/RepeatCard.tsx
  - frontend/src/ui/honour/MedalFilter.tsx
  - frontend/src/ui/honour/ClerkTalk.tsx
  - frontend/src/ui/honour/testing.ts
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/game/bagText.ts
  - frontend/src/ui/items/requirementTagsOf.tsx
  - frontend/src/ui/companions/HallPage.tsx
  - frontend/src/game/honourTalk.ts
  - frontend/src/ui/honour/ExchangeCard.tsx
  - frontend/src/ui/kit/StatLines.tsx
tests:
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/ui/honour/ExchangeList.test.tsx
  - frontend/src/ui/kit/StatLines.test.tsx
-->

---
### Requirement: Reward pictures

A row and a card SHALL show the item's content image `items/<item id>`; when the item has no content image or it fails to load, they SHALL show the line placeholder for the item's category (one of the twelve item categories). A mercenary reward SHALL show the first character of its name (its grade letter) in the picture frame. Medals SHALL use their item content images.

#### Scenario: Item without a content image

- **WHEN** the list shows 巨石槌, which has no content image
- **THEN** its row shows the weapon placeholder rather than the generic item placeholder

##### Example: pictures by reward

| Reward | Content image in the manifest | Picture shown |
| --- | --- | --- |
| 巨石槌 (Weapon) | no | weapon placeholder |
| 靜止鑰匙 (Key) | no | key placeholder |
| 劣質打孔石 (Material) | no | material placeholder |
| C級傭兵 | — | the letter `C` |
| 大陸勳章 in the cost | `items/item-1304` | the medal image |


<!-- @trace
source: honour-talk-screen
updated: 2026-12-28
code:
  - frontend/src/game/shopGoods.ts
  - frontend/src/ui/items/RequirementLines.tsx
  - frontend/src/ui/honour/HonourScreen.css
  - frontend/src/ui/feedback/useLoad.ts
  - frontend/src/ui/honour/RepeatCard.css
  - frontend/src/ui/theme.css
  - frontend/src/ui/honour/HonourRack.tsx
  - frontend/src/ui/honour/honourScreenTesting.tsx
  - frontend/src/assets/honour/mercenary-helmet.webp
  - frontend/src/assets/honour/felt.webp
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/honour/HonourSheet.tsx
  - frontend/src/ui/honour/RewardPicture.tsx
  - frontend/src/ui/stage/screenImages.ts
  - docs/art/README.md
  - frontend/src/assets/honour/tag.webp
  - frontend/src/motion/timings.ts
  - frontend/src/ui/shop/PurchaseConfirmationCard.tsx
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/ui/shop/GoodsPanel.tsx
  - frontend/src/game/honour.ts
  - frontend/src/assets/honour/rack-frame.webp
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/honour/MedalCosts.tsx
  - frontend/src/ui/honour/HonourScreen.tsx
  - frontend/src/ui/honour/ExchangePanel.tsx
  - frontend/src/assets/honour/medal-case.webp
  - frontend/src/ui/kit/CardHeading.tsx
  - frontend/src/assets/honour/hall.webp
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - frontend/src/ui/honour/RepeatCard.tsx
  - frontend/src/ui/honour/MedalFilter.tsx
  - frontend/src/ui/honour/ClerkTalk.tsx
  - frontend/src/ui/honour/testing.ts
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/game/bagText.ts
  - frontend/src/ui/items/requirementTagsOf.tsx
  - frontend/src/ui/companions/HallPage.tsx
  - frontend/src/game/honourTalk.ts
  - frontend/src/ui/honour/ExchangeCard.tsx
  - frontend/src/ui/kit/StatLines.tsx
tests:
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/ui/honour/ExchangeList.test.tsx
  - frontend/src/ui/kit/StatLines.test.tsx
-->

---
### Requirement: Arriving from the forge

When the forge or the missions screen opens the honour screen for an exchange, the honour screen SHALL skip the greeting and, once the honour data and the inventory have loaded, show the exchange panel on that exchange's tab with that exchange's confirmation open. While the honour screen was opened this way its back control SHALL read `鐵舖` (`任務板` when the missions screen opened it) and pressing it SHALL return to the screen that opened it with the latest character. After the confirmation is closed the player SHALL be able to browse and exchange as from the town.

#### Scenario: Opened on the exchange

- **WHEN** the forge opens the honour screen for `honour-3`
- **THEN** no greeting is spoken, the confirmation of `honour-3` is shown and the back control reads `鐵舖`

#### Scenario: Back returns to the forge

- **WHEN** the player chooses `取消` and presses `鐵舖`
- **THEN** the forge is shown

#### Scenario: Load failure from the forge

- **WHEN** the forge opens the honour screen and the honour data fails to load
- **THEN** Lise speaks the load failure with the options `再試一次` and `回鐵舖`

#### Scenario: Opened from the missions screen

- **WHEN** the missions screen opens the honour screen for `honour-3`, and the player chooses `取消` and presses `任務板`
- **THEN** no greeting was spoken in the honour screen, and the missions screen is shown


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
### Requirement: Clerk greeting and layers

The honour screen SHALL show the back control at the top left and SHALL NOT show the character's money. Its background SHALL be the guild hall picture. Opening it from the town SHALL first show the greeting: Lise's portrait and the dialogue box named `莉瑟` with the greeting line, with no options, no result line, nothing dimmed behind and no exchange panel. Pressing the dialogue box or the background SHALL put Lise and the dialogue box away and show the exchange panel; before the honour data has arrived the press SHALL do nothing. The greeting SHALL be spoken every time the screen is opened from the town.

The greeting line SHALL be `歡迎來到勳章所！／今天想兌換些什麼呢？` (`／` marks a line break); once the honour data has arrived and the character owns none of the five medals it SHALL be `啊，您還沒有勳章呢……／有了再來找我喔！`.

While a confirmation, a result or a load failure is spoken, the back control SHALL NOT be pressable. The page SHALL NOT scroll at stage heights from 624 to 780; the exchange list and a confirmation card too tall for the stage SHALL scroll inside their own areas.

#### Scenario: Greeting before the list

- **WHEN** the player opens the honour screen from the town
- **THEN** the dialogue box names `莉瑟` and says `歡迎來到勳章所！／今天想兌換些什麼呢？` with no options, and no exchange is listed

#### Scenario: Dismissing the greeting

- **WHEN** the greeting is shown, the honour data has arrived and the player presses the background
- **THEN** the dialogue box is put away and the exchange panel is shown

#### Scenario: Pressing before the data arrives

- **WHEN** the greeting is shown, the honour data has not arrived and the player presses the dialogue box
- **THEN** the greeting stays and no exchange panel is shown

#### Scenario: No medals at all

- **WHEN** the honour data arrives with every medal owned 0 times while the greeting is shown
- **THEN** the dialogue box says `啊，您還沒有勳章呢……／有了再來找我喔！`


<!-- @trace
source: honour-talk-screen
updated: 2026-12-28
code:
  - frontend/src/game/shopGoods.ts
  - frontend/src/ui/items/RequirementLines.tsx
  - frontend/src/ui/honour/HonourScreen.css
  - frontend/src/ui/feedback/useLoad.ts
  - frontend/src/ui/honour/RepeatCard.css
  - frontend/src/ui/theme.css
  - frontend/src/ui/honour/HonourRack.tsx
  - frontend/src/ui/honour/honourScreenTesting.tsx
  - frontend/src/assets/honour/mercenary-helmet.webp
  - frontend/src/assets/honour/felt.webp
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/honour/HonourSheet.tsx
  - frontend/src/ui/honour/RewardPicture.tsx
  - frontend/src/ui/stage/screenImages.ts
  - docs/art/README.md
  - frontend/src/assets/honour/tag.webp
  - frontend/src/motion/timings.ts
  - frontend/src/ui/shop/PurchaseConfirmationCard.tsx
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/ui/shop/GoodsPanel.tsx
  - frontend/src/game/honour.ts
  - frontend/src/assets/honour/rack-frame.webp
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/honour/MedalCosts.tsx
  - frontend/src/ui/honour/HonourScreen.tsx
  - frontend/src/ui/honour/ExchangePanel.tsx
  - frontend/src/assets/honour/medal-case.webp
  - frontend/src/ui/kit/CardHeading.tsx
  - frontend/src/assets/honour/hall.webp
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - frontend/src/ui/honour/RepeatCard.tsx
  - frontend/src/ui/honour/MedalFilter.tsx
  - frontend/src/ui/honour/ClerkTalk.tsx
  - frontend/src/ui/honour/testing.ts
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/game/bagText.ts
  - frontend/src/ui/items/requirementTagsOf.tsx
  - frontend/src/ui/companions/HallPage.tsx
  - frontend/src/game/honourTalk.ts
  - frontend/src/ui/honour/ExchangeCard.tsx
  - frontend/src/ui/kit/StatLines.tsx
tests:
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/ui/honour/ExchangeList.test.tsx
  - frontend/src/ui/kit/StatLines.test.tsx
-->

---
### Requirement: Exchange panel

The exchange panel SHALL show, from the top, the medal filter (see "Medal filter"), the tabs and the list of exchanges of the chosen tab. The tabs SHALL be `武器`, `頭部`, `身體`, `手部`, `腳部`, `道具`, `傭兵`, in this order: an item reward of the weapon, head, body, hand or foot category SHALL be on that category's tab, a mercenary reward on `傭兵`, and every other item reward on `道具`. The panel SHALL open on the first tab that has an exchange. A tab without any exchange under the current filter SHALL be disabled.

Within a tab the exchanges SHALL be sorted by the total number of medals in the cost, ascending, then by content order.

A row SHALL show the reward's picture, its name with ` ×N` after it when the quantity is above one, the cost at the right as each medal's picture and the quantity needed — a quantity the character does not own drawn in the error colour — and, for an item reward, the stat tags and the requirement tags the bag and the shop show for that item. A negative stat SHALL be written with a minus sign in the error colour and SHALL NOT be written with a plus sign. A requirement that is not met SHALL be drawn in the error colour and SHALL turn the picture frame red; the row SHALL stay pressable. A row whose exchange is not affordable, and a mercenary row while a contract exists, SHALL NOT be dimmed and SHALL stay pressable.

Pressing a row SHALL open the confirmation for that exchange (see "Exchange confirmation") and SHALL send no request. Returning to the panel from a confirmation or a result SHALL keep the tab, the filter and the scroll position.

#### Scenario: Tabs by reward

- **WHEN** the honour data holds a weapon, a key, a material, a consumable and a mercenary exchange
- **THEN** the weapon is listed under `武器`, the key, the material and the consumable under `道具`, and the mercenary under `傭兵`

#### Scenario: Sorted by medals needed

- **WHEN** a tab holds an exchange costing 7 medals, one costing 1 medal and one costing 13 and 13 medals
- **THEN** they are listed in the order 1, 7, 26

#### Scenario: Short of medals

- **WHEN** an exchange needs 7 雨林勳章 and the character owns 3
- **THEN** its row shows `7` in the error colour, is not dimmed and opens the confirmation when pressed

#### Scenario: Several of one reward

- **WHEN** an exchange gives 10 of `90000HP回復劑`
- **THEN** its row is named `90000HP回復劑 ×10`

#### Scenario: Negative armour

- **WHEN** an exchange gives a foot item with physical armour −250
- **THEN** its row shows the physical armour as `-250` in the error colour and no `+-250`


<!-- @trace
source: honour-talk-screen
updated: 2026-12-28
code:
  - frontend/src/game/shopGoods.ts
  - frontend/src/ui/items/RequirementLines.tsx
  - frontend/src/ui/honour/HonourScreen.css
  - frontend/src/ui/feedback/useLoad.ts
  - frontend/src/ui/honour/RepeatCard.css
  - frontend/src/ui/theme.css
  - frontend/src/ui/honour/HonourRack.tsx
  - frontend/src/ui/honour/honourScreenTesting.tsx
  - frontend/src/assets/honour/mercenary-helmet.webp
  - frontend/src/assets/honour/felt.webp
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/honour/HonourSheet.tsx
  - frontend/src/ui/honour/RewardPicture.tsx
  - frontend/src/ui/stage/screenImages.ts
  - docs/art/README.md
  - frontend/src/assets/honour/tag.webp
  - frontend/src/motion/timings.ts
  - frontend/src/ui/shop/PurchaseConfirmationCard.tsx
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/ui/shop/GoodsPanel.tsx
  - frontend/src/game/honour.ts
  - frontend/src/assets/honour/rack-frame.webp
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/honour/MedalCosts.tsx
  - frontend/src/ui/honour/HonourScreen.tsx
  - frontend/src/ui/honour/ExchangePanel.tsx
  - frontend/src/assets/honour/medal-case.webp
  - frontend/src/ui/kit/CardHeading.tsx
  - frontend/src/assets/honour/hall.webp
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - frontend/src/ui/honour/RepeatCard.tsx
  - frontend/src/ui/honour/MedalFilter.tsx
  - frontend/src/ui/honour/ClerkTalk.tsx
  - frontend/src/ui/honour/testing.ts
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/game/bagText.ts
  - frontend/src/ui/items/requirementTagsOf.tsx
  - frontend/src/ui/companions/HallPage.tsx
  - frontend/src/game/honourTalk.ts
  - frontend/src/ui/honour/ExchangeCard.tsx
  - frontend/src/ui/kit/StatLines.tsx
tests:
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/ui/honour/ExchangeList.test.tsx
  - frontend/src/ui/kit/StatLines.test.tsx
-->

---
### Requirement: Medal filter

The medal filter SHALL show the five medals in content order, each with its picture, its name without `勳章` and the owned count, and a sixth cell `全部`. A medal owned 0 times SHALL be drawn faded and SHALL stay pressable.

Pressing a medal SHALL select it, and pressing a selected medal SHALL unselect it; several medals SHALL be selectable at once. With medals selected the list SHALL hold only the exchanges whose cost includes at least one selected medal. `全部` SHALL be shown selected when no medal is selected, and pressing it SHALL unselect every medal. Selecting the fifth medal SHALL unselect every medal, which is the same as `全部`.

When the filter leaves the current tab without any exchange, the panel SHALL move to the first tab that has one. Changing the filter or the tab SHALL scroll the list to its top.

#### Scenario: One medal

- **WHEN** the player selects 王城勳章
- **THEN** only the exchanges whose cost includes 王城勳章 are listed, and the tabs without such an exchange are disabled

#### Scenario: Any of several

- **WHEN** the player selects 大陸勳章 and 王國勳章
- **THEN** an exchange costing only 王國勳章 and an exchange costing both are listed, and an exchange costing only 雨林勳章 is not

#### Scenario: All five is everything

- **WHEN** four medals are selected and the player selects the fifth
- **THEN** no medal is selected, `全部` is shown selected and every exchange is listed

#### Scenario: The current tab becomes empty

- **WHEN** the `傭兵` tab is shown and the player selects 白銀勳章, which no mercenary costs
- **THEN** the panel moves to the first tab that has an exchange costing 白銀勳章


<!-- @trace
source: honour-talk-screen
updated: 2026-12-28
code:
  - frontend/src/game/shopGoods.ts
  - frontend/src/ui/items/RequirementLines.tsx
  - frontend/src/ui/honour/HonourScreen.css
  - frontend/src/ui/feedback/useLoad.ts
  - frontend/src/ui/honour/RepeatCard.css
  - frontend/src/ui/theme.css
  - frontend/src/ui/honour/HonourRack.tsx
  - frontend/src/ui/honour/honourScreenTesting.tsx
  - frontend/src/assets/honour/mercenary-helmet.webp
  - frontend/src/assets/honour/felt.webp
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/honour/HonourSheet.tsx
  - frontend/src/ui/honour/RewardPicture.tsx
  - frontend/src/ui/stage/screenImages.ts
  - docs/art/README.md
  - frontend/src/assets/honour/tag.webp
  - frontend/src/motion/timings.ts
  - frontend/src/ui/shop/PurchaseConfirmationCard.tsx
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/ui/shop/GoodsPanel.tsx
  - frontend/src/game/honour.ts
  - frontend/src/assets/honour/rack-frame.webp
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/honour/MedalCosts.tsx
  - frontend/src/ui/honour/HonourScreen.tsx
  - frontend/src/ui/honour/ExchangePanel.tsx
  - frontend/src/assets/honour/medal-case.webp
  - frontend/src/ui/kit/CardHeading.tsx
  - frontend/src/assets/honour/hall.webp
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - frontend/src/ui/honour/RepeatCard.tsx
  - frontend/src/ui/honour/MedalFilter.tsx
  - frontend/src/ui/honour/ClerkTalk.tsx
  - frontend/src/ui/honour/testing.ts
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/game/bagText.ts
  - frontend/src/ui/items/requirementTagsOf.tsx
  - frontend/src/ui/companions/HallPage.tsx
  - frontend/src/game/honourTalk.ts
  - frontend/src/ui/honour/ExchangeCard.tsx
  - frontend/src/ui/kit/StatLines.tsx
tests:
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/ui/honour/ExchangeList.test.tsx
  - frontend/src/ui/kit/StatLines.test.tsx
-->

---
### Requirement: Exchange confirmation

The confirmation SHALL be a talk step in front of the dimmed panel: Lise, the dialogue box, and above the options a card for the exchange. The card SHALL hold, from the top, leaving out a block that has nothing to show:

1. the reward's picture, its name with ` ×N` when the quantity is above one, and the category label — `<category>・綁定` for a bound item, `傭兵` for a mercenary;
2. one line per medal in the cost with the medal's picture and name and `owned / needed`, in the success colour when enough is owned and in the error colour when not;
3. for equipment, the stat comparison lines against the equipped item of the same slot, computed as the shop does; a stat the equipped item has and the reward lacks SHALL be listed with the value `0` and the difference;
4. the equipment requirements, one line each with the stat and the minimum, a requirement that is not met in the error colour;
5. for equipment `孔` and `精鍊上限`; for a consumable the effect tags the bag shows; for a mercenary `戰鬥` (`N 場`), `金錢`, `寶物`, `經驗` (percents) and `戰敗` (`-N 場`).

| Situation | Result line | Lise's line | Options |
| --- | --- | --- | --- |
| Affordable item | none | `要換這個嗎？／我馬上幫您準備。` | `兌換`, `取消` |
| Affordable mercenary, no contract | none | `要簽下這位<name>嗎？／我馬上準備契約。` | `兌換`, `取消` |
| Mercenary while a contract exists | warning `已經有傭兵了` | `<contract name>的契約還在喔，／一次只能一位。` | none |
| Not affordable | warning `勳章不夠` | `好像還差一點呢……／收集到再來找我喔。` | none |

The contract row SHALL take precedence over the not affordable row. With options, pressing the background SHALL do nothing and `取消` SHALL return to the panel. Without options, pressing the dialogue box or the background SHALL return to the panel.

#### Scenario: Confirming an affordable item

- **WHEN** the player presses the row of an exchange the character can afford
- **THEN** Lise says `要換這個嗎？／我馬上幫您準備。`, the card shows the reward and each medal as owned / needed, the options are `兌換` and `取消`, and no request is sent

#### Scenario: Not enough medals

- **WHEN** the player presses the row of an exchange needing 1 王城勳章 with 0 owned
- **THEN** the card shows `0 / 1` in the error colour, the dialogue box shows the warning `勳章不夠` and `好像還差一點呢……／收集到再來找我喔。` with no options, and pressing the background returns to the panel

#### Scenario: Already hired comes first

- **WHEN** the character has a contract named `老陳` and too few medals, and presses a mercenary row
- **THEN** the dialogue box shows the warning `已經有傭兵了` and `老陳的契約還在喔，／一次只能一位。` with no options

#### Scenario: Compared with the equipped item

- **WHEN** the character wears a head item with physical armour 21 and intelligence 5, and opens the confirmation of a head item with physical armour 240 and no intelligence
- **THEN** the card lists 物理護甲 `+240` `▲219` and 智力 `0` `▼5`

#### Scenario: Cancel

- **WHEN** the player chooses `取消`
- **THEN** the panel is shown on the same tab at the same scroll position and no request was sent


<!-- @trace
source: honour-talk-screen
updated: 2026-12-28
code:
  - frontend/src/game/shopGoods.ts
  - frontend/src/ui/items/RequirementLines.tsx
  - frontend/src/ui/honour/HonourScreen.css
  - frontend/src/ui/feedback/useLoad.ts
  - frontend/src/ui/honour/RepeatCard.css
  - frontend/src/ui/theme.css
  - frontend/src/ui/honour/HonourRack.tsx
  - frontend/src/ui/honour/honourScreenTesting.tsx
  - frontend/src/assets/honour/mercenary-helmet.webp
  - frontend/src/assets/honour/felt.webp
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/honour/HonourSheet.tsx
  - frontend/src/ui/honour/RewardPicture.tsx
  - frontend/src/ui/stage/screenImages.ts
  - docs/art/README.md
  - frontend/src/assets/honour/tag.webp
  - frontend/src/motion/timings.ts
  - frontend/src/ui/shop/PurchaseConfirmationCard.tsx
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/ui/shop/GoodsPanel.tsx
  - frontend/src/game/honour.ts
  - frontend/src/assets/honour/rack-frame.webp
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/honour/MedalCosts.tsx
  - frontend/src/ui/honour/HonourScreen.tsx
  - frontend/src/ui/honour/ExchangePanel.tsx
  - frontend/src/assets/honour/medal-case.webp
  - frontend/src/ui/kit/CardHeading.tsx
  - frontend/src/assets/honour/hall.webp
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - frontend/src/ui/honour/RepeatCard.tsx
  - frontend/src/ui/honour/MedalFilter.tsx
  - frontend/src/ui/honour/ClerkTalk.tsx
  - frontend/src/ui/honour/testing.ts
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/game/bagText.ts
  - frontend/src/ui/items/requirementTagsOf.tsx
  - frontend/src/ui/companions/HallPage.tsx
  - frontend/src/game/honourTalk.ts
  - frontend/src/ui/honour/ExchangeCard.tsx
  - frontend/src/ui/kit/StatLines.tsx
tests:
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/ui/honour/ExchangeList.test.tsx
  - frontend/src/ui/kit/StatLines.test.tsx
-->

---
### Requirement: Exchange results

Choosing `兌換` SHALL call `POST /api/honour/exchange` with the exchange id, using the shared action waiting (see the `action-feedback` capability, "Waiting ink dots while an action is sent"); the options SHALL keep their look while waiting. The outcome SHALL be a talk step with a result line above Lise's line. No popup and no timed notice SHALL be shown.

| Outcome | Result line | Lise's line | Card | Options |
| --- | --- | --- | --- | --- |
| Equipment exchanged | success `換到 <name>` | `換好了！／已經幫您放進背包囉。` | none | none |
| Other item exchanged, first time | success `換到 <name>`, with ` ×N` when the quantity is above one | `換好了！／已經幫您放進背包囉。` | repeat card | `再換一次`, `好了` |
| The same item exchanged again | the same | `又換好一份囉！／這次總共換了 <times> 份。` | repeat card | `再換一次`, `好了` |
| Mercenary signed | success `簽下<name>` | `契約簽好囉！／要現在就派去冒險嗎？` | none | `去派遣`, `繼續兌換` |
| Refused with `MERCENARY_HIRED` first | warning `已經有傭兵了` | `<contract name>的契約還在喔，／一次只能一位。` | none | none |
| Refused with `MEDALS_MISSING` first | warning `勳章不夠` | `好像還差一點呢……／收集到再來找我喔。` | none | none |
| Refused with `BAG_FULL` first | failure `<category>的格子滿了` | `哎呀，背包放不下了……／先整理一下再來吧。` | none | none |
| Any other failure, `HONOUR_UNKNOWN` and a request that did not reach the server included | failure `沒有換成` | `咦，剛剛沒送出去……／再試一次吧？` | none | none |

A refusal SHALL be read from the first reason the server gives. An outcome without options SHALL close on pressing the dialogue box or the background and show the panel on the same tab at the same scroll position, after a failure as well as after a success.

The repeat card SHALL show the reward's picture and name, `換到 ×<total>` where the total is the quantity times the number of exchanges made since the confirmation was opened, and each medal of the cost as owned / needed after the exchange. `再換一次` SHALL send the same exchange again and SHALL be disabled when the exchange is no longer affordable; `好了` SHALL return to the panel and end the count. While a repeated exchange is waiting, the previous outcome SHALL stay shown.

`去派遣` SHALL open the companions screen at the mercenary hall with the contract open (see the `companions-screen` capability, "Opening on the mercenary contract"); `繼續兌換` SHALL return to the panel.

After a success the whole screen SHALL use the returned honour data, so owned counts and affordability are recalculated, and SHALL request the character and the inventory again and report the character to the game screen. After a failure the screen SHALL request the honour data again.

#### Scenario: Exchanging equipment

- **WHEN** the player exchanges for `巨石槌` successfully
- **THEN** the dialogue box shows the success `換到 巨石槌` and `換好了！／已經幫您放進背包囉。` with no options, and pressing the background shows the panel on the same tab

#### Scenario: Exchanging a consumable three times

- **WHEN** the player exchanges for `90000HP回復劑 ×10`, then chooses `再換一次` twice, each time successfully
- **THEN** the result line reads `換到 90000HP回復劑 ×10`, Lise says `又換好一份囉！／這次總共換了 3 份。` and the card reads `換到 ×30`

#### Scenario: No medals left for another

- **WHEN** a consumable costing 1 白銀勳章 is exchanged with exactly 1 owned
- **THEN** the card shows `0 / 1` and `再換一次` is disabled

#### Scenario: Signing a mercenary

- **WHEN** the player exchanges for `C級傭兵` successfully
- **THEN** the dialogue box shows the success `簽下C級傭兵` and `契約簽好囉！／要現在就派去冒險嗎？` with the options `去派遣` and `繼續兌換`

#### Scenario: Category full returns to the list

- **WHEN** an exchange for a weapon is refused with `BAG_FULL`
- **THEN** the dialogue box shows the failure `武器的格子滿了` and `哎呀，背包放不下了……／先整理一下再來吧。`, the honour data is requested again, and after pressing the dialogue box the panel is shown without the confirmation

#### Scenario: Medals spent elsewhere

- **WHEN** the screen shows an exchange as affordable and the server refuses it with `MEDALS_MISSING`
- **THEN** the dialogue box shows the warning `勳章不夠`, and after the honour data is reloaded the row's quantity is drawn in the error colour

#### Scenario: Connection failure

- **WHEN** an exchange fails with a network error
- **THEN** the dialogue box shows the failure `沒有換成` and `咦，剛剛沒送出去……／再試一次吧？`, and no popup is shown

#### Scenario: Slow exchange shows the waiting ink dots

- **WHEN** the player chooses `兌換` and the exchange has not answered after 0.45 seconds
- **THEN** the waiting ink dots named `等待中` are shown, and the result is shown only after the answer arrives and the ink dots are removed


<!-- @trace
source: honour-talk-screen
updated: 2026-12-28
code:
  - frontend/src/game/shopGoods.ts
  - frontend/src/ui/items/RequirementLines.tsx
  - frontend/src/ui/honour/HonourScreen.css
  - frontend/src/ui/feedback/useLoad.ts
  - frontend/src/ui/honour/RepeatCard.css
  - frontend/src/ui/theme.css
  - frontend/src/ui/honour/HonourRack.tsx
  - frontend/src/ui/honour/honourScreenTesting.tsx
  - frontend/src/assets/honour/mercenary-helmet.webp
  - frontend/src/assets/honour/felt.webp
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/honour/HonourSheet.tsx
  - frontend/src/ui/honour/RewardPicture.tsx
  - frontend/src/ui/stage/screenImages.ts
  - docs/art/README.md
  - frontend/src/assets/honour/tag.webp
  - frontend/src/motion/timings.ts
  - frontend/src/ui/shop/PurchaseConfirmationCard.tsx
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/ui/shop/GoodsPanel.tsx
  - frontend/src/game/honour.ts
  - frontend/src/assets/honour/rack-frame.webp
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/honour/MedalCosts.tsx
  - frontend/src/ui/honour/HonourScreen.tsx
  - frontend/src/ui/honour/ExchangePanel.tsx
  - frontend/src/assets/honour/medal-case.webp
  - frontend/src/ui/kit/CardHeading.tsx
  - frontend/src/assets/honour/hall.webp
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - frontend/src/ui/honour/RepeatCard.tsx
  - frontend/src/ui/honour/MedalFilter.tsx
  - frontend/src/ui/honour/ClerkTalk.tsx
  - frontend/src/ui/honour/testing.ts
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/game/bagText.ts
  - frontend/src/ui/items/requirementTagsOf.tsx
  - frontend/src/ui/companions/HallPage.tsx
  - frontend/src/game/honourTalk.ts
  - frontend/src/ui/honour/ExchangeCard.tsx
  - frontend/src/ui/kit/StatLines.tsx
tests:
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/ui/honour/ExchangeList.test.tsx
  - frontend/src/ui/kit/StatLines.test.tsx
-->

---
### Requirement: Loading the honour screen

Opening the honour screen SHALL request the honour data (`GET /api/honour`) and the inventory (`GET /api/inventory`) once. When either fails, Lise SHALL speak the load failure as a talk step: the failure `讀取失敗`, the line `咦，帳冊翻不到了……／我再找找看喔。` and the options `再試一次` and `回公會前`; the shared load failure popup SHALL NOT be shown. `再試一次` SHALL send the failed requests again; `回公會前` SHALL leave the screen as the back control does. When the screen was opened from the forge the second option SHALL read `回鐵舖` and return to the forge; when it was opened from the missions screen the second option SHALL read `回任務板` and return to the missions screen.

#### Scenario: The listing fails to load

- **WHEN** the honour data request fails
- **THEN** the dialogue box shows the failure `讀取失敗` and `咦，帳冊翻不到了……／我再找找看喔。` with the options `再試一次` and `回公會前`, and no popup is shown

#### Scenario: Retry succeeds

- **WHEN** the load failure is spoken, the player chooses `再試一次` and the requests succeed
- **THEN** the exchange panel is shown

#### Scenario: Leaving after a failure

- **WHEN** the load failure is spoken and the player chooses `回公會前`
- **THEN** the town is shown at the guild square segment

#### Scenario: Load failure from the missions screen

- **WHEN** the missions screen opens the honour screen and the honour data fails to load
- **THEN** Lise speaks the load failure with the options `再試一次` and `回任務板`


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
### Requirement: Coming back from the mercenary hall

When the player returns from the mercenary hall that `去派遣` opened, the honour screen SHALL skip the greeting and, once the honour data and the inventory have loaded, show the exchange panel on the `傭兵` tab with no medal filter. Its back control SHALL read `公會前` and pressing it SHALL show the town at the guild square segment with the latest character, also when the honour screen had originally been opened from the forge. The screens SHALL change without the circular reveal.

#### Scenario: Back to the mercenary tab

- **WHEN** the player signs `C級傭兵`, chooses `去派遣` and presses `勳章所` in the hall
- **THEN** no greeting is spoken and the exchange panel is shown on the `傭兵` tab

#### Scenario: Leaving afterwards

- **WHEN** the player has come back from the hall and presses `公會前`
- **THEN** the town is shown at the guild square segment

#### Scenario: Originally from the forge

- **WHEN** the forge opened the honour screen, the player signed a mercenary, chose `去派遣` and came back from the hall
- **THEN** the back control reads `公會前`, not `鐵舖`

<!-- @trace
source: honour-talk-screen
updated: 2026-12-28
code:
  - frontend/src/game/shopGoods.ts
  - frontend/src/ui/items/RequirementLines.tsx
  - frontend/src/ui/honour/HonourScreen.css
  - frontend/src/ui/feedback/useLoad.ts
  - frontend/src/ui/honour/RepeatCard.css
  - frontend/src/ui/theme.css
  - frontend/src/ui/honour/HonourRack.tsx
  - frontend/src/ui/honour/honourScreenTesting.tsx
  - frontend/src/assets/honour/mercenary-helmet.webp
  - frontend/src/assets/honour/felt.webp
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/honour/HonourSheet.tsx
  - frontend/src/ui/honour/RewardPicture.tsx
  - frontend/src/ui/stage/screenImages.ts
  - docs/art/README.md
  - frontend/src/assets/honour/tag.webp
  - frontend/src/motion/timings.ts
  - frontend/src/ui/shop/PurchaseConfirmationCard.tsx
  - frontend/src/ui/kit/ListRow.stories.tsx
  - frontend/src/ui/shop/GoodsPanel.tsx
  - frontend/src/game/honour.ts
  - frontend/src/assets/honour/rack-frame.webp
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/honour/MedalCosts.tsx
  - frontend/src/ui/honour/HonourScreen.tsx
  - frontend/src/ui/honour/ExchangePanel.tsx
  - frontend/src/assets/honour/medal-case.webp
  - frontend/src/ui/kit/CardHeading.tsx
  - frontend/src/assets/honour/hall.webp
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - frontend/src/ui/honour/RepeatCard.tsx
  - frontend/src/ui/honour/MedalFilter.tsx
  - frontend/src/ui/honour/ClerkTalk.tsx
  - frontend/src/ui/honour/testing.ts
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/game/bagText.ts
  - frontend/src/ui/items/requirementTagsOf.tsx
  - frontend/src/ui/companions/HallPage.tsx
  - frontend/src/game/honourTalk.ts
  - frontend/src/ui/honour/ExchangeCard.tsx
  - frontend/src/ui/kit/StatLines.tsx
tests:
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/game/honourTalk.test.ts
  - frontend/src/ui/shop/ShopBuying.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/ui/honour/Exchanging.test.tsx
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/ui/honour/ExchangeList.test.tsx
  - frontend/src/ui/kit/StatLines.test.tsx
-->