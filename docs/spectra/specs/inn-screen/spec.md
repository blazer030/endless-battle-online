# inn-screen Specification

## Purpose

The inn screen is the first redesigned facility page, opened from the town's market: the innkeeper Marsha in the lobby and a counter where the player buys room bonuses and adjusts the automatic rest thresholds. Feedback and errors are spoken by the innkeeper rather than shown as system messages.

## Requirements

### Requirement: Enter and leave the inn from the market

Clicking "旅館" in the town's market SHALL open the inn screen with a circular reveal of 0.55 seconds centred on the stage point (195 − 123kp, 290kp + 19), where kp is the stage height / 756. The inn's back button "市集" SHALL close it with the reverse reveal toward the same point and SHALL show the town at the market segment with the character as last confirmed in the inn. The inn screen SHALL make no adventure requests.

#### Scenario: Reveal origin follows the stage height

- **WHEN** the inn opens on stages of different heights
- **THEN** the reveal is centred on the market's inn sign

##### Example: reveal origin

| Stage height | Origin |
| --- | --- |
| 624 | (93, 258) |
| 780 | (68, 318) |

#### Scenario: Back returns to the market

- **WHEN** the player books a room in the inn and presses "市集"
- **THEN** the town shows the market segment and the money after the booking

#### Scenario: No adventure requests in the inn

- **WHEN** the inn stays open for several polling intervals
- **THEN** no adventure advance request is made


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
### Requirement: Rest fee display

The automatic rest panel SHALL show the rest fee for the character's level at the right of its title row, after the word `一次`: `免費` in the success colour when the inn's `restFee` is 0, otherwise the fee with thousands separators followed by `起`. The level SHALL NOT be written beside it.

#### Scenario: Rest fee text

- **WHEN** the inn reports a rest fee
- **THEN** the text follows the fee

##### Example: rest fee text

| Level | restFee | Text |
| --- | --- | --- |
| 6 | 0 | 一次 免費 |
| 120 | 1200 | 一次 1,200 起 |


<!-- @trace
source: inn-talk-screen
updated: 2026-12-28
code:
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/kit/PanelButton.stories.tsx
  - frontend/src/ui/kit/Panel.stories.tsx
  - frontend/src/game/innTalk.ts
  - frontend/src/ui/inn/RoomsPanel.tsx
  - frontend/src/assets/inn/lobby.webp
  - frontend/src/ui/kit/PanelButton.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/game/inn.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/innThresholds.ts
  - frontend/src/ui/inn/InnScreen.tsx
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/inn/InnScreen.css
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/inn/InnAutoRest.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/kit/Slider.tsx
  - frontend/src/ui/inn/innScreenTesting.tsx
  - frontend/src/ui/inn/RestPanel.tsx
  - frontend/src/ui/inn/InnkeeperTalk.tsx
tests:
  - frontend/src/ui/inn/InnScreen.test.tsx
  - frontend/src/ui/inn/InnAutoRest.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/kit/Panel.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/ui/kit/PanelButton.test.tsx
  - frontend/src/ui/inn/RestPanel.test.tsx
  - frontend/src/game/innTalk.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/inn.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/innThresholds.test.ts
  - frontend/src/ui/inn/RoomsPanel.test.tsx
-->

---
### Requirement: Inn load failure

Opening the inn SHALL request the inn listing. While it loads, the entrance and its options SHALL be usable and an opened panel SHALL show blank placeholder rows in place of its content. When the request fails, the inn SHALL NOT show the shared load failure popup: whatever place the player is at, the innkeeper SHALL say it in a talk step with the failure result `讀取失敗`, the line `登記簿不知道放哪了，／我再找找。` and the options `再試一次` and `回市集`, while what lies behind keeps its loading look. Choosing `再試一次` SHALL close the talk step and load the inn again, and when that load fails the talk step SHALL be shown again. Choosing `回市集` SHALL leave the inn for the market the same way the back control does at the entrance.

#### Scenario: Retry after a failed load

- **WHEN** loading the inn fails once, the player chooses `再試一次`, the second load succeeds and the player opens `客房`
- **THEN** the talk step closes and the six room rows are shown

#### Scenario: The innkeeper speaks the failure

- **WHEN** loading the inn fails
- **THEN** the dialogue box shows the failure `讀取失敗` and `登記簿不知道放哪了，／我再找找。` with the options `再試一次` and `回市集`, and no popup is shown

