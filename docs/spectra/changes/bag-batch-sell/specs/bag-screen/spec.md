## ADDED Requirements

### Requirement: Batch sale mode

The bag SHALL show a "批次賣出" button at the top left of the grid's wooden stand. Pressing it SHALL enter batch sale mode, in which:

- the equipment doll, the supply slot and the stats panel are dimmed and cannot be operated, and the "＋" expansion cell is hidden;
- pressing a cell toggles its selection instead of opening the item details, and a stack is selected whole; a selected cell shows a tick in a circle at its top right;
- a cell whose item is a medal or has price 0 is dimmed and disabled;
- the selection is kept when the player changes category or sort order, and each category tag shows the number of cells selected in that category when it is above 0;
- the button reads "全選" and selects every cell of the current category that can be sold and is not enhanced (refined, socketed or with added holes); when every such cell is already selected it reads "全不選" and clears the selection of the current category only; when the current category has no such cell it is disabled;
- a bar at the bottom shows "已選 N 件" where N is the total quantity (a stack of 23 counts 23), the total money as the sum over the selected cells of `floor(price × 0.5 × quantity)`, "取消" and "賣出"; "賣出" is disabled while nothing is selected.

"取消" on the bar SHALL leave batch sale mode and clear the selection. Selling one item from the item details SHALL keep working as before outside batch sale mode.

#### Scenario: Selecting cells across categories

- **GIVEN** the weapon category holds a wooden sword priced 15 and the consumable category holds 23 small potions priced 20
- **WHEN** the player enters batch sale mode, presses the wooden sword, switches to the consumable category and presses the small potions
- **THEN** the bar reads "已選 24 件" and 237 money, the weapon tag shows 1 and the consumable tag shows 1, and no item details opened

#### Scenario: Pressing a selected cell again

- **WHEN** the player presses the selected wooden sword again
- **THEN** its tick is gone and the bar reads "已選 23 件" and 230 money

#### Scenario: Select all skips enhanced equipment

- **GIVEN** the weapon category holds a wooden sword, a wooden bow and a steel sword refined to +2
- **WHEN** the player enters batch sale mode on the weapon category and presses "全選"
- **THEN** the wooden sword and the wooden bow are selected, the steel sword is not, and the button reads "全不選"

#### Scenario: Deselect all clears only the current category

- **GIVEN** the wooden sword and the wooden bow are selected in the weapon category and 23 small potions in the consumable category
- **WHEN** the player presses "全不選" on the weapon category
- **THEN** only the small potions remain selected and the bar reads "已選 23 件"

#### Scenario: Cells that cannot be selected

- **WHEN** the player enters batch sale mode and opens the medal category
- **THEN** every medal cell is disabled and "全選" is disabled

#### Scenario: Leaving the mode

- **WHEN** the player presses "取消" on the bar with two cells selected
- **THEN** the bag is back to its normal state, no cell is selected and pressing a cell opens its item details

### Requirement: Batch sale dialog

"賣出" on the bar SHALL open a confirmation dialog that lists one row per selected cell with the item name and its money, enhanced equipment first with the red line "精鍊與鑲嵌不會補償", then the other rows in bag order. A row of a stackable item whose stack holds more than 1 SHALL have − and + buttons that change the quantity between 1 and the stack, with the quantity between them; the other rows SHALL show no quantity. While the dialog is open, the controls behind it (the grid, the category tags, the "全選" button and the bar) SHALL NOT be reachable by pointer or keyboard. Below the list the dialog SHALL show "共 N 件" and "獲得 N 金錢" for the quantities shown, then "取消" and "確定賣出". "取消" SHALL close the dialog and keep the selection with the quantities set in the dialog.

"確定賣出" SHALL send one batch sale request with every row. On success the bag SHALL leave batch sale mode, show the returned inventory and show the notice "賣出 N 件，獲得 N 金錢". On failure the shared failure popup SHALL show and the dialog and the selection SHALL stay: when the reason is `ITEM_NOT_FOUND` or `INVALID_QUANTITY` the text SHALL be "道具數量已變動" and the bag SHALL reload the inventory, drop the selected cells that no longer exist and lower a selected quantity that exceeds the stack to the stack; otherwise the text SHALL be the screen's text for the first known reason code, or "連線失敗" when the request did not reach the server or carries no known code, and the selection SHALL be unchanged.

#### Scenario: Confirming a batch

- **GIVEN** a wooden sword priced 15, a steel sword +2 priced 400 and 23 small potions priced 20 are selected
- **WHEN** the player presses "賣出"
- **THEN** the dialog lists the steel sword first with "精鍊與鑲嵌不會補償", then the wooden sword and the small potions ×23, and reads "共 25 件" and "獲得 437 金錢"

#### Scenario: Lowering a stack in the dialog

- **WHEN** the player presses − on the small potions row 13 times and then "確定賣出"
- **THEN** the dialog read "共 12 件" and "獲得 307 金錢" before the press, and one request is sent with the wooden sword ×1, the steel sword ×1 and the small potions ×10

#### Scenario: Quantity limits in the dialog

- **WHEN** the small potions row shows 1, or shows 23 of a stack of 23
- **THEN** − is disabled at 1 and + is disabled at 23, and the rows of the two swords have no − or + button

#### Scenario: A successful batch

- **WHEN** the batch request of the previous scenario succeeds
- **THEN** the dialog closes, the bag is out of batch sale mode with 13 small potions and neither sword, and the notice reads "賣出 12 件，獲得 307 金錢"

#### Scenario: Cancelling keeps the selection

- **WHEN** the player lowers the small potions to 10 in the dialog and presses "取消"
- **THEN** the dialog closes, the three cells are still selected and the bar reads "已選 12 件" and 307 money

#### Scenario: The request does not reach the server

- **WHEN** "確定賣出" is pressed and the request fails without reaching the server
- **THEN** the failure popup reads "連線失敗", the dialog is still open and the selection is unchanged

#### Scenario: A stack changed on the server

- **GIVEN** 23 small potions and a wooden sword are selected, and the server now holds 8 small potions and no wooden sword
- **WHEN** "確定賣出" is pressed and the server answers `INVALID_QUANTITY`
- **THEN** the failure popup reads "道具數量已變動", the inventory is reloaded, the dialog lists only the small potions ×8 and reads "共 8 件" and "獲得 80 金錢"

#### Scenario: The controls behind the dialog cannot change the selection

- **GIVEN** three cells are selected and the dialog is open
- **WHEN** the player tries to reach a cell of the grid or "全選" with the keyboard
- **THEN** neither can be focused or pressed, and the dialog still lists the three rows
