## MODIFIED Requirements

### Requirement: Job detail

The job detail SHALL replace the list with a "職業列表" back button that returns to the list on that job's tier. It SHALL show the job's background image, the English name in script, the portrait for the character's sex (darkened when the job is locked, or the job icon and `立繪待補` when there is none), and a panel with the job icon, name and `Class <roman> <rank>`, `熟練度 Lv N` with `inLevel / forNextLevel` and one bar as on the registration card (`Lv Max`, no numbers and a full gold bar at level 5), and the job's description. Below the panel a "轉職" button SHALL be disabled with the text `目前職業` for the current job, disabled with the line `還有 N 項條件未達成` for a locked job (N is the number of unmet conditions), and enabled otherwise. A parchment SHALL first show `成長與補正`, one card with two parts: `每升一級` with six growth ranges in one row in the order HP, SP, 力量, 智力, 敏捷, 精神 as `+min–max` (`+N` when both ends are equal; the job's main stat highlighted), and `職業補正` with the job's `bonuses`, four to a row, in the fixed order 力量, 智力, 敏捷, 精神, 命中, 迴避, 物理暴擊, 魔法暴擊, 物理暴擊抵抗, 魔法暴擊抵抗, 魔法抵抗, 異常狀態抵抗, 物理護甲, 魔法護甲, each as its name above its value — `+N%` or `−N%` for a percent bonus and `+N` or `−N` for a flat bonus, the minus sign being U+2212 — positive values in the positive colour and negative values in the negative colour, or `無` when the job has no bonus. The parchment SHALL then list `職業技能`: one card per skill with its disc, name, `主動` or `被動`, `Lv N / M` (or `未學・最高 Lv M` when not learned) and description; pressing a card SHALL expand one line per level from 1 to M with that level's detail rows, highlighting the character's current level, with `前置技能：<name> Lv N` first when the skill has one. A tier I job SHALL then list `進階路線` with a row for each job whose parent it is and for each job that names it in a proficiency requirement, each job once and in the order of the job list; a higher tier job SHALL list `轉職條件` with one line per condition in the content's order — each proficiency requirement as `<job name>熟練度 Lv <required level>` with `目前 Lv <current level>` on the right (`目前 Lv Max` when the character's level in that job is 5), then each stat requirement — each marked ✓ or ✕; there SHALL be no line for the character's level; followed by `前一階職業` and the parent job's row. Rows here SHALL open their job's detail like list rows. The parchment's seal SHALL be the tier I ancestor's seal.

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
---