#### Scenario: Leaving after a load failure

- **WHEN** loading the inn fails and the player chooses `回市集`
- **THEN** the town is shown at the market segment


<!-- @trace
source: inn-talk-screen
updated: 2026-12-28
code:
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/kit/PanelButton.stories.tsx
  - frontend/src/ui/kit/Panel.stories.tsx
  - frontend/src/game/innTalk.ts
  - frontend/src/ui/inn/RoomsPanel.tsx
  - frontend/src/assets/inn/lobby.webp
  - frontend/src/ui/kit/PanelButton.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/game/inn.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/innThresholds.ts
  - frontend/src/ui/inn/InnScreen.tsx
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/inn/InnScreen.css
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/inn/InnAutoRest.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/kit/Slider.tsx
  - frontend/src/ui/inn/innScreenTesting.tsx
  - frontend/src/ui/inn/RestPanel.tsx
  - frontend/src/ui/inn/InnkeeperTalk.tsx
tests:
  - frontend/src/ui/inn/InnScreen.test.tsx
  - frontend/src/ui/inn/InnAutoRest.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/kit/Panel.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/ui/kit/PanelButton.test.tsx
  - frontend/src/ui/inn/RestPanel.test.tsx
  - frontend/src/game/innTalk.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/inn.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/innThresholds.test.ts
  - frontend/src/ui/inn/RoomsPanel.test.tsx
-->

---
### Requirement: Innkeeper talk and layers

The inn screen SHALL show the lobby behind everything, with the back control at the top left and the money at the top right. It SHALL be at one of these places: the entrance, the rooms panel or the automatic rest panel; a confirmation, a result or a failure is a talk step shown in front of the place the player is at.

At the entrance the innkeeper 瑪莎 SHALL be shown with the dialogue box, name plate `瑪莎`, and the options `客房` and `自動住宿`, both of the secondary kind. Her line SHALL follow the situation (a "／" marks a line break the dialogue box SHALL keep):

| Situation | Line |
| --- | --- |
| The inn was just opened and no stay is in effect | 歡迎光臨暖爐亭！／今天想做什麼？ |
| The inn was just opened and a stay is in effect | 房間還幫你留著呢。／今天想做什麼？ |
| The player came back from a panel | 還有什麼要幫忙的嗎？ |

Choosing an option SHALL hide the innkeeper and the dialogue box and show that option's panel, titled with the option's name. During a talk step the innkeeper and the dialogue box SHALL be in front, what lies behind SHALL be dimmed and SHALL NOT be pressable.

The back control SHALL go back one place each time it is pressed, and its label SHALL name where it leads: `市集` at the entrance (see "Enter and leave the inn from the market") and `旅館` on a panel, where pressing it shows the entrance. The back control SHALL NOT be pressable during a talk step. The page itself SHALL NOT scroll.

#### Scenario: Greeting follows the stay

- **WHEN** the inn is opened with a stay in effect
- **THEN** the dialogue box of `瑪莎` shows `房間還幫你留著呢。／今天想做什麼？` with the options `客房` and `自動住宿`

#### Scenario: Choosing a panel and coming back

- **WHEN** the player chooses `客房` and then presses the back control reading `旅館`
- **THEN** the rooms panel was shown without the innkeeper, and afterwards the entrance shows `還有什麼要幫忙的嗎？` and the back control reads `市集`


<!-- @trace
source: inn-talk-screen
updated: 2026-12-28
code:
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/kit/PanelButton.stories.tsx
  - frontend/src/ui/kit/Panel.stories.tsx
  - frontend/src/game/innTalk.ts
  - frontend/src/ui/inn/RoomsPanel.tsx
  - frontend/src/assets/inn/lobby.webp
  - frontend/src/ui/kit/PanelButton.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/game/inn.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/innThresholds.ts
  - frontend/src/ui/inn/InnScreen.tsx
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/inn/InnScreen.css
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/inn/InnAutoRest.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/kit/Slider.tsx
  - frontend/src/ui/inn/innScreenTesting.tsx
  - frontend/src/ui/inn/RestPanel.tsx
  - frontend/src/ui/inn/InnkeeperTalk.tsx
