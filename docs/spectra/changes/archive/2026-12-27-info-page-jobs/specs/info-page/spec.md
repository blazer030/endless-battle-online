## Purpose

The information page is a public part of the game frontend, under `/info`, where anyone can look up the game's jobs — and, as later sections are added, its monsters, items and rules — without signing in. It is an ordinary responsive web page, not a game screen on the stage.

## ADDED Requirements

### Requirement: The information page is public and addressed by its path

The game frontend SHALL serve the information page at every path that starts with `/info`. It SHALL be readable without signing in: opening it SHALL NOT request the character, start the adventure polling, create a Pixi application or redirect to the title screen, whether or not the browser holds a session. The address SHALL be the page's state: `/info/jobs` is the job list, `/info/jobs?view=growth` the job list showing growth, and `/info/jobs/<job id>` the job list with that job's detail open (keeping `?view=growth` when the list shows growth). `/info`, `/info/`, any other path under `/info` and a job id the list does not contain SHALL be replaced by `/info/jobs` without adding a history entry. Moving between views SHALL change the address without reloading the document; reloading or opening an address directly SHALL show the same view; opening a detail, and moving from one detail to another, SHALL each add a history entry, so the browser's back button returns to the previous view.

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

### Requirement: The information page has one header and responsive width

Every view of the information page SHALL have a header with the game's name 無盡戰記, one tab per section that exists — with this capability alone the only tab is 職業 — and a 進入遊戲 link that loads the game at `/`. The header SHALL stay at the top while the view scrolls and SHALL be opaque. Behind the content the page SHALL show the daytime town panorama, blurred and fixed while the content scrolls. The page SHALL NOT be placed on the game stage. At a viewport width of 768 pixels or more the content SHALL be a centred column 1160 pixels wide; below 768 it SHALL use the full width with side margins and the tabs SHALL be on their own row of the header. At every width from 360 pixels up, no view SHALL scroll sideways as a whole; a table wider than the view SHALL scroll inside its own area.

#### Scenario: Phone width

- **WHEN** the job list is shown at a width of 390 pixels
- **THEN** the document does not scroll sideways, the tabs are on their own row and the cards are in one column

#### Scenario: Desktop width

- **WHEN** the job list is shown at a width of 1280 pixels
- **THEN** the content is a centred column and each tier shows five cards to a row

#### Scenario: Entering the game

- **WHEN** the visitor selects 進入遊戲
- **THEN** the browser loads `/`

### Requirement: Job list of the information page

`/info/jobs` SHALL read `GET /api/public/info/jobs` and list every job, grouped by tier under the headings 一階, 二階 and so on, in the content's order. Each job SHALL be a card with the job's background image, its portrait, its name, its English name, its description, and its change conditions — each proficiency requirement as `<job name>熟練度 Lv <level>` and each stat requirement as `<stat name> <minimum>`, joined by 、 — or no condition line when the job has none. Selecting a card SHALL open that job's detail. Beside the page title 職業 a switch SHALL offer 簡介 and 每級成長, and while 簡介 is chosen a second switch SHALL offer 男 and 女 and change every card's portrait; 男 is chosen at first, and the choice is shared with the detail. 每級成長 SHALL put `?view=growth` in the address and replace the cards with one table per tier: one row per job and the columns 力量, 智力, 敏捷, 精神, HP and SP, each cell the growth per level as `<min>～<max>`, or the single number when the two are equal; the cells of the job's stat chips (capability `character-screen`, the job list's stat chips) SHALL be emphasised, and selecting a job's name SHALL open that job's detail. Below 768 pixels a growth table SHALL scroll sideways inside its own area with the job-name column fixed at the left. While the list is loading the page SHALL show 讀取中; when the request fails it SHALL show 讀取失敗 with a 重試 control that requests again.

#### Scenario: Cards by tier

- **GIVEN** a list with two first-tier jobs and three second-tier jobs
- **WHEN** a visitor opens `/info/jobs`
- **THEN** 一階 lists the two and 二階 lists the three, each in the list's order

#### Scenario: Conditions on a card

##### Example: condition lines

