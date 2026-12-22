## MODIFIED Requirements

### Requirement: Registration card and portrait

The registration card SHALL show the character's name; the current job's name and `Lv N`; a "轉職" button; `熟練度 Lv N` for the current job's proficiency level with `inLevel / forNextLevel` on the right and one bar below, taken from the current job's entry in `GET /api/jobs` (`proficiencyLevel`, `proficiencyInLevel`, `proficiencyForNextLevel`); the bar SHALL show only the progress inside the current level, filled to `proficiencyInLevel` ÷ `proficiencyForNextLevel` as a percent rounded down; at level 5 the level SHALL read `Lv Max`, the right side SHALL be empty, and the bar SHALL be full and gold; the sex and birth names from the public settings; `HP current / maximum`, `SP current / maximum` and `EXP N%` (experience divided by the next level's experience, rounded down), each with a bar. Numbers SHALL use thousands separators. The portrait SHALL be the current job's portrait for the character's sex (the female portrait for sex 2, the male portrait otherwise). When the content manifest has no portrait for that job and sex, the portrait area SHALL show `立繪待補` instead, without any image. The card SHALL NOT show a job icon. The "轉職" button SHALL open the job list (see "Job list"). The card SHALL NOT show an element.

#### Scenario: Card values

- **GIVEN** a level 162 戰士 named 收尾者 with 12,450 戰士 proficiency points (level 2, 2,450 of 9,000 inside the level), 6,212 of 9,640 HP, 980 of 1,205 SP and 42,000 of 100,000 experience
- **WHEN** the character screen has loaded
- **THEN** the card shows 收尾者, 戰士, `Lv 162`, `熟練度 Lv 2`, `2,450 / 9,000` with the bar filled to 27%, `HP 6,212 / 9,640`, `SP 980 / 1,205` and `EXP 42%`

#### Scenario: Proficiency at level 5

- **WHEN** the current job's proficiency level is 5
- **THEN** the card shows `熟練度 Lv Max`, no numbers beside it, and a full gold bar

#### Scenario: Proficiency at level 0

- **WHEN** the current job has 1,260 proficiency points
- **THEN** the card shows `熟練度 Lv 0`, `1,260 / 4,000` and the bar filled to 31%

#### Scenario: Portrait by sex

- **WHEN** a female 術士 opens the character screen
- **THEN** the portrait is the 術士 female portrait

#### Scenario: Job without a portrait

- **WHEN** a 劍士 (`job-10`) opens the character screen and the manifest has no 劍士 portrait
- **THEN** the portrait area shows `立繪待補` and no image

#### Scenario: Job change button

- **WHEN** the player presses "轉職" on the card
- **THEN** the job list slides in over the character screen and the old tabbed screen is not opened

#### Scenario: No element on the card

- **WHEN** the character screen has loaded
- **THEN** the card shows the sex and birth names and no 屬性 entry

#### Scenario: No job icon beside the job name

- **WHEN** a 戰士 (`job-6`) opens the character screen
- **THEN** the card shows the job name 戰士 as text and contains no job icon image

### Requirement: Skills page job switcher

The skills page SHALL show one job at a time from the skill overview's `jobs`, starting with the current job each time the page opens. A switcher at the top SHALL show the shown job's name, `現職` when it is the current job, and `Class R・rank・已學 L / T 招` for the current job or `Class R・rank・已學 L 招` for another job (R is the Roman class number, rank is 見習, 正式, 精英, 大師 or 傳奇 for classes I to V, L the learned skills and T the job's skills). Pressing the switcher SHALL open the list of the overview's jobs grouped by class (`CLASS R・rank` with the job count), each job as one line with its name on the left and `現職` or `已學 L 招` on the right. Neither the switcher nor the list SHALL show a job icon or any other image. Choosing a job SHALL close the list and show that job's skills. The skills page SHALL NOT show the words 熟練度 or 技能點.

#### Scenario: Switcher of the current job

- **GIVEN** a 戰士 who has learned 3 of the 戰士's 4 skills
- **WHEN** the skills page opens
- **THEN** the switcher shows 戰士, `現職` and `Class I・見習・已學 3 / 4 招`, and no 技能點

#### Scenario: Choosing a previous job

- **WHEN** the player opens the switcher and chooses 術士
- **THEN** the page lists only the 術士 skills the character has learned

#### Scenario: Job list entries

- **GIVEN** a 戰士 who learned 2 術士 skills as a 術士
- **WHEN** the player opens the switcher
- **THEN** the list shows 戰士 with `現職` and 術士 with `已學 2 招`

#### Scenario: The switcher and its list have no images

- **GIVEN** a 戰士 who learned 2 術士 skills as a 術士
- **WHEN** the player opens the switcher
- **THEN** the switcher and the rows of 戰士 and 術士 contain no image, and each row reads the job name followed by `現職` or `已學 2 招`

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
| 術士, 戰士 level 0 | 騎士 | `條件未達` | `戰士 Lv 3` |
| 戰士, 戰士 level 2 | 劍士 | `條件未達` | `戰士 Lv 3` |

#### Scenario: Row of a job without a portrait

- **GIVEN** a manifest without the 劍士 portrait for the character's sex
- **WHEN** the player opens the job list on the second tier
- **THEN** the 劍士 row shows `立繪待補` where the bust would be and no job icon

### Requirement: Job detail

The job detail SHALL replace the list with a "職業列表" back button that returns to the list on that job's tier. It SHALL show the job's background image, the English name in script, the portrait for the character's sex (darkened when the job is locked, or `立繪待補` alone, without any image in its place, when there is none), and a panel with the job name and `Class <roman> <rank>`, `熟練度 Lv N` with `inLevel / forNextLevel` and one bar as on the registration card (`Lv Max`, no numbers and a full gold bar at level 5), and the job's description. Below the panel a "轉職" button SHALL be disabled with the text `目前職業` for the current job, disabled with the line `還有 N 項條件未達成` for a locked job (N is the number of unmet conditions), and enabled otherwise. A parchment SHALL first show `成長與補正`, one card with two parts: `每升一級` with six growth ranges in one row in the order HP, SP, 力量, 智力, 敏捷, 精神 as `+min–max` (`+N` when both ends are equal; the job's main stat highlighted), and `職業補正` with the job's `bonuses`, four to a row, in the fixed order 力量, 智力, 敏捷, 精神, 命中, 迴避, 物理暴擊, 魔法暴擊, 物理暴擊抵抗, 魔法暴擊抵抗, 魔法抵抗, 異常狀態抵抗, 物理護甲, 魔法護甲, each as its name above its value — `+N%` or `−N%` for a percent bonus and `+N` or `−N` for a flat bonus, the minus sign being U+2212 — positive values in the positive colour and negative values in the negative colour, or `無` when the job has no bonus. The parchment SHALL then list `職業技能`: one card per skill with its disc, name, `主動` or `被動`, `Lv N / M` (or `未學・最高 Lv M` when not learned) and description; pressing a card SHALL expand one line per level from 1 to M with that level's detail rows, highlighting the character's current level, with `前置技能：<name> Lv N` first when the skill has one. A tier I job SHALL then list `進階路線` with a row for each job whose parent it is and for each job that names it in a proficiency requirement, each job once and in the order of the job list; a higher tier job SHALL list `轉職條件` with one line per condition in the content's order — each proficiency requirement as `<job name>熟練度 Lv <required level>` with `目前 Lv <current level>` on the right (`目前 Lv Max` when the character's level in that job is 5), then each stat requirement — each marked ✓ or ✕; there SHALL be no line for the character's level; followed by `前一階職業` and the parent job's row. Rows here SHALL open their job's detail like list rows. The parchment's seal SHALL be the tier I ancestor's seal.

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

- **WHEN** a character with 爆氣 at level 6 expands 爆氣 in 戰士's detail
- **THEN** ten level lines are shown and the Lv 6 line is highlighted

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
- **THEN** `轉職條件` shows ✕ `術士熟練度 Lv 3` with `目前 Lv 0` and ✓ `戰士熟練度 Lv 3` with `目前 Lv 3`, the button reads `還有 1 項條件未達成`, and `前一階職業` shows only the parent job's row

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

### Requirement: Job change from the job detail

Pressing an enabled "轉職" button SHALL first load `GET /api/inventory` behind the shared waiting ink dots and check whether the change would make equipment newly inactive (see "Confirmation before equipment becomes inactive" in the `action-feedback` capability); when the inventory cannot be loaded the screen SHALL keep its state and show the shared failure popup with `連線失敗`. When equipment would become newly inactive the shared confirmation popup SHALL be shown, and the change SHALL continue only after its "轉職" button is pressed. The change SHALL send `POST /api/jobs/change` with the job id, with the shared waiting ink dots (see the `action-feedback` capability). The `轉職成功` popup SHALL NOT list inactive equipment. On success the screen SHALL, after the dots are removed, use the returned character, reload `GET /api/skills` and `GET /api/jobs` (keeping the previous data for any that fails), stay on the same detail, and show a `轉職成功` popup with the job's scene image behind the portrait bust for the character's sex (or `立繪待補` alone, without any image in its place, when the manifest has no portrait), the English name in script, the job name, `Class <roman>・<rank>`, and one "確定" button that a press outside also closes. Behind the popup the registration card, the portrait, the skills page's current job and the job list SHALL already show the new job. On failure the screen SHALL keep its state and show the shared failure popup with the text of the first known reason — `已是目前職業` for `SAME_JOB`, `<job name>熟練度未達 Lv <level>` for `PROFICIENCY_LEVEL_TOO_LOW:<jobId>`, with the name and level taken from the target job's `proficiencyRequirements` entry for that job id, `<stat name>不足` for `STAT_TOO_LOW:<stat>` — or `連線失敗` when there is no response or no known reason.

#### Scenario: Successful change

- **GIVEN** a 戰士 with 戰士 proficiency level 3
- **WHEN** the player presses "轉職" on 劍士's detail and the request succeeds
- **THEN** the `轉職成功` popup shows 劍士 and `Class II・正式`, the detail's button reads `目前職業`, and after closing the popup and the job list the card shows 劍士

#### Scenario: Server rejection

- **WHEN** the change to 劍士 fails with `PROFICIENCY_LEVEL_TOO_LOW:job-6`
- **THEN** the failure popup shows `戰士熟練度未達 Lv 3` and the character is unchanged

#### Scenario: No response

- **WHEN** the change request gets no response
- **THEN** the failure popup shows `連線失敗`

#### Scenario: A change that makes equipment inactive asks first

- **GIVEN** a character whose boots would become inactive as 術士
- **WHEN** the player presses "轉職" on 術士's detail
- **THEN** `POST /api/jobs/change` is not sent and the confirmation popup lists the boots

#### Scenario: Confirming goes on to the certificate

- **GIVEN** the confirmation popup for changing to 術士
- **WHEN** the player presses its "轉職" and the request succeeds
- **THEN** the `轉職成功` popup shows 術士 without any list of equipment, and closing it shows no other popup

#### Scenario: Cancelling keeps the job

- **GIVEN** the confirmation popup for changing to 術士
- **WHEN** the player presses "取消"
- **THEN** no change request is sent and the detail still offers "轉職"

#### Scenario: The inventory cannot be loaded

- **WHEN** the player presses "轉職" and `GET /api/inventory` gets no response
- **THEN** the failure popup shows `連線失敗` and no change request is sent

#### Scenario: Popup of a job without a portrait

- **GIVEN** a manifest without the 劍士 portrait for the character's sex
- **WHEN** a character changes to 劍士 (`job-10`) and the `轉職成功` popup opens
- **THEN** the popup shows the scene image with `立繪待補` in front of it, the name 劍士 as text, and no job icon image
