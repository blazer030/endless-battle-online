## MODIFIED Requirements

### Requirement: Batch sale mode

The bag page's title row SHALL carry a `批次賣出` button. Pressing it SHALL enter batch sale mode, in which:

- the `＋` expansion cell is hidden;
- pressing an enabled cell toggles its selection instead of opening the item card, and a stack is selected whole; a selected cell shows a tick in a circle at its top right;
- a cell whose item is a medal, is locked or has price 0 is dimmed and disabled;
- the selection is kept when the player changes category or sort order, and each category button shows the number of cells selected in that category when it is above 0;
- the button reads `全選` and selects every cell of the current category that can be sold, is unlocked and is not enhanced (refined, socketed or with added holes); when every such cell is already selected it reads `全不選` and clears the selection of the current category only; when the current category has no such cell it is disabled;
- a bar at the bottom of the panel shows `已選 N 件` where N is the total quantity (a stack of 23 counts 23), the total money as the sum over the selected cells of `floor(price × 0.5 × quantity)`, `取消` and `賣出`; `賣出` is disabled while nothing is selected.

`取消` on the bar SHALL leave batch sale mode and clear the selection, and so SHALL leaving the bag page with the back control. Selling one item from its item card SHALL keep working as before outside batch sale mode.

Locked equipment SHALL retain its lock mark even in batch mode. Manual selection SHALL skip locked cells, but SHALL still permit eligible unlocked enhanced equipment. Counts and proceeds SHALL exclude locked rows.

#### Scenario: Selecting cells across categories

- **GIVEN** the weapon category holds a wooden sword priced 15 and the consumable category holds 23 small potions priced 20
- **WHEN** the player enters batch sale mode, presses the wooden sword, switches to the consumable category and presses the small potions
- **THEN** the bar reads `已選 24 件` and 237 money, the weapon button shows 1 and the consumable button shows 1, and no item card opened

#### Scenario: Pressing a selected cell again

- **WHEN** the player presses the selected wooden sword again
- **THEN** its tick is gone and the bar reads `已選 23 件` and 230 money

#### Scenario: Select all skips enhanced equipment

- **GIVEN** the weapon category holds a wooden sword, a wooden bow and a steel sword refined to +2
- **WHEN** the player enters batch sale mode on the weapon category and presses `全選`
- **THEN** the wooden sword and the wooden bow are selected, the steel sword is not, and the button reads `全不選`

#### Scenario: Deselect all clears only the current category

- **GIVEN** the wooden sword and the wooden bow are selected in the weapon category and 23 small potions in the consumable category
- **WHEN** the player presses `全不選` on the weapon category
- **THEN** only the small potions remain selected and the bar reads `已選 23 件`

#### Scenario: Cells that cannot be selected

- **WHEN** the player enters batch sale mode and opens the medal category
- **THEN** every medal cell is disabled and `全選` is disabled

#### Scenario: Leaving the mode

- **WHEN** the player presses `取消` on the bar with two cells selected
- **THEN** the bag page is back to its normal state, no cell is selected and pressing a cell opens its item card

#### Scenario: Leaving the bag page ends the mode

- **WHEN** the player selects two cells in batch sale mode, presses `返回` and chooses `背包` again
- **THEN** the bag page is not in batch sale mode and no cell is selected

#### Scenario: Only the ordinary unlocked sword is automatically selected

- **GIVEN** the category holds an ordinary unlocked sword, an enhanced unlocked sword and a locked sword, all with positive prices
- **WHEN** the player presses `全選` and then tries to add both remaining swords manually
- **THEN** only the ordinary unlocked sword is auto-selected and only the enhanced unlocked sword can be added manually

### Requirement: Item card actions

The item card's line and options SHALL follow the item and where the card was opened from, subject to the lock restrictions below. The first option, when there is one, SHALL be the primary button (`卸下` in the danger colour); `賣出` and `取消` SHALL be laid side by side under it, and `取消` alone SHALL take the full width.

| Item | First option | Other options | Result line | Line |
| --- | --- | --- | --- | --- |
| worn equipment | 卸下 | 取消 | none | 要拿下來嗎？／我會收進背包。 |
| the same, when its `active` is false | 卸下 | 取消 | warning `失效中` | 條件不夠，／它現在幫不上我。 |
| the same, when it does not fit back in the bag | 卸下, disabled | 取消 | failure `背包這一類滿了` | 我得先騰出位置，／才能拿下來。 |
| equipment in the bag that can be equipped | 裝備 | 賣出, 取消 | none | 我要換上這件嗎？ |
| equipment in the bag that cannot be equipped | 裝備, disabled | 賣出, 取消 | none | 條件還不夠，／我現在用不了。 |
| supply item in the bag | none | 賣出, 取消 | none | 路上要喝的，／我先收著。 |
| usable consumable | 使用 | 賣出, 取消 | none | 我要現在用掉嗎？ |
| bag expansion ticket | none | 賣出, 取消 | none | 格子不夠的時候，／我會需要它。 |
| stone, refine stone, material, key | none | 賣出, 取消 | none | 先留著吧，／我之後用得到。 |
| medal | none | 取消 | none | 拿去勳章所，／我能換些好東西。 |

