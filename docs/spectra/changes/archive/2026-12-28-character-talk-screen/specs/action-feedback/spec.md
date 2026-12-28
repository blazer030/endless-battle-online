## MODIFIED Requirements

### Requirement: Shared failure popup

When a player action fails on any screen but the forge, the inn, the shop, the bag and the character screen, the screen SHALL show the failure popup: a frame on the formal paper (see "Popup papers"), a red wax seal with a white "！", one line of red text and a light "確定" button 150 pixels wide (see "Popup button colours"). The text SHALL be `連線失敗` when the request did not reach the server or the server answered without reason codes the screen knows, and otherwise the screen's own text for the first reason code it knows; the texts of other reason codes SHALL NOT be joined to it. The popup SHALL fade in while scaling from 0.92 to 1 over 0.22 seconds and fade out over 0.15 seconds. Pressing "確定" or anywhere outside the popup SHALL close it, and the screen SHALL keep the state it had before the action. The forge screen SHALL NOT show the failure popup; its failures are spoken by the smith (see the `forge-screen` capability, "Waiting and failures"). The inn screen SHALL NOT show it either; its failures are spoken by the innkeeper (see the `inn-screen` capability, "Booking results" and "Automatic rest panel"). The shop screen SHALL NOT show it either; a failed purchase is spoken by the shopkeeper (see the `shop-screen` capability, "Purchase results"). The bag screen SHALL NOT show it either; a failed action is spoken by the player's character (see the `bag-screen` capability, "Action results"). The character screen SHALL NOT show it either; a failed learning is spoken by the player's character (see the `character-screen` capability, "Learning from the skills page").

#### Scenario: Connection failure

- **WHEN** an action's request fails without reaching the server
- **THEN** the failure popup shows `連線失敗`

#### Scenario: Server rejection

- **WHEN** an action's request fails with reason codes the screen knows
- **THEN** the failure popup shows the screen's text for the first known reason

#### Scenario: Several or unknown reasons

- **WHEN** an action is rejected with an unknown code followed by `BAG_FULL` and `NOT_ENOUGH_MONEY`, and another with only an unknown code
- **THEN** the first popup shows only `背包已滿` and the second shows `連線失敗`

#### Scenario: Closing the popup

- **WHEN** the player presses outside the failure popup
- **THEN** the popup closes and the screen is unchanged

#### Scenario: The forge does not use the popup

- **WHEN** a forge action is rejected
- **THEN** no failure popup is shown and the smith's dialogue box shows the failure

#### Scenario: The inn does not use the popup

- **WHEN** an inn booking is rejected
- **THEN** no failure popup is shown and the innkeeper's dialogue box shows the failure

#### Scenario: The shop does not use the popup

- **WHEN** a purchase is rejected
- **THEN** no failure popup is shown and the shopkeeper's dialogue box shows the failure

#### Scenario: The bag does not use the popup

- **WHEN** a bag action is rejected
- **THEN** no failure popup is shown and the character's dialogue box shows the failure

---

#### Scenario: The character screen does not use the popup

- **WHEN** learning a skill is rejected
- **THEN** no failure popup is shown and the character's dialogue box shows the failure


### Requirement: Loading and failures are announced

On the inn, companions, honour, missions, character, bag, shop and forge screens, an NPC line marked failed SHALL be announced as an alert (`role="alert"`) and other NPC lines SHALL stay polite status messages; on every one of these screens but the forge, the inn, the bag, the honour screen and the character screen a load failure SHALL be announced by the load failure popup, an alert dialog (`role="alertdialog"`) named `讀取失敗`, and SHALL NOT also be announced by a line in the page. On the forge, inn, bag, honour and character screens a failure result of the dialogue box, a load failure included, SHALL be announced as an alert (`role="alert"`) and no alert dialog SHALL be shown, except on the character screen's stat detail page, whose failed load is announced by the load failure popup. On the shop screen a failure result of the dialogue box SHALL be announced the same way, the failed load of a shop's goods included, while a failed load of the character or the inventory SHALL be announced by the load failure popup. While a screen, a shop's goods or a page is loading, it SHALL expose exactly one status (`role="status"`) named `讀取中`, which is not visible and is removed when loading ends.

#### Scenario: Loading is announced

- **WHEN** the bag screen is opened and the inventory has not arrived
- **THEN** one status named `讀取中` exists, and it is gone once the inventory and the character have arrived

#### Scenario: A failed keeper line is an alert

- **WHEN** Mira says a line marked failed
- **THEN** the line is exposed with `role="alert"`

