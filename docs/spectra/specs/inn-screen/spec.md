# inn-screen Specification

## Purpose

The inn screen is the first redesigned facility page, opened from the town's market: the innkeeper Marsha in the lobby and a counter where the player buys room bonuses and adjusts the automatic rest thresholds. Feedback and errors are spoken by the innkeeper rather than shown as system messages.

## Requirements

### Requirement: Enter and leave the inn from the market

Clicking "旅館" in the town's market SHALL open the inn screen with a circular reveal of 0.55 seconds centred on the stage point (195 − 81k, 300k + 19), where k is the stage height / 844. The inn's back button "市集" SHALL close it with the reverse reveal toward the same point and SHALL show the town at the market segment with the character as last confirmed in the inn. The inn screen SHALL make no adventure requests.

#### Scenario: Reveal origin follows the stage height

- **WHEN** the inn opens on stages of different heights
- **THEN** the reveal is centred on the market's inn sign

##### Example: reveal origin

| Stage height | Origin |
| --- | --- |
| 624 | (135, 241) |
| 780 | (120, 296) |

#### Scenario: Back returns to the market

- **WHEN** the player books a room in the inn and presses "市集"
- **THEN** the town shows the market segment and the money after the booking

#### Scenario: No adventure requests in the inn

- **WHEN** the inn stays open for several polling intervals
- **THEN** no adventure advance request is made

---
### Requirement: Inn layout follows the stage height

The counter SHALL start at pt = 250 − (844 − H) × 0.4 for stage height H, the lobby SHALL be pt + 40 tall, the innkeeper portrait SHALL stay 420 tall at top 30 without scaling, and the room list or the automatic rest panel SHALL fill the counter's remaining height and scroll inside it; the page itself SHALL NOT scroll.

#### Scenario: Counter top for stage heights

- **WHEN** the inn is shown on stages of different heights
- **THEN** the counter starts at pt

##### Example: counter top

| Stage height | pt |
| --- | --- |
| 624 | 162 |
| 683 | 186 |
| 720 | 200 |
| 780 | 224 |

---
### Requirement: Current stay banner

The counter SHALL show the stay in effect as a banner with the room badge, the room name, the effect as `<kind name> ×<multiplier>` with two decimals, `剩 <remaining>` in the same remaining time format as the town's bonus row (`HH:MM` from one hour up, `MM:SS` below one hour, counted from the stay's start when the local clock is earlier than it) and a remaining bar of (end − now) / (end − start), recalculated every second; when no stay is in effect it SHALL show `目前沒有住宿加成`. When the stay ends while the inn is open the banner SHALL change to `目前沒有住宿加成`.

#### Scenario: Banner for an active stay

- **WHEN** a stay in `apprentice-loft` (Experience ×1.10) runs from 08:00 to 16:00 and it is 08:01
- **THEN** the banner shows `學徒閣樓`, `經驗 ×1.10` and `剩 07:59`

#### Scenario: Banner counts seconds under an hour

- **WHEN** a stay has 10 minutes left and one second passes
- **THEN** the banner changes from `剩 10:00` to `剩 09:59`

---
### Requirement: Room cards

The "客房" tab SHALL list every room as a card with the room background, the room badge, the name, the effect, the stay length and the price with thousands separators; the room of the stay in effect SHALL carry the badge `入住中`. Room badges and backgrounds SHALL come from the content images `room-badges/<room id>` and `room-backgrounds/<room id>`, falling back to each category's placeholder. The stay length SHALL be written from `seconds`: whole hours as `H 小時`, less than an hour as `M 分`, otherwise `H 小時 M 分`, where M is the remaining minutes rounded.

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

---
### Requirement: Room detail and booking

Clicking a room card SHALL slide up a detail sheet with the badge, name, effect, cost and a seal button "入住"; clicking outside the sheet or its close button SHALL close it. When a different room is in effect the sheet SHALL show `會取代目前的<room name>（<effect>，剩 <remaining>）`; when the same room is in effect it SHALL show `正在住這間，剩 <remaining>`, both in that remaining time format. When the money is less than the cost, the cost SHALL be marked as insufficient and the seal SHALL be disabled. Pressing the seal SHALL send the booking with the shared waiting ink dots (see the `action-feedback` capability): the stage blocks every click at once and the ink dots appear when the answer takes longer than 0.45 seconds; the seal SHALL keep its look while waiting. A successful booking SHALL, after the waiting layer is removed, replace the banner with the booked stay, update the money, close the sheet and report the new character to the game screen.

#### Scenario: Booking succeeds

- **WHEN** a level 6 character with 1,000 money and no stay books `apprentice-loft`
- **THEN** the banner shows `學徒閣樓`, the money shows `400`, the sheet closes and the innkeeper says `學徒閣樓收拾好了，好好睡一覺吧！`

#### Scenario: Slow booking shows the waiting ink dots

- **WHEN** the player presses "入住" and the booking has not answered after 0.45 seconds
- **THEN** the waiting ink dots named `等待中` are shown, and the sheet closes and the innkeeper speaks only after the answer arrives and the ink dots are removed

#### Scenario: Not enough money in the sheet

- **WHEN** a level 6 character with 500 money opens `apprentice-loft` (600)
- **THEN** the cost is marked insufficient and the seal "入住" is disabled

