## MODIFIED Requirements


### Requirement: Shared failure popup

When a player action fails on any screen but the forge, the inn, the shop and the bag, the screen SHALL show the failure popup: a parchment frame like the logout confirmation, a red wax seal with a white "！", one line of red text and a light "確定" button 150 pixels wide (see "Popup button colours"). The text SHALL be `連線失敗` when the request did not reach the server or the server answered without reason codes the screen knows, and otherwise the screen's own text for the first reason code it knows; the texts of other reason codes SHALL NOT be joined to it. The popup SHALL fade in while scaling from 0.92 to 1 over 0.22 seconds and fade out over 0.15 seconds. Pressing "確定" or anywhere outside the popup SHALL close it, and the screen SHALL keep the state it had before the action. The forge screen SHALL NOT show the failure popup; its failures are spoken by the smith (see the `forge-screen` capability, "Waiting and failures"). The inn screen SHALL NOT show it either; its failures are spoken by the innkeeper (see the `inn-screen` capability, "Booking results" and "Automatic rest panel"). The shop screen SHALL NOT show it either; a failed purchase is spoken by the shopkeeper (see the `shop-screen` capability, "Purchase results"). The bag screen SHALL NOT show it either; a failed action is spoken by the player's character (see the `bag-screen` capability, "Action results").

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

---

#### Scenario: The bag does not use the popup

- **WHEN** a bag action is rejected
- **THEN** no failure popup is shown and the character's dialogue box shows the failure

### Requirement: Loading and failures are announced

On the inn, companions, honour, missions, character, bag, shop and forge screens, an NPC line marked failed SHALL be announced as an alert (`role="alert"`) and other NPC lines SHALL stay polite status messages; on every one of these screens but the forge, the inn and the bag a load failure SHALL be announced by the load failure popup, an alert dialog (`role="alertdialog"`) named `讀取失敗`, and SHALL NOT also be announced by a line in the page. On the forge, inn and bag screens a failure result of the dialogue box, a load failure included, SHALL be announced as an alert (`role="alert"`) and no alert dialog SHALL be shown. On the shop screen a failure result of the dialogue box SHALL be announced the same way, the failed load of a shop's goods included, while a failed load of the character or the inventory SHALL be announced by the load failure popup. While a screen, a shop's goods or a page is loading, it SHALL expose exactly one status (`role="status"`) named `讀取中`, which is not visible and is removed when loading ends.

#### Scenario: Loading is announced

- **WHEN** the bag screen is opened and the inventory has not arrived
- **THEN** one status named `讀取中` exists, and it is gone once the inventory and the character have arrived

#### Scenario: A failed keeper line is an alert

- **WHEN** Mira says a line marked failed
- **THEN** the line is exposed with `role="alert"`

#### Scenario: A load failure is announced by the popup

- **WHEN** the honour listing request fails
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

---

#### Scenario: A bag load failure is announced by the dialogue box

- **WHEN** the bag screen's inventory request fails
- **THEN** one alert holding `讀取失敗` exists and no alert dialog is shown

### Requirement: Disabled controls look

