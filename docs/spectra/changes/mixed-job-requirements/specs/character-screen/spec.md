## MODIFIED Requirements

### Requirement: Job list

The job list SHALL slide in from the right over the whole stage (0.35 seconds) and SHALL have a "角色" back button that slides it out to the character screen. It SHALL show `Job Class` tabs I to V; tiers above the highest tier in the content SHALL look dimmed and, when chosen, SHALL show a `敬請期待` card with the line `更高階的職業會在之後的版本開放` instead of rows. The list SHALL open on the current job's tier each time. Under the tabs a heading SHALL show `CLASS <roman>・<rank>` (ranks 見習、正式、精英、大師、傳奇 for I to V). Each job of the chosen tier SHALL be one row, in the content's order, with the job's scene image as its background, a bust of the job's portrait for the character's sex (or `立繪待補` alone, without any image in its place, when the manifest has no portrait), the English name, the job name, `熟練 Lv N` for the character's proficiency level in that job followed by one bar for the progress inside that level (filled as on the registration card, without numbers; `Lv Max` and a full gold bar at level 5; the level text has one fixed width so every row's bar starts at the same place), and chips. The current job's row SHALL carry the tag `現職` and a green frame. A job that is not current and not eligible SHALL be locked: its bust and scene SHALL be darkened, it SHALL carry the tag `條件未達`, and its chips SHALL be the first two unmet conditions in the order proficiency requirements then stat requirements: `<job name> Lv <required level>` for a proficiency requirement, without the character's own level, or the stat name. Other rows SHALL have one chip: the job's main stat. Pressing a row SHALL open that job's detail.

#### Scenario: Opens on the current tier

- **WHEN** a 劍士 presses "轉職"
- **THEN** the list shows `CLASS II・正式` with the eight Class II jobs and 劍士 tagged `現職`

#### Scenario: Locked Class II job

- **GIVEN** a 戰士 with 戰士 proficiency level 2
- **WHEN** the player chooses Class II
- **THEN** 劍士's row is darkened, tagged `條件未達`, with the chip `戰士 Lv 3`

#### Scenario: Two unmet proficiency requirements

- **GIVEN** a job that requires 術士 level 3 and 戰士 level 3, and a character below both
- **WHEN** the player sees that job's row
- **THEN** the row has the chips `術士 Lv 3` and `戰士 Lv 3`

#### Scenario: A row at level 5

- **WHEN** the character's 戰士 proficiency level is 5
- **THEN** 戰士's row shows `熟練 Lv Max` with a full gold bar

#### Scenario: Higher tiers are not open yet

- **WHEN** the player chooses Class III
- **THEN** the list shows the `敬請期待` card and no rows

##### Example: row tags and chips

| Character | Row | Tag | Chips |
| --- | --- | --- | --- |
| 戰士, 戰士 level 3 | 戰士 | `現職` | 力量 |
| 戰士, 戰士 level 3 | 劍士 | none | 力量 |
| 術士, 戰士 level 0, 樂手 level 0 | 騎士 | `條件未達` | `戰士 Lv 3`, `樂手 Lv 3` |
| 戰士, 戰士 level 2 | 劍士 | `條件未達` | `戰士 Lv 3` |

#### Scenario: Row of a job without a portrait

- **GIVEN** a manifest without the 劍士 portrait for the character's sex
- **WHEN** the player opens the job list on the second tier
- **THEN** the 劍士 row shows `立繪待補` where the bust would be and no job icon

### Requirement: Job detail

The job detail SHALL replace the list with a "職業列表" back button that returns to the list on that job's tier. It SHALL show the job's background image, the English name in script, the portrait for the character's sex (darkened when the job is locked, or `立繪待補` alone, without any image in its place, when there is none), and a panel with the job name and `Class <roman> <rank>`, `熟練度 Lv N` with `inLevel / forNextLevel` and one bar as on the registration card (`Lv Max`, no numbers and a full gold bar at level 5), and the job's description. Below the panel a "轉職" button SHALL be disabled with the text `目前職業` for the current job, disabled with the line `還有 N 項條件未達成` for a locked job (N is the number of unmet conditions), and enabled otherwise. A parchment SHALL first show `成長與補正`, one card with two parts: `每升一級` with six growth ranges in one row in the order HP, SP, 力量, 智力, 敏捷, 精神 as `+min–max` (`+N` when both ends are equal; the job's main stat highlighted), and `職業補正` with the job's `bonuses`, four to a row, in the fixed order 力量, 智力, 敏捷, 精神, 命中, 迴避, 物理暴擊, 魔法暴擊, 物理暴擊抵抗, 魔法暴擊抵抗, 魔法抵抗, 異常狀態抵抗, 物理護甲, 魔法護甲, each as its name above its value — `+N%` or `−N%` for a percent bonus and `+N` or `−N` for a flat bonus, the minus sign being U+2212 — positive values in the positive colour and negative values in the negative colour, or `無` when the job has no bonus. The parchment SHALL then list `職業技能`: one card per skill with its disc, name, `主動` or `被動`, `Lv N / M` (or `未學・最高 Lv M` when not learned) and description; pressing a card SHALL expand it to show `前置技能：<name> Lv N` first when the skill has one, then a level slider, then the skill information block (see "Skill information block") of the level the slider is on, marking only what that level adds over the level before it. The slider SHALL have one stop per level from 1 to M, SHALL be moved by dragging, by pressing a position on it and by the arrow keys, SHALL start on the character's current level (level 1 when the skill is not learned) every time the card is expanded, and SHALL show `Lv N / M` for the level it is on. Every level above 1 whose comparison with the level before it has a new line, added text or a struck line SHALL be drawn on the slider as a larger dot, and the slider SHALL be numbered at level 1, at level M and at each of those levels. A skill with one level SHALL show its block without a slider. A tier I job SHALL then list `進階路線` with a row for each job whose parent it is and for each job that names it in a proficiency requirement, each job once and in the order of the job list; a higher tier job SHALL list `轉職條件` with one line per condition in the content's order — each proficiency requirement as `<job name>熟練度 Lv <required level>` with `目前 Lv <current level>` on the right (`目前 Lv Max` when the character's level in that job is 5), then each stat requirement — each marked ✓ or ✕; there SHALL be no line for the character's level; followed by `前一階職業` and one row per previous-tier job: the parent job first, then every other job named in the job's proficiency requirements, in the content's order, each job once. Rows here SHALL open their job's detail like list rows. The parchment's seal SHALL be the tier I ancestor's seal.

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
- **THEN** the button is disabled with `還有 1 項條件未達成`, and `轉職條件` shows ✕ `戰士熟練度 Lv 3` with `目前 Lv 2` and no 角色等級 line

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
- **THEN** `轉職條件` shows ✕ `術士熟練度 Lv 3` with `目前 Lv 0` and ✓ `戰士熟練度 Lv 3` with `目前 Lv 3`, the button reads `還有 1 項條件未達成`, and `前一階職業` shows the parent job's row and then the other required job's row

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
