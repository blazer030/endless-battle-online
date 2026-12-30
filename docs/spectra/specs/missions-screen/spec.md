# missions-screen Specification

## Purpose

Defines the mission board screen opened from the town's guild square: the cork notice board with a daily page and a regular page, the three mission slips in hand on the counter, the close-up mission sheet for accepting, abandoning and completing, Lise's feedback lines, and the loading, failure and empty states. It replaces the old tabbed screen's missions tab.

## Requirements

### Requirement: Enter and leave the missions screen

Clicking "任務板" at the town's guild square SHALL open the missions screen with a circular reveal from that sign's centre (0.55 seconds). The back control `公會前` of the greeting and of the mission panel SHALL close the screen with the reverse reveal to the same point and show the town at the guild square segment with the latest character. While the missions screen is shown, no request to `POST /api/adventure/advance` SHALL be sent.

#### Scenario: Open from the guild square

- **WHEN** the player clicks "任務板" at the guild square
- **THEN** the missions screen opens with Lise's greeting

#### Scenario: Back to the guild square

- **WHEN** the player presses `公會前` on the mission panel
- **THEN** the town is shown at the guild square segment

#### Scenario: Back during the greeting

- **WHEN** the player presses `公會前` while the greeting is shown
- **THEN** the town is shown at the guild square segment

#### Scenario: No adventure requests

- **WHEN** the player stays on the missions screen and completes a mission
- **THEN** no request to `POST /api/adventure/advance` is sent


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

The missions screen SHALL show the back control at the top left and SHALL NOT show the character's money. Its background SHALL be the notice board wall picture. Opening it from the town SHALL first show the greeting: Lise's portrait and the dialogue box named `莉瑟` with the greeting line, with no options, no result line, nothing dimmed behind and no mission panel. Pressing the dialogue box or the background SHALL put Lise and the dialogue box away and show the mission panel; before the mission board has arrived the press SHALL do nothing. The greeting SHALL be spoken every time the screen is opened from the town, and SHALL NOT be spoken when the screen is shown again after the companions screen or the map it opened.

The greeting line SHALL be chosen once the board has arrived, by the first row that applies (`／` marks a line break); before the board has arrived it SHALL be `歡迎來到任務板！` alone:

| Board | Greeting |
| --- | --- |
| an active mission is ready | `辛苦了！／有委託可以回報了喔。` |
| no available mission, daily or regular | `佈告欄現在是空的呢……／有新的委託會貼在這裡喔。` |
| anything else | `歡迎來到任務板！／今天也有不少委託喔。` |

A daily mission completed in the current period SHALL NOT count as available for this table. The screen SHALL have these pages, each with a back control labelled with where it leads: the mission panel (`公會前`), a mission's page (`任務板`), the completed list (`任務板`) and a completed mission's page opened from that list (`已完成`). While Lise speaks a question, a result or a load failure, the back control SHALL NOT be pressable. The page SHALL NOT scroll at stage heights from 624 to 780; the mission list, the content of a mission's page, the completed list and a card too tall for the stage SHALL scroll inside their own areas.

#### Scenario: Greeting before the panel

- **WHEN** the player opens the missions screen from the town and the board has arrived with two available missions and none ready
- **THEN** Lise says `歡迎來到任務板！／今天也有不少委託喔。`, no panel is shown, and pressing the dialogue box shows the mission panel

#### Scenario: Greeting of an empty board

- **GIVEN** the content has no mission and the character has none in hand
- **WHEN** the player opens the missions screen
- **THEN** Lise says `佈告欄現在是空的呢……／有新的委託會貼在這裡喔。`

#### Scenario: Pressing before the board arrives

- **WHEN** the greeting is shown, the board has not arrived and the player presses the dialogue box
- **THEN** the greeting stays and reads `歡迎來到任務板！`

##### Example: which greeting

| Active | Available (not completed today) | Greeting starts with |
| --- | --- | --- |
| one ready, one not | 3 | 辛苦了！ |
| one not ready | 0 | 佈告欄現在是空的呢…… |
| none | 0, one daily completed today | 佈告欄現在是空的呢…… |
| none | 1 | 歡迎來到任務板！ |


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
### Requirement: Mission panel

