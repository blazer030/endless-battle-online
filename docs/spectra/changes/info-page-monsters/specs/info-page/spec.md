## MODIFIED Requirements

### Requirement: The information page is public and addressed by its path

The game frontend SHALL serve the information page at every path that starts with `/info`. It SHALL be readable without signing in: opening it SHALL NOT request the character, start the adventure polling, create a Pixi application or redirect to the title screen, whether or not the browser holds a session. The address SHALL be the page's state.

For the job section: `/info/jobs` is the job list, `/info/jobs?view=growth` the job list showing growth, and `/info/jobs/<job id>` the job list with that job's detail open (keeping `?view=growth` when the list shows growth). A job id the list does not contain SHALL be replaced by `/info/jobs`.

For the monster section: `/info/monsters` is the monster list, `?area=<area id>` selects the area and `?stars=<1 to 5>` the star level, and `/info/monsters/<monster id>` is the list with that monster's detail open, keeping both parameters. The first area and star level 1 are the defaults and SHALL NOT be written in the address. An `area` or `stars` value the data does not contain SHALL be replaced by its default, and a monster id the data does not contain SHALL be replaced by `/info/monsters` with the parameters kept. When a monster's address is opened without `area`, the list SHALL show the monster's own area and the address SHALL be completed with it. The search text SHALL NOT be part of the address.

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
| `/info/monsters/monster-1?stars=3` | `/info/monsters/monster-1?stars=3` | monsters of `central` at star level 3 with the detail of `monster-1` open |
| `/info/monsters/monster-999?stars=3` | `/info/monsters?stars=3` | monsters of `central` at star level 3, no detail |

#### Scenario: Changing the star level does not add history

- **GIVEN** a visitor who opened the job list, then the monster section, then selected star level 3
- **WHEN** the browser's back button is pressed
- **THEN** the job list is shown

### Requirement: The information page has one header and responsive width

Every view of the information page SHALL have a header with the game's name 無盡戰記, one tab per section that exists, in the order 職業, 怪物, 道具, 機制 — a section exists once this capability has requirements for its list; with the job and monster sections the tabs are 職業 and 怪物 — and a 進入遊戲 link that loads the game at `/`. Selecting a tab SHALL show that section's list with no detail open. The data of a section SHALL be requested the first time the section is shown and SHALL NOT be requested again when the visitor returns to it. The header SHALL stay at the top while the view scrolls and SHALL be opaque. Behind the content the page SHALL show the daytime town panorama, blurred and fixed while the content scrolls. The page SHALL NOT be placed on the game stage. At a viewport width of 768 pixels or more the content SHALL be a centred column 1160 pixels wide; below 768 it SHALL use the full width with side margins and the tabs SHALL be on their own row of the header. At every width from 360 pixels up, no view SHALL scroll sideways as a whole; a table wider than the view SHALL scroll inside its own area.

#### Scenario: Phone width

- **WHEN** the job list is shown at a width of 390 pixels
- **THEN** the document does not scroll sideways, the tabs are on their own row and the cards are in one column

#### Scenario: Desktop width

- **WHEN** the job list is shown at a width of 1280 pixels
- **THEN** the content is a centred column and each tier shows five cards to a row

#### Scenario: Entering the game

- **WHEN** the visitor selects 進入遊戲
- **THEN** the browser loads `/`

#### Scenario: Moving between sections

- **GIVEN** a visitor on the job list with the detail of 劍士 open
- **WHEN** the visitor selects the tab 怪物
- **THEN** the address is `/info/monsters`, the monster list is shown and no detail is open

#### Scenario: A section's data is requested once

- **GIVEN** a visitor who opened the monster section and then the job section
- **WHEN** the visitor selects the tab 怪物 again
- **THEN** the monster list is shown without another request for the monster data

## ADDED Requirements

### Requirement: Monster list of the information page

The monster section SHALL show a filter panel and, under it, one block per place. The filter panel SHALL have the title 怪物, a search field with the placeholder 怪物名稱 and, once it holds text, a button that clears it; one choice per public area; and the star levels 1 to 5 under the label 星數. The data comes from `GET /api/public/info/monsters` (capability `public-game-data`).

Without search text the list SHALL show the places of the selected area, in the data's order. With search text it SHALL show, from every area, the monsters whose name contains the text, still grouped by place, with no area marked as selected; selecting an area SHALL clear the search text. A place with no monster to show SHALL be left out. When nothing matches, the list SHALL be replaced by a panel reading 沒有「<text>」.

Each place block SHALL have a heading over the place's battle background with the place's name, its level range at the selected star level written as `Lv <minimum>～<maximum>`, and its sub-place names joined by 、. Under the heading SHALL be one card per monster met there: the monster's picture, its name, its level range at the selected star level followed by its element as `<element name>屬性`, and the mark 稀有 when its rarity is rare. A range whose two ends are equal SHALL be written as the one number. A monster or place without a picture SHALL show the placeholder of that kind. Selecting a card SHALL open that monster's detail. At 768 pixels or more the cards SHALL fill each row with as many as fit; below 768 there SHALL be two to a row.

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

### Requirement: Monster detail window of the information page

A monster's detail SHALL open in the same window as a job's detail: over the list on a viewport 768 pixels wide or more, closed by its ✕ or by selecting outside it; as a full page with a title bar reading 怪物 below 768. The list under it SHALL keep its scroll position and SHALL NOT scroll while the detail is open; closing SHALL return keyboard focus to the card that opened it. The top part SHALL show the battle background of the monster's place with the monster's picture over it and SHALL stay in place while the rest scrolls.

Below it the detail SHALL show:

- the monster's name, its element as `<element name>屬性`, the mark 稀有 when its rarity is rare, and where it is met: the place's name, followed by a full-width space and its sub-place names joined by 、 when the monster's `subPlaces` is not empty;
- 技能: one entry per skill with its name, `發動率 <rate>%` and the texts of its effect rows at the selected star level, or 沒有技能 when the monster has none;
- 能力: the level range at the selected star level as `Lv <minimum>～<maximum>`, a choice of the star levels 1 to 5 under the label 星數 that is the same selection as the list's, and the values HP, SP, 物理傷害, 魔法傷害, 物理護甲, 魔法護甲, 力量, 智力, 敏捷, 精神, 經驗 and 金錢, each written as `<minimum>～<maximum>` with thousands separators, or as the one number when both are equal;
- 掉落: the monster's own drops and its place's drops in one list ordered from the highest chance to the lowest (among equal chances the monster's own first, then content order), each with the item's picture, its name and its chance. A drop limited to monster levels that the selected star level's range does not touch SHALL be left out.

A chance SHALL be 100 divided by the drop's denominator, written as a percentage: at 1% or more with one decimal and a trailing `.0` removed, below 1% with two significant digits.

#### Scenario: Opening a detail

- **GIVEN** the monster list at star level 2
- **WHEN** the visitor selects the card of 史萊姆王, whose id is `monster-7`
- **THEN** the detail of 史萊姆王 is open, the address is `/info/monsters/monster-7?stars=2`, and the list under it has not moved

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
