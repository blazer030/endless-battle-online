## ADDED Requirements

### Requirement: The journal slides over the desk

On the abilities page and the skills page the journal (its paper and its two tabs) SHALL have an offset from 0 (at rest, as the layout requirement places it) to dt − 8 (raised, its tabs in the row of the back button and its paper from 48 to the bottom of the stage). The desk, the portrait and the registration card SHALL NOT move; the raised journal covers them. Scrolling anywhere on the screen SHALL be shared between the offset and the journal's content: an upward scroll SHALL first raise the journal and only at the full offset scroll the content; a downward scroll SHALL first scroll the content back to its top and only then lower the journal. While the journal is fully raised the portrait and the registration card SHALL be faded out.

Changing the journal tab or the shown job SHALL keep the offset and put the content at its top. Expanding a skill card SHALL raise the journal just enough to bring the card's footer with its `升級` or `學習` button into view, and only when the full offset is not enough scroll the content, with the card's top no higher than the bottom of the job switcher. Opening the job list of the switcher SHALL raise the journal just enough to show the whole list; closing it SHALL leave the journal where it is.

#### Scenario: An upward scroll raises the journal before the content

- **WHEN** the scroll in the example is applied
- **THEN** the offset and the content position are as the row says

##### Example: sharing a scroll at stage height 624 (full offset 304.52)

| Offset before | Content before | Scroll | Offset after | Content after |
| --- | --- | --- | --- | --- |
| 0 | 0 | up 100 | 100 | 0 |
| 250 | 0 | up 100 | 304.52 | 45.48 |
| 304.52 | 45.48 | up 60 | 304.52 | 105.48 |
| 304.52 | 105.48 | down 80 | 304.52 | 25.48 |
| 304.52 | 25.48 | down 80 | 250 | 0 |
| 0 | 0 | down 50 | 0 | 0 |

#### Scenario: The visible paper

- **WHEN** the journal is at rest and when it is fully raised
- **THEN** the paper shows about 272 px (rest) and 576 px (raised) of content at stage height 624, and about 388 px and 732 px at stage height 780

#### Scenario: The desk does not move

- **WHEN** the journal is fully raised
- **THEN** the portrait and the registration card are at the positions of the layout requirement, faded out, and the back button and the two tabs are shown

#### Scenario: Changing the tab keeps the height

- **GIVEN** the journal is raised by 200 with the abilities scrolled
- **WHEN** the player presses the skills tab
- **THEN** the offset is still 200 and the skills start at their top

#### Scenario: Expanding a card brings its button into view

- **GIVEN** the journal is at rest at stage height 624 and the footer of the card being expanded would end 120 px below the bottom of the stage
- **WHEN** the player expands the card
- **THEN** the offset becomes 120 and the content is not scrolled

## MODIFIED Requirements

### Requirement: Wallet

The wallet SHALL show the character's money with thousands separators on the skills page only, on a line of its own above the job switcher, at the right; it SHALL stay at the top of the journal together with the switcher while the skills scroll, and SHALL show the new amount as soon as a learning response arrives. The abilities page and the desk edge SHALL NOT show the wallet.

#### Scenario: Money after learning

- **WHEN** learning a skill that costs 2,000 money succeeds with 5,000 money
- **THEN** the wallet shows `3,000`

#### Scenario: The abilities page has no wallet

- **WHEN** the player is on the abilities page
- **THEN** no wallet is shown

### Requirement: Skills page job switcher