The mission panel SHALL show, from top to bottom: a title row `進行中` with `<active count> / <activeLimit>` and, when the character has completed regular missions, a small button `已完成 <count>` at its right; the missions in hand (see "Missions in hand cards"); two tabs `每日` and `一般`; and the list of the current tab. Only the list SHALL scroll. Each tab SHALL show after its name the number of missions on it that can be accepted (daily missions completed in the current period are not counted) and SHALL show no number when that is 0. The tab shown on opening SHALL be `每日` when the daily tab lists any mission, completed ones included, and `一般` otherwise. Tabs SHALL be changed only by pressing them; a horizontal swipe SHALL NOT change the tab.

The daily tab SHALL list every daily mission that is available or completed in the current period, ordered by level and then content order; daily missions in hand SHALL NOT be listed. While it lists any mission, the tab row SHALL show `N 小時後重置` at its right, N being the time until `nextDailyReset` rounded up to whole hours with a minimum of 1. The regular tab SHALL list every available regular mission in the board order.

A row SHALL show the picture of the mission's first objective (the monster, the item, the pet species or the skill; the placeholder of that kind when there is no picture), the title without `[每日]`, `Lv <level>`, the first objective as `擊敗 <monster> ×<count>`, `交付 <item> ×<quantity>`, `交付寵物 <species>` or `技能 <skill> Lv<level>` followed by `＋N 項` when the mission has N more objectives, and its rewards as tags. A daily mission completed in the current period SHALL stay in its place, faded, with a `完成` tag, and pressing it SHALL open its page in the completed view. Pressing any other row SHALL open that mission's page.

A tab with no row SHALL show one line in the list area: `今天沒有每日委託` on the daily tab, `沒有可以接的委託` on the regular tab, and `Lv <firstDailyLevel> 開放` on the daily tab when the character's level is below `firstDailyLevel`.

#### Scenario: Empty board

- **GIVEN** the content has no mission
- **WHEN** the player dismisses the greeting
- **THEN** the panel shows `進行中 0 / 3`, three empty cards, no `已完成` button, the regular tab with `沒有可以接的委託`, and the daily tab shows `今天沒有每日委託` with no reset time

#### Scenario: Daily tab below the first daily level

- **GIVEN** `firstDailyLevel` is 50 and the character is Lv 20
- **WHEN** the player presses `每日`
- **THEN** the list area reads `Lv 50 開放`

#### Scenario: A daily mission completed today stays

- **GIVEN** three daily missions of which one was completed in the current period
- **WHEN** the panel is shown
- **THEN** the daily tab reads `每日 2`, lists three rows, and the completed one carries `完成` and opens its completed page when pressed

#### Scenario: Swiping does not change the tab

- **WHEN** the player swipes 60 px to the left on the list of the daily tab
- **THEN** the daily tab is still shown

##### Example: first objective and the rest

| Objectives | Row text |
| --- | --- |
| kill 沼原惡狼 6 | 擊敗 沼原惡狼 ×6 |
| deliver 月光花 1, kill 泥蟾 10 (kills come first) | 擊敗 泥蟾 ×10 ＋1 項 |
| pet 草原飛兔 | 交付寵物 草原飛兔 |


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
### Requirement: Missions in hand cards

The panel SHALL show one card per `activeLimit` (3 while the board has not arrived), side by side in equal widths: the active missions in acceptance order, then empty cards that cannot be pressed. A card SHALL show the picture of the mission's first objective, the title without `[每日]`, a `每日` tag for a daily mission, the first objective that is not yet met with its progress, and a progress bar. Pressing a card SHALL open that mission's page.