On the new-design screens a disabled control SHALL be drawn at 0.45 opacity, its own text and icons included, and SHALL use the default cursor and no press feedback. Coloured controls (red seals, red buttons such as "轉職", the red companions buttons, and coloured picture cells such as the stable's fruits) SHALL also be greyscaled at 0.85. All other controls (light buttons, text buttons, back buttons, close buttons, quantity steppers, option buttons, mode switches, list rows and check rows) SHALL NOT be greyscaled. A disabled control SHALL NOT change its background or text colour to show it is disabled. A short note telling why a control is disabled (for example "Lv 2 起") SHALL NOT be faded with it. The forge, inn, shop and bag screens are built from UI kit components, whose disabled look is described by the `ui-kit` capability; this requirement does not apply to them.

#### Scenario: Disabled levels

- **WHEN** controls are disabled
- **THEN** they look as follows

##### Example: disabled looks

| Control | Opacity | Greyscale |
| --- | --- | --- |
| stable fruit | 0.45 | 0.85 |
| job detail "轉職" | 0.45 | 0.85 |
| companions red button | 0.45 | 0.85 |
| a light popup button | 0.45 | none |

---

### Requirement: Shared load failure popup

When loading the data a screen, a page or a sheet needs fails on any screen but the forge, the inn and the bag, the screen SHALL show the load failure popup instead of any failure layout of its own: the frame, red wax seal and red text of the failure popup (see "Shared failure popup") with the text `讀取失敗`, and two light buttons side by side, each 120 pixels wide (see "Popup button colours"). The right button SHALL read `再試一次`; pressing it SHALL close the popup and send the failed load again, and when that load fails the popup SHALL be shown again. The left button SHALL read `回城鎮` when the failed load is the one a screen makes on opening, and pressing it SHALL leave the screen for the town the same way the screen's own back control does; it SHALL read `關閉` when the failed load belongs to a page or sheet opened inside a screen, and pressing it SHALL close the popup and return to where that page or sheet was opened from. Pressing outside the popup SHALL NOT close it. While the popup is shown, and after `再試一次` until the load answers, what lies behind it SHALL look the way it does while loading. The text SHALL be the same for every screen and every cause; no NPC SHALL speak a line for a load failure, and an NPC speech bubble SHALL be hidden while the popup is shown. The forge screen SHALL NOT show this popup; its load failure is spoken by the smith (see the `forge-screen` capability, "Loading the forge screen"). The inn screen SHALL NOT show it either; its load failure is spoken by the innkeeper (see the `inn-screen` capability, "Inn load failure"). The shop screen SHALL show it only when the character or the inventory fails to load; a failed load of a shop's goods is spoken by the shopkeeper (see the `shop-screen` capability, "Loading the shop screen"). The bag screen SHALL NOT show it; its load failure is spoken by the player's character (see the `bag-screen` capability, "Loading the bag screen").

| Screen | Failed load | Left button | Left button leads to |
| --- | --- | --- | --- |
| companions | pets or mercenaries at the entrance | 回城鎮 | town |
| companions | pets on the stable page | 關閉 | the entrance |
| companions | mercenaries on the hall page | 關閉 | the entrance |
| companions | place list of the deploy sheet | 關閉 | the hall page with the deploy sheet closed |
| honour | the honour listing | 回城鎮 | town |
| missions | the mission board | 回城鎮 | town |
| character | any of the opening requests | 回城鎮 | town |
| shop | character or inventory | 回城鎮 | town |
| adventure | the world list of the map | 關閉 | the adventure screen with the map closed |

#### Scenario: Retry succeeds

- **WHEN** the honour listing request fails, the player presses `再試一次` and the second load succeeds
- **THEN** the popup closes, the honour hall shows its loading look until the answer arrives, and then the listing is shown

#### Scenario: Retry fails again

- **WHEN** the player presses `再試一次` and the load fails again
- **THEN** the popup is shown again with `讀取失敗`

#### Scenario: Leaving for the town

- **WHEN** the honour listing fails to load and the player presses `回城鎮`
- **THEN** the town is shown

#### Scenario: Closing a failed part

- **WHEN** the pets fail to load on the companions' stable page and the player presses `關閉`
- **THEN** the popup closes and the companions entrance is shown

#### Scenario: The speech bubble is hidden under the popup

- **WHEN** the honour listing fails to load
- **THEN** the load failure popup is shown and Lise's speech bubble is not shown

#### Scenario: Pressing outside does nothing

- **WHEN** the load failure popup is shown and the player presses outside it
- **THEN** the popup stays

---

### Requirement: Confirmation before equipment becomes inactive

Unequipping an item, equipping an item and changing job SHALL first ask the player when the action would make equipment newly inactive. An equipped item is newly inactive when it is active before the action, would be inactive after it, and would still be equipped after it; the item being unequipped or replaced is never in the list. The list SHALL be computed in `src/game` with the rules of the `job-bonuses` capability, from the inventory's equipment and the job bonuses that apply after the action (the target job's `bonuses` for a job change). When the list is empty the action SHALL be carried out directly, without asking.

Equipping and unequipping happen on the bag screen, where the question is asked by the player's character in the talk layer and not by a popup (see the `bag-screen` capability, "Question before equipment becomes inactive"). A job change SHALL ask with the shared confirmation popup.

The popup SHALL use formal paper A with the red seal "！", a question of two centred lines, the list, and two buttons. The list SHALL have one row per newly inactive item in the order 武器, 頭部, 身體, 手部, 腳部, 飾品, each with the item's picture covered by the inactive red, its name with ` +N` when refined, and its slot name. The left button SHALL be "取消" in the light colour and the right button SHALL carry the action's name in red.

| Action | First line | Second line | Right button |
| --- | --- | --- | --- |
| job change | 轉職後以下裝備會失效 | 還要轉職成<job name>嗎？ | 轉職 |

Pressing "取消" or outside the popup SHALL close it and do nothing else, leaving the screen as it was. Pressing the right button SHALL close the popup and carry out the action exactly as when no confirmation is needed; no further popup or notice about inactive equipment SHALL follow the action. Equipment that becomes active again SHALL NOT be announced.

#### Scenario: A job change asks first

- **GIVEN** a character with own strength 28 wearing an active ring that requires strength 30 and active gloves with strength 3
- **WHEN** the player presses "轉職" for a job named 術士 whose bonuses are strength −10%
- **THEN** no request is sent, and the popup reads "轉職後以下裝備會失效", "還要轉職成術士嗎？", lists the ring with 飾品, and offers "取消" and "轉職"

#### Scenario: Cancel does nothing

- **GIVEN** the popup opened by pressing "轉職"
- **WHEN** the player presses "取消"
- **THEN** the popup closes, no request is sent, and the job's page is still shown

#### Scenario: Confirm carries out the action once

- **GIVEN** the popup opened by pressing "轉職"
- **WHEN** the player presses the popup's "轉職" and the request succeeds
- **THEN** the job is changed with one request and no other popup about inactive equipment appears

#### Scenario: No newly inactive equipment, no question

- **GIVEN** a character whose equipment all stays active as the target job
- **WHEN** the player presses "轉職"
- **THEN** the request is sent without the confirmation popup

#### Scenario: Already inactive equipment is not listed

- **GIVEN** boots that are already inactive and a target job that changes no other item
- **WHEN** the player presses "轉職"
- **THEN** the request is sent without the confirmation popup

##### Example: a chain is listed in slot order

- **GIVEN** a character with own strength 28 and agility 48 as a job with no bonuses, wearing gloves (strength 3, no requirement), a ring (agility 5, requires strength 30) and boots (requires agility 50)
- **WHEN** the player presses "轉職" for a job named 術士 whose bonuses are strength −10%
- **THEN** the popup's second line is "還要轉職成術士嗎？" and the list is the boots (腳部) and then the ring (飾品)
