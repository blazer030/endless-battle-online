## MODIFIED Requirements

### Requirement: Item details

Clicking an item cell SHALL open its details card from the bottom; clicking the same cell, the backdrop or "×" SHALL close it. The card SHALL show the picture, name with `+N`, the category, "裝備中" for equipped items and "持有 N" for non-equipment. Equipment SHALL show its bonus rows with the difference from the item in the same slot (none for the equipped item itself), its requirements with unmet rows in red or "無", its weapon skill (name, level, activation rate) and its sockets ("已鑲 / 孔數", each stone's name on one line and its bonus on the line below, "空孔" for empty holes). Bonus names SHALL be the full names 物理攻擊, 魔法攻擊, 物理護甲, 魔法護甲 and HP 上限 (and 穿甲 for armor penetration); elixir and skill effects on the character SHALL be named 物理傷害, 魔法傷害, 物理護甲 and 魔法護甲. A name and its value SHALL NOT be split across lines; a list of bonuses SHALL break only after "、". Non-equipment SHALL show one effect row built from the item's values, and none for materials and medals.

#### Scenario: Effect rows

- **WHEN** the player opens the details of each non-equipment item
- **THEN** the effect row reads as in the table

##### Example: effect rows

| Item | Row |
| --- | --- |
| supply with 50 health points, 0 mana points | 回復 HP +50 |
| supply with 1500 health points, 300 mana points | 回復 HP +1,500、SP +300 |
| stat potion with strength 3 | 效果 力量 +3 |
| elixir Attack ×1.05 for 7200 seconds | 效果 物理傷害 ×1.05・120 分鐘 |
| experience capsule amount 9000 | 效果 經驗值 +9,000 |
| stone box amount 2 | 效果 打開獲得 2 顆魔石 |
| refine box amount 3 | 效果 打開獲得 1 顆 Lv 3 精鍊石 |
| pet egg amount 280 | 效果 孵出一隻寵物・能力 ×280 |
| capture net amount 8 | 效果 捕捉寵物・能力 ×8 |
| bag expansion ticket amount 5 | 效果 背包任一分類 +5 格 |
| fixed stone physical attack 5 | 鑲嵌效果 物理攻擊 +5 |
| fixed stone physical attack 5, magic armor -2 | 鑲嵌效果 物理攻擊 +5、魔法護甲 -2 |
| random stone physical attack 1～5, physical armor 1～3 | 鑲嵌效果 物理攻擊 +1～5、物理護甲 +1～3 |
| refine stone Lv 1, physical attack 1～2, physical armor 1～2 | 精鍊 Lv 1：物理攻擊 +1～2、物理護甲 +1～2 |
| key to 洞窟 for 86400 seconds | 效果 進入 洞窟 停留 24 小時 |
| material or medal | (no row) |

#### Scenario: A former proficiency book

- **WHEN** the player opens the details of 舞者心得書LV1, which is a material
- **THEN** the card shows no effect row and no "使用" action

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

Pressing "卸下" on an equipped item or "裝備" SHALL first show the shared confirmation popup when the action would make other equipment newly inactive (see "Confirmation before equipment becomes inactive" in the `action-feedback` capability), and SHALL send the request only after the popup's right button is pressed; cancelling SHALL leave the details card open. While a request is pending the shared waiting dots SHALL block input; on failure the shared failure popup SHALL show the reason text and the card stays open; on success the screen SHALL show the new inventory, reload the character, close the card and show a one-line notice for 2.4 seconds, except that opening a box shows the box result popup instead of a notice.

#### Scenario: Equip from the grid

- **WHEN** the player opens a sword's details and presses "裝備"
- **THEN** the sword appears in the Weapon slot, the card closes and the notice reads "已裝備 {name}"

##### Example: notices

| Action | Notice |
| --- | --- |
| use an experience capsule of 9000 that gains no level | 使用了 經驗膠囊：經驗值 +9,000 |
| use an experience capsule of 9000 that gains a level | no notice: the level-up popup opens (see the `level-up-popup` capability) |
| use an elixir Attack ×1.05 for 7200 seconds | {name} 生效：物理傷害 ×1.05，持續 120 分鐘 |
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

#### Scenario: Equipping that makes another item inactive asks first

- **GIVEN** a character with own agility 48 wearing an active ring with agility 5 and active boots that require agility 50, and an amulet in the bag with no agility
- **WHEN** the player opens the amulet's details and presses "裝備"
- **THEN** no request is sent and the confirmation popup reads "換上後以下裝備會失效", "還要裝備嗎？" and lists the boots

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
- **THEN** no "開箱結果" popup appears and the notice reads "使用了 經驗膠囊：經驗值 +9,000" style text when the capsule gains no level

##### Example: popup content

| Box used | Same box left in the bag | Rows | Remaining line | Buttons |
| --- | --- | --- | --- | --- |
| 魔石寶箱 granting A | 2 | A ×1 | 剩 2 個 | 確定, 再開一個 |
| 大魔石寶箱 granting A and B | 0 | A ×1, B ×1 | none | 確定 |
| 精鍊寶盒 granting R | 1 | R ×1 | 剩 1 個 | 確定, 再開一個 |
