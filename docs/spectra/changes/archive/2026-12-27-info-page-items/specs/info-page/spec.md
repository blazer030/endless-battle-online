## ADDED Requirements

### Requirement: Item addresses of the information page

The item section SHALL be addressed like the other sections: `/info/items` is the item list, `?category=<category>` selects the category and `?source=<shop, drop, recipe or honour>` the way of obtaining, and `/info/items/<item id>` is the list with that item's detail open, keeping both parameters. The categories are written `weapon`, `head`, `body`, `hand`, `foot`, `accessory`, `consumable`, `stone`, `refine-stone`, `material`, `medal` and `key`. The category `weapon` and no source filter are the defaults and SHALL NOT be written in the address. A `category` or `source` value that is not one of these SHALL be replaced by its default, and an item id the data does not contain SHALL be replaced by `/info/items` with the parameters kept. When an item's address is opened without `category`, the list SHALL show the item's own category and the address SHALL be completed with it. These replacements and changing the category or the source SHALL NOT add a history entry. The search text and the number of items shown SHALL NOT be part of the address.

#### Scenario: Item addresses

- **GIVEN** item data with the weapon `item-1` and the material `item-2`
- **WHEN** an address of the example is opened
- **THEN** the address shown and the view are as in the example

##### Example: where an item address leads

| Address opened | Address shown | View |
| --- | --- | --- |
| `/info/items` | `/info/items` | weapons, every source |
| `/info/items?category=weapon` | `/info/items` | weapons, every source |
| `/info/items?category=material&source=drop` | `/info/items?category=material&source=drop` | dropped materials |
| `/info/items?category=sword&source=gift` | `/info/items` | weapons, every source |
| `/info/items/item-2` | `/info/items/item-2?category=material` | materials with the detail of `item-2` open |
| `/info/items/item-999?source=shop` | `/info/items?source=shop` | weapons the shop sells, no detail |

### Requirement: Item list of the information page

With this requirement the item section exists, so the header shows the tab 道具 after 職業 and 怪物. The item section SHALL show a filter panel and the list under it. The filter panel SHALL have the title 道具; a search field with the placeholder 道具名稱 and, once it holds text, a button that clears it; the ways of obtaining 全部, 商店, 掉落, 配方 and 勳章所; and the categories 武器, 頭部, 身體, 手部, 腳部, 飾品, 消耗品, 魔石, 精鍊石, 材料, 勳章 and 鑰匙, each followed by the number of its items that match the selected way of obtaining. The data comes from `GET /api/public/info/items` (capability `public-game-data`).

An item matches 商店 when the shop sells it, 掉落 when a monster or a place drops it, 配方 when a recipe makes it, 勳章所 when an honour exchange gives it, and 全部 always. Without search text the list SHALL show the matching items of the selected category in the data's order. With search text it SHALL show the matching items of every category whose name contains the text, no category SHALL be marked as selected, and the panel SHALL show the count as `<count> 件`; selecting a category SHALL clear the search text. The list SHALL show at most 60 items at first; while more remain, a button 再顯示 `<n>` 件 — n being the smaller of 60 and the number remaining — SHALL show that many more. Changing the category, the way of obtaining or the search text SHALL return to 60. When nothing matches, the list SHALL be replaced by 沒有「<text>」 when there is search text and 沒有符合的道具 otherwise.

Each row SHALL show the item's picture (the item placeholder when it has none) and its name. An item with abilities SHALL show them as tags; an item without SHALL show, in one line, the ways it is obtained joined by 、 — 商店, 掉落, 配方, 勳章所, 寶箱 — or 尚未開放的地區 when only unreleased places drop it, or 目前沒有取得方式 when it has none. Selecting a row SHALL open the item's detail.

An item's abilities SHALL be written as in the example, using the stat names the game's item displays use.

While the data is loading the section SHALL show 讀取中; when the request fails it SHALL show 讀取失敗 with a 重試 button.

#### Scenario: The tab opens the section

- **GIVEN** a visitor on the job list
- **WHEN** the visitor selects the tab 道具
- **THEN** the address is `/info/items` and the item list is shown

#### Scenario: Categories carry counts

- **GIVEN** item data with three weapons, one of them sold by the shop, and two materials, both dropped
- **WHEN** the item section is opened and the visitor then selects 商店
- **THEN** the categories first read 武器 3 and 材料 2, then 武器 1 and 材料 0, and the list shows the one weapon the shop sells

#### Scenario: Searching across categories

- **GIVEN** item data with the weapon 鐵劍, the material 鐵礦 and the weapon 木刀
- **WHEN** the visitor types 鐵 in the search field
- **THEN** 鐵劍 and 鐵礦 are listed, 木刀 is not, the panel reads `2 件` and no category is marked as selected

#### Scenario: Selecting a category clears the search