The objective line SHALL be `<monster> <progress>/<count>` for a kill target, `<item> <owned>/<quantity>` (owned capped at quantity) for a delivery item, `寵物 攜帶中` for an unlocked matching carried pet, `寵物 已鎖定` for a locked match or `寵物 未攜帶` otherwise, and `<skill> Lv<learned>/<level>` (`<skill> 未學會` when not learned) for a required skill. The progress bar SHALL be the sum of met amounts over the sum of needed amounts, counting kills and eligible delivery quantities by number and the pet and skill as 1 each. A locked pet SHALL contribute zero progress. When the mission is ready the card SHALL take the ready look and its line SHALL read `可交付` for a mission with a delivery or a pet and `達成` otherwise; a mission that only lacks its required skill level SHALL NOT take the ready look.

#### Scenario: Cards and empty cards

- **GIVEN** two active missions and `activeLimit` 3
- **WHEN** the panel is shown
- **THEN** it reads `進行中 2 / 3` and shows two mission cards followed by one empty card

#### Scenario: Only the skill is missing

- **GIVEN** an active mission whose kills are full and whose required skill 爆氣 Lv3 is learned at Lv2
- **WHEN** the panel is shown
- **THEN** its card reads `爆氣 Lv2/3` and does not take the ready look

##### Example: the line of a card

| Mission | Line |
| --- | --- |
| kill 泥蟾 4 of 10, deliver 月光花 0 of 1 | 泥蟾 4/10 |
| kill 泥蟾 10 of 10, deliver 月光花 0 of 1 | 月光花 0/1 |
| kill 泥蟾 10 of 10, deliver 月光花 1 of 1 | 可交付 |
| kill 泥蟾 10 of 10, nothing else | 達成 |
| pet 草原飛兔 not carried | 寵物 未攜帶 |

#### Scenario: A locked match is not ready

- **WHEN** a card has only a locked carried pet to deliver
- **THEN** it reads `寵物 已鎖定`, the progress bar is empty and no ready tag appears


<!-- @trace
source: pet-equipment-locks
updated: 2026-12-30
code:
  - backend/EndlessBattle.Tests/Support/InMemoryAwayReportRepository.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementScheduleTests.cs
  - admin/src/content/skills/skillFormTest.tsx
  - scripts/check-timing-test.sh
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/vite.config.ts
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Tests/Api/SettlementPassTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AwayReportRepositoryTests.cs
  - backend/EndlessBattle.Tests/Support/InMemoryCharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - scripts/check.sh
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Api/PendingAwayReportTests.cs
  - scripts/check-timings.test.mjs
  - scripts/compare-test-cases.test.mjs
  - backend/EndlessBattle.Application/Adventure/IAwayReportRepository.cs
  - scripts/compare-test-cases.mjs
  - backend/EndlessBattle.Infrastructure/Persistence/EfUnitOfWork.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/RecordingLogger.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AwayReportTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/EfUnitOfWorkTests.cs
  - backend/EndlessBattle.Tests/Api/LastSeenTests.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Application/Balance/IBalanceReportBuilder.cs
  - tools/assets/src/testing/images.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - scripts/check-timings.mjs
  - backend/EndlessBattle.Tests/Api/ProtectionEndpointsTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementTests.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Application/BalanceReportRegistrationTests.cs
  - backend/EndlessBattle.Domain/Progression/LevelUpTotals.cs
  - backend/EndlessBattle.Application/Characters/ICharacterRepository.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Support/ReportContent.cs
  - backend/EndlessBattle.Tests/Api/SettlementLogTests.cs
  - backend/EndlessBattle.Tests/Support/SampleBalanceReports.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportRepository.cs
  - backend/EndlessBattle.Domain/Adventure/AwayReport.cs
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Support/InterruptedCharacterRepository.cs
  - backend/EndlessBattle.Application/Admin/ContentReportService.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportJson.cs
tests:
  - frontend/src/ui/title/TitleScreen.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - tools/assets/src/portrait.test.ts
  - admin/src/content/skills/SkillListPage.test.tsx
  - admin/src/content/skills/SkillValues.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - tools/assets/src/cli.test.ts
  - tools/assets/src/design.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/ui/App.test.tsx
-->

---
### Requirement: Mission page

