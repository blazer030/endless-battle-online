## MODIFIED Requirements

### Requirement: Monster detail window of the information page

A monster's detail SHALL open in the same window as a job's detail: over the list on a viewport 768 pixels wide or more, closed by its ✕ or by selecting outside it; as a full page with a title bar reading 怪物 below 768. The list under it SHALL keep its scroll position and SHALL NOT scroll while the detail is open; closing SHALL return keyboard focus to the card that opened it. The top part SHALL show the battle background of the monster's place with the monster's picture over it and SHALL stay in place while the rest scrolls.

Below it the detail SHALL show:

- the monster's name, its element as `<element name>屬性`, the mark 稀有 when its rarity is rare, and where it is met: the place's name, followed by a full-width space and its sub-place names joined by 、 when the monster's `subPlaces` is not empty;
- 技能: one entry per skill with its name, `發動率 <rate>%` and the texts of its effect rows at the selected star level, or 沒有技能 when the monster has none;
- 能力: the level range at the selected star level as `Lv <minimum>～<maximum>`, a choice of the star levels the monster's data has under the label 星數 that is the same selection as the list's, and the values HP, SP, 物理傷害, 魔法傷害, 物理護甲, 魔法護甲, 力量, 智力, 敏捷, 精神, 經驗 and 金錢, each written as `<minimum>～<maximum>` with thousands separators, or as the one number when both are equal;
- 掉落: the monster's drops at the selected star level and its place's drops in one list ordered from the highest chance to the lowest (among equal chances the monster's first, then content order), each with the item's picture, its name and its chance. A drop limited to monster levels that the selected star level's range does not touch SHALL be left out.

A chance SHALL be 100 divided by the drop's denominator, written as a percentage: at 1% or more with one decimal and a trailing `.0` removed, below 1% with two significant digits.

#### Scenario: Opening a detail

- **GIVEN** the monster list at star level 2
- **WHEN** the visitor selects the card of 史萊姆王, whose id is `monster-7`
- **THEN** the detail of 史萊姆王 is open, the address is `/info/monsters/monster-7?area=<the first area>&stars=2` (史萊姆王 is met in the first area), and the list under it has not moved

#### Scenario: Closing returns to the list

- **GIVEN** the detail of 史萊姆王 opened from its card
- **WHEN** the visitor selects ✕
- **THEN** the detail is closed, the address is `/info/monsters?stars=2` and keyboard focus is on the card of 史萊姆王

#### Scenario: Where the monster is met

- **GIVEN** a place 中央平原 with the sub-places 香茅綠地 and 綠風草地
- **WHEN** the detail is shown for a monster with the `subPlaces` of the example
- **THEN** the line under its name reads as in the example

##### Example: place line

| subPlaces | Line |
| --- | --- |
| (empty) | 中央平原 |
| 香茅綠地 | 中央平原　香茅綠地 |

#### Scenario: Stats follow the star level

- **GIVEN** a monster whose star level 1 has levels 3 to 4 with health points 110 and 116, experience 55 and 58 and money 22 and 23, and whose star level 2 has levels 15 to 15 with health points 1198 and 1198
- **WHEN** the detail is shown at star level 1 and the visitor then selects star level 2 in the detail
- **THEN** the detail first shows `Lv 3～4`, HP `110～116`, 經驗 `55～58` and 金錢 `22～23`, then `Lv 15` and HP `1,198`, and the address carries `stars=2`

#### Scenario: Skills

- **GIVEN** a monster with the skill 火球 at activation rate 15 whose effect rows at star level 1 read 魔法傷害 120%, and a monster with no skill
- **WHEN** their details are shown
- **THEN** the first shows 火球, `發動率 15%` and 魔法傷害 120%, and the second shows 沒有技能

#### Scenario: Drops are merged and ordered

- **GIVEN** a monster with its own drop of 甲 at denominator 100 and a place with drops of 乙 at denominator 3 and 丙 at denominator 100
- **WHEN** the detail is shown
- **THEN** the drops read 乙 `33.3%`, 甲 `1%`, 丙 `1%` in that order

#### Scenario: A drop outside the level range is left out

- **GIVEN** a monster at levels 3 to 4 at star level 1 and 15 to 16 at star level 2, with a drop of 丁 limited to monster levels 10 and above
- **WHEN** the detail is shown at star level 1 and then at star level 2
- **THEN** 丁 is not listed at star level 1 and is listed at star level 2

#### Scenario: Writing a chance

##### Example: denominator to text

| denominator | Text |
| --- | --- |
| 1 | 100% |
| 3 | 33.3% |
| 100 | 1% |
| 129 | 0.78% |
| 1296 | 0.077% |

#### Scenario: Phone width

- **WHEN** a monster's detail is shown at a width of 390 pixels
- **THEN** it fills the page under a title bar reading 怪物 with ‹ or ✕ controls, and the document does not scroll sideways

#### Scenario: Opening a monster that is not met at the selected star level

- **GIVEN** the list at star level 1 and a monster whose data has the star levels 3 to 5
- **WHEN** the monster's detail is opened from a link of another detail or by its address
- **THEN** the selected star level becomes 3, the detail offers the star levels 3, 4 and 5, and the address carries `stars=3`

#### Scenario: A place drop limited by monster level

- **GIVEN** a monster at levels 3 to 4 at star level 1 and 15 to 16 at star level 2, whose place lists a drop of 戊 limited to monster levels 10 and above
- **WHEN** the detail is shown at star level 1 and then at star level 2
- **THEN** 戊 is not listed at star level 1 and is listed at star level 2

---

### Requirement: Item detail window of the information page

An item's detail SHALL open in the same window as the other details, with a title bar reading 道具 below 768 pixels. Its head SHALL show the item's picture, its name and a line with its category name followed, when the item has a sell price, by a full-width space and 賣出 `<sell price>` 金錢.

Below the head the detail SHALL show, each part only when it has content: 能力 — the ability tags, 魔石孔 with the number of holes when above 0 and 精鍊上限 written `+<refine maximum>` when above 0; 裝備條件 — one tag per required stat with its value; 附帶技能 — the weapon skill's name with `Lv <level>`, `發動率 <rate>%` and the texts of its effect rows.

It SHALL always show 取得方式 with one group per kind of source the item has, in this order:

- 商店: `Lv <shop level>` and `<price> 金錢`;
- 怪物掉落: one row per `monsterDrops` entry with the monster's picture, name, place name and chance; when the entry's `stars` is not null the row SHALL also name its stars, a single star as `<n> 星` and several as `<first>～<last> 星` (or joined by 、 when they are not consecutive);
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

---

#### Scenario: A monster drop names its stars

- **GIVEN** an item with two `monsterDrops` entries for 史萊姆 of 中央平原: denominator 400 with stars 1, and denominator 300 with stars 2
- **WHEN** the item's detail is opened
- **THEN** 怪物掉落 shows two rows for 史萊姆: one with `1 星` and `0.25%`, then one with `2 星` and `0.33%`