- **GIVEN** a visitor who typed 鐵 in the search field
- **WHEN** the visitor selects 材料
- **THEN** the search field is empty and the materials are listed

#### Scenario: Sixty at a time

- **GIVEN** a category with 130 matching items
- **WHEN** the section shows it and the visitor selects the button twice
- **THEN** 60 rows and a button 再顯示 60 件 are shown, then 120 rows and a button 再顯示 10 件, then 130 rows and no button

#### Scenario: Nothing matches

- **GIVEN** item data with no key that an honour exchange gives
- **WHEN** the visitor selects 鑰匙 and 勳章所, and then types 不存在 in the search field
- **THEN** the list first reads 沒有符合的道具 and then 沒有「不存在」

#### Scenario: Ability tags

- **WHEN** an item of the example is shown
- **THEN** its tags read as in the example

##### Example: abilities to tags

| Item | Tags |
| --- | --- |
| a weapon with physical attack 15 and agility -5 | 物理攻擊 +15, 敏捷 -5 |
| a stone with a fixed strength of 3 | 力量 +3 |
| a stone with a random strength from 1 to 5 | 力量 +1～5 |
| a refine stone with physical armor from 2 to 4 | 物理護甲 +2～4 |
| a supply restoring 1200 health points | 回復 HP 1,200 |
| an experience capsule of amount 5000 | 經驗 +5,000 |
| a bag expansion of amount 5 | 背包格數 +5 |
| a stone box of amount 3 | 開出魔石 3 顆 |
| a refine box of amount 2 | 開出精鍊石 LV2 1 顆 |
| a pet egg of the place 中央平原 | 孵化 中央平原的怪物 |
| an elixir of experience, multiplier 1.5, 7200 seconds | 經驗 ×1.5, 時間 2 小時 |

#### Scenario: A row without abilities

- **WHEN** a material of the example is shown in the list
- **THEN** the line under its name reads as in the example

##### Example: the line under the name

| Sources | Line |
| --- | --- |
| dropped by a monster, made by a recipe | 掉落、配方 |
| sold by the shop | 商店 |
| opened from a box | 寶箱 |
| only unreleased places drop it | 尚未開放的地區 |
| none | 目前沒有取得方式 |

#### Scenario: The request fails

- **GIVEN** the request for the item data fails
- **WHEN** the item section is opened
- **THEN** 讀取失敗 and a 重試 button are shown, and selecting 重試 requests the data again

### Requirement: Item detail window of the information page

An item's detail SHALL open in the same window as the other details, with a title bar reading 道具 below 768 pixels. Its head SHALL show the item's picture, its name and a line with its category name followed, when the item has a sell price, by a full-width space and 賣出 `<sell price>` 金錢.

Below the head the detail SHALL show, each part only when it has content: 能力 — the ability tags, 魔石孔 with the number of holes when above 0 and 精鍊上限 written `+<refine maximum>` when above 0; 裝備條件 — one tag per required stat with its value; 附帶技能 — the weapon skill's name with `Lv <level>`, `發動率 <rate>%` and the texts of its effect rows.

It SHALL always show 取得方式 with one group per kind of source the item has, in this order:

- 商店: `Lv <shop level>` and `<price> 金錢`;
- 怪物掉落: one row per monster with its picture, name, place name and chance;
- 地點掉落: one row per place with its name, its area's name and chance;
- one group per recipe, headed 配方, `成功率 <rate>%` and `<cost> 金錢`, with 一次 `<n>` 個 added when the recipe makes more than one, and one row per material with its picture, name and `× <quantity>`; a material that has no source of its own SHALL carry the note 目前沒有取得方式;
- one group per honour exchange, headed 勳章所, with 一次 `<n>` 個 added when it gives more than one, and one row per cost item with `× <quantity>`;
- 寶箱: one row per box;
- 掉落 with the text 尚未開放的地區 when only unreleased places drop it;
- the text 目前沒有取得方式 when the item has none of the above.

Chances SHALL be written as in the monster detail. When other public items are made from the item, the detail SHALL show 可以做成 with one row per such item.

#### Scenario: Head of the detail

- **WHEN** the detail is shown for the weapon 木刀 with sell price 3 and for a medal 銅勳章
- **THEN** the lines under the names read `武器　賣出 3 金錢` and `勳章`

#### Scenario: Equipment parts

- **GIVEN** a weapon with physical attack 15, one hole, a refine maximum of 3 and a requirement of strength 20
- **WHEN** its detail is shown
- **THEN** 能力 shows 物理攻擊 +15, 魔石孔 1 and 精鍊上限 +3, 裝備條件 shows 力量 20, and there is no 附帶技能

#### Scenario: A material shows only how to get it

- **GIVEN** a material with no abilities and no requirement
- **WHEN** its detail is shown
- **THEN** there is no 能力, 裝備條件 or 附帶技能, and 取得方式 is shown

#### Scenario: Shop and drops