The skills page SHALL show one job at a time from the skill overview's `jobs`, starting with the current job each time the page opens. A switcher at the top SHALL show the shown job's name, `現職` when it is the current job, and `Class R・rank・已學 L / T 招` for the current job or `Class R・rank・已學 L 招` for another job (R is the Roman class number, rank is 見習, 正式, 精英, 大師 or 傳奇 for classes I to V, L the learned skills and T the job's skills). Pressing the switcher SHALL open the list of the overview's jobs as a layer floating over the skill list, which SHALL NOT move the skills below it; a dim cover SHALL lie behind the layer, and pressing the cover SHALL close the list without changing the job. The layer SHALL have a row of five class tabs I to V and, below it, the jobs of the chosen class in two columns in the overview's order, each with its name and `現職` or `已學 L 招`. A class without a job in the overview SHALL have its tab disabled. The list SHALL open on the class of the shown job. Neither the switcher nor the list SHALL show a job icon or any other image. Choosing a job SHALL close the list and show that job's skills. The skills page SHALL NOT show the words 熟練度 or 技能點.

#### Scenario: Switcher of the current job

- **GIVEN** a 戰士 who has learned 3 of the 戰士's 4 skills
- **WHEN** the skills page opens
- **THEN** the switcher shows 戰士, `現職` and `Class I・見習・已學 3 / 4 招`, and no 技能點

#### Scenario: Choosing a previous job

- **WHEN** the player opens the switcher and chooses 術士
- **THEN** the page lists only the 術士 skills the character has learned

#### Scenario: Job list entries

- **GIVEN** a 戰士 (class I) who learned 2 術士 skills as a 術士 (class I) and 1 劍士 skill as a 劍士 (class II), with 戰士 shown
- **WHEN** the player opens the switcher
- **THEN** the list is on tab I and shows 戰士 with `現職` and 術士 with `已學 2 招`, tab II is enabled, and tabs III to V are disabled

#### Scenario: Changing the class tab

- **WHEN** the player presses tab II in that list
- **THEN** the list shows 劍士 with `已學 1 招` and no class I job

#### Scenario: The list opens on the shown job's class

- **GIVEN** the same character with 劍士 shown
- **WHEN** the player opens the switcher
- **THEN** the list is on tab II

#### Scenario: Pressing outside closes the list

- **WHEN** the player presses the dim cover
- **THEN** the list closes and the shown job is unchanged

#### Scenario: The switcher and its list have no images

- **GIVEN** a 戰士 who learned 2 術士 skills as a 術士
- **WHEN** the player opens the switcher
- **THEN** the switcher and the rows of 戰士 and 術士 contain no image, and each row reads the job name followed by `現職` or `已學 2 招`

### Requirement: Character screen layout follows the stage height

With stage height H from 624 to 780, the screen SHALL use the card scale cs = 0.88 + (H − 624) / 156 × 0.12 and the desk edge dt = 16 + 329 × cs + 7. The registration card SHALL keep its top right corner at (right 8, top 16) and scale by cs. The portrait SHALL be 336 × cs tall with its top at dt + 6 − 336 × cs, and the centre of its feet SHALL be at x = 110.5 × cs − 10 after shifting the image by the per-portrait feet offset times the portrait height. At rest the journal tabs SHALL be at dt + 4 and the journal SHALL run from dt + 40 to the bottom of the stage, scrolling inside; the journal moves up from there as "The journal slides over the desk" describes. Text on the card SHALL stay at least 11 px at cs 0.88.

#### Scenario: Layout at the extremes

- **WHEN** the layout is computed for the shortest and the tallest stage
- **THEN** it matches the table

##### Example: layout values

| Stage height | cs | dt | Portrait top | Feet centre x | Journal top |
| --- | --- | --- | --- | --- | --- |
| 624 | 0.88 | 312.52 | 22.84 | 87.24 | 352.52 |
| 780 | 1 | 352 | 22 | 100.5 | 392 |

#### Scenario: Feet offset

- **WHEN** the 術士 male portrait (feet offset +0.035) is 336 px tall
- **THEN** the image shifts left by 11.76 px so its feet stay at the feet centre

### Requirement: Job detail

The job detail SHALL replace the list with a "職業列表" back button that returns to the list on that job's tier. It SHALL show the job's background image, the English name in script, the portrait for the character's sex (darkened when the job is locked, or `立繪待補` alone, without any image in its place, when there is none), and a panel with the job name and `Class <roman> <rank>`, `熟練度 Lv N` with `inLevel / forNextLevel` and one bar as on the registration card (`Lv Max`, no numbers and a full gold bar at level 5), and the job's description. Below the panel a "轉職" button SHALL be disabled with the text `目前職業` for the current job, disabled for a locked job, with every unmet condition listed directly below it, one line each, marked ✕ and written as in `轉職條件` (a proficiency requirement as `<job name>熟練度 Lv <required level>` followed by `目前 Lv <current level>`, which moves to the next line at the right when the line does not fit), and enabled otherwise. A parchment SHALL first show `成長與補正`, one card with two parts: `每升一級` with six growth ranges in one row in the order HP, SP, 力量, 智力, 敏捷, 精神 as `+min–max` (`+N` when both ends are equal; the job's main stat highlighted), and `職業補正` with the job's `bonuses`, four to a row, in the fixed order 力量, 智力, 敏捷, 精神, 命中, 迴避, 物理暴擊, 魔法暴擊, 物理暴擊抵抗, 魔法暴擊抵抗, 魔法抵抗, 異常狀態抵抗, 物理護甲, 魔法護甲, each as its name above its value — `+N%` or `−N%` for a percent bonus and `+N` or `−N` for a flat bonus, the minus sign being U+2212 — positive values in the positive colour and negative values in the negative colour, or `無` when the job has no bonus. The parchment SHALL then list `職業技能`: one card per skill with its disc, name, `主動` or `被動`, `Lv N / M` (or `未學・最高 Lv M` when not learned) and description; pressing a card SHALL expand it to show `前置技能：<name> Lv N` first when the skill has one, then a level slider, then the skill information block (see "Skill information block") of the level the slider is on, marking only what that level adds over the level before it. The slider SHALL have one stop per level from 1 to M, SHALL be moved by dragging, by pressing a position on it and by the arrow keys, SHALL start on the character's current level (level 1 when the skill is not learned) every time the card is expanded, and SHALL show `Lv N / M` for the level it is on. Every level above 1 whose comparison with the level before it has a new line, added text or a struck line SHALL be drawn on the slider as a larger dot, and the slider SHALL be numbered at level 1, at level M and at each of those levels. A skill with one level SHALL show its block without a slider. A tier I job SHALL then list `進階路線` with a row for each job whose parent it is and for each job that names it in a proficiency requirement, each job once and in the order of the job list; a higher tier job SHALL list `轉職條件` with one line per condition in the content's order — each proficiency requirement as `<job name>熟練度 Lv <required level>` with `目前 Lv <current level>` on the right (`目前 Lv Max` when the character's level in that job is 5), then each stat requirement — each marked ✓ or ✕; there SHALL be no line for the character's level; followed by `前一階職業` and one row per previous-tier job: the parent job first, then every other job named in the job's proficiency requirements, in the content's order, each job once. Rows here SHALL open their job's detail like list rows. The parchment's seal SHALL be the tier I ancestor's seal.

Scrolling up SHALL first raise the parchment over the portrait until its torn edge sits directly below the back button, with the seal fully visible; from there further scrolling SHALL move only the parchment's content, which SHALL be cut off below the seal instead of passing under it, while the torn edge and the seal stay in place. Scrolling down SHALL first return the content to its top and only then lower the parchment. One continuous drag SHALL carry from one stage into the other. Opening another job's detail SHALL start with the parchment lowered and its content at the top.

#### Scenario: Current job

- **WHEN** a 戰士 opens 戰士's detail
- **THEN** the button reads `目前職業` and is disabled, and `進階路線` lists 劍士 and 騎士

#### Scenario: A job reached from two first-tier jobs is on both routes

- **WHEN** the player opens 戰士's detail and then 術士's detail
- **THEN** 戰士's `進階路線` has one row for 元素劍士 after 劍士 and 騎士, and 術士's `進階路線` has a row for 元素劍士 after the jobs whose parent is 術士

#### Scenario: Locked advanced job

- **GIVEN** a 戰士 with 戰士 proficiency level 2
- **WHEN** the player opens 劍士's detail
- **THEN** the button is disabled, the line below it reads ✕ `戰士熟練度 Lv 3` with `目前 Lv 2`, and `轉職條件` shows the same condition and no 角色等級 line

#### Scenario: Skill levels

- **WHEN** a character with 鐵壁 at level 4 expands 鐵壁 (five levels, a new effect line at level 5) in 戰士's detail
- **THEN** the slider is on level 4 and reads `Lv 4 / 5`, it is numbered at 1 and 5 with a larger dot at 5, and the block reads `受到的物理傷害 -6%`

#### Scenario: Moving the slider

- **WHEN** the player moves that slider to level 5
- **THEN** it reads `Lv 5 / 5` and the block reads `受到的物理傷害 -8%` and `HP 低於 30% 時 受到的物理傷害 -8%` with `新`

#### Scenario: A skill not learned starts on level 1

- **WHEN** a character who has not learned 重斬 expands it in 戰士's detail
- **THEN** the slider is on level 1 and the block is level 1's

#### Scenario: Learning updates the job detail

- **WHEN** the player upgrades 爆氣 from Lv 6 on the skills page and then opens 戰士's detail
- **THEN** 爆氣 shows `Lv 7 / 10`

#### Scenario: Bonuses of 劍士

- **GIVEN** 劍士 with bonuses strength +15%, physical critical +15% and spirit −10%
- **WHEN** the player opens 劍士's detail
- **THEN** `職業補正` shows 力量 `+15%`, 精神 `−10%` and 物理暴擊 `+15%` in that order, the first and third in the positive colour and the second in the negative colour

#### Scenario: A job without bonuses

- **WHEN** the player opens the detail of a job with no bonuses
- **THEN** `職業補正` shows `無`

#### Scenario: A flat bonus has no percent sign

- **WHEN** the player opens the detail of a job with a flat strength bonus of 10
- **THEN** `職業補正` shows 力量 `+10`

#### Scenario: The parchment stops below the back button

- **WHEN** the player scrolls 戰士's detail up as far as it goes
- **THEN** the seal is fully visible below the back button and the last row of the parchment's content is visible

#### Scenario: Scrolling back returns the content first

- **GIVEN** the parchment raised and its content scrolled down
- **WHEN** the player scrolls down
- **THEN** the content returns to its top before the parchment starts to lower

#### Scenario: Growth of 劍士

- **WHEN** the player opens 劍士's detail
- **THEN** `每升一級` shows HP `+45–70`, SP `+2–4`, 力量 `+3–5` highlighted, 智力 `+0–1`, 敏捷 `+1–3` and 精神 `+1–2`

#### Scenario: A met requirement at level 5

- **GIVEN** a character whose 戰士 proficiency level is 5
- **WHEN** the player opens 騎士's detail
- **THEN** `轉職條件` shows ✓ `戰士熟練度 Lv 3` with `目前 Lv Max`

#### Scenario: Two requirements, one met

- **GIVEN** a job that requires 術士 level 3 and 戰士 level 3, and a character with 術士 level 0 and 戰士 level 3
- **WHEN** the player opens that job's detail
- **THEN** `轉職條件` shows ✕ `術士熟練度 Lv 3` with `目前 Lv 0` and ✓ `戰士熟練度 Lv 3` with `目前 Lv 3`, only ✕ `術士熟練度 Lv 3` with `目前 Lv 0` is listed below the button, and `前一階職業` shows the parent job's row and then the other required job's row

#### Scenario: Detail proficiency at level 5

- **WHEN** the player opens the detail of a job in which the character's proficiency level is 5
- **THEN** the panel shows `熟練度 Lv Max`, no numbers and a full gold bar

#### Scenario: The detail has no job icon

- **WHEN** the player opens the detail of 劍士 (`job-10`)
- **THEN** the panel shows the name 劍士 and its class line as text and the detail contains no job icon image

#### Scenario: Detail of a job without a portrait

- **GIVEN** a manifest without the 劍士 portrait for the character's sex
- **WHEN** the player opens the detail of 劍士
- **THEN** the portrait area shows `立繪待補` and no image

#### Scenario: A job with two previous-tier jobs

- **GIVEN** 騎士 has the parent 戰士 and requires 戰士 and 樂手 at proficiency level 3
- **WHEN** the player opens 騎士's detail
- **THEN** `前一階職業` lists 戰士's row and then 樂手's row, and each opens its own detail

#### Scenario: Every tier I job leads to four jobs

- **GIVEN** the released tier II jobs, where each tier I job is the parent of some and is named in the requirements of others
- **WHEN** the player opens 樂手's detail
- **THEN** `進階路線` lists 騎士, 祈禱師, 吟遊詩人 and 馴獸師 once each, in the order of the job list

