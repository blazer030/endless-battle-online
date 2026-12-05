## ADDED Requirements

### Requirement: Shared load failure popup

When loading the data a screen, a page or a sheet needs fails, the screen SHALL show the load failure popup instead of any failure layout of its own: the frame, red wax seal and red text of the failure popup (see "Shared failure popup") with the text `讀取失敗`, and two light buttons side by side, each 120 pixels wide (see "Popup button colours"). The right button SHALL read `再試一次`; pressing it SHALL close the popup and send the failed load again, and when that load fails the popup SHALL be shown again. The left button SHALL read `回城鎮` when the failed load is the one a screen makes on opening, and pressing it SHALL leave the screen for the town the same way the screen's own back control does; it SHALL read `關閉` when the failed load belongs to a page or sheet opened inside a screen, and pressing it SHALL close the popup and return to where that page or sheet was opened from. Pressing outside the popup SHALL NOT close it. While the popup is shown, and after `再試一次` until the load answers, what lies behind it SHALL look the way it does while loading. The text SHALL be the same for every screen and every cause; no NPC SHALL speak a line for a load failure, and an NPC speech bubble SHALL be hidden while the popup is shown.

| Screen | Failed load | Left button | Left button leads to |
| --- | --- | --- | --- |
| inn | opening the inn | 回城鎮 | town |
| companions | pets or mercenaries at the entrance | 回城鎮 | town |
| companions | pets on the stable page | 關閉 | the entrance |
| companions | mercenaries on the hall page | 關閉 | the entrance |
| companions | place list of the deploy sheet | 關閉 | the hall page with the deploy sheet closed |
| honour | the honour listing | 回城鎮 | town |
| missions | the mission board | 回城鎮 | town |
| character | any of the opening requests | 回城鎮 | town |
| bag | inventory or character | 回城鎮 | town |
| shop | character or inventory | 回城鎮 | town |
| shop | a shop's goods | 關閉 | the shop list |
| forge | character, inventory or recipe list | 回城鎮 | town |
| adventure | the world list of the map | 關閉 | the adventure screen with the map closed |

#### Scenario: Retry succeeds

- **WHEN** the bag screen's inventory request fails, the player presses `再試一次` and the second load succeeds
- **THEN** the popup closes, the bag shows its loading look until the answer arrives, and then the bag is shown

#### Scenario: Retry fails again

- **WHEN** the player presses `再試一次` and the load fails again
- **THEN** the popup is shown again with `讀取失敗`

#### Scenario: Leaving for the town

- **WHEN** the inn fails to load and the player presses `回城鎮`
- **THEN** the town is shown

#### Scenario: Closing a failed part

- **WHEN** a shop's goods fail to load and the player presses `關閉`
- **THEN** the popup closes and the shop list is shown

#### Scenario: The speech bubble is hidden under the popup

- **WHEN** the forge fails to load
- **THEN** the load failure popup is shown and the smith's speech bubble is not shown

#### Scenario: Pressing outside does nothing

- **WHEN** the load failure popup is shown and the player presses outside it
- **THEN** the popup stays

## MODIFIED Requirements

### Requirement: Loading and failures are announced

On the inn, companions, honour, missions, character, bag, shop and forge screens, an NPC line marked failed SHALL be announced as an alert (`role="alert"`) and other NPC lines SHALL stay polite status messages; a load failure SHALL be announced by the load failure popup, an alert dialog (`role="alertdialog"`) named `讀取失敗`, and SHALL NOT also be announced by a line in the page. While a screen, a shop's goods or a page is loading, it SHALL expose exactly one status (`role="status"`) named `讀取中`, which is not visible and is removed when loading ends.

#### Scenario: Loading is announced

- **WHEN** the bag screen is opened and the inventory has not arrived
- **THEN** one status named `讀取中` exists, and it is gone once the bag is shown

#### Scenario: A failed keeper line is an alert

- **WHEN** Mira says a line marked failed
- **THEN** the line is exposed with `role="alert"`

#### Scenario: A load failure is announced by the popup

- **WHEN** the bag screen's inventory request fails
- **THEN** one alert dialog named `讀取失敗` exists and the page holds no other alert
