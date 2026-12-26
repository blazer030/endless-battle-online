## ADDED Requirements

### Requirement: Guide section of the information page

With this requirement the guide section exists, so the header shows the tab 機制 after 職業, 怪物 and 道具. The section SHALL be addressed as `/info/guide/<topic>` with the topics `battle` (戰鬥), `adventure` (冒險), `pets` (寵物), `growth` (成長) and `forge` (鍛造); `/info/guide` and a topic that is not one of these SHALL be replaced by `/info/guide/battle` without adding a history entry. The section SHALL show a panel with the title 機制 and the five topics, with the current one marked, and under it the cards of the current topic. Selecting a topic SHALL show its cards from the top, change the address and add a history entry.

Each topic SHALL show the cards of the example in that order. A card SHALL have its title and its content: paragraphs, bullet lists, formulas, rows of labelled values, tables, numbered steps and flows, as the change's design lists them. At 768 pixels or more the cards SHALL be in two columns, with the cards the design marks as wide spanning both; below 768 they SHALL be in one column, flows SHALL run downwards, and the document SHALL NOT scroll sideways.

The texts and the numbers that are rule constants SHALL be part of the page. The numbers that come from the game content SHALL be taken from `GET /api/public/info/guide` (capability `public-game-data`): the star level table and the number of kills in 星數與解放, the room table and the length of a stay in 旅館房間, the table in 傭兵, and the cumulative points in 熟練度. While that request is pending these four parts SHALL show 讀取中, and when it fails they SHALL show 讀取失敗 with a 重試 button; every other part of the section SHALL be shown regardless.

#### Scenario: Cards of each topic

- **WHEN** a topic of the example is shown
- **THEN** its cards have the titles of the example, in that order

##### Example: card titles

| Topic | Cards |
| --- | --- |
| 戰鬥 | 每回合的流程, 一次出手, 命中, 暴擊, 護甲, 屬性, 魔法抵抗, 異常狀態抵抗, 先攻, 逃跑, 技能, 勝負 |
| 冒險 | 一場接一場, 自動住宿, 怪物等級, 報酬, 星數與解放, 旅館房間, 傭兵 |
| 寵物 | 從蛋到上場, 能力, 親密度, 果實, 個性, 升級, 登場率, 在場上 |
| 成長 | 升級, 熟練度, 轉職, 技能, 轉生 |
| 鍛造 | 精鍊, 魔石與孔, 精鍊石合成, 特殊精鍊石, 配方合成 |

#### Scenario: Guide addresses

##### Example: where a guide address leads

| Address opened | Address shown | Topic |
| --- | --- | --- |
| `/info/guide` | `/info/guide/battle` | 戰鬥 |
| `/info/guide/pets` | `/info/guide/pets` | 寵物 |
| `/info/guide/cooking` | `/info/guide/battle` | 戰鬥 |

#### Scenario: Changing topic

- **GIVEN** a visitor on `/info/guide/battle` scrolled down
- **WHEN** the visitor selects 鍛造 and then presses the browser's back button
- **THEN** the cards of 鍛造 are shown from the top at `/info/guide/forge`, and then the cards of 戰鬥 at `/info/guide/battle`

#### Scenario: The star level table

- **GIVEN** rule data whose public areas all have the star levels level bonus 0 with experience multiplier 1 and level bonus 12 with experience multiplier 1.2 and 30 liberation kills
- **WHEN** the topic 冒險 is shown
- **THEN** 星數與解放 has one table with the rows 1 星, —, × 1 and 2 星, +12, × 1.2, and its text names 30 kills

#### Scenario: Areas with different star levels

- **GIVEN** rule data where 中央大陸 has a second star level of level bonus 12 and 魔法王國 one of level bonus 15
- **WHEN** the topic 冒險 is shown
- **THEN** 星數與解放 has one table per area, each headed by the area's name

#### Scenario: The room table

- **GIVEN** rule data with a stay of 28800 seconds and the room 學徒閣樓 of kind experience, multiplier 1.1 and price per level 100
- **WHEN** the topic 冒險 is shown
- **THEN** 旅館房間 has the row 學徒閣樓, 經驗 × 1.1, 100 and its text says a stay lasts 8 小時

#### Scenario: The mercenary table

- **GIVEN** rule data with the mercenary F級傭兵 with 850 fights, experience 65, money 30, drops 30 and a death cost of 5
- **WHEN** the topic 冒險 is shown
- **THEN** 傭兵 has the row F級傭兵, 850, 65%, 30%, 30%, 5 場

#### Scenario: Proficiency totals

- **WHEN** the topic 成長 is shown with the rule data of the example
- **THEN** 熟練度 shows the values of the example

##### Example: cumulative points

| proficiencyLevelTotals | Shown in 熟練度 |
| --- | --- |
| 100, 300, 700, 1500, 3100 | Lv 1 100, Lv 2 300, Lv 3 700, Lv 4 1,500, Lv 5 3,100 |
| null | no values, the rest of the card unchanged |

#### Scenario: The rule data fails

- **GIVEN** the request for the rule data fails
- **WHEN** the topic 冒險 is shown
- **THEN** 星數與解放, 旅館房間 and 傭兵 each show 讀取失敗 and a 重試 button in place of their tables, and the cards 一場接一場, 自動住宿, 怪物等級 and 報酬 show their texts

#### Scenario: Phone width

- **WHEN** the topic 冒險 is shown at a width of 390 pixels
- **THEN** the cards are in one column and the document does not scroll sideways
