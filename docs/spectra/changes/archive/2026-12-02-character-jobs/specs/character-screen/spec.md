## MODIFIED Requirements

### Requirement: Loading and load failure

Each time the character screen opens, it SHALL request `GET /api/characters/me`, `GET /api/accounts/me`, `GET /api/characters/me/buffs`, `GET /api/inn`, `GET /api/skills`, `GET /api/public/settings` and `GET /api/jobs`. While any of them is loading, the registration card SHALL keep the place of every name and number as a faint block with empty bars, the portrait SHALL not be shown, the wallet number SHALL be a faint block, and the journal SHALL show blank lines. When any of them fails, the journal SHALL show the line `登記證的資料讀不到。` and a "再試一次" red seal; pressing the seal SHALL request all seven again.

#### Scenario: Loading

- **WHEN** the character screen opens and the requests have not answered
- **THEN** the card shows faint blocks instead of text and the journal shows blank lines

#### Scenario: Retry after a failure

- **WHEN** `GET /api/jobs` fails and the player presses "再試一次"
- **THEN** the seven requests are sent again and the screen shows the loaded character when they succeed

---
### Requirement: Registration card and portrait

The registration card SHALL show the character's name; the current job's icon, name and `Lv N`; a "轉職" button; `熟練度 N%` with `value / 3,500` and a bar for the current job's proficiency, where N is the proficiency percent rounded down and capped at 100; the sex, element and birth names from the public settings; `HP current / maximum`, `SP current / maximum` and `EXP N%` (experience divided by the next level's experience, rounded down), each with a bar. Numbers SHALL use thousands separators. The portrait SHALL be the current job's portrait for the character's sex (the female portrait for sex 2, the male portrait otherwise). When the content manifest has no portrait for that job and sex, the portrait area SHALL show the job icon and `立繪待補` instead. The "轉職" button SHALL open the job list (see "Job list").

#### Scenario: Card values

- **GIVEN** a level 162 戰士 named 收尾者 with 2,450 戰士 proficiency, 6,212 of 9,640 HP, 980 of 1,205 SP and 42,000 of 100,000 experience
- **WHEN** the character screen has loaded
- **THEN** the card shows 收尾者, 戰士, `Lv 162`, `熟練度 70%`, `2,450 / 3,500`, `HP 6,212 / 9,640`, `SP 980 / 1,205` and `EXP 42%`

#### Scenario: Proficiency at the cap

- **WHEN** the current job's proficiency is 3,500
- **THEN** the card shows `熟練度 100%`

#### Scenario: Portrait by sex

- **WHEN** a female 術士 opens the character screen
- **THEN** the portrait is the 術士 female portrait

#### Scenario: Job without a portrait

- **WHEN** a 狂戰士 (`job-10`) opens the character screen and the manifest has no 狂戰士 portrait
- **THEN** the portrait area shows the 狂戰士 icon and `立繪待補`

#### Scenario: Job change button

- **WHEN** the player presses "轉職" on the card
- **THEN** the job list slides in over the character screen and the old tabbed screen is not opened

## ADDED Requirements

### Requirement: Job list

The job list SHALL slide in from the right over the whole stage (0.35 seconds) and SHALL have a "角色" back button that slides it out to the character screen. It SHALL show `Job Class` tabs I to V; tiers above the highest tier in the content SHALL look dimmed and, when chosen, SHALL show a `敬請期待` card with the line `更高階的職業會在之後的版本開放` instead of rows. The list SHALL open on the current job's tier each time. Under the tabs a heading SHALL show `CLASS <roman>・<rank>` (ranks 見習、正式、精英、大師、傳奇 for I to V). Each job of the chosen tier SHALL be one row, in the content's order, with the job's scene image as its background, a bust of the job's portrait for the character's sex (or the job icon and `立繪待補` when the manifest has no portrait), the English name, the job name, `value / 3,500` with a bar for that job's proficiency, and chips. The current job's row SHALL carry the tag `現職` and a green frame. A job that is not current and not eligible SHALL be locked: its bust and scene SHALL be darkened, it SHALL carry the tag `Lv <unlockLevel> 解鎖` when the level condition is unmet and `條件未達` otherwise, and its chips SHALL be the first two unmet conditions (`Lv <unlockLevel>`, `<parent name>熟練 <value>/<required>`, or the stat name). Other rows' chips SHALL be the job's two stats with the highest maximum growth. Pressing a row SHALL open that job's detail.

#### Scenario: Opens on the current tier

- **WHEN** a 狂戰士 presses "轉職"
- **THEN** the list shows `CLASS II・正式` with the eight Class II jobs and 狂戰士 tagged `現職`

#### Scenario: Locked Class II job

- **GIVEN** a level 120 戰士 with 1,000 戰士 proficiency
- **WHEN** the player chooses Class II
- **THEN** 狂戰士's row is darkened, tagged `Lv 150 解鎖`, with chips `Lv 150` and `戰士熟練 1,000/3,500`

#### Scenario: Higher tiers are not open yet

