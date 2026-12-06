## ADDED Requirements

### Requirement: Opening a box shows a result popup

When the player uses a consumable whose kind is `StoneBox` or `RefineBox` and the use succeeds, the bag screen SHALL show a popup named "開箱結果" on the certificate paper instead of the one-line notice. The popup SHALL show the box's image and name and one row per entry of `obtained`, in the order returned, each with the item's content image (the category placeholder when there is none), its name and "×{quantity}". With more than 4 rows the list SHALL scroll inside the popup.

The popup SHALL count the boxes of the same item id left in the returned inventory (quantities summed). When at least one is left it SHALL show "剩 {N} 個" and two buttons, "確定" and "再開一個"; when none is left it SHALL show only "確定". "確定" or pressing outside the popup SHALL close it. "再開一個" SHALL use one more box of the same item id while the shared waiting dots block input; on success the popup SHALL show only the new result and the new count, and the screen SHALL show the new inventory; on failure the result popup SHALL close and the shared failure popup SHALL show the reason text. Other consumables SHALL keep the one-line notice.

#### Scenario: Open one of several boxes

- **WHEN** the player holds 3 魔石寶箱, presses "使用" and the box grants 1 火之魔石
- **THEN** the details card closes, no notice appears, and the "開箱結果" popup shows 魔石寶箱, one row "火之魔石 ×1", "剩 2 個" and the buttons "確定" and "再開一個"

#### Scenario: Open the last box

- **WHEN** the player uses their only 精鍊寶盒
- **THEN** the popup shows the granted refine stone, no "剩" line and only "確定"

#### Scenario: Open another

- **WHEN** the popup shows "剩 2 個" and the player presses "再開一個" and the box grants 1 水之魔石
- **THEN** one more use request is sent, and the popup then shows only "水之魔石 ×1" and "剩 1 個"

#### Scenario: Opening another fails

- **WHEN** the player presses "再開一個" and the server refuses with `BAG_FULL`
- **THEN** the result popup closes and the failure popup shows "背包已滿"

#### Scenario: Other consumables keep the notice

- **WHEN** the player uses an experience capsule
- **THEN** no "開箱結果" popup appears and the notice reads "使用了 經驗膠囊：經驗值 +9,000，升級了！" style text

##### Example: popup content

| Box used | Same box left in the bag | Rows | Remaining line | Buttons |
| --- | --- | --- | --- | --- |
| 魔石寶箱 granting A | 2 | A ×1 | 剩 2 個 | 確定, 再開一個 |
| 大魔石寶箱 granting A and B | 0 | A ×1, B ×1 | none | 確定 |
| 精鍊寶盒 granting R | 1 | R ×1 | 剩 1 個 | 確定, 再開一個 |

## MODIFIED Requirements

### Requirement: Item actions

The details card SHALL offer actions by item:

| Item | Sell | Main action |
| --- | --- | --- |
| equipment in the bag | yes | 裝備, disabled when requirements are not met |
| equipped item or supply slot item | no | 卸下, disabled with "背包這一類已滿，卸不下來" when its bag category (Consumable for the supply slot) has no room for it: the category is full and, for the supply slot, the non-enhanced stacks of the same item in the bag have less room left (99 − quantity, summed) than the slot holds |
| supply or capture item | yes | 放進補給欄 (whole stack, at most 99) |
| usable consumable | yes | 使用 |
| bag expansion ticket, stone, refine stone, material, key | yes | none |
| medal | no | none |

While a request is pending the shared waiting dots SHALL block input; on failure the shared failure popup SHALL show the reason text and the card stays open; on success the screen SHALL show the new inventory, reload the character, close the card and show a one-line notice for 2.4 seconds, except that opening a box shows the box result popup instead of a notice.

#### Scenario: Equip from the grid

- **WHEN** the player opens a sword's details and presses "裝備"
- **THEN** the sword appears in the Weapon slot, the card closes and the notice reads "已裝備 {name}"

##### Example: notices

| Action | Notice |
| --- | --- |
| use an experience capsule of 9000 that levels up | 使用了 經驗膠囊：經驗值 +9,000，升級了！ |
| use an elixir Attack ×1.05 for 7200 seconds | {name} 生效：物攻 ×1.05，持續 120 分鐘 |
| put 30 small potions in the supply slot | 小補給藥劑 ×30 放進補給欄 |
| unequip a helmet | 已卸下 {name} |
| sell 3 small potions for 30 | 賣出 小補給藥劑 ×3，獲得 30 金錢 |
| sell 1 sword for 100 | 賣出 {name}，獲得 100 金錢 |

#### Scenario: Supply unequip fills a matching stack

- **WHEN** the Consumable category is full and holds 51 small potions while the supply slot holds 30 small potions
- **THEN** the supply slot's "卸下" is enabled

#### Scenario: Failure keeps the card open

- **WHEN** the player presses "使用" and the server refuses with `BAG_FULL`
- **THEN** the failure popup shows "背包已滿" and after "確定" the details card is still open
