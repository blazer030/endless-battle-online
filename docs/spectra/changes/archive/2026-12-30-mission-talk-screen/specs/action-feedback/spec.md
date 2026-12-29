## MODIFIED Requirements

### Requirement: Shared load failure popup

When loading the data a screen, a page or a sheet needs fails on any screen but the forge, the inn, the bag, the companions screen, the honour screen, the missions screen and the character screen, the screen SHALL show the load failure popup instead of any failure layout of its own: the frame, red wax seal and red text of the failure popup (see "Shared failure popup") with the text `讀取失敗`, and two light buttons side by side, each 120 pixels wide (see "Popup button colours"). The right button SHALL read `再試一次`; pressing it SHALL close the popup and send the failed load again, and when that load fails the popup SHALL be shown again. The left button SHALL read `回城鎮` when the failed load is the one a screen makes on opening, and pressing it SHALL leave the screen for the town the same way the screen's own back control does; it SHALL read `關閉` when the failed load belongs to a page or sheet opened inside a screen, and pressing it SHALL close the popup and return to where that page or sheet was opened from. Pressing outside the popup SHALL NOT close it. While the popup is shown, and after `再試一次` until the load answers, what lies behind it SHALL look the way it does while loading. The text SHALL be the same for every screen and every cause; no NPC SHALL speak a line for a load failure, and an NPC speech bubble SHALL be hidden while the popup is shown. The forge screen SHALL NOT show this popup; its load failure is spoken by the smith (see the `forge-screen` capability, "Loading the forge screen"). The inn screen SHALL NOT show it either; its load failure is spoken by the innkeeper (see the `inn-screen` capability, "Inn load failure"). The shop screen SHALL show it only when the character or the inventory fails to load; a failed load of a shop's goods is spoken by the shopkeeper (see the `shop-screen` capability, "Loading the shop screen"). The bag screen SHALL NOT show it; its load failure is spoken by the player's character (see the `bag-screen` capability, "Loading the bag screen"). The companions screen SHALL NOT show it; its load failures are spoken by its keepers (see the `companions-screen` capability, "Keepers speak load failures"). The honour screen SHALL NOT show it; its load failure is spoken by Lise (see the `honour-screen` capability, "Loading the honour screen"). The missions screen SHALL NOT show it; its load failure is spoken by Lise (see the `missions-screen` capability, "Loading the missions screen"). The character screen SHALL NOT show it; its load failure is spoken by the player's character (see the `character-screen` capability, "Loading and load failure"); its stat detail page, which is reachable only with the `debug` parameter, is the one exception and SHALL show this popup with `關閉` when its breakdown fails to load.

| Screen | Failed load | Left button | Left button leads to |
| --- | --- | --- | --- |
| shop | character or inventory | 回城鎮 | town |
| character | the breakdown of the stat detail page | 關閉 | the abilities page |
| adventure | the world list of the map | 關閉 | the adventure screen with the map closed |

#### Scenario: Retry succeeds

- **WHEN** the shop's character request fails, the player presses `再試一次` and the second load succeeds
- **THEN** the popup closes and the shop is shown once the answer arrives

#### Scenario: Retry fails again

- **WHEN** the player presses `再試一次` and the load fails again
- **THEN** the popup is shown again with `讀取失敗`

#### Scenario: Leaving for the town

- **WHEN** the shop's character request fails and the player presses `回城鎮`
- **THEN** the town is shown

#### Scenario: Closing a failed part

- **WHEN** the world list fails to load on the adventure screen's map and the player presses `關閉`
- **THEN** the popup closes and the adventure screen is shown with the map closed

#### Scenario: The honour screen does not use the popup

- **WHEN** the honour data fails to load
- **THEN** no load failure popup is shown and Lise speaks the load failure

#### Scenario: Pressing outside does nothing

- **WHEN** the load failure popup is shown and the player presses outside it
- **THEN** the popup stays

#### Scenario: The missions screen does not use the popup

- **WHEN** the mission board fails to load
- **THEN** no load failure popup is shown and Lise speaks the load failure

### Requirement: Loading and failures are announced

On the inn, companions, honour, missions, character, bag, shop and forge screens, an NPC line marked failed SHALL be announced as an alert (`role="alert"`) and other NPC lines SHALL stay polite status messages; on every one of these screens but the forge, the inn, the bag, the companions screen, the honour screen, the missions screen and the character screen a load failure SHALL be announced by the load failure popup, an alert dialog (`role="alertdialog"`) named `讀取失敗`, and SHALL NOT also be announced by a line in the page. On the forge, inn, bag, companions, honour, missions and character screens a failure result of the dialogue box, a load failure included, SHALL be announced as an alert (`role="alert"`) and no alert dialog SHALL be shown, except on the character screen's stat detail page, whose failed load is announced by the load failure popup. On the shop screen a failure result of the dialogue box SHALL be announced the same way, the failed load of a shop's goods included, while a failed load of the character or the inventory SHALL be announced by the load failure popup. While a screen, a shop's goods or a page is loading, it SHALL expose exactly one status (`role="status"`) named `讀取中`, which is not visible and is removed when loading ends.

#### Scenario: Loading is announced

- **WHEN** the bag screen is opened and the inventory has not arrived
- **THEN** one status named `讀取中` exists, and it is gone once the inventory and the character have arrived

#### Scenario: A failed keeper line is an alert

- **WHEN** Mira says a line marked failed
- **THEN** the line is exposed with `role="alert"`

#### Scenario: A load failure is announced by the popup

- **WHEN** the shop screen's character request fails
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

#### Scenario: A missions load failure is announced by the dialogue box

- **WHEN** the mission board request fails
- **THEN** one alert holding `讀取失敗` exists and no alert dialog is shown

### Requirement: Popup papers

On the new-design screens every popup and system note SHALL be drawn on one of two straight-edged papers, chosen by what the popup tells the player:

| Paper | Used for |
| ----- | -------- |
| Certificate paper (single line frame with gold corner flourishes) | Popups that report a success or a gain: the level-up popup (升級) and the 離開期間 summary. |
| Formal paper (double line frame, no flourishes) | Every other popup: action failures, the shared load failure popup, confirmations, the title screen's load failure note, and the character creation answer box. |

A popup that reports a failure SHALL NOT use the certificate paper. A new popup SHALL use the certificate paper only when it reports a success or a gain, and the formal paper otherwise. The formal paper SHALL be the default of the shared popup.

Both popup papers SHALL be opaque, straight-edged and drawn as a nine-slice frame over a sheet colour that fills the whole box, so that no seam shows between the slices at any stage scale, including a stage scaled up to 1.1 times. The corner flourishes of the certificate paper SHALL NOT be covered by the popup's title, seal or buttons.

#### Scenario: A success popup

- **WHEN** the character gains a level and the 升級 popup is shown
- **THEN** the popup is on the certificate paper

#### Scenario: A confirmation

- **WHEN** a confirmation popup is shown
- **THEN** the popup is on the formal paper

#### Scenario: A failure never gets the flourishes

- **WHEN** an action fails or a load fails on any new-design screen
- **THEN** the popup is on the formal paper
