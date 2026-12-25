## Purpose

The information page is a public part of the game frontend, under `/info`, where anyone can look up the game's jobs — and, as later sections are added, its monsters, items and rules — without signing in. It is an ordinary responsive web page, not a game screen on the stage.

## ADDED Requirements

### Requirement: The information page is public and addressed by its path

The game frontend SHALL serve the information page at every path that starts with `/info`. It SHALL be readable without signing in: opening it SHALL NOT request the character, start the adventure polling, create a Pixi application or redirect to the title screen, whether or not the browser holds a session. `/info` and `/info/` SHALL show the job list and put `/info/jobs` in the address bar. The address SHALL be the page's state: moving between views SHALL change the address without reloading the document, reloading or opening the address directly SHALL show the same view, and the browser's back button SHALL return to the previous view. A path under `/info` that names nothing SHALL show 找不到這個頁面 with a link to `/info/jobs`.

#### Scenario: Opening the page without a session

- **WHEN** a visitor without a session opens `/info`
- **THEN** the job list is shown, the address is `/info/jobs`, and no request to an endpoint that needs authentication is made

#### Scenario: A deep link survives a reload

- **GIVEN** a visitor on `/info/jobs/job-10`
- **WHEN** the document is reloaded
- **THEN** the detail of 劍士 is shown

#### Scenario: Back returns to the list

- **GIVEN** a visitor who opened the job list and then the detail of 劍士
- **WHEN** the browser's back button is pressed
- **THEN** the job list is shown at the scroll position it was left at

#### Scenario: An unknown path

- **WHEN** a visitor opens `/info/nothing`
- **THEN** 找不到這個頁面 and a link to the job list are shown

### Requirement: The information page has one header and responsive width

Every view of the information page SHALL have a header with the game's name, a link back to the game (`/`) and one tab per section that exists; with this capability alone the only tab is 職業. The header SHALL stay at the top while the view scrolls. The page SHALL scroll as a document and SHALL NOT be placed on the game stage. At a viewport width of 768 pixels or more the content SHALL be a centred column; below 768 it SHALL use the full width with side margins. At every width from 360 pixels up, no view SHALL scroll sideways as a whole; a table wider than the view SHALL scroll inside its own area.

#### Scenario: Phone width

- **WHEN** the job list is shown at a width of 390 pixels
- **THEN** the document does not scroll sideways and the cards are in one column

#### Scenario: Desktop width

- **WHEN** the job list is shown at a width of 1280 pixels
- **THEN** the content is a centred column and the cards are in several columns

### Requirement: Job list of the information page