tests:
  - frontend/src/ui/inn/InnScreen.test.tsx
  - frontend/src/ui/inn/InnAutoRest.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/kit/Panel.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/ui/kit/PanelButton.test.tsx
  - frontend/src/ui/inn/RestPanel.test.tsx
  - frontend/src/game/innTalk.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/inn.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/innThresholds.test.ts
  - frontend/src/ui/inn/RoomsPanel.test.tsx
-->

---
### Requirement: Rooms panel

The rooms panel SHALL be titled `客房` with `一次 <stay length>` at the right of the title row, where the stay length is the first listed room's stay seconds (the content gives every room the same length) in the hour and minute format (see "Stay length text"). Under the title it SHALL show the stay in effect on one line: the room name, the effect as `<kind name> ×<multiplier>` with two decimals, and `剩 <remaining>`, with a progress bar of the time left below it. The remaining time SHALL be `HH:MM` from one hour up and `MM:SS` below one hour, counted from the stay's start when the local clock is earlier than the start, and SHALL be updated every second. When no stay is in effect, or when the stay in effect ends while the panel is shown, the line SHALL read `目前沒有住宿加成` and no progress bar SHALL be drawn.

Below it the panel SHALL list every room of the inn in the inn's order, one row per room: the room background from the content image `room-backgrounds/<room id>` (the category's placeholder when missing) filling the row, and at the right the room name, the effect and the price with thousands separators. The row of the room whose stay is in effect SHALL carry the tag `入住中` before the name. The price of a room that costs more than the character's money SHALL be drawn in the error colour; the row SHALL stay pressable. Rows SHALL NOT show room badges.

Room prices and the rest fee follow the character's level. When an action in the inn answers with a character whose level differs from the one the listing was loaded for, the inn SHALL request the listing again without the waiting ink dots and SHALL show the new prices, stay length and rest fee when it arrives; when that request fails, what is shown SHALL stay as it was and no failure SHALL be spoken.

#### Scenario: Stay line for an active stay

- **WHEN** a stay in `fighters-bunk` (物理傷害 ×1.05) has 1 hour 42 minutes left and the rooms panel is shown
- **THEN** the stay line shows `鬥士通鋪`, `物理傷害 ×1.05` and `剩 01:42`, and the row of `鬥士通鋪` carries `入住中`

#### Scenario: Stay line counts seconds under an hour

- **WHEN** a stay has 10 minutes left and one second passes
- **THEN** the stay line changes from `剩 10:00` to `剩 09:59`

#### Scenario: The stay ends while the panel is shown

- **WHEN** the stay in effect reaches its end while the rooms panel is shown
- **THEN** the stay line reads `目前沒有住宿加成` and no row carries `入住中`

#### Scenario: Stay length text

- **WHEN** stay lengths are formatted
- **THEN** they follow the hour and minute format

##### Example: stay length

| seconds | Text |
| --- | --- |
| 28800 | `8 小時` |
| 27000 | `7 小時 30 分` |
| 2700 | `45 分` |
| 86400 | `24 小時` |

#### Scenario: Prices follow a level gained in the inn

- **WHEN** the listing shows `鬥士通鋪` at 700, saving the thresholds answers with the character at a higher level, and the listing requested again gives 950
- **THEN** the row of `鬥士通鋪` shows `950`

#### Scenario: A room the character cannot afford

- **WHEN** a level 6 character with 450 money opens the rooms panel and `apprentice-loft` costs 600
- **THEN** the price `600` is marked insufficient and the row can be pressed


<!-- @trace
source: inn-talk-screen
updated: 2026-12-28
code:
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/kit/PanelButton.stories.tsx
  - frontend/src/ui/kit/Panel.stories.tsx
  - frontend/src/game/innTalk.ts
  - frontend/src/ui/inn/RoomsPanel.tsx
  - frontend/src/assets/inn/lobby.webp
  - frontend/src/ui/kit/PanelButton.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/game/inn.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/innThresholds.ts
  - frontend/src/ui/inn/InnScreen.tsx
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/inn/InnScreen.css
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/inn/InnAutoRest.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/kit/Slider.tsx
  - frontend/src/ui/inn/innScreenTesting.tsx
  - frontend/src/ui/inn/RestPanel.tsx
  - frontend/src/ui/inn/InnkeeperTalk.tsx
