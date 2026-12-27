## ADDED Requirements

### Requirement: A recipe of the item detail names the mission it needs

In the item detail window, a recipe whose data has a `requiredMissionTitle` SHALL show, under its materials, the line `需先完成任務「<title>」`. A recipe without one SHALL NOT show the line.

#### Scenario: A recipe that needs a mission

- **GIVEN** an item with two recipes, the first with `requiredMissionTitle` 鐵匠的請託 and the second with none
- **WHEN** the item's detail is shown
- **THEN** the first recipe shows `需先完成任務「鐵匠的請託」` under its materials and the second shows no such line

### Requirement: The monster filter panel stays at the top while the list scrolls

In the monster section, the filter panel SHALL stay at the top of the viewport, under the page header, while the list of places scrolls under it, so that the area and the star level can be changed from anywhere in the list. This holds at every width. It SHALL NOT apply while a detail is shown as a full page (below 768 pixels).

#### Scenario: Changing the star level far down the list

- **GIVEN** the monster list scrolled down to its last place
- **WHEN** the visitor looks at the top of the viewport
- **THEN** the filter panel with the star levels is there and selecting another star level changes the list without scrolling back up

## MODIFIED Requirements

### Requirement: The information page is public and addressed by its path

The game frontend SHALL serve the information page at every path that starts with `/info`. It SHALL be readable without signing in: opening it SHALL NOT request the character, start the adventure polling, create a Pixi application or redirect to the title screen, whether or not the browser holds a session. The address SHALL be the page's state.

For the job section: `/info/jobs` is the job list, `/info/jobs?view=growth` the job list showing growth, and `/info/jobs/<job id>` the job list with that job's detail open (keeping `?view=growth` when the list shows growth). A job id the list does not contain SHALL be replaced by `/info/jobs`.

For the monster section: `/info/monsters` is the monster list, `?area=<area id>` selects the area and `?stars=<star level>` the star level, and `/info/monsters/<monster id>` is the list with that monster's detail open, keeping both parameters. The first area and star level 1 are the defaults. Star level 1 SHALL NOT be written in the address; the first area SHALL NOT be written in the address of the list and SHALL be written, like any other area, while a monster's detail is open. An `area` value the data does not contain, and a `stars` value that is not a star level of the selected area, SHALL be replaced by its default, and a monster id the data does not contain SHALL be replaced by `/info/monsters` with the parameters kept. When a monster's address is opened without `area`, the list SHALL show the monster's own area and the address SHALL be completed with it. The search text SHALL NOT be part of the address.

`/info`, `/info/` and any path under `/info` that no section of this capability defines SHALL be replaced by `/info/jobs`. Every replacement above, and changing the area or the star level, SHALL NOT add a history entry. Moving between views SHALL change the address without reloading the document; reloading or opening an address directly SHALL show the same view; changing section, opening a detail, and moving from one detail to another, SHALL each add a history entry, so the browser's back button returns to the previous view.

#### Scenario: Opening the page without a session

- **WHEN** a visitor without a session opens `/info`
- **THEN** the job list is shown, the address is `/info/jobs`, and no request to an endpoint that needs authentication is made

#### Scenario: A deep link survives a reload

- **GIVEN** a visitor on `/info/jobs/job-10`
- **WHEN** the document is reloaded
- **THEN** the detail of 劍士 is open over the job list

#### Scenario: Back closes the detail

- **GIVEN** a visitor who opened the job list and then the detail of 劍士
- **WHEN** the browser's back button is pressed
- **THEN** the detail is closed, the address is `/info/jobs` and the job list is at the scroll position it was left at

#### Scenario: Paths that name nothing

##### Example: where an address leads

| Address opened | Address shown | View |
| --- | --- | --- |
| `/info` | `/info/jobs` | job list |
| `/info/nothing` | `/info/jobs` | job list |
| `/info/jobs/job-999` | `/info/jobs` | job list, no detail |
| `/info/jobs?view=growth` | `/info/jobs?view=growth` | growth tables |
| `/info/jobs/job-10?view=growth` | `/info/jobs/job-10?view=growth` | growth tables with the detail of `job-10` open |

#### Scenario: Monster addresses

- **GIVEN** monster data whose areas are `central` and `magic` in that order, with `monster-1` met in `central` and `monster-2` met in `magic`
- **WHEN** an address of the example is opened
- **THEN** the address shown and the view are as in the example

##### Example: where a monster address leads