A card opened from a pick list SHALL offer the same options without `賣出`. Equipment in the bag cannot be equipped when it would be inactive after being placed in its slot. A worn item does not fit back in the bag when its bag category is full. A worn item that is inactive and does not fit back SHALL show the row for not fitting back.

`取消` SHALL close the card and show the place it was opened from, unchanged. Pressing `裝備` or `卸下` SHALL first ask when the action would make other equipment newly inactive (see "Question before equipment becomes inactive"). An action SHALL be sent with the shared action waiting (see the `action-feedback` capability, "Waiting ink dots while an action is sent"), the options keeping their look while waiting, and its outcome SHALL follow "Action results".

Equipment cards from the bag, a pick list and the pinned worn row SHALL provide a separate `鎖定` or `解鎖` button in the header with the item name, intended action and current state accessible to assistive technology. Non-equipment SHALL have no such control. The button SHALL send the target state once. Locked equipment SHALL show `已鎖定`, disable any existing `賣出` option and prevent opening the sale. Unlocking SHALL NOT sell the item. Eligibility for equipping or removing it SHALL remain unchanged. Bag cells, worn rows and pick list rows SHALL expose a lock icon and accessible lock label independently of inactive equipment and unmet requirements.

#### Scenario: Equip from the grid

- **WHEN** the player opens a sword's card on the bag page and presses `裝備`
- **THEN** one equip request is sent, and after it succeeds the result reads `已裝備 {name}`

#### Scenario: Cancel

- **WHEN** the player opens the card of the 9th cell of a scrolled grid and presses `取消`
- **THEN** the bag page is shown with the same category and scroll position and no request was sent

#### Scenario: A worn item that does not fit back

- **GIVEN** the 武器 category is full and the character wears a 鋼劍
- **WHEN** the player opens the worn 鋼劍
- **THEN** `卸下` is disabled, the result line is the failure `背包這一類滿了` and the line is `我得先騰出位置，／才能拿下來。`

#### Scenario: The equip action follows the adjusted stat

- **GIVEN** `jobBonuses` with strength +10%, a character with own strength 46, and an unequipped axe that requires strength 50
- **WHEN** the player opens the axe's card
- **THEN** `裝備` is enabled and the line is `我要換上這件嗎？`

#### Scenario: A medal

- **WHEN** the player opens the card of a medal
- **THEN** the only option is `取消` and the line is `拿去勳章所，／我能換些好東西。`

#### Scenario: A potion in the bag

- **WHEN** the player opens a 50HP回復劑 on the bag page
- **THEN** the card offers `賣出` and `取消` and no first option, and the line is `路上要喝的，／我先收著。`

#### Scenario: Locked, wearable equipment

- **WHEN** the player opens a locked sword they can equip from the bag
- **THEN** the card offers `解鎖` and `裝備` and cannot initiate a sale

#### Scenario: A worn item can be unlocked

- **WHEN** the player opens locked inactive helmet 34 in the pick list
- **THEN** the lock is distinct from the inactive warning, unlocking is available and there is no sale option

### Requirement: Action results

Except for a successful lock change, the outcome of an action SHALL be spoken by the character as a talk step with a result line and a line, with no options and no card; the bag screen SHALL NOT show a timed notice or the shared failure popup. Pressing the dialogue box or the background SHALL dismiss it.

| Outcome | Result line | Line |
| --- | --- | --- |
| equipped | success `已裝備 <name>` | 嗯，我準備好了。 |
| unequipped | success `已卸下 <name>` | 我先收進背包。 |
| sold one item | success `賣出 <name>`, with ` ×N` when N is above 1 | 獲得 N 金錢。 |
| sold a batch | success `賣出 N 件` | 獲得 N 金錢。 |
| used an elixir | success `<name> 生效` | `<effect name> ×<multiplier>，持續 N 分鐘。` |
| used another consumable that is not a box or an egg and gains no level | success `使用了 <name>` | the use's result texts joined with `，` and ended with `。`; `嗯，我準備好了。` when the use reports none |
| refused with `CONCURRENT_UPDATE` | failure `資料已更新` | 再確認一次背包吧。 |
| refused with `EQUIPMENT_LOCKED` | failure `裝備已鎖定` | 這件裝備無法賣出。 |
| refused with `BAG_FULL` | failure `背包已滿` | 我得先騰出一些位置。 |
| an egg refused with `PETS_FULL` | failure `獸欄已滿` | as "A full stable offers the way to it" says, with options |
| any other failure | failure with the screen's text for the first reason code it knows, or `連線失敗` when the request did not reach the server or carries no known code | 我等一下再試試看吧。 |

