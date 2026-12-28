## MODIFIED Requirements

### Requirement: Shared load failure popup

When loading the data a screen, a page or a sheet needs fails on any screen but the forge, the inn, the bag and the honour screen, the screen SHALL show the load failure popup instead of any failure layout of its own: the frame, red wax seal and red text of the failure popup (see "Shared failure popup") with the text `讀取失敗`, and two light buttons side by side, each 120 pixels wide (see "Popup button colours"). The right button SHALL read `再試一次`; pressing it SHALL close the popup and send the failed load again, and when that load fails the popup SHALL be shown again. The left button SHALL read `回城鎮` when the failed load is the one a screen makes on opening, and pressing it SHALL leave the screen for the town the same way the screen's own back control does; it SHALL read `關閉` when the failed load belongs to a page or sheet opened inside a screen, and pressing it SHALL close the popup and return to where that page or sheet was opened from. Pressing outside the popup SHALL NOT close it. While the popup is shown, and after `再試一次` until the load answers, what lies behind it SHALL look the way it does while loading. The text SHALL be the same for every screen and every cause; no NPC SHALL speak a line for a load failure, and an NPC speech bubble SHALL be hidden while the popup is shown. The forge screen SHALL NOT show this popup; its load failure is spoken by the smith (see the `forge-screen` capability, "Loading the forge screen"). The inn screen SHALL NOT show it either; its load failure is spoken by the innkeeper (see the `inn-screen` capability, "Inn load failure"). The shop screen SHALL show it only when the character or the inventory fails to load; a failed load of a shop's goods is spoken by the shopkeeper (see the `shop-screen` capability, "Loading the shop screen"). The bag screen SHALL NOT show it; its load failure is spoken by the player's character (see the `bag-screen` capability, "Loading the bag screen"). The honour screen SHALL NOT show it; its load failure is spoken by Lise (see the `honour-screen` capability, "Loading the honour screen").

| Screen | Failed load | Left button | Left button leads to |
| --- | --- | --- | --- |
| companions | pets or mercenaries at the entrance | 回城鎮 | town |
| companions | pets on the stable page | 關閉 | the entrance |
| companions | mercenaries on the hall page | 關閉 | the entrance; the honour screen when the hall was opened by the honour screen's `去派遣` |
| companions | place list of the deploy sheet | 關閉 | the hall page with the deploy sheet closed |
| missions | the mission board | 回城鎮 | town |
| character | any of the opening requests | 回城鎮 | town |
| shop | character or inventory | 回城鎮 | town |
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

### Requirement: Popup papers

On the new-design screens every popup and system note SHALL be drawn on one of two straight-edged papers, chosen by what the popup tells the player:

| Paper | Used for |
| ----- | -------- |
| Certificate paper (single line frame with gold corner flourishes) | Popups that report a success or a gain: 升級成功 and 習得成功, 轉職成功 and the 離開期間 summary. |
| Formal paper (double line frame, no flourishes) | Every other popup: action failures, the shared load failure popup, confirmations such as 登出, the title screen's load failure note, and the character creation answer box. |

A popup that reports a failure SHALL NOT use the certificate paper. A new popup SHALL use the certificate paper only when it reports a success or a gain, and the formal paper otherwise. The formal paper SHALL be the default of the shared popup.

Papers that belong to the game world SHALL keep the torn-edge parchment and are not popups under this rule: the mission slips, notes and piles of the mission board (including a completed mission's slip), the pet detail, and the mercenary roster note and contract.

Both popup papers SHALL be opaque, straight-edged and drawn as a nine-slice frame over a sheet colour that fills the whole box, so that no seam shows between the slices at any stage scale, including a stage scaled up to 1.1 times. The corner flourishes of the certificate paper SHALL NOT be covered by the popup's title, seal or buttons.

#### Scenario: A success popup

- **WHEN** a job change succeeds and the 轉職成功 popup is shown
- **THEN** the popup is on the certificate paper

#### Scenario: A confirmation

- **WHEN** the sign-out confirmation is shown
- **THEN** the popup is on the formal paper

#### Scenario: A failure never gets the flourishes

- **WHEN** an action fails or a load fails on any new-design screen
- **THEN** the popup is on the formal paper

#### Scenario: A completed mission keeps its slip

- **WHEN** a mission is completed on the mission board
- **THEN** its slip stays on the torn-edge parchment with the 完 seal