| Address opened | Address shown | View |
| --- | --- | --- |
| `/info/monsters` | `/info/monsters` | monsters of `central` at star level 1 |
| `/info/monsters?area=central&stars=1` | `/info/monsters` | monsters of `central` at star level 1 |
| `/info/monsters?area=magic&stars=5` | `/info/monsters?area=magic&stars=5` | monsters of `magic` at star level 5 |
| `/info/monsters?area=nowhere&stars=9` | `/info/monsters` | monsters of `central` at star level 1 |
| `/info/monsters/monster-2` | `/info/monsters/monster-2?area=magic` | monsters of `magic` with the detail of `monster-2` open |
| `/info/monsters/monster-1?stars=3` | `/info/monsters/monster-1?area=central&stars=3` | monsters of `central` at star level 3 with the detail of `monster-1` open |
| `/info/monsters/monster-999?stars=3` | `/info/monsters?stars=3` | monsters of `central` at star level 3, no detail |

#### Scenario: Changing the star level does not add history

- **GIVEN** a visitor who opened the job list, then the monster section, then selected star level 3
- **WHEN** the browser's back button is pressed
- **THEN** the job list is shown




---

#### Scenario: A detail opened from a search keeps the list's area

- **GIVEN** monster data whose first area is `central`, with `monster-2` in the area `magic`
- **WHEN** the visitor, on `/info/monsters`, searches a name, opens the detail of `monster-2` from the results and reloads the page
- **THEN** the address is `/info/monsters/monster-2?area=central` before and after the reload, and the list under the detail shows the places of `central`

#### Scenario: A star level the area does not have

- **GIVEN** monster data whose area `central` has 2 star levels
- **WHEN** `/info/monsters?stars=4` is opened
- **THEN** the address shown is `/info/monsters` and the list is at star level 1

### Requirement: Monster list of the information page

The monster section SHALL show a filter panel and, under it, one block per place. The filter panel SHALL have the title 怪物, a search field with the placeholder 怪物名稱 and, once it holds text, a button that clears it; one choice per public area; and, under the label 星數, the star levels of the selected area, from 1 to the number of star levels that area has; with search text, from 1 to the largest number among the public areas. The data comes from `GET /api/public/info/monsters` (capability `public-game-data`).

Without search text the list SHALL show the places of the selected area, in the data's order. With search text it SHALL show, from every area, the monsters whose name contains the text, still grouped by place, with no area marked as selected; selecting an area SHALL clear the search text. A place with no monster to show SHALL be left out. When nothing matches, the list SHALL be replaced by a panel reading 沒有「<text>」.

Each place block SHALL have a heading over the place's battle background with the place's name, its level range at the selected star level written as `Lv <minimum>～<maximum>`, and its sub-place names joined by 、. Under the heading SHALL be one card per monster met there at the selected star level (a monster whose data has no entry for that star level is not met there at it). With search text, a monster whose name matches SHALL be listed even when it is not met at the selected star level: its card SHALL then show its level range at the lowest star level it is met at and the mark `<that star level> 星起` beside the 稀有 mark's place, and selecting it SHALL open its detail at that star level. Each card shows: the monster's picture, its name, its level range at the selected star level followed by its element as `<element name>屬性`, and the mark 稀有 when its rarity is rare. A range whose two ends are equal SHALL be written as the one number. A monster or place without a picture SHALL show the placeholder of that kind. Selecting a card SHALL open that monster's detail. At 768 pixels or more the cards SHALL fill each row with as many as fit; below 768 there SHALL be two to a row.

While the data is loading the section SHALL show 讀取中; when the request fails it SHALL show 讀取失敗 with a 重試 button that requests it again.

#### Scenario: Places of the selected area

- **GIVEN** monster data with the areas 中央大陸 and 魔法王國, where 中央平原 belongs to 中央大陸 and 魔法森林 to 魔法王國
- **WHEN** the monster section is opened
- **THEN** 中央大陸 is selected, the block of 中央平原 is shown and the block of 魔法森林 is not

#### Scenario: Selecting another area

- **GIVEN** the data of the previous scenario
- **WHEN** the visitor selects 魔法王國
- **THEN** the block of 魔法森林 is shown, the block of 中央平原 is not, and the address is `/info/monsters?area=magic`

#### Scenario: A place heading and a card