- **WHEN** the player chooses Class III
- **THEN** the list shows the `敬請期待` card and no rows

##### Example: row tags and chips

| Character | Row | Tag | Chips |
| --- | --- | --- | --- |
| level 162 戰士, 戰士 proficiency 3,500 | 戰士 | `現職` | 力量, 生命 |
| level 162 戰士, 戰士 proficiency 3,500 | 狂戰士 | none | 力量, 生命 |
| level 162 術士, 戰士 proficiency 0 | 騎士 | `條件未達` | `戰士熟練 0/3,500` |
| level 120 戰士, 戰士 proficiency 1,000 | 狂戰士 | `Lv 150 解鎖` | `Lv 150`, `戰士熟練 1,000/3,500` |

Ties in maximum growth keep the order 力量, 智力, 生命, 體質, 敏捷, 魅力, 信仰.

---
### Requirement: Job detail

The job detail SHALL replace the list with a "職業列表" back button that returns to the list on that job's tier. It SHALL show the job's background image, the English name in script, the portrait for the character's sex (darkened when the job is locked, or the job icon and `立繪待補` when there is none), and a panel with the job icon, name and `Class <roman> <rank>`, `熟練度 N%` with `value / 3,500` and a bar, `每升一級能力成長` with the seven growth ranges as `+min–max` (the highest maximum highlighted), and the job's description. Below the panel a "轉職" button SHALL be disabled with the text `目前職業` for the current job, disabled with the line `還有 N 項條件未達成` for a locked job (N is the number of unmet conditions), and enabled otherwise. A scrolling parchment SHALL list `職業技能`: one card per skill with its disc, name, `主動` or `被動`, `Lv N / M` (or `未學・最高 Lv M` when not learned) and description; pressing a card SHALL expand one line per level from 1 to M with that level's detail rows, highlighting the character's current level, with `前置技能：<name> Lv N` first when the skill has one. A tier I job SHALL then list `進階路線` with a row for each job whose parent it is; a higher tier job SHALL list `轉職條件` with one line per condition (角色等級 `current / unlockLevel`, `<parent name>熟練度 current / required`, and each stat requirement), each marked ✓ or ✕, followed by `前一階職業` and the parent job's row. Rows here SHALL open their job's detail like list rows. The parchment's seal SHALL be the tier I ancestor's seal.

#### Scenario: Current job

- **WHEN** a 戰士 opens 戰士's detail
- **THEN** the button reads `目前職業` and is disabled, and `進階路線` lists 狂戰士 and 騎士

#### Scenario: Locked advanced job

- **GIVEN** a level 120 戰士 with 1,000 戰士 proficiency
- **WHEN** the player opens 狂戰士's detail
- **THEN** the button is disabled with `還有 2 項條件未達成`, and `轉職條件` shows ✕ 角色等級 `120 / 150` and ✕ 戰士熟練度 `1,000 / 3,500`

#### Scenario: Skill levels

- **WHEN** a character with 爆氣 at level 6 expands 爆氣 in 戰士's detail
- **THEN** ten level lines are shown and the Lv 6 line is highlighted

#### Scenario: Learning updates the job detail

- **WHEN** the player upgrades 爆氣 from Lv 6 on the skills page and then opens 戰士's detail
- **THEN** 爆氣 shows `Lv 7 / 10`

---
### Requirement: Job change from the job detail

Pressing an enabled "轉職" button SHALL send `POST /api/jobs/change` with the job id, with the shared waiting ink dots (see the `action-feedback` capability). On success the screen SHALL, after the dots are removed, use the returned character, reload `GET /api/skills` and `GET /api/jobs` (keeping the previous data for any that fails), stay on the same detail, and show a `轉職成功` popup with the job's scene image behind the portrait bust for the character's sex (or the job icon and `立繪待補`), the English name in script, the job icon and name, `Class <roman>・<rank>`, and one "確定" button that a press outside also closes. Behind the popup the registration card, the portrait, the skills page's current job and the job list SHALL already show the new job. On failure the screen SHALL keep its state and show the shared failure popup with the text of the first known reason — `已是目前職業` for `SAME_JOB`, `等級不足` for `LEVEL_TOO_LOW`, `前置職業熟練度不足` for `PARENT_PROFICIENCY_TOO_LOW`, `<stat name>不足` for `STAT_TOO_LOW:<stat>` — or `連線失敗` when there is no response or no known reason.

#### Scenario: Successful change

- **GIVEN** a level 162 戰士 with 3,500 戰士 proficiency
- **WHEN** the player presses "轉職" on 狂戰士's detail and the request succeeds
- **THEN** the `轉職成功` popup shows 狂戰士 and `Class II・正式`, the detail's button reads `目前職業`, and after closing the popup and the job list the card shows 狂戰士

#### Scenario: Server rejection

- **WHEN** the change fails with `LEVEL_TOO_LOW`
- **THEN** the failure popup shows `等級不足` and the character is unchanged

#### Scenario: No response

- **WHEN** the change request gets no response
- **THEN** the failure popup shows `連線失敗`