tests:
  - frontend/src/ui/inn/InnScreen.test.tsx
  - frontend/src/ui/inn/InnAutoRest.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/kit/Panel.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/ui/kit/PanelButton.test.tsx
  - frontend/src/ui/inn/RestPanel.test.tsx
  - frontend/src/game/innTalk.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/inn.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/innThresholds.test.ts
  - frontend/src/ui/inn/RoomsPanel.test.tsx
-->

---
### Requirement: Booking confirmation

Pressing the row of a room the character can afford SHALL open a confirmation talk step and SHALL NOT send a request. The dialogue box SHALL show, above the innkeeper's line, the room name and `<effect>・<stay length>` with that room's own stay seconds, and the options `入住` with the room's price (primary kind) and `取消`. The innkeeper's line SHALL follow the stay in effect:

| Stay in effect | Line |
| --- | --- |
| none | 床已經鋪好囉，／要住下來嗎？ |
| another room | 要換過去嗎？／<that room's name>就先幫你退掉囉。 |
| the same room | 還想再住一會兒？／那就重新算時間囉。 |

Choosing `取消` SHALL close the talk step and show the rooms panel unchanged. Choosing `入住` SHALL send the booking. Pressing the background SHALL do nothing while the options are shown.

Pressing the row of a room that costs more than the character's money SHALL NOT open the confirmation and SHALL NOT send a request: the innkeeper SHALL answer at once with the not-enough-money failure of "Booking results".

#### Scenario: Confirming a first stay

- **WHEN** a character with 1,000 money and no stay presses `學徒閣樓` (經驗 ×1.10, 600, 8 hours)
- **THEN** the dialogue box shows `學徒閣樓`, `經驗 ×1.10・8 小時`, `床已經鋪好囉，／要住下來嗎？` and the options `入住` with `600` and `取消`, and no booking has been sent

#### Scenario: Confirming a change of room

- **WHEN** a stay in `鬥士通鋪` is in effect and the player presses `學徒閣樓`
- **THEN** the innkeeper says `要換過去嗎？／鬥士通鋪就先幫你退掉囉。`

#### Scenario: Confirming the same room again

- **WHEN** a stay in `鬥士通鋪` is in effect and the player presses `鬥士通鋪`
- **THEN** the innkeeper says `還想再住一會兒？／那就重新算時間囉。`

#### Scenario: Cancelling

- **WHEN** the player chooses `取消` on a booking confirmation
- **THEN** the rooms panel is shown, the money is unchanged and no booking has been sent

#### Scenario: Pressing a room that costs too much

- **WHEN** a character with 450 money presses `學徒閣樓` (600)
- **THEN** no confirmation is shown, no booking is sent, and the dialogue box shows the failure `金錢不足` with `哎呀，這間的錢／好像還差一點呢。`


<!-- @trace
source: inn-talk-screen
updated: 2026-12-28
code:
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/kit/PanelButton.stories.tsx
  - frontend/src/ui/kit/Panel.stories.tsx
  - frontend/src/game/innTalk.ts
  - frontend/src/ui/inn/RoomsPanel.tsx
  - frontend/src/assets/inn/lobby.webp
  - frontend/src/ui/kit/PanelButton.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/game/inn.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/innThresholds.ts
  - frontend/src/ui/inn/InnScreen.tsx
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/inn/InnScreen.css
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/inn/InnAutoRest.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/kit/Slider.tsx
  - frontend/src/ui/inn/innScreenTesting.tsx
  - frontend/src/ui/inn/RestPanel.tsx
  - frontend/src/ui/inn/InnkeeperTalk.tsx
tests:
  - frontend/src/ui/inn/InnScreen.test.tsx
  - frontend/src/ui/inn/InnAutoRest.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/kit/Panel.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/ui/kit/PanelButton.test.tsx
  - frontend/src/ui/inn/RestPanel.test.tsx
  - frontend/src/game/innTalk.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/inn.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/innThresholds.test.ts
  - frontend/src/ui/inn/RoomsPanel.test.tsx
-->

---
### Requirement: Booking results

A booking SHALL use the shared action waiting (see the `action-feedback` capability, "Waiting ink dots while an action is sent"); the options SHALL keep their look while waiting. Its outcome SHALL be a talk step with a result line above the innkeeper's line and no options; pressing the dialogue box or the background SHALL close it and show the rooms panel. No popup SHALL be shown.