| Job | Proficiency requirements | Stat requirements | Condition line |
| --- | --- | --- | --- |
| 戰士 | none | none | none |
| 劍士 | 戰士 level 3 | none | 戰士熟練度 Lv 3 |
| 騎士 | 戰士 level 3, 樂手 level 3 | none | 戰士熟練度 Lv 3、樂手熟練度 Lv 3 |
| a job requiring 劍士 level 5 and strength 1200 | 劍士 level 5 | strength 1200 | 劍士熟練度 Lv 5、力量 1,200 |

#### Scenario: Switching the portraits

- **WHEN** the visitor selects 女 on the job list
- **THEN** every card shows the female portrait, and a detail opened afterwards shows the female portrait with 女 chosen

#### Scenario: Growth view

- **GIVEN** a job with strength growth 3 to 5, intelligence 0 to 1, agility 1 to 1 and the stat chips 力量
- **WHEN** the visitor selects 每級成長
- **THEN** the address ends in `/info/jobs?view=growth`, the job's row shows 3～5, 0～1 and 1, only the 力量 cell is emphasised, and the 男｜女 switch is not shown

#### Scenario: The request fails

- **WHEN** `GET /api/public/info/jobs` fails
- **THEN** 讀取失敗 and 重試 are shown, and selecting 重試 requests the list again

### Requirement: Job detail window of the information page

`/info/jobs/<job id>` SHALL show that job's detail over the job list. At 768 pixels or more it SHALL be a window below the header with a close control outside its top right corner, and selecting the area outside the window SHALL close it; below 768 it SHALL fill the page under a title bar reading 職業 with the close control. While a detail is open the job list SHALL be hidden and SHALL NOT scroll; closing SHALL show the list again at the scroll position it was left at, with the address `/info/jobs` (keeping `?view=growth`). When the detail was reached from another detail, a back control SHALL be shown and SHALL return to the previous one; the control SHALL NOT be shown for a detail opened from the list or from its address.

The top of the detail SHALL stay in place while the rest scrolls: the job's background image with the portrait standing in it and a 男｜女 switch that changes the portrait. The top SHALL take at most half of the height available to the detail, so that the scrolling part can always be reached. While a detail is open the header's controls SHALL NOT take keyboard focus, and when a detail opened from the list is closed, focus SHALL return to the card or job name that opened it. Moving to another job, or back, SHALL return the scrolling part to its top. Below the top, in this order:

1. The name, the English name, the tier as 一階, 二階 and so on, and the description.
2. 基本 — 轉職條件: the change conditions as on the card, or 創角時可選 for a job with none; 主要能力: the job's stat chips joined by 、; 普通攻擊: 物理, 魔法 or 物理＋魔法; 職業補正: one entry per job bonus, with the names and signs the job detail of the game uses, joined by 、; and, for a first-tier job only, 起始 HP／SP as `<HP>／<SP>`.
3. 可轉職: one control per job whose proficiency requirements name this job; 轉職自: one control per job named in this job's proficiency requirements, in the requirements' order. Selecting one SHALL open that job's detail. A list that is empty SHALL NOT be shown.
4. 每級成長 — the six growth values as in the growth view, with the stat chips' values emphasised.
5. 能力計算 — in this order: 物理傷害上限 and 魔法傷害上限 from the job's physical and magic weights (a side whose weights are all 0 SHALL have no row), each with the note 裝備物理攻擊每 1 點 +1% or 裝備魔法攻擊每 1 點 +1%; 傷害下限 as `上限的 <stability>%`; 暴擊傷害 as `物理 <n>%、魔法 <n>%`; 物理護甲 and 魔法護甲; then 命中, 迴避, 物理暴擊, 魔法暴擊, 物理暴擊抵抗, 魔法暴擊抵抗, 魔法抵抗 and 異常狀態抵抗 from its combat weights, omitting a value with no weight. Each weighted row SHALL be written as the weighted stats joined by ＋ in the order 力量, 智力, 敏捷, 精神, each as `<stat> × <weight>`, with a weight of 1 written `× 1`.
6. 熟練度獎勵 — one cell for each of the five proficiency levels with that level's bonuses joined by 、 and 累計 followed by the total proficiency needed from level 0 to reach it.
7. 技能 — one row per skill of the job in the response's order: icon, name, a tag (奧義 for the mastery skill, otherwise 被動 for a passive skill, otherwise the text of its role row), the description, and — for a skill with more than one level — `Lv <level> / <maximum>` and a level control from 1 to the maximum starting at 1. Beside them, for the chosen level: the skill's information rows other than the role row and the effect rows, each with its label; then 習得費用 (at level 1) or 升級費用 (above level 1) with that level's money, or for the mastery skill 習得 with 熟練度 Lv 5 instead of a cost; then one line per effect row. Changing one skill's level SHALL NOT change another's.