#### Scenario: Replacing another room

- **WHEN** a stay in `fighters-bunk` has 1:42 left and the player opens `apprentice-loft`
- **THEN** the sheet shows `會取代目前的鬥士通鋪（物攻 ×1.05，剩 01:42）`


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
### Requirement: Innkeeper lines

The innkeeper's speech bubble SHALL show one line chosen from the latest event, and SHALL return to the greeting at the next action (opening a room, stepping a threshold, retrying, switching tabs).

#### Scenario: Line for each situation

- **WHEN** the inn shows the innkeeper's line
- **THEN** the line matches the situation

##### Example: innkeeper lines

| Situation | Line |
| --- | --- |
| No event, no stay | 歡迎光臨暖爐亭！今晚想住哪一間？ |
| No event, a stay in effect | 房間還幫你留著呢。要換一間，還是續住？ |
| Booked `學徒閣樓` | 學徒閣樓收拾好了，好好睡一覺吧！ |
| Booking rejected with `NOT_ENOUGH_MONEY` | 哎呀，這間的錢好像還差一點呢。 |
| Booking failed otherwise | 咦，登記簿沒寫上去……等會兒再來吧。 |
| Saving a threshold failed | 剛剛那個沒記下來，再調一次好嗎？ |


<!-- @trace
source: load-failure-popup
updated: 2026-12-05
code:
  - docs/art/prompts/demo/AssetsJArt.md
  - docs/art/prompts/demo/AssetsJSpare.md
  - docs/art/prompts/demo/AssetsJ.md
-->

---
### Requirement: Booking failures

When a booking is rejected with reason `NOT_ENOUGH_MONEY`, the inn SHALL reload the character, show the reloaded money and keep the detail sheet open; when reloading fails the money SHALL stay as it was. When a booking fails for any other reason the detail sheet SHALL stay open with the seal enabled. No system message box SHALL be shown.

#### Scenario: Money spent elsewhere

- **WHEN** the inn shows 1,000 money, the stored character has 500, and booking `apprentice-loft` is rejected with `NOT_ENOUGH_MONEY`
- **THEN** the money shows `500`, the sheet stays open with the seal disabled, and the innkeeper says `哎呀，這間的錢好像還差一點呢。`

#### Scenario: Connection failure

- **WHEN** booking fails with a network error
- **THEN** the sheet stays open with the seal enabled and the innkeeper says `咦，登記簿沒寫上去……等會兒再來吧。`

---
### Requirement: Automatic rest thresholds

The "自動住宿" tab SHALL show the HP and SP rest thresholds with a gauge, the value as `N%` or `略過` for −1, and − and ＋ buttons that step the value; ＋ SHALL be disabled at 100 and − SHALL be disabled at 略過. The displayed value SHALL change at once; `InnThresholdSaveDelayMilliseconds` after the last step the inn SHALL save the character's adventure settings with the two thresholds replaced, and leaving the inn SHALL save a pending change at once. When saving fails both thresholds SHALL return to the last saved values and the innkeeper SHALL say the threshold failure line.

#### Scenario: Stepping a threshold

- **WHEN** − or ＋ is pressed
- **THEN** the value steps to the neighbouring multiple of 5, with −1 for 略過

##### Example: threshold steps

| Value | ＋ | − |
| --- | --- | --- |
| −1 | 0 | disabled |
| 0 | 5 | −1 |
| 33 | 35 | 30 |
| 35 | 40 | 30 |
| 100 | disabled | 95 |

#### Scenario: Several steps save once

- **WHEN** the player presses HP ＋ three times within the save delay starting from 15
- **THEN** one settings update is sent with the HP threshold 30

#### Scenario: Saving fails

- **WHEN** the saved HP threshold is 15, the player steps it to 20 and saving fails
- **THEN** the HP threshold shows `15%` again and the innkeeper says `剛剛那個沒記下來，再調一次好嗎？`

---
### Requirement: Rest fee display

The "自動住宿" tab SHALL show the rest fee for the character's level: `免費` when the inn's `restFee` is 0, otherwise the fee with thousands separators followed by ` 起`, next to `Lv N`.

#### Scenario: Rest fee text

- **WHEN** the inn reports a rest fee
- **THEN** the text follows the fee

##### Example: rest fee text

| Level | restFee | Text |
| --- | --- | --- |
| 6 | 0 | 免費 |
| 120 | 1200 | 1,200 起 |

---
### Requirement: Inn load failure

When loading the inn fails, the inn SHALL show the load failure popup with `回城鎮` (see the `action-feedback` capability, "Shared load failure popup"); behind it the counter SHALL look as it does while loading, and the innkeeper SHALL NOT say a line for the failure. Pressing `再試一次` SHALL load the inn again and show the rooms when it succeeds.

#### Scenario: Retry after a failed load

- **WHEN** loading the inn fails once and the player presses `再試一次`
- **THEN** the inn loads again and the six room cards are shown

<!-- @trace
source: load-failure-popup
updated: 2026-12-05
code:
  - docs/art/prompts/demo/AssetsJArt.md
  - docs/art/prompts/demo/AssetsJSpare.md
  - docs/art/prompts/demo/AssetsJ.md
-->