| Outcome | Result line | Innkeeper's line |
| --- | --- | --- |
| The booking succeeded | success `入住成功` | 房間收拾好了，／好好睡一覺吧！ |
| The booking was rejected with `NOT_ENOUGH_MONEY`, or the room costs more than the character's money | failure `金錢不足` | 哎呀，這間的錢／好像還差一點呢。 |
| The booking failed otherwise | failure `沒有入住成功` | 咦，登記簿沒寫上去……／等會兒再來吧。 |

After a success the money SHALL show the amount the booking answered, the stay line SHALL show the new stay with its time counted from the start, and the booked room's row SHALL carry `入住中`. After a rejection with `NOT_ENOUGH_MONEY` the inn SHALL reload the character and show the reloaded money (see the `action-feedback` capability, "Money is reloaded after NOT_ENOUGH_MONEY"); when reloading fails the money SHALL stay as it was. After any failure the stay in effect and the rows SHALL be as they were before the booking.

#### Scenario: Booking succeeds

- **WHEN** a level 6 character with 1,000 money and no stay confirms `學徒閣樓` (600)
- **THEN** the dialogue box shows the success `入住成功` and `房間收拾好了，／好好睡一覺吧！`, and after pressing the background the rooms panel shows the stay line `學徒閣樓`, the money `400` and `入住中` on the row of `學徒閣樓`

#### Scenario: Money spent elsewhere

- **WHEN** the inn shows 1,000 money, the stored character has 500, and confirming `學徒閣樓` is rejected with `NOT_ENOUGH_MONEY`
- **THEN** the dialogue box shows the failure `金錢不足` and `哎呀，這間的錢／好像還差一點呢。`, the money shows `500`, and the stay line is unchanged

#### Scenario: Connection failure

- **WHEN** confirming a booking fails with a network error
- **THEN** the dialogue box shows the failure `沒有入住成功` and `咦，登記簿沒寫上去……／等會兒再來吧。`, no popup is shown, and after pressing the dialogue box the rooms panel is shown as before

#### Scenario: Slow booking shows the waiting ink dots

- **WHEN** the player chooses `入住` and the booking has not answered after 0.45 seconds
- **THEN** the waiting ink dots named `等待中` are shown, and the result is shown only after the answer arrives and the ink dots are removed


<!-- @trace
source: inn-talk-screen
updated: 2026-12-28
code:
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/kit/PanelButton.stories.tsx
  - frontend/src/ui/kit/Panel.stories.tsx
  - frontend/src/game/innTalk.ts
  - frontend/src/ui/inn/RoomsPanel.tsx
  - frontend/src/assets/inn/lobby.webp
  - frontend/src/ui/kit/PanelButton.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/game/inn.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/innThresholds.ts
  - frontend/src/ui/inn/InnScreen.tsx
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/inn/InnScreen.css
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/inn/InnAutoRest.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/kit/Slider.tsx
  - frontend/src/ui/inn/innScreenTesting.tsx
  - frontend/src/ui/inn/RestPanel.tsx
  - frontend/src/ui/inn/InnkeeperTalk.tsx
tests:
  - frontend/src/ui/inn/InnScreen.test.tsx
  - frontend/src/ui/inn/InnAutoRest.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/kit/Panel.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/ui/kit/PanelButton.test.tsx
  - frontend/src/ui/inn/RestPanel.test.tsx
  - frontend/src/game/innTalk.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/inn.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/innThresholds.test.ts
  - frontend/src/ui/inn/RoomsPanel.test.tsx
-->

---
### Requirement: Automatic rest panel

The automatic rest panel SHALL be titled `自動住宿` and SHALL show one row for HP and one for SP: the tag `HP` or `SP`, the word `低於`, a slider from 0 to 100 in steps of 5 with − and ＋ beside it, and the value as `N%`. At the left end the value SHALL read `略過`, the slider SHALL be drawn in its off look and − SHALL be disabled; ＋ SHALL be disabled at 100. A saved threshold of −1 and a saved threshold of 0 SHALL both be shown at the left end as `略過`. A saved threshold that is not a multiple of 5 SHALL be shown as it is until the player changes it; − and ＋ SHALL then move it to the neighbouring multiple of 5.

