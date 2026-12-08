## MODIFIED Requirements

### Requirement: Stats panel and previews

The stats panel SHALL have two tabs, 能力 and 戰鬥. The 能力 tab SHALL show strength, intelligence, agility and spirit and, below them, a row with maximum health points (HP) and maximum mana points (SP). The 戰鬥 tab SHALL show a table headed 物理 and 魔法 with the rows 傷害 (physical damage and magic damage maximums), 護甲 (physical armor and magic armor), 暴擊 (physical and magic critical ratings) and 暴擊抵抗 (physical and magic critical resistance ratings), and below it the single values 命中, 迴避, 魔法抵抗 and 異常狀態抵抗. The 能力 tab SHALL be selected when the bag screen opens, and the selected tab SHALL stay selected while details open and close. The tabs SHALL be selectable while details are open, and selecting one SHALL NOT close the details. While a preview changes a value on the tab that is not selected, that tab's name SHALL be followed by "▲" when a value there rises, "▼" when one falls, and "▲▼" when both happen. Every value SHALL be computed from the character's job, base stats, base maximum health points and mana points, and the inventory's equipment bonus and `ratingPerStat` with the same formulas as the server (the `character-stats` and `combat-formulas` capabilities), and SHALL be shown with thousands separators. While the details of an equipment item in the bag are open, the panel SHALL show the values after swapping it into its slot; while the details of an equipped item are open, the values after unequipping it. A value that rises SHALL be green with "▲" to the left of the number, a value that falls red with "▼" to the left of the number; unchanged values keep their colour.

#### Scenario: Current values match the server

- **WHEN** the bag screen shows a character's stats with no details open
- **THEN** every value equals the character response's stats

##### Example: swap preview

- **GIVEN** a 戰士 with strength 20 and agility 10, an equipped sword with physical attack 8 and an unequipped sword with physical attack 12 and strength 2
- **WHEN** the player opens the unequipped sword's details
- **THEN** strength shows ▲ 22 and 物理 傷害 shows ▲ 34 (30 before), and 護甲, 命中 and 迴避 are unchanged

#### Scenario: A change on the other tab is marked

- **GIVEN** the 能力 tab is selected and an unequipped armor whose only bonus is physical armor 25
- **WHEN** the player opens the armor's details
- **THEN** the 戰鬥 tab's name is followed by ▲, and after the player selects 戰鬥 the 物理 護甲 row shows ▲ 25 and neither tab name carries a mark for the selected tab

##### Example: rating preview

- **GIVEN** a character with agility 10 and spirit 10, `ratingPerStat` 10, nothing equipped, and an unequipped ring with agility 2 and status resistance 25
- **WHEN** the player opens the ring's details
- **THEN** 命中, 迴避 and 物理 暴擊 and 暴擊抵抗 show ▲ 120, 異常狀態抵抗 shows ▲ 125, and 魔法 暴擊, 暴擊抵抗 and 魔法抵抗 stay 100

##### Example: armor preview

- **GIVEN** base maximum health points 900, no body armor equipped, and an unequipped armor with physical armor 25 and maximum health points 100
- **WHEN** the player opens the armor's details
- **THEN** 物理 護甲 shows ▲ 25 and HP shows ▲ 1,000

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
| proficiency book amount 50 | 效果 技能點 +50 |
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

### Requirement: Sorting

The usage note SHALL show the category name and a sort button with the current sort and direction. The sort menu SHALL offer, for Weapon: 種類, 取得順序, 物理攻擊, 魔法攻擊; for Head, Body, Hand and Foot: 種類, 取得順序, 物理護甲, 魔法護甲; for Accessory: 種類, 取得順序, 物理攻擊, 魔法攻擊, 物理護甲, 魔法護甲; for the other six categories: 種類, 取得順序, 數量. 種類 SHALL order by content order and then higher refine level first; 取得順序 by inventory id ascending; 物理攻擊, 魔法攻擊, 物理護甲 and 魔法護甲 by the item's bonus plus refine bonus plus socketed stones, higher first; 數量 by quantity, larger first; ties SHALL follow 種類. Choosing the current sort again SHALL toggle between ascending and descending, which reverses only the main key; choosing another sort SHALL select it ascending. Each category SHALL remember its own sort and direction in the browser's local storage; the default is 種類 ascending, also when the storage cannot be read.

#### Scenario: Toggle direction

- **WHEN** the player chooses 物理攻擊 for weapons and then chooses 物理攻擊 again
- **THEN** weapons with lower attack come first, and weapons with equal attack keep content order

##### Example: weapon order

| Weapons (content order, attack) | Sort | Order shown |
| --- | --- | --- |
| A (1, 8), B (2, 12), C (3, 8) | 物理攻擊 | B, A, C |
| A (1, 8), B (2, 12), C (3, 8) | 物理攻擊 descending | A, C, B |
| A (1, 8), B (2, 12), C (3, 8) | 種類 descending | C, B, A |

#### Scenario: Sort remembered per category

- **WHEN** the player sorts weapons by 物理攻擊, leaves the bag screen and opens it again
- **THEN** weapons are sorted by 物理攻擊 and consumables by 種類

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

## ADDED Requirements

### Requirement: Rating bonuses on items are listed by name

Wherever an item's bonuses are listed (the bag's details and socket lines, the shop's menu and purchase card, the forge's lists and result popups), a battle rating bonus SHALL be listed like the other bonuses, after them, with these names: 命中, 迴避, 物理暴擊, 魔法暴擊, 物理暴擊抵抗, 魔法暴擊抵抗, 魔法抵抗 and 異常狀態抵抗. A rating bonus of 0 SHALL NOT be listed. The difference shown beside a bonus in the bag's details and on the shop's purchase card SHALL have thousands separators.

#### Scenario: A ring with a rating bonus

- **WHEN** the bag shows the details of an item whose bonus is agility 2 and status resistance 25
- **THEN** its bonus lines are `敏捷 +2` and `異常狀態抵抗 +25`

#### Scenario: Items without rating bonuses are unchanged

- **WHEN** the bag shows the details of an item whose rating bonuses are all 0
- **THEN** no rating line is shown

#### Scenario: A four-digit difference

- **WHEN** the details of an item show a bonus that is 1200 higher than the equipped item's
- **THEN** the difference reads `▲ 1,200`