#### Scenario: A load failure is announced by the popup

- **WHEN** the mission board request fails
- **THEN** one alert dialog named `讀取失敗` exists and the page holds no other alert

#### Scenario: A forge load failure is announced by the dialogue box

- **WHEN** the forge screen's inventory request fails
- **THEN** one alert holding `讀取失敗` exists and no alert dialog is shown

#### Scenario: An inn load failure is announced by the dialogue box

- **WHEN** the inn listing request fails
- **THEN** one alert holding `讀取失敗` exists and no alert dialog is shown

#### Scenario: A failed load of a shop's goods is announced by the dialogue box

- **WHEN** a shop's goods request fails
- **THEN** one alert holding `讀取失敗` exists and no alert dialog is shown

#### Scenario: A bag load failure is announced by the dialogue box

- **WHEN** the bag screen's inventory request fails
- **THEN** one alert holding `讀取失敗` exists and no alert dialog is shown

---

#### Scenario: An honour load failure is announced by the dialogue box

- **WHEN** the honour listing request fails
- **THEN** one alert holding `讀取失敗` exists and no alert dialog is shown

#### Scenario: A character screen load failure is announced by the dialogue box

- **WHEN** one of the character screen's opening requests fails
- **THEN** one alert holding `讀取失敗` exists and no alert dialog is shown


### Requirement: Shared load failure popup

When loading the data a screen, a page or a sheet needs fails on any screen but the forge, the inn, the bag, the honour screen and the character screen, the screen SHALL show the load failure popup instead of any failure layout of its own: the frame, red wax seal and red text of the failure popup (see "Shared failure popup") with the text `讀取失敗`, and two light buttons side by side, each 120 pixels wide (see "Popup button colours"). The right button SHALL read `再試一次`; pressing it SHALL close the popup and send the failed load again, and when that load fails the popup SHALL be shown again. The left button SHALL read `回城鎮` when the failed load is the one a screen makes on opening, and pressing it SHALL leave the screen for the town the same way the screen's own back control does; it SHALL read `關閉` when the failed load belongs to a page or sheet opened inside a screen, and pressing it SHALL close the popup and return to where that page or sheet was opened from. Pressing outside the popup SHALL NOT close it. While the popup is shown, and after `再試一次` until the load answers, what lies behind it SHALL look the way it does while loading. The text SHALL be the same for every screen and every cause; no NPC SHALL speak a line for a load failure, and an NPC speech bubble SHALL be hidden while the popup is shown. The forge screen SHALL NOT show this popup; its load failure is spoken by the smith (see the `forge-screen` capability, "Loading the forge screen"). The inn screen SHALL NOT show it either; its load failure is spoken by the innkeeper (see the `inn-screen` capability, "Inn load failure"). The shop screen SHALL show it only when the character or the inventory fails to load; a failed load of a shop's goods is spoken by the shopkeeper (see the `shop-screen` capability, "Loading the shop screen"). The bag screen SHALL NOT show it; its load failure is spoken by the player's character (see the `bag-screen` capability, "Loading the bag screen"). The honour screen SHALL NOT show it; its load failure is spoken by Lise (see the `honour-screen` capability, "Loading the honour screen"). The character screen SHALL NOT show it; its load failure is spoken by the player's character (see the `character-screen` capability, "Loading and load failure"); its stat detail page, which is reachable only with the `debug` parameter, is the one exception and SHALL show this popup with `關閉` when its breakdown fails to load.

| Screen | Failed load | Left button | Left button leads to |
| --- | --- | --- | --- |
| companions | pets or mercenaries at the entrance | 回城鎮 | town |
| companions | pets on the stable page | 關閉 | the entrance |
| companions | mercenaries on the hall page | 關閉 | the entrance; the honour screen when the hall was opened by the honour screen's `去派遣` |
| companions | place list of the deploy sheet | 關閉 | the hall page with the deploy sheet closed |
| missions | the mission board | 回城鎮 | town |
| shop | character or inventory | 回城鎮 | town |
| character | the breakdown of the stat detail page | 關閉 | the abilities page |
| adventure | the world list of the map | 關閉 | the adventure screen with the map closed |

#### Scenario: Retry succeeds

- **WHEN** the mission board request fails, the player presses `再試一次` and the second load succeeds
- **THEN** the popup closes and the mission board is shown once the answer arrives

#### Scenario: Retry fails again

- **WHEN** the player presses `再試一次` and the load fails again
- **THEN** the popup is shown again with `讀取失敗`

#### Scenario: Leaving for the town