Changing a value SHALL NOT send a request. Below the rows the panel SHALL show the button `確認`: it SHALL be disabled while both values equal the saved ones, where the left end equals a saved −1 and a saved 0 alike. Pressing `確認` SHALL send one settings update with both thresholds, sending −1 for a value at the left end, using the shared action waiting. While the update is waiting for its answer the thresholds SHALL NOT change, by pointer or by keyboard. Leaving the panel without pressing `確認` SHALL discard the changes: the panel opened again SHALL show the saved values.

The outcome of saving SHALL be a talk step with a result line and no options; pressing the dialogue box or the background SHALL close it and show the automatic rest panel:

| Outcome | Result line | Innkeeper's line | Panel afterwards |
| --- | --- | --- | --- |
| Saved | success `設定好了` | 好，我記下來了。／累了就進來躺一下吧。 | the saved values, `確認` disabled |
| Saving failed | failure `沒有存成功` | 剛剛那個沒記下來，／再試一次好嗎？ | the values the player set, `確認` enabled |

#### Scenario: Stepping a threshold

- **WHEN** − or ＋ is pressed
- **THEN** the value moves as in the example and no request is sent

##### Example: threshold steps

| Value | ＋ | − |
| --- | --- | --- |
| 略過 (saved −1) | 5% | disabled |
| 略過 (saved 0) | 5% | disabled |
| 5% | 10% | 略過 |
| 33% | 35% | 30% |
| 35% | 40% | 30% |
| 100% | disabled | 95% |

#### Scenario: Confirm is disabled until something changes

- **WHEN** the saved thresholds are HP 33 and SP −1 and the panel is opened
- **THEN** HP reads `33%`, SP reads `略過` and `確認` is disabled

#### Scenario: Skip and zero count as the same value

- **WHEN** the saved SP threshold is 0, the player presses SP ＋ and then SP −
- **THEN** SP reads `略過` and `確認` is disabled

#### Scenario: Saving sends both thresholds once

- **WHEN** the saved thresholds are HP 15 and SP 0, the player presses HP ＋ three times and then `確認`
- **THEN** no request was sent before `確認`, and one settings update is sent with the HP threshold 30 and the SP threshold −1

#### Scenario: Saved

- **WHEN** saving HP 30 succeeds
- **THEN** the dialogue box shows the success `設定好了` and `好，我記下來了。／累了就進來躺一下吧。`, and after pressing the background the panel shows HP `30%` with `確認` disabled

#### Scenario: Saving fails

- **WHEN** the saved HP threshold is 15, the player sets it to 20, presses `確認` and saving fails
- **THEN** the dialogue box shows the failure `沒有存成功` and `剛剛那個沒記下來，／再試一次好嗎？`, and after pressing the dialogue box HP still reads `20%` and `確認` is enabled

#### Scenario: No edits while saving

- **WHEN** the player presses `確認` with HP at 30, and before the answer arrives presses the right arrow key on the HP slider
- **THEN** HP still reads `30%`, and after the save succeeds the panel shows HP `30%` with `確認` disabled

#### Scenario: Leaving without confirming

- **WHEN** the saved HP threshold is 15, the player sets it to 40, presses the back control and opens `自動住宿` again
- **THEN** HP reads `15%` and no settings update has been sent

<!-- @trace
source: inn-talk-screen
updated: 2026-12-28
code:
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/kit/PanelButton.stories.tsx
  - frontend/src/ui/kit/Panel.stories.tsx
  - frontend/src/game/innTalk.ts
  - frontend/src/ui/inn/RoomsPanel.tsx
  - frontend/src/assets/inn/lobby.webp
  - frontend/src/ui/kit/PanelButton.tsx
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/game/inn.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/innThresholds.ts
  - frontend/src/ui/inn/InnScreen.tsx
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/inn/InnScreen.css
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/inn/InnAutoRest.tsx
  - frontend/src/ui/theme.css
  - frontend/src/ui/kit/Slider.tsx
  - frontend/src/ui/inn/innScreenTesting.tsx
  - frontend/src/ui/inn/RestPanel.tsx
  - frontend/src/ui/inn/InnkeeperTalk.tsx
tests:
  - frontend/src/ui/inn/InnScreen.test.tsx
  - frontend/src/ui/inn/InnAutoRest.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/kit/Panel.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/ui/kit/PanelButton.test.tsx
  - frontend/src/ui/inn/RestPanel.test.tsx
  - frontend/src/game/innTalk.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/inn.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/innThresholds.test.ts
  - frontend/src/ui/inn/RoomsPanel.test.tsx
-->