- **GIVEN** an item sold at shop level 3 for 200, dropped by 史萊姆 of 中央平原 at denominator 3 and by the place 中央平原 of 中央大陸 at denominator 100
- **WHEN** its detail is shown
- **THEN** 取得方式 shows 商店 with `Lv 3` and `200 金錢`, 怪物掉落 with 史萊姆, 中央平原 and `33.3%`, and 地點掉落 with 中央平原, 中央大陸 and `1%`, in that order

#### Scenario: Recipes

- **GIVEN** 鐵劍 made by a recipe with success rate 80 and cost 1000 from 鐵礦 × 2 and 木刀 × 1, where 鐵礦 has no source of its own, and 藥水 made three at a time by a recipe with success rate 100 and cost 0
- **WHEN** their details are shown
- **THEN** the first shows a group headed 配方, `成功率 80%` and `1,000 金錢` with the rows 鐵礦 `× 2` carrying 目前沒有取得方式 and 木刀 `× 1`, and the second a group headed 配方, `成功率 100%`, `0 金錢` and 一次 3 個

#### Scenario: Honour exchange and boxes

- **GIVEN** 勳章劍 given by an honour exchange costing 銅勳章 × 13, and 白精鍊石LV1 opened from 精鍊寶盒
- **WHEN** their details are shown
- **THEN** the first shows a group 勳章所 with the row 銅勳章 `× 13`, and the second a group 寶箱 with the row 精鍊寶盒

#### Scenario: No way to obtain

- **WHEN** the detail is shown for an item with no source and for an item only unreleased places drop
- **THEN** the first shows 目前沒有取得方式 and the second shows 掉落 with 尚未開放的地區

#### Scenario: What it is made into

- **GIVEN** 鐵礦 whose `usedIn` holds 鐵劍 and 鐵盾
- **WHEN** its detail is shown
- **THEN** 可以做成 lists 鐵劍 and 鐵盾

### Requirement: Details of the information page link to each other

Inside a detail, selecting an item row — a material, a cost item, a box or an item made from this one — SHALL show that item's detail, and selecting a monster row SHALL show that monster's detail. In the monster detail each drop SHALL be such an item row whenever the item is in the item data. Moving this way SHALL replace only the window's content, add a history entry with the new detail's address, and show a ‹ control that returns to the previous detail; the list under the window SHALL NOT change or scroll, and the header SHALL keep marking the section of that list. Closing the window SHALL return to the address of the list under it. Selecting a place row under 地點掉落 SHALL close the window and show the monster section with that place's area selected.

Opening or reloading a detail's address SHALL show the list of the section the address belongs to under the window. The data of another section that a detail needs SHALL be requested when the detail is shown, once; until it has arrived, or when the request fails, rows that depend on it SHALL be shown as plain rows that cannot be selected.

#### Scenario: Following a recipe

- **GIVEN** the item list with the detail of 鐵劍 open, whose recipe uses 鐵礦
- **WHEN** the visitor selects the row 鐵礦 and then ‹
- **THEN** the window first shows the detail of 鐵礦 with the address `/info/items/<id of 鐵礦>` and a ‹ control, then the detail of 鐵劍 again, and the list under the window has not moved

#### Scenario: From an item to a monster and back to the list

- **GIVEN** the list of materials with the detail of 獸皮 open, which 史萊姆 drops
- **WHEN** the visitor selects the row 史萊姆 and then ✕
- **THEN** the window first shows the detail of 史萊姆 with the address `/info/monsters/<id of 史萊姆>` while the tab 道具 stays marked and the materials stay under the window, and then the window is closed with the address `/info/items?category=material`

#### Scenario: From a monster's drop to the item

- **GIVEN** the monster list with the detail of 史萊姆 open, which drops 獸皮, and the item data loaded
- **WHEN** the visitor selects the drop 獸皮
- **THEN** the window shows the detail of 獸皮 and the monster list stays under it

#### Scenario: A drop that is not a public item

- **GIVEN** the detail of a monster one of whose drops is not in the item data
- **WHEN** the detail is shown
- **THEN** that drop is shown with its name and chance and cannot be selected

#### Scenario: The other section's data fails

- **GIVEN** the request for the item data fails
- **WHEN** a monster's detail is shown
- **THEN** its drops are shown with their names and chances and cannot be selected

#### Scenario: To a place

- **GIVEN** the detail of an item that the place 魔法森林 of the area `magic` drops
- **WHEN** the visitor selects the row 魔法森林
- **THEN** the window is closed and the monster section shows the places of `magic` at the address `/info/monsters?area=magic`

#### Scenario: Reloading a detail reached through a link

- **GIVEN** a visitor who reached the detail of 史萊姆 from the item list
- **WHEN** the document is reloaded
- **THEN** the detail of 史萊姆 is open over the monster list and the tab 怪物 is marked