A mission's page SHALL have a fixed heading, a scrolling content and, unless it is a completed view, a fixed action row. The heading SHALL show the picture of the first objective, the title without `[每日]`, `Lv <level>`, `委託者　<giver>`, and for a daily mission a `每日` tag and `N 小時後重置` (as on the tab row; on the completed view of a daily mission completed in the current period as well). When an active mission is ready the heading SHALL also carry a `可交付` or `達成` tag by the same rule as its card. For a mission not yet accepted the heading SHALL list its conditions other than the level as outlined tags: `限<job>`, `限男性` or `限女性`, `限<birth>出身`, `先完成「<title>」`.

The content SHALL show the description with its line breaks, every objective and the rewards. Objectives SHALL read `擊敗 <monster>`, `交付 <item>`, `交付寵物 <species>` and `技能 <skill> Lv<level>`. Before accepting, a kill and a delivery SHALL show `×<count>` and a pet SHALL show `寵物`; once accepted they SHALL show `<progress> / <count>`, `<owned> / <quantity>` (owned capped at quantity) and `攜帶中` for an unlocked match, `已鎖定` for a locked match or `未攜帶` otherwise, in the met colour when met and the failure colour when not. A required skill SHALL show `目前 Lv<learned>` or `未學會` in the failure colour while it is not met, before accepting as well. Rewards SHALL be rows: `經驗`, `金錢` and `技能 <skill> Lv<level>` as name and value; each item with its picture and `×<quantity>`; a pet with its picture and `寵物 Lv <level>`.

The action row of an available mission SHALL show `手邊 <active count> / <activeLimit>` and the button `接取`; with `activeLimit` missions in hand the button SHALL be disabled and the text SHALL read `手邊已有 <activeLimit> 張` in the failure colour. The action row of an active mission SHALL show `放棄` and `交付` (when the mission has a delivery or a pet) or `完成`; that button SHALL be disabled until the mission is ready. A completed view SHALL show the giver's completion message when there is one and the mission's rewards, and no action row.

A locked matching carried pet SHALL be unmet, show only its lock status without directions and keep `交付` disabled. Item progress SHALL use the eligible quantity from the board. While a required board reload is pending on a delivery page, the shared waiting layer and keyboard guards SHALL prevent item and pet submissions without changing the button appearance. The failure dialogue SHALL remain dismissible.

#### Scenario: Page of an available mission

- **WHEN** the player opens an available regular mission limited to 戰士 that needs 「收集木材」 first, with 2 of 3 missions in hand
- **THEN** the heading shows the tags `限戰士` and `先完成「收集木材」`, the objectives show `×` counts, and the action row shows `手邊 2 / 3` and an enabled `接取`

#### Scenario: Hand is full

- **WHEN** the player opens an available mission with 3 of 3 missions in hand
- **THEN** `接取` is disabled and the row reads `手邊已有 3 張`

#### Scenario: Page of an active mission that is not ready

- **GIVEN** an active mission with kill 泥蟾 4 of 10
- **WHEN** the player opens it from its card
- **THEN** the objective reads `4 / 10` in the failure colour, no condition tag is shown, and `完成` is disabled

#### Scenario: Daily mission shows its reset

- **GIVEN** a ready daily mission in hand and 5 hours 10 minutes until the reset
- **WHEN** the player opens its page
- **THEN** the heading shows `每日`, `6 小時後重置` and `達成` or `可交付`

#### Scenario: Completed view

- **WHEN** the player opens a mission from the completed list
- **THEN** the page shows the giver's completion message and the rewards, has no action row, and its back control reads `已完成`

#### Scenario: Explain why a carried pet is ineligible

- **WHEN** the player opens a mission targeting their locked carried pet
- **THEN** the page shows `已鎖定` without instructions with `交付` disabled


