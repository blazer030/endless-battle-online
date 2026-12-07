## MODIFIED Requirements

### Requirement: Abilities page

The abilities page SHALL show, in order:

- **能力**: the four base stats (力量, 智力, 敏捷, 精神) in two columns, each as its effective value (base value plus equipment bonus). The equipment bonus SHALL NOT be shown separately.
- **戰鬥數值**: 物攻, 魔攻, 物防, 魔防, HP 上限 and SP 上限.
- **密藥與住宿**: the active lodging and elixirs, in the same order, names, effect lines and remaining-time format as the town's bonus list. Each remaining time counts down every second and is marked red when less than 10 minutes remain. When nothing is active, the section shows `沒有生效中的密藥或住宿`. When a bonus's end time passes, it disappears without a new request.
- **Sign-out row**: the account's username and a "登出" button.

#### Scenario: Stat with an equipment bonus

- **WHEN** the base strength is 412 and the effective strength is 430
- **THEN** the 力量 row shows `430` and no `+18`

#### Scenario: Bonus list

- **WHEN** the character has an active lodging and an Attack elixir
- **THEN** the lodging row is first, then the elixir row, each with the town's remaining-time text

#### Scenario: Nothing active

- **WHEN** no lodging and no elixir is active
- **THEN** the section shows `沒有生效中的密藥或住宿`

### Requirement: Job list

The job list SHALL slide in from the right over the whole stage (0.35 seconds) and SHALL have a "角色" back button that slides it out to the character screen. It SHALL show `Job Class` tabs I to V; tiers above the highest tier in the content SHALL look dimmed and, when chosen, SHALL show a `敬請期待` card with the line `更高階的職業會在之後的版本開放` instead of rows. The list SHALL open on the current job's tier each time. Under the tabs a heading SHALL show `CLASS <roman>・<rank>` (ranks 見習、正式、精英、大師、傳奇 for I to V). Each job of the chosen tier SHALL be one row, in the content's order, with the job's scene image as its background, a bust of the job's portrait for the character's sex (or the job icon and `立繪待補` when the manifest has no portrait), the English name, the job name, `value / 3,500` with a bar for that job's proficiency, and chips. The current job's row SHALL carry the tag `現職` and a green frame. A job that is not current and not eligible SHALL be locked: its bust and scene SHALL be darkened, it SHALL carry the tag `Lv <unlockLevel> 解鎖` when the level condition is unmet and `條件未達` otherwise, and its chips SHALL be the first two unmet conditions (`Lv <unlockLevel>`, `<parent name>熟練 <value>/<required>`, or the stat name). Other rows SHALL have one chip: the job's main stat. Pressing a row SHALL open that job's detail.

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
| level 162 戰士, 戰士 proficiency 3,500 | 戰士 | `現職` | 力量 |
| level 162 戰士, 戰士 proficiency 3,500 | 狂戰士 | none | 力量 |
| level 162 術士, 戰士 proficiency 0 | 騎士 | `條件未達` | `戰士熟練 0/3,500` |
| level 120 戰士, 戰士 proficiency 1,000 | 狂戰士 | `Lv 150 解鎖` | `Lv 150`, `戰士熟練 1,000/3,500` |

### Requirement: Job detail

The job detail SHALL replace the list with a "職業列表" back button that returns to the list on that job's tier. It SHALL show the job's background image, the English name in script, the portrait for the character's sex (darkened when the job is locked, or the job icon and `立繪待補` when there is none), and a panel with the job icon, name and `Class <roman> <rank>`, `熟練度 N%` with `value / 3,500` and a bar, `每升一級能力成長` with six growth ranges in the order HP, SP, 力量, 智力, 敏捷, 精神 as `+min–max` (`+N` when both ends are equal; the job's main stat highlighted), and the job's description. Below the panel a "轉職" button SHALL be disabled with the text `目前職業` for the current job, disabled with the line `還有 N 項條件未達成` for a locked job (N is the number of unmet conditions), and enabled otherwise. A scrolling parchment SHALL list `職業技能`: one card per skill with its disc, name, `主動` or `被動`, `Lv N / M` (or `未學・最高 Lv M` when not learned) and description; pressing a card SHALL expand one line per level from 1 to M with that level's detail rows, highlighting the character's current level, with `前置技能：<name> Lv N` first when the skill has one. A tier I job SHALL then list `進階路線` with a row for each job whose parent it is; a higher tier job SHALL list `轉職條件` with one line per condition (角色等級 `current / unlockLevel`, `<parent name>熟練度 current / required`, and each stat requirement), each marked ✓ or ✕, followed by `前一階職業` and the parent job's row. Rows here SHALL open their job's detail like list rows. The parchment's seal SHALL be the tier I ancestor's seal.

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

#### Scenario: Growth of 狂戰士

- **WHEN** the player opens 狂戰士's detail
- **THEN** the growth shows HP `+45–70`, SP `+2–4`, 力量 `+3–5` highlighted, 智力 `+0–1`, 敏捷 `+1–3` and 精神 `+1–2`
