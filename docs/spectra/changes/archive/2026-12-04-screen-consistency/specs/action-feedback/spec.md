## ADDED Requirements

### Requirement: Money is reloaded after NOT_ENOUGH_MONEY

When a player action on the inn, companions, shop, forge or character screen is rejected with `NOT_ENOUGH_MONEY`, the screen SHALL request the character again after the waiting layer is removed and, when it arrives, SHALL show its money and report it to the game screen. This reload SHALL NOT show the waiting ink dots, and when it fails the shown money SHALL stay as it was.

#### Scenario: Buying without enough money refreshes the money

- **GIVEN** the shop shows 5,000 money but the character has spent money elsewhere and now has 800
- **WHEN** the player buys an item costing 1,000 and the purchase is rejected with `NOT_ENOUGH_MONEY`
- **THEN** the failure popup is shown and the money tag changes to `800`

### Requirement: Loading and failures are announced

On the inn, companions, honour, missions, character, bag, shop and forge screens, a load failure message and an NPC line marked failed SHALL be announced as an alert (`role="alert"`); other NPC lines SHALL stay polite status messages. While a screen, a shop's goods or a page is loading, it SHALL expose exactly one status (`role="status"`) named `讀取中`, which is not visible and is removed when loading ends.

#### Scenario: Loading is announced

- **WHEN** the bag screen is opened and the inventory has not arrived
- **THEN** one status named `讀取中` exists, and it is gone once the bag is shown

#### Scenario: A failed keeper line is an alert

- **WHEN** Mira says a line marked failed
- **THEN** the line is exposed with `role="alert"`

### Requirement: Popup button colours

On the new-design screens, a popup button that changes the game state (for example 再精鍊, 再鑽孔, 再合成, 登出) SHALL be red: `--seal-red` background and `--paper` text. A button that only closes, goes back or acknowledges (確定, 取消, 關閉) SHALL be light: `--paper` background, `--ink` text and a thin `--umber` border. The failure popup and a result popup with one button SHALL show a light "確定" 150 pixels wide. A popup with two buttons SHALL put the light button on the left and the single red button on the right, both the same width.

#### Scenario: Popups with one button use a light 確定

- **WHEN** the failure popup, the skill learned popup, the job changed popup or a forge socket result popup opens
- **THEN** its "確定" has the light look and no red background

#### Scenario: The red button is on the right

- **WHEN** a forge refine result popup with "再精鍊" or the sign-out confirmation opens
- **THEN** the light "確定" or "取消" is on the left and the red "再精鍊" or "登出" is on the right

### Requirement: Disabled controls look

On the new-design screens a disabled control SHALL be drawn at 0.45 opacity, its own text and icons included, and SHALL use the default cursor and no press feedback. Coloured controls (red seals, red buttons such as "轉職", the red companions buttons, the bag's primary button, the forge result's red button, and coloured picture cells such as the stable's fruits) SHALL also be greyscaled at 0.85. All other controls (light buttons, text buttons, back buttons, close buttons, quantity steppers, option buttons, mode switches, list rows and check rows) SHALL NOT be greyscaled. A disabled control SHALL NOT change its background or text colour to show it is disabled. A short note telling why a control is disabled (for example "Lv 2 起" or "已是最高級") SHALL NOT be faded with it.

#### Scenario: Disabled levels

- **WHEN** controls are disabled
- **THEN** they look as follows

##### Example: disabled looks

| Control | Opacity | Greyscale |
| --- | --- | --- |
| stable fruit | 0.45 | 0.85 |
| job detail "轉職" | 0.45 | 0.85 |
| bag primary button | 0.45 | 0.85 |
| bag plain button | 0.45 | none |
| shop quantity stepper | 0.45 | none |
| forge "同類" with "已是最高級" | label 0.45, note not faded | none |

## MODIFIED Requirements

### Requirement: Shared failure popup

When a player action fails, the screen SHALL show the failure popup: a parchment frame like the logout confirmation, a red wax seal with a white "！", one line of red text and a light "確定" button 150 pixels wide (see "Popup button colours"). The text SHALL be `連線失敗` when the request did not reach the server or the server answered without reason codes the screen knows, and otherwise the screen's own text for the first reason code it knows; the texts of other reason codes SHALL NOT be joined to it. The popup SHALL fade in while scaling from 0.92 to 1 over 0.22 seconds and fade out over 0.15 seconds. Pressing "確定" or anywhere outside the popup SHALL close it, and the screen SHALL keep the state it had before the action.

#### Scenario: Connection failure

- **WHEN** an action's request fails without reaching the server
- **THEN** the failure popup shows `連線失敗`

#### Scenario: Server rejection

- **WHEN** an action's request fails with reason codes the screen knows
- **THEN** the failure popup shows the screen's text for the first known reason

#### Scenario: Several or unknown reasons

- **WHEN** a bag action is rejected with an unknown code followed by `BAG_FULL` and `NOT_ENOUGH_MONEY`, and another with only an unknown code
- **THEN** the first popup shows only `背包已滿` and the second shows `連線失敗`

#### Scenario: Closing the popup

- **WHEN** the player presses outside the failure popup
- **THEN** the popup closes and the screen is unchanged