<!-- @trace
source: pet-equipment-locks
updated: 2026-12-30
code:
  - backend/EndlessBattle.Tests/Support/InMemoryAwayReportRepository.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementScheduleTests.cs
  - admin/src/content/skills/skillFormTest.tsx
  - scripts/check-timing-test.sh
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/vite.config.ts
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Tests/Api/SettlementPassTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AwayReportRepositoryTests.cs
  - backend/EndlessBattle.Tests/Support/InMemoryCharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - scripts/check.sh
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Api/PendingAwayReportTests.cs
  - scripts/check-timings.test.mjs
  - scripts/compare-test-cases.test.mjs
  - backend/EndlessBattle.Application/Adventure/IAwayReportRepository.cs
  - scripts/compare-test-cases.mjs
  - backend/EndlessBattle.Infrastructure/Persistence/EfUnitOfWork.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/RecordingLogger.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AwayReportTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/EfUnitOfWorkTests.cs
  - backend/EndlessBattle.Tests/Api/LastSeenTests.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Application/Balance/IBalanceReportBuilder.cs
  - tools/assets/src/testing/images.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - scripts/check-timings.mjs
  - backend/EndlessBattle.Tests/Api/ProtectionEndpointsTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementTests.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Application/BalanceReportRegistrationTests.cs
  - backend/EndlessBattle.Domain/Progression/LevelUpTotals.cs
  - backend/EndlessBattle.Application/Characters/ICharacterRepository.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Support/ReportContent.cs
  - backend/EndlessBattle.Tests/Api/SettlementLogTests.cs
  - backend/EndlessBattle.Tests/Support/SampleBalanceReports.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportRepository.cs
  - backend/EndlessBattle.Domain/Adventure/AwayReport.cs
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Support/InterruptedCharacterRepository.cs
  - backend/EndlessBattle.Application/Admin/ContentReportService.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportJson.cs
tests:
  - frontend/src/ui/title/TitleScreen.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - tools/assets/src/portrait.test.ts
  - admin/src/content/skills/SkillListPage.test.tsx
  - admin/src/content/skills/SkillValues.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - tools/assets/src/cli.test.ts
  - tools/assets/src/design.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/ui/App.test.tsx
-->

---
### Requirement: Where objectives come from

Under each objective of a mission's page that is not a completed view, the page SHALL list where to get it, each kind as a label followed by its entries:

| Objective | Label | Entries |
| --- | --- | --- |
| kill target | `出沒` | a button `<place name>` for the target's place; a target met at every place (no place of its own) shows the place text without a button |
| delivery item | `掉落`, `商店`, `兌換`, `合成`, `開出` | the same labels, order and entries as "Sources of materials and refine stones" of the `forge-screen` capability lists an item's `sources` (a drop place reads `<place name>` and `Lv <recommendedMinimum>`), buttons included |
| delivery pet | `寵物蛋` | a button `<place name>` for each of the pet's `eggPlaces` |

With more than 4 drop places or egg places the first 3 SHALL be shown with a button `其他 N 處`, and pressing it SHALL show every place without leaving the page. An item with no source SHALL show `目前沒有取得方式`; a pet with no egg place and a required skill SHALL show no line. An objective that is already met SHALL list its sources all the same. The buttons of a kill target's place and of an egg place SHALL show the place's name only.

Pressing a source button SHALL take the player straight to that source without showing the town in between:

- a place SHALL open the map for that place as "Map opened from another screen" of the `adventure-screen` capability describes;
- the shop SHALL open the shop screen as "Arriving from the forge" of the `shop-screen` capability describes, for that shop level and item;
- the honour hall SHALL open the honour screen as "Arriving from the forge" of the `honour-screen` capability describes, for that exchange; a refine box's button SHALL do the same for the exchange that gives the box;
- a recipe SHALL open the forge as "Arriving from the missions screen" of the `forge-screen` capability describes, for that recipe.

When the player comes back from any of them, the missions screen SHALL show the same mission's page again scrolled where it was, without the greeting, SHALL load the board again and SHALL show the new owned counts once it arrives. After `前往` on the map the adventure screen SHALL be shown and the missions screen SHALL NOT come back.

#### Scenario: Egg places of a pet objective

- **GIVEN** a mission that asks for the pet 草原飛兔, whose `eggPlaces` are 中央平原 and 迷霧森林
- **WHEN** the player opens its page
- **THEN** under the objective the page reads `寵物蛋` with the buttons `中央平原` and `迷霧森林`, and no `出沒` line