`/info/jobs` SHALL read `GET /api/public/jobs` and list every job, grouped by tier under the headings 一階, 二階 and so on, in the content's order. Each job SHALL be a card with the job's scene image, its portrait, its name, its English name, its description, and its change conditions — each proficiency requirement as `<job name>熟練度 Lv <level>` and each stat requirement as `<stat name> <minimum>`, joined by 、 — or no condition line when the job has none. Selecting a card SHALL open that job's detail. Beside the page title a switch SHALL offer 簡介 and 每級成長. 每級成長 SHALL put `?view=growth` in the address and replace the cards with one table per tier: one row per job and the columns 力量, 智力, 敏捷, 精神, HP and SP, each cell the growth per level as `<min>～<max>`, or the single number when the two are equal; the cells of the job's stat chips (capability `character-screen`, the job list's stat chips) SHALL be emphasised, and selecting a row SHALL open that job's detail. Below 768 pixels the growth table SHALL scroll sideways inside its own area with the job-name column fixed at the left. While the list is loading the page SHALL show 讀取中; when the request fails it SHALL show 讀取失敗 with a 重試 control that requests again.

#### Scenario: Cards by tier

- **GIVEN** the official content
- **WHEN** a visitor opens `/info/jobs`
- **THEN** 一階 lists 戰士, 術士, 盜賊, 樂手 and 二階 lists the ten second-tier jobs, in the content's order

#### Scenario: Conditions on a card

##### Example: condition lines

| Job | Proficiency requirements | Stat requirements | Condition line |
| --- | --- | --- | --- |
| 戰士 | none | none | none |
| 劍士 | 戰士 level 3 | none | 戰士熟練度 Lv 3 |
| 騎士 | 戰士 level 3, 樂手 level 3 | none | 戰士熟練度 Lv 3、樂手熟練度 Lv 3 |
| a job requiring 劍士 level 5 and strength 1200 | 劍士 level 5 | strength 1200 | 劍士熟練度 Lv 5、力量 1,200 |

#### Scenario: Growth view

- **GIVEN** a job with strength growth 3 to 5, intelligence 0 to 1, agility 1 to 1 and the stat chips 力量
- **WHEN** the visitor selects 每級成長
- **THEN** the address ends in `/info/jobs?view=growth`, the job's row shows 3～5, 0～1 and 1, and only the 力量 cell is emphasised

#### Scenario: The request fails

- **WHEN** `GET /api/public/jobs` fails
- **THEN** 讀取失敗 and 重試 are shown, and selecting 重試 requests the list again

### Requirement: Job detail of the information page

`/info/jobs/<job id>` SHALL show one job: its scene image as a banner across the content with the portrait standing in it, a 男｜女 switch that changes the portrait, the name, the English name, the tier and the description, and a link back to the job list. Below, in this order:

1. 轉職 — the change conditions as on the card (or 無 for a job with none); 轉職自: one link per job named in its proficiency requirements; 可轉職: one link per job whose proficiency requirements name this job. A list that is empty SHALL NOT be shown.
2. 每級成長 — the six growth values as in the growth view, and for a first-tier job its starting HP and SP.
3. 能力計算 — one row per battle value the job has weights for: 物理傷害 and 魔法傷害 from the job's physical and magic weights (a side whose weights are all 0 SHALL have no row), then 物理護甲, 魔法護甲, 命中, 迴避, 物理暴擊, 魔法暴擊, 物理暴擊抵抗, 魔法暴擊抵抗, 魔法抵抗 and 異常狀態抵抗 from its combat weights, omitting a value with no weight. Each row SHALL be written as the weighted stats joined by ＋ in the order 力量, 智力, 敏捷, 精神, each as `<stat> × <weight>`, with a weight of 1 written `× 1`. The damage rows SHALL add that each point of equipment attack of that kind adds 1%. The section SHALL also show 穩定度 as a percentage, 普通攻擊 as 物理, 魔法 or 物理＋魔法, and 物理暴擊傷害 and 魔法暴擊傷害 as percentages.
4. 職業補正 — one entry per job bonus, with the names and signs the job detail of the game uses; not shown when the job has none.
5. 熟練度 — one row for each of the five proficiency levels with the proficiency needed for that level, the total needed from level 0, and that level's bonuses (or — when it has none).
6. 技能 — one row per skill the job teaches, in the list's order, then its mastery skill marked 奧義: icon, name, 主動 or 被動, the prerequisite as `需要 <skill> Lv <level>` when it has one, the description, a level control from 1 to the maximum level starting at 1, and the skill information block of capability `skill-learning` for the chosen level.

A job id that the list does not contain SHALL show 找不到這個職業 with a link to the job list. A job without a portrait or a scene in the manifest SHALL show that kind's placeholder.

#### Scenario: Damage rows follow the two weight sets

##### Example: the rows of 能力計算

| Physical weights | Magic weights | 物理傷害 row | 魔法傷害 row |
| --- | --- | --- | --- |
| strength 1.5, agility 0.3 | intelligence 0.6, spirit 0.2 | 力量 × 1.5＋敏捷 × 0.3 | 智力 × 0.6＋精神 × 0.2 |
| agility 1, strength 0.6 | intelligence 0.6, spirit 0.2 | 力量 × 0.6＋敏捷 × 1 | 智力 × 0.6＋精神 × 0.2 |
| strength 1 | none | 力量 × 1 | no row |

#### Scenario: Links between jobs

- **GIVEN** the official content, where 騎士 requires 戰士 level 3 and 樂手 level 3
- **WHEN** the visitor opens the detail of 戰士
- **THEN** 可轉職 links 劍士, 騎士, 格鬥家 and 元素劍士, no 轉職自 list is shown, and selecting 騎士 opens `/info/jobs/job-11`, whose 轉職自 links 戰士 and 樂手

#### Scenario: Proficiency rows

- **GIVEN** a job whose proficiency level costs are 100, 200, 400, 800 and 1600 and whose only level bonus is strength +10 at level 5
- **WHEN** its detail is shown
- **THEN** the five rows show the needs 100, 200, 400, 800, 1,600, the totals 100, 300, 700, 1,500, 3,100, and bonuses — for levels 1 to 4 and 力量 +10 for level 5

#### Scenario: Reading a skill at another level

- **GIVEN** the detail of a job that teaches a skill with 10 levels
- **WHEN** the visitor moves that skill's level control to 6
- **THEN** the skill information block shows the level-6 rows and the other skills keep their own level

#### Scenario: An unknown job

- **WHEN** a visitor opens `/info/jobs/job-999`
- **THEN** 找不到這個職業 and a link to the job list are shown