- **GIVEN** a place 中央平原 with the sub-places 香茅綠地 and 綠風草地 whose levels are 1 to 5 at star level 1 and 13 to 17 at star level 2, and a rare monster 史萊姆王 of element 水 met there at levels 2 to 2 at star level 1 and 14 to 14 at star level 2
- **WHEN** the list is shown at star level 1 and then at star level 2
- **THEN** the heading and the card read as in the example

##### Example: text per star level

| Star level | Heading | Card |
| --- | --- | --- |
| 1 | 中央平原, `Lv 1～5`, 香茅綠地、綠風草地 | 稀有, 史萊姆王, `Lv 2　水屬性` |
| 2 | 中央平原, `Lv 13～17`, 香茅綠地、綠風草地 | 稀有, 史萊姆王, `Lv 14　水屬性` |

#### Scenario: A common monster has no mark

- **GIVEN** a monster whose rarity is common
- **WHEN** its card is shown
- **THEN** the card has no 稀有 mark

#### Scenario: Searching across areas

- **GIVEN** monster data where 火龍 is met in a place of 中央大陸, 冰龍 in a place of 魔法王國 and 史萊姆 in a place of 中央大陸
- **WHEN** the visitor types 龍 in the search field
- **THEN** the cards of 火龍 and 冰龍 are shown under their places, the card of 史萊姆 is not, and no area is marked as selected

#### Scenario: Nothing matches

- **WHEN** the visitor types 不存在 in the search field
- **THEN** the list is replaced by the text 沒有「不存在」

#### Scenario: Selecting an area clears the search

- **GIVEN** a visitor who typed 龍 in the search field
- **WHEN** the visitor selects 魔法王國
- **THEN** the search field is empty and the places of 魔法王國 are shown

#### Scenario: Clearing the search

- **GIVEN** a visitor on 中央大陸 who typed 龍 in the search field
- **WHEN** the visitor selects the clear button
- **THEN** the search field is empty and the places of 中央大陸 are shown

#### Scenario: The request fails

- **GIVEN** the request for the monster data fails
- **WHEN** the monster section is opened
- **THEN** 讀取失敗 and a 重試 button are shown, and selecting 重試 requests the data again




---

#### Scenario: An area with fewer than five star levels

- **GIVEN** monster data whose only area has 2 star levels
- **WHEN** the monster section is opened
- **THEN** the list is shown and the star levels offered are 1 and 2

#### Scenario: A monster met only from a higher star level

- **GIVEN** a place with the monsters 史萊姆, whose data has the star levels 1 to 5, and 暗影獵手, whose data has the star levels 3 to 5
- **WHEN** the list is shown at star level 2 and then at star level 3
- **THEN** the place's block has only 史萊姆 at star level 2 and both monsters at star level 3

#### Scenario: Searching finds a monster of a higher star level

- **GIVEN** the list at star level 1 and a monster 暗影獵手 whose data has the star levels 3 to 5, with levels 30 to 32 at star level 3
- **WHEN** the visitor searches 暗影
- **THEN** the card of 暗影獵手 is listed with `Lv 30～32` and the mark `3 星起`, and selecting it opens its detail at star level 3

#### Scenario: A place with nothing to meet at the star level

- **GIVEN** a place whose only monster has the star levels 3 to 5
- **WHEN** the list is shown at star level 1
- **THEN** the place's block is left out

### Requirement: Monster detail window of the information page

A monster's detail SHALL open in the same window as a job's detail: over the list on a viewport 768 pixels wide or more, closed by its ✕ or by selecting outside it; as a full page with a title bar reading 怪物 below 768. The list under it SHALL keep its scroll position and SHALL NOT scroll while the detail is open; closing SHALL return keyboard focus to the card that opened it. The top part SHALL show the battle background of the monster's place with the monster's picture over it and SHALL stay in place while the rest scrolls.

Below it the detail SHALL show:

- the monster's name, its element as `<element name>屬性`, the mark 稀有 when its rarity is rare, and where it is met: the place's name, followed by a full-width space and its sub-place names joined by 、 when the monster's `subPlaces` is not empty;
- 技能: one entry per skill with its name, `發動率 <rate>%` and the texts of its effect rows at the selected star level, or 沒有技能 when the monster has none;
- 能力: the level range at the selected star level as `Lv <minimum>～<maximum>`, a choice of the star levels the monster's data has under the label 星數 that is the same selection as the list's, and the values HP, SP, 物理傷害, 魔法傷害, 物理護甲, 魔法護甲, 力量, 智力, 敏捷, 精神, 經驗 and 金錢, each written as `<minimum>～<maximum>` with thousands separators, or as the one number when both are equal;
- 掉落: the monster's own drops and its place's drops in one list ordered from the highest chance to the lowest (among equal chances the monster's own first, then content order), each with the item's picture, its name and its chance. A drop limited to monster levels that the selected star level's range does not touch SHALL be left out.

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



---

#### Scenario: Opening a monster that is not met at the selected star level

- **GIVEN** the list at star level 1 and a monster whose data has the star levels 3 to 5
- **WHEN** the monster's detail is opened from a link of another detail or by its address
- **THEN** the selected star level becomes 3, the detail offers the star levels 3, 4 and 5, and the address carries `stars=3`

#### Scenario: A place drop limited by monster level

- **GIVEN** a monster at levels 3 to 4 at star level 1 and 15 to 16 at star level 2, whose place lists a drop of 戊 limited to monster levels 10 and above
- **WHEN** the detail is shown at star level 1 and then at star level 2
- **THEN** 戊 is not listed at star level 1 and is listed at star level 2

### Requirement: Item addresses of the information page

The item section SHALL be addressed like the other sections: `/info/items` is the item list, `?category=<category>` selects the category and `?source=<shop, drop, recipe or honour>` the way of obtaining, and `/info/items/<item id>` is the list with that item's detail open, keeping both parameters. The categories are written `weapon`, `head`, `body`, `hand`, `foot`, `accessory`, `consumable`, `stone`, `refine-stone`, `material`, `medal` and `key`. The category `weapon` and no source filter are the defaults. No source filter SHALL NOT be written in the address; the category `weapon` SHALL NOT be written in the address of the list and SHALL be written, like any other category, while an item's detail is open. A `category` or `source` value that is not one of these SHALL be replaced by its default, and an item id the data does not contain SHALL be replaced by `/info/items` with the parameters kept. When an item's address is opened without `category`, the list SHALL show the item's own category and the address SHALL be completed with it. These replacements and changing the category or the source SHALL NOT add a history entry. The search text and the number of items shown SHALL NOT be part of the address.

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




---

#### Scenario: A detail opened from a search keeps the list's category

- **GIVEN** item data with the weapon `item-1` and the material `item-2`
- **WHEN** the visitor, on `/info/items`, searches a name, opens the detail of `item-2` from the results and reloads the page
- **THEN** the address is `/info/items/item-2?category=weapon` before and after the reload, and the list under the detail shows the weapons

### Requirement: Details of the information page link to each other

Inside a detail, selecting an item row — a material, a cost item, a box or an item made from this one — SHALL show that item's detail, and selecting a monster row SHALL show that monster's detail. In the monster detail each drop SHALL be such an item row whenever the item is in the item data. Moving this way SHALL replace only the window's content, add a history entry with the new detail's address, and show a ‹ control that returns to the previous detail; the list under the window SHALL NOT change or scroll, and the header SHALL keep marking the section of that list. Closing the window SHALL return to the address of the list under it. Selecting a place row under 地點掉落 SHALL close the window and show the monster section with that place's area selected.

The address of a detail reached through such a link SHALL carry `category` or `area` like any other detail address: a detail of the section whose list is under the window carries that list's category or area, and a detail of the other section carries the item's own category or the monster's own area, which is what opening that address directly shows.

Opening or reloading a detail's address SHALL show the list of the section the address belongs to under the window. The data of another section that a detail needs SHALL be requested when the detail is shown, once; until it has arrived, or when the request fails, rows that depend on it SHALL be shown as plain rows that cannot be selected.

#### Scenario: Following a recipe

- **GIVEN** the item list with the detail of 鐵劍 open, whose recipe uses 鐵礦
- **WHEN** the visitor selects the row 鐵礦 and then ‹
- **THEN** the window first shows the detail of 鐵礦 with the address `/info/items/<id of 鐵礦>?category=<the category of the list under the window>` and a ‹ control, then the detail of 鐵劍 again, and the list under the window has not moved

#### Scenario: From an item to a monster and back to the list

- **GIVEN** the list of materials with the detail of 獸皮 open, which 史萊姆 drops
- **WHEN** the visitor selects the row 史萊姆 and then ✕
- **THEN** the window first shows the detail of 史萊姆 with the address `/info/monsters/<id of 史萊姆>?area=<the area of 史萊姆>` while the tab 道具 stays marked and the materials stay under the window, and then the window is closed with the address `/info/items?category=material`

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



---