#### Scenario: Sources of a delivery item

- **GIVEN** a delivery item dropped at 黑暗沼澤 and sold by the shop at Lv 2 for 1,200
- **WHEN** the player opens the mission's page
- **THEN** the objective lists `掉落` with the button `黑暗沼澤` and `商店` with the button `Lv 2` followed by `1,200 金錢`

#### Scenario: Back from the shop

- **GIVEN** an active mission's page showing a delivery item as `0 / 1`
- **WHEN** the player presses the item's shop button, buys one and presses the shop's back control `任務板`
- **THEN** the same mission's page is shown, no greeting is spoken and the item reads `1 / 1`

#### Scenario: Back from a recipe

- **WHEN** the player presses `配方` under a delivery item and then `任務板` on the forge's recipe page
- **THEN** the same mission's page is shown and the board was requested again

#### Scenario: An item nobody gives

- **GIVEN** a delivery item with no source
- **WHEN** the player opens the mission's page
- **THEN** the objective reads `目前沒有取得方式` and shows no button

#### Scenario: Closing the map

- **WHEN** the player presses `中央平原` under a kill target and closes the map
- **THEN** the same mission's page is shown, no greeting is spoken and no battle was started

#### Scenario: Moving to the place

- **WHEN** the player presses a place button and then `前往`
- **THEN** the adventure screen is shown at that place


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
### Requirement: Accept, abandon and complete are answered by Lise

Pressing `接取`, `放棄`, `交付` or `完成` SHALL bring Lise and the dialogue box to the front with what is behind dimmed. `接取` SHALL send the accept at once. `放棄` SHALL first ask `要放回佈告欄嗎？` — followed by `／討伐的數量會重新算喔。` when the mission has a kill target — with a card of the mission's objectives and their progress and the options `放棄` and `取消`. `交付` of a mission that asks for a pet SHALL first ask `要把<species>交給委託者嗎？／交出去就不會回來了喔。` with the options `交出去` and `取消`; other missions SHALL be sent at once. While options are shown, pressing the dialogue box or the background SHALL do nothing; `取消` SHALL return to the mission's page.

Sending SHALL use the shared action waiting (see the `action-feedback` capability). The result SHALL be spoken by Lise with a subject line and a line:

| Result | Subject | Line | Then |
| --- | --- | --- | --- |
| accepted | `接下委託` | `「<title>」就拜託您了，／路上小心！` | panel |
| abandoned | `放棄委託` | `好的，這張先放回佈告欄囉。` | panel |
| completed | `完成委託` | `辛苦了！／委託者的謝禮已經幫您收好了。` | panel |
| `ITEMS_MISSING` | `東西不夠` | `交付的東西／好像還差一點呢……` | page |
| `OBJECTIVE_INCOMPLETE` | `還沒達成` | `討伐的數量／好像還差一點呢……` | page |
| `PET_LOCKED` | `寵物已鎖定` | `這隻寵物無法交付。` | page |
| `PET_MISSING` | `沒帶寵物` | `咦，您身邊／沒有帶著<species>呢……` | page |
| `SKILL_TOO_LOW` | `技能等級不足` | `<skill>要練到 Lv<level> 才行喔。` | page |
| `BAG_FULL` | `背包滿了` | `哎呀，<category>的格子已經滿了……／先整理一下再來吧。` | page |
| `PETS_FULL` | `獸欄已滿` | `獸欄已經住滿了，／新夥伴沒地方住呢……` | see "Stable full on completion" |
| `TOO_MANY` | `手邊已滿` | `您手邊已經有 <activeLimit> 張委託了喔。` | page |
| `MISSION_NOT_ACTIVE` | `委託不在手邊` | `這張委託／已經不在您手上了呢……` | page |
| any other reason, or no response | `沒有送出` | `咦，剛剛沒送出去……／再試一次吧？` | page |

`<title>` is the title without `[每日]`; `<category>` is the category label of the reward items when they all share one category, otherwise `背包`. When a request fails with several reasons, Lise SHALL speak the first reason in the table order. Success subjects SHALL be marked as success and failure subjects as failure. Results have no options: pressing the dialogue box or the background SHALL go where the last column says — the mission panel on the tab the mission belongs to, or back to the same mission's page.

