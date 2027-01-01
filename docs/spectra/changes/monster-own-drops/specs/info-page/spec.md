## MODIFIED Requirements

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

A percentage SHALL be written as in the monster detail. A 怪物掉落 or 地點掉落 row SHALL show the chance of each star level separately: one line per star level at which the source gives the item, from the lowest star to the highest, each reading `<star> 星 <percentage>`; a star level at which it does not give the item SHALL have no line. When the source gives the item at every star level of the area with the same chance, the row SHALL show that one percentage without a star. When other public items are made from the item, the detail SHALL show 可以做成 with one row per such item.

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

#### Scenario: Chances by star

- **WHEN** the detail is shown for an item whose source has the chances of a row in the example
- **THEN** the row of that source shows the lines of the example in that order

##### Example: an area with five star levels

| Denominators by star | Lines |
| --- | --- |
| 1: 25, 2: 20, 3: 15, 4: 12, 5: 10 | `1 星 4%`, `2 星 5%`, `3 星 6.7%`, `4 星 8.3%`, `5 星 10%` |
| 3: 200, 4: 120, 5: 70 | `3 星 0.50%`, `4 星 0.83%`, `5 星 1.4%` |
| 1 to 5: 3 | `33.3%` |
| 5: 2 | `5 星 50%` |
| 2: 20, 3: 20 | `2 星 5%`, `3 星 5%` |