Numbers SHALL have thousands separators. Opening a box, hatching an egg and a use that gains a level are spoken as "Opening a box", "Hatching an egg" and the `level-up-popup` capability say.

After a success other than a lock change the screen SHALL show the returned inventory and reload the character, keeping the character it has when that reload fails. Dismissing a success SHALL show the bag page with the same category and scroll position when the action was started there, and the equipment page when it was started from a pick list. Except for the refresh rules below and in "Batch sale confirmation", dismissing a failure SHALL show the step the action was sent from — the item card, the sale, the batch sale confirmation or the expansion — with the quantities chosen there kept.

The lock control SHALL use shared action waiting and prevent duplicate submissions. A successful lock change SHALL apply the returned inventory in place, keeping the card open and preserving its category, order and scroll position without a result step. An unanswered or failed lock change, `EQUIPMENT_LOCKED` or `CONCURRENT_UPDATE` SHALL reload the inventory. Until a fresh response arrives, the screen SHALL retain the last confirmed lock state, block the affected sale and offer a read retry on reload failure. Older responses SHALL NOT overwrite newer state. Dismissing a rejected single sale of a now locked item SHALL show its refreshed card or, if absent, its parent list. A sale SHALL never be retried automatically.

#### Scenario: Results of actions

- **WHEN** an action succeeds
- **THEN** the result line and the line read as in the table

##### Example: results

| Action | Result line | Line |
| --- | --- | --- |
| use an experience capsule of 9000 that gains no level | 使用了 經驗膠囊 | 經驗值 +9,000。 |
| use an elixir Attack ×1.05 for 7200 seconds | {name} 生效 | 物理傷害 ×1.05，持續 120 分鐘。 |
| unequip a helmet | 已卸下 {name} | 我先收進背包。 |
| sell 3 small potions for 30 | 賣出 小補給藥劑 ×3 | 獲得 30 金錢。 |
| sell 1 sword for 3010 | 賣出 {name} | 獲得 3,010 金錢。 |

#### Scenario: A failure returns to the card

- **WHEN** the player presses `使用` and the server refuses with `BAG_FULL`
- **THEN** the failure `背包已滿` is spoken with `我得先騰出一些位置。`, no popup is shown, and after dismissing it the item's card is shown again

#### Scenario: Hatching with a full stable keeps the egg

- **WHEN** the player with 50 pets presses `使用` on a region egg and the server refuses with `PETS_FULL`
- **THEN** the failure reads `獸欄已滿` with the options `去獸欄` and `先不要`, and the egg count is unchanged

#### Scenario: The request does not reach the server

- **WHEN** the player presses `裝備` and the request fails without reaching the server
- **THEN** the failure `連線失敗` is spoken and announced as an alert

#### Scenario: A success on the bag page keeps the place

- **WHEN** the player scrolls the 道具 grid down, sells 1 potion from its card and dismisses the result
- **THEN** the bag page shows the 道具 category at the same scroll position

#### Scenario: A name with a comma is not split

- **WHEN** the player sells one item named `劍，盾` for 100
- **THEN** the result line reads `賣出 劍，盾` and the line reads `獲得 100 金錢。`

#### Scenario: Another session protected the item

- **WHEN** a single sale fails with `EQUIPMENT_LOCKED` and the inventory reload lists that sword as locked
- **THEN** the player sees `裝備已鎖定`, dismisses it to the locked card and cannot retry the sale there

### Requirement: Batch sale confirmation

`賣出` on the batch sale bar SHALL open a talk step with a card that lists one row per selected cell with the item's picture, its name and its money, enhanced equipment first with the note `不補償精鍊與鑲嵌`, then the other rows in bag order. A row of a stackable item whose stack holds more than 1 SHALL have − and + buttons that change the quantity between 1 and the stack, with the quantity between them; the other rows SHALL show no quantity. The line SHALL be `一共 N 件，／我都不需要了嗎？` with N the total of the quantities shown; the result line SHALL be the warning `精鍊與鑲嵌不會補償` when a row is enhanced equipment; the options SHALL be `賣出` with the total money for the quantities shown (in the danger colour when a row is enhanced equipment, otherwise the primary button) and `取消`. While the step is shown, the controls behind it (the grid, the category buttons, `全選` and the bar) SHALL NOT be reachable by pointer or keyboard. A card taller than its space SHALL scroll inside itself. `取消` SHALL close the step and keep the selection with the quantities set in it.