After a success the screen SHALL use the returned board. The completed result SHALL show a card with the giver's completion message when there is one and the rewards of this completion: `經驗`, `金錢` when money is given, each item with `×<quantity>`, the skill as `技能 <skill> Lv<level>` — as a faded row with the name `<skill> Lv<level>` and the value `已經學會` when `skillGranted` is false — and the pet with `寵物 Lv <level>`. The returned character SHALL replace the screen's character. When levels were gained, the level-up popup SHALL be shown after the completed result is dismissed. After a failed action other than a missing response the screen SHALL load the board again; when the mission is no longer on the loaded board, the mission panel SHALL be shown in place of its page.

#### Scenario: Accept returns to the panel

- **WHEN** the player presses `接取` on 「討伐沼原惡狼」 and the accept succeeds, then presses the dialogue box
- **THEN** Lise said `「討伐沼原惡狼」就拜託您了，／路上小心！` under `接下委託`, and the panel shows the mission as a card in hand and no longer in the list

#### Scenario: Abandon asks first

- **WHEN** the player presses `放棄` on an active mission with a kill target
- **THEN** Lise asks `要放回佈告欄嗎？／討伐的數量會重新算喔。` with `放棄` and `取消`, and no request is sent until `放棄` is chosen

#### Scenario: Handing over a pet asks first

- **WHEN** the player presses `交付` on a ready mission that asks for 草原飛兔
- **THEN** Lise asks `要把草原飛兔交給委託者嗎？／交出去就不會回來了喔。` with `交出去` and `取消`, and `取消` returns to the page without a request

#### Scenario: Completion card

- **GIVEN** a ready mission that gives 500 experience, 月光花 ×2 and the skill 連擊 Lv1, which the character already knows
- **WHEN** the player completes it
- **THEN** the card lists `經驗 500`, 月光花 `×2` and the faded row `連擊 Lv1` `已經學會`

#### Scenario: Level-up after the result

- **WHEN** a completion raises the character from level 8 to 9 and the player presses the dialogue box on the completed result
- **THEN** the mission panel is shown and the level-up popup opens over it

#### Scenario: Bag full names the category

- **GIVEN** a ready mission whose only reward item is a material and the bag's material slots are full
- **WHEN** the player completes it
- **THEN** Lise says `哎呀，材料的格子已經滿了……／先整理一下再來吧。` under `背包滿了`, and pressing the dialogue box shows the same mission's page with `完成` or `交付` still enabled

#### Scenario: No response

- **WHEN** an accept gets no response
- **THEN** Lise says `咦，剛剛沒送出去……／再試一次吧？` under `沒有送出` and the page is shown again afterwards

#### Scenario: A stale hand-in fails safely

- **WHEN** the player confirms delivery after another session locks the matching carried pet
- **THEN** Lise reports `寵物已鎖定`, the board is reloaded, and no second delivery is sent


<!-- @trace
source: pet-equipment-locks
updated: 2026-12-30
code:
  - backend/EndlessBattle.Tests/Support/InMemoryAwayReportRepository.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementScheduleTests.cs
  - admin/src/content/skills/skillFormTest.tsx
  - scripts/check-timing-test.sh
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/vite.config.ts
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Tests/Api/SettlementPassTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AwayReportRepositoryTests.cs
  - backend/EndlessBattle.Tests/Support/InMemoryCharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - scripts/check.sh
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Api/PendingAwayReportTests.cs
  - scripts/check-timings.test.mjs
  - scripts/compare-test-cases.test.mjs
  - backend/EndlessBattle.Application/Adventure/IAwayReportRepository.cs
  - scripts/compare-test-cases.mjs
  - backend/EndlessBattle.Infrastructure/Persistence/EfUnitOfWork.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/RecordingLogger.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AwayReportTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/EfUnitOfWorkTests.cs
  - backend/EndlessBattle.Tests/Api/LastSeenTests.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Application/Balance/IBalanceReportBuilder.cs
  - tools/assets/src/testing/images.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - scripts/check-timings.mjs
  - backend/EndlessBattle.Tests/Api/ProtectionEndpointsTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementTests.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Application/BalanceReportRegistrationTests.cs
  - backend/EndlessBattle.Domain/Progression/LevelUpTotals.cs
  - backend/EndlessBattle.Application/Characters/ICharacterRepository.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Support/ReportContent.cs
  - backend/EndlessBattle.Tests/Api/SettlementLogTests.cs
  - backend/EndlessBattle.Tests/Support/SampleBalanceReports.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportRepository.cs
  - backend/EndlessBattle.Domain/Adventure/AwayReport.cs
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Support/InterruptedCharacterRepository.cs
  - backend/EndlessBattle.Application/Admin/ContentReportService.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportJson.cs