A job without a portrait, a background or a skill icon in the manifest SHALL show that kind's placeholder.

#### Scenario: Opening and closing keeps the list in place

- **GIVEN** the job list scrolled down to the second tier
- **WHEN** the visitor opens a second-tier job and then selects the close control
- **THEN** the detail closes, the address is `/info/jobs` and the list is at the same scroll position

#### Scenario: Focus returns to the opener

- **GIVEN** the detail of 劍士 opened from its card
- **WHEN** the visitor closes the detail
- **THEN** the card of 劍士 has keyboard focus

#### Scenario: Back through the jobs visited

- **GIVEN** the detail of 戰士 opened from the list
- **WHEN** the visitor selects 騎士 under 可轉職, then 樂手 under 轉職自, then the back control twice
- **THEN** the details shown are 騎士, 樂手, 騎士 and 戰士 in turn, each starting at its top, and no back control is shown on 戰士

#### Scenario: Rows of 能力計算

##### Example: the damage rows follow the two weight sets

| Physical weights | Magic weights | 物理傷害上限 | 魔法傷害上限 |
| --- | --- | --- | --- |
| strength 1.5, agility 0.3 | intelligence 0.6, spirit 0.2 | 力量 × 1.5＋敏捷 × 0.3 | 智力 × 0.6＋精神 × 0.2 |
| agility 1, strength 0.6 | intelligence 0.6, spirit 0.2 | 力量 × 0.6＋敏捷 × 1 | 智力 × 0.6＋精神 × 0.2 |
| strength 1 | none | 力量 × 1 | no row |

##### Example: the rows that are not weights

- **GIVEN** a job with stability 55 and critical damage physical 170, magic 130
- **WHEN** its detail is shown
- **THEN** 傷害下限 reads 上限的 55% and 暴擊傷害 reads 物理 170%、魔法 130%

#### Scenario: Links between jobs

- **GIVEN** a list where 騎士 requires 戰士 level 3 and 樂手 level 3, and 劍士 requires 戰士 level 3
- **WHEN** the visitor opens the detail of 戰士
- **THEN** 可轉職 offers 劍士 and 騎士, no 轉職自 is shown, and selecting 騎士 opens its detail, whose 轉職自 offers 戰士 and 樂手

#### Scenario: Basic rows of a first-tier and a second-tier job

##### Example: 基本

| Job | 轉職條件 | 起始 HP／SP |
| --- | --- | --- |
| first tier, no requirement, starting HP 350 and SP 60 | 創角時可選 | 350／60 |
| second tier requiring 戰士 level 3 | 戰士熟練度 Lv 3 | not shown |

#### Scenario: Proficiency cells

- **GIVEN** a job whose proficiency level costs are 4000, 6000, 9000, 13000 and 18000 and whose level bonuses are strength +1%, +1.5%, +2%, +2.5% and +3% at levels 1 to 5
- **WHEN** its detail is shown
- **THEN** the five cells show 力量 +1% 累計 4,000, 力量 +1.5% 累計 10,000, 力量 +2% 累計 19,000, 力量 +2.5% 累計 32,000 and 力量 +3% 累計 50,000

#### Scenario: Reading a skill at another level

- **GIVEN** the detail of a job that teaches a skill with 10 levels whose level 1 costs 5000 and level 6 costs 320000
- **WHEN** the visitor moves that skill's level control from 1 to 6
- **THEN** the skill shows Lv 6 / 10, the level-6 rows, 升級費用 320,000 instead of 習得費用 5,000, and the other skills keep their own level

#### Scenario: The mastery skill

- **GIVEN** a job whose last skill is its mastery skill with one level
- **WHEN** its detail is shown
- **THEN** that skill has the tag 奧義, no level control, and 習得 熟練度 Lv 5 in place of a cost