`賣出` SHALL send one batch sale request with every row. On success the bag SHALL leave batch sale mode, show the returned inventory and speak the result `賣出 N 件` (see "Action results"). On failure the selection SHALL stay pending reconciliation and the failure SHALL be spoken: when the reason is `EQUIPMENT_LOCKED` or `CONCURRENT_UPDATE` the screen SHALL speak the corresponding failure and reload as in "Action results". Otherwise, when the reason is `ITEM_NOT_FOUND` or `INVALID_QUANTITY` the result line SHALL be `道具數量已變動` and the bag SHALL reload the inventory, drop selected cells that are absent or locked and lower a selected quantity that exceeds the stack to the stack; otherwise the result line SHALL be the screen's text for the first known reason code, or `連線失敗` when the request did not reach the server or carries no known code, and the selection SHALL be unchanged. Dismissing the failure SHALL show the confirmation again with the rows of the selection as it then is, or the grid in batch sale mode when no cell is selected any more.

Every refreshed inventory SHALL permanently prune missing and locked rows, clamp surviving quantities to the current stacks and recompute all selection counts, rewards and enhancement warnings. With no remaining selection the confirmation SHALL close. Otherwise players SHALL review the updated rows before submitting again.

#### Scenario: Confirming a batch

- **GIVEN** a wooden sword priced 15, a steel sword +2 priced 400 and 23 small potions priced 20 are selected
- **WHEN** the player presses `賣出` on the bar
- **THEN** the card lists the steel sword first with `不補償精鍊與鑲嵌`, then the wooden sword and the small potions with the quantity 23, the result line is the warning `精鍊與鑲嵌不會補償`, the line reads `一共 25 件，／我都不需要了嗎？` and the option reads `賣出` with 437

#### Scenario: Lowering a stack in the confirmation

- **WHEN** the player presses − on the small potions row 13 times and then `賣出`
- **THEN** the line read `一共 12 件，／我都不需要了嗎？` and the option read 307 before the press, and one request is sent with the wooden sword ×1, the steel sword ×1 and the small potions ×10

#### Scenario: Quantity limits in the confirmation

- **WHEN** the small potions row shows 1, or shows 23 of a stack of 23
- **THEN** − is disabled at 1 and + is disabled at 23, and the rows of the two swords have no − or + button

#### Scenario: A successful batch

- **WHEN** the batch request of the previous scenario succeeds
- **THEN** the bag is out of batch sale mode with 13 small potions and neither sword, and the result reads `賣出 12 件` with the line `獲得 307 金錢。`

#### Scenario: Cancelling keeps the selection

- **WHEN** the player lowers the small potions to 10 in the confirmation and presses `取消`
- **THEN** the step closes, the three cells are still selected and the bar reads `已選 12 件` and 307 money

#### Scenario: The batch request does not reach the server

- **WHEN** `賣出` is pressed and the request fails without reaching the server
- **THEN** the failure `連線失敗` is spoken, and after dismissing it the confirmation is shown again with the same three rows

#### Scenario: A stack changed on the server

- **GIVEN** 23 small potions and a wooden sword are selected, and the server now holds 8 small potions and no wooden sword
- **WHEN** `賣出` is pressed and the server answers `INVALID_QUANTITY`
- **THEN** the failure `道具數量已變動` is spoken, the inventory is reloaded, and after dismissing it the confirmation lists only the small potions with the quantity 8, the line reads `一共 8 件，／我都不需要了嗎？` and the option reads 80

#### Scenario: Nothing left after a stale batch

- **GIVEN** only a wooden sword is selected and the server no longer holds it
- **WHEN** `賣出` is pressed, the server answers `ITEM_NOT_FOUND` and the player dismisses the failure
- **THEN** the grid is shown in batch sale mode with no cell selected

#### Scenario: The controls behind the confirmation cannot change the selection

- **GIVEN** three cells are selected and the confirmation is shown
- **WHEN** the player tries to reach a cell of the grid or `全選` with the keyboard
- **THEN** neither can be focused or pressed, and the card still lists the three rows

#### Scenario: Batch is refreshed after a lock refusal

- **WHEN** a batch with one potion and one sword fails with `EQUIPMENT_LOCKED` and the reload marks that sword locked
- **THEN** the confirmation only contains the potion at its current sale price and the server has not sold it