tests:
  - frontend/src/ui/title/TitleScreen.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - tools/assets/src/portrait.test.ts
  - admin/src/content/skills/SkillListPage.test.tsx
  - admin/src/content/skills/SkillValues.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - tools/assets/src/cli.test.ts
  - tools/assets/src/design.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/ui/App.test.tsx
-->

---
### Requirement: Stable full on completion

When a completion is refused with `PETS_FULL` as its first reason, Lise SHALL speak the failure `獸欄已滿` with the line `獸欄已經住滿了，／新夥伴沒地方住呢……` and the options `去獸欄` (primary) and `先不要`. Pressing the dialogue box or the background SHALL do nothing while the options are shown. `先不要` SHALL return to the mission's page; the reward is not claimed. `去獸欄` SHALL open the companions screen at the pet list (see the `companions-screen` capability, "Enter and leave the companions screen"); coming back from there SHALL show the mission panel with the board loaded again, without the greeting.

#### Scenario: Going to the stable

- **GIVEN** a ready mission that rewards a pet and a character with 50 pets
- **WHEN** the player completes it and chooses `去獸欄`, then presses `任務板` on the pet list
- **THEN** the mission panel is shown without a greeting, the board was requested again and the mission is still in hand

#### Scenario: Not now

- **WHEN** Lise says `獸欄已滿` and the player chooses `先不要`
- **THEN** the mission's page is shown and the mission is still in hand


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
### Requirement: Completed list

Pressing `已完成 <count>` SHALL show the completed list as its own page: the count at the top right and the character's completed regular missions, newest first, each row with the picture of its first objective, the title, the giver and `Lv <level>`. The list SHALL scroll inside its area. Pressing a row SHALL open that mission's page in the completed view, whose back control returns to the list. Daily missions SHALL NOT be listed here.

#### Scenario: Open and return

- **GIVEN** three completed regular missions
- **WHEN** the player presses `已完成 3`, opens the first row and presses `已完成`
- **THEN** the completed list is shown again with three rows, the newest first

#### Scenario: No completed mission

- **WHEN** the character has completed no regular mission
- **THEN** the panel shows no `已完成` button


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
### Requirement: Loading the missions screen

Opening the missions screen SHALL request the mission board (`GET /api/missions`) once. When it fails, Lise SHALL speak the load failure as a talk step: the failure `讀取失敗`, the line `咦，委託單找不到了……／我再找找看喔。` and the options `再試一次` and `回公會前`; the shared load failure popup SHALL NOT be shown. `再試一次` SHALL send the request again; `回公會前` SHALL leave the screen as the back control does. A board that fails to load again after the companions screen, the map or a failed action SHALL be spoken the same way.

#### Scenario: The board fails to load

- **WHEN** the mission board request fails
- **THEN** Lise says `咦，委託單找不到了……／我再找找看喔。` under `讀取失敗` with `再試一次` and `回公會前`, and no load failure popup is shown

#### Scenario: Retry succeeds

- **WHEN** the player chooses `再試一次` and the second request succeeds
- **THEN** the greeting is shown and pressing the dialogue box shows the mission panel

#### Scenario: Leaving

- **WHEN** the player chooses `回公會前`
- **THEN** the town is shown at the guild square segment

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