- **WHEN** the mission board fails to load and the player presses `回城鎮`
- **THEN** the town is shown

#### Scenario: Closing a failed part

- **WHEN** the pets fail to load on the companions' stable page and the player presses `關閉`
- **THEN** the popup closes and the companions entrance is shown

#### Scenario: The honour screen does not use the popup

- **WHEN** the honour data fails to load
- **THEN** no load failure popup is shown and Lise speaks the load failure

#### Scenario: Pressing outside does nothing

- **WHEN** the load failure popup is shown and the player presses outside it
- **THEN** the popup stays

---

#### Scenario: The character screen does not use the popup

- **WHEN** one of the character screen's opening requests fails
- **THEN** no load failure popup is shown and the character speaks the load failure


### Requirement: Popup button colours

On the new-design screens, a popup button that changes the game state (for example 確定餵食) SHALL be red: `--seal-red` background and `--paper` text. A button that only closes, goes back or acknowledges (確定, 取消, 關閉) SHALL be light: `--paper` background, `--ink` text and a thin `--umber` border. The failure popup and a result popup with one button SHALL show a light "確定" 150 pixels wide. A popup with two buttons SHALL put the light button on the left and the single red button on the right, both the same width.

#### Scenario: Popups with one button use a light 確定

- **WHEN** the failure popup or the level-up popup opens
- **THEN** its "確定" has the light look and no red background

#### Scenario: The red button is on the right

- **WHEN** the stable's feeding confirmation opens
- **THEN** the light "取消" is on the left and the red "確定餵食" is on the right

---


### Requirement: Popup papers

On the new-design screens every popup and system note SHALL be drawn on one of two straight-edged papers, chosen by what the popup tells the player:

| Paper | Used for |
| ----- | -------- |
| Certificate paper (single line frame with gold corner flourishes) | Popups that report a success or a gain: the level-up popup (升級) and the 離開期間 summary. |
| Formal paper (double line frame, no flourishes) | Every other popup: action failures, the shared load failure popup, confirmations such as 餵寵物, the title screen's load failure note, and the character creation answer box. |

A popup that reports a failure SHALL NOT use the certificate paper. A new popup SHALL use the certificate paper only when it reports a success or a gain, and the formal paper otherwise. The formal paper SHALL be the default of the shared popup.

Papers that belong to the game world SHALL keep the torn-edge parchment and are not popups under this rule: the mission slips, notes and piles of the mission board (including a completed mission's slip), the pet detail, and the mercenary roster note and contract.

Both popup papers SHALL be opaque, straight-edged and drawn as a nine-slice frame over a sheet colour that fills the whole box, so that no seam shows between the slices at any stage scale, including a stage scaled up to 1.1 times. The corner flourishes of the certificate paper SHALL NOT be covered by the popup's title, seal or buttons.

#### Scenario: A success popup

- **WHEN** the character gains a level and the 升級 popup is shown
- **THEN** the popup is on the certificate paper

#### Scenario: A confirmation

- **WHEN** the stable's feeding confirmation is shown
- **THEN** the popup is on the formal paper

#### Scenario: A failure never gets the flourishes

- **WHEN** an action fails or a load fails on any new-design screen
- **THEN** the popup is on the formal paper

#### Scenario: A completed mission keeps its slip

- **WHEN** a mission is completed on the mission board
- **THEN** its slip stays on the torn-edge parchment with the 完 seal

---


### Requirement: Disabled controls look

On the new-design screens a disabled control SHALL be drawn at 0.45 opacity, its own text and icons included, and SHALL use the default cursor and no press feedback. Coloured controls (red seals, the red companions buttons, and coloured picture cells such as the stable's fruits) SHALL also be greyscaled at 0.85. All other controls (light buttons, text buttons, back buttons, close buttons, quantity steppers, option buttons, mode switches, list rows and check rows) SHALL NOT be greyscaled. A disabled control SHALL NOT change its background or text colour to show it is disabled. A short note telling why a control is disabled (for example "Lv 2 起") SHALL NOT be faded with it. The forge, inn, shop, bag, temple and character screens are built from UI kit components, whose disabled look is described by the `ui-kit` capability; this requirement does not apply to them.

#### Scenario: Disabled levels

- **WHEN** controls are disabled
- **THEN** they look as follows

##### Example: disabled looks

| Control | Opacity | Greyscale |
| --- | --- | --- |
| stable fruit | 0.45 | 0.85 |
| companions red button | 0.45 | 0.85 |
| a light popup button | 0.45 | none |

---
