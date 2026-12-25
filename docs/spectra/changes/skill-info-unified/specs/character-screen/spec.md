## ADDED Requirements

### Requirement: Skill information block

The skills page, the job detail, the learning popups and the adventure screen SHALL show a level of a skill as one skill information block built from that level's detail rows (see "Skill level detail rows" in the `skill-learning` capability):

- A first line of name and value pairs in this order, wrapping when it does not fit: one `發動` pair for the `Timing` row with its text; one pair for the `Trigger` row — `機率` with `N%` when the text is exactly `機率 N%`, nothing when the text is `常駐`, and `發動` with the whole text otherwise; `消耗` with the `Cost` row's text; `冷卻` with the `Cooldown` row's text. A level with none of these SHALL have no first line.
- Below it one line per `Effect` row, in the rows' order, each with a diamond bullet.

The `Role` row SHALL NOT be shown in the block.

When a block is shown compared with an earlier level, two texts count as the same text with other numbers when they are equal once every number (an optional sign, digits, an optional decimal part and an optional `%`) is left out:

- A first-line value that is the earlier value with other numbers SHALL show each changed number as the earlier number, `→` and the new number, the new number in the positive colour and bold; a first-line pair that the earlier level lacks, or whose text differs in more than its numbers, SHALL be shown whole in the positive colour.
- Effect lines SHALL be paired in order, each line with the first unpaired earlier line that is the same text apart from its numbers; a paired line shows its changed numbers as `earlier → new` in the same way.
- A line left unpaired that is an unpaired earlier line followed by more text, or an unpaired earlier line with one parenthesised note inserted, SHALL be paired with that earlier line, the added text shown in the positive colour.
- A line still unpaired SHALL be shown in the positive colour with a `新` mark.
- An earlier line left unpaired SHALL be shown struck through, placed before the first new line, or after the last line when there is no new line.

When a block only marks what a level adds (the job detail), it SHALL show no earlier number and no struck line: only the `新` mark on lines the comparison leaves unpaired and the positive colour on added text.

#### Scenario: A level shown alone

- **WHEN** the block of 重斬 level 3 is shown alone
- **THEN** the first line reads `機率 100%`, `消耗 SP 10`, `冷卻 5 回合` and the only effect line reads `造成 156% 物理傷害`

#### Scenario: A passive level has no first line

- **WHEN** the block of 鐵壁 level 4 (rows: `Trigger` `常駐`, `Effect` `受到的物理傷害 -6%`) is shown
- **THEN** it has no first line and one effect line

#### Scenario: Timing and conditions share the first line

- **WHEN** the block of 魔力吸收 level 1 (rows: `Timing` `魔法命中後`, `Trigger` `常駐`, `Effect` `回復 SP 傷害×1%`) is shown
- **THEN** the first line reads `發動 魔法命中後` and the effect line reads `回復 SP 傷害×1%`

#### Scenario: Comparing two levels

- **WHEN** a block is shown for the later level of a row in the example, compared with the earlier level
- **THEN** it reads as the row says

##### Example: comparisons

| Skill | Earlier level | Later level | Shown |
| --- | --- | --- | --- |
| 重斬 Lv 3 → 4 | `消耗 SP 10`; `造成 156% 物理傷害` | `消耗 SP 11`; `造成 164% 物理傷害` | `消耗 SP 10 → 11`; `造成 156% → 164% 物理傷害`; `機率 100%` and `冷卻 5 回合` unchanged |
| 重斬 Lv 4 → 5 | `冷卻 5 回合` | `冷卻 4 回合` | `冷卻 5 → 4 回合` |
| 鐵壁 Lv 4 → 5 | `受到的物理傷害 -6%` | `受到的物理傷害 -8%`; `HP 低於 30% 時 受到的物理傷害 -8%` | `受到的物理傷害 -6% → -8%`; the second line whole with `新` |
| 流星拳 Lv 4 → 5 | `造成 5 次 48% 物理傷害（視為普通攻擊）`; `自己命中 -30%，1 回合` | `造成 5 次 51% 物理傷害（視為普通攻擊）` | `造成 5 次 48% → 51% 物理傷害（視為普通攻擊）`; `自己命中 -30%，1 回合` struck through after it |
| 魔力吸收 Lv 4 → 5 | `回復 SP 傷害×1.75%` | `回復 SP 傷害×2%（暴擊時 ×2）` | `回復 SP 傷害×1.75% → 2%` followed by `（暴擊時 ×2）` in the positive colour, without `新` |

#### Scenario: Marking only what a level adds

- **WHEN** the block of 鐵壁 level 5 is shown marking what it adds over level 4
- **THEN** it reads `受到的物理傷害 -8%` with no earlier number, and `HP 低於 30% 時 受到的物理傷害 -8%` with `新`

## MODIFIED Requirements

### Requirement: Skill cards

Each skill of the shown job SHALL be a card with the skill icon (active or passive frame), the name, `Lv N/M` or `未習得` when not learned, one diamond per level up to the maximum with the learned ones lit, a tag reading `主動・攻擊` or `主動・輔助` for an active skill (from its `Role` row) and `被動` for a passive skill, and the description. When the description is empty, the card SHALL show `（說明待補）`. Pressing a card's header SHALL expand it and collapse the card expanded before. An expanded card SHALL show one skill information block (see "Skill information block"): for a learned skill below its maximum level, under the heading `Lv N → Lv N+1`, the next level compared with the current level; for a skill not learned, level 1 alone; at the maximum level, the current level alone. Its footer SHALL show:

- At the maximum level: `已達最高等級` and a `精通` seal.
- Otherwise: `升級需要 X 金錢` (or `學習需要` when not learned), with the amount in red when the money is not enough, and a red seal button labelled `升級` (or `學習` when not learned).
- When `canLearn` is false: the seal is disabled and, on the next line, the unmet reasons joined by `・` — `前置技能：＜name＞ Lv N` and `金錢不足`, in that order.

#### Scenario: Disabled reasons

- **WHEN** an expanded card's prerequisite 防禦心得 Lv 3 is not met and its money is not enough
- **THEN** the seal is disabled and the line shows `前置技能：防禦心得 Lv 3・金錢不足`

#### Scenario: Cost line

- **WHEN** a card's next level costs 27,000 money and the money is not enough
- **THEN** the footer shows `升級需要 27,000 金錢` with `27,000 金錢` in red and no skill-point amount

#### Scenario: Maximum level

- **WHEN** a skill is at its maximum level
- **THEN** its footer shows `已達最高等級` and the `精通` seal and no button

#### Scenario: An expanded card compares with the next level

- **WHEN** the player expands 重斬 at level 3 of 5
- **THEN** the card is headed `Lv 3 → Lv 4` and its block reads `消耗 SP 10 → 11` and `造成 156% → 164% 物理傷害`

#### Scenario: A skill not learned shows level 1

- **WHEN** the player expands 鐵壁 that is not learned
- **THEN** the block is level 1 alone, with no arrow and no `新` mark

#### Scenario: The tag carries the role

- **WHEN** the cards of 重斬 (active, `Role` `攻擊`), 爆氣 (active, `Role` `輔助`) and 鐵壁 (passive) are shown
- **THEN** their tags read `主動・攻擊`, `主動・輔助` and `被動`

### Requirement: Learning from the skills page

Pressing an enabled seal SHALL send `POST /api/skills/learn` with the skill id and no job id, whichever job is shown, with the shared waiting ink dots (see the `action-feedback` capability). On success the screen SHALL replace the skill overview and the character with the response, stay on the same job with the same card expanded, update the wallet, and show a success popup with one "確定" button that a press outside also closes:

- **升級成功**: the skill icon (with a `精通` seal when the new level is the maximum), the name, `Lv old → Lv new / M`, the diamonds, and the new level's skill information block compared with the previous level.
- **習得成功** (from level 0): the skill icon, the name, `Lv 1 / M`, the diamonds and level 1's skill information block alone.

On failure the screen SHALL keep its state and show the shared failure popup with `連線失敗`, or the text of the first known reason: `金錢不足` for `NOT_ENOUGH_MONEY`, `前置技能：＜name＞ Lv N` for `PREREQUISITE`, `已達最高等級` for `MAX_LEVEL` and `不是這個職業的技能` for `WRONG_JOB`.

#### Scenario: Upgrade with the current job

- **WHEN** the player upgrades 爆氣 from Lv 6 with the current job and the request succeeds
- **THEN** the card shows `Lv 7/10`, the wallet shows the remaining money, and the `升級成功` popup shows `Lv 6 → Lv 7 / 10`

#### Scenario: Upgrade with a previous job shown

- **WHEN** the shown job is 術士 and the player upgrades 魔力增幅
- **THEN** the request carries only the skill id, and the page stays on 術士 with the card expanded

#### Scenario: Learning a new skill

- **WHEN** the player learns 防禦心得 from level 0 and the request succeeds
- **THEN** the `習得成功` popup shows `Lv 1 / 10`

#### Scenario: Server rejection

- **WHEN** learning fails with `NOT_ENOUGH_MONEY`
- **THEN** the failure popup shows `金錢不足` and the card is unchanged

#### Scenario: The upgrade popup compares the two levels

- **WHEN** the player upgrades 鐵壁 from Lv 4 to Lv 5 and the request succeeds
- **THEN** the `升級成功` popup's block reads `受到的物理傷害 -6% → -8%` and `HP 低於 30% 時 受到的物理傷害 -8%` with `新`

### Requirement: Mastery skills on the skills page

On the skills page a skill of the overview with `mastery` true SHALL be shown as the last card of its job, for the current job and for held jobs alike, with a gold ring on its icon and a "奧義" mark where other cards show the level. Expanded, it SHALL show the skill information block of its single level without a level heading and SHALL NOT show an upgrade row (no cost, no button, no mastered mark). A job row's learned count (`已學 N / M 招`) SHALL NOT count mastery skills.

#### Scenario: Mastery card

- **GIVEN** an overview whose 戰士 entry lists four skills and then a skill with `mastery` true
- **WHEN** the player opens the 戰士 skills
- **THEN** the mastery skill is the fifth card with the "奧義" mark and no level, expanding it shows its block and no upgrade row, and the job row's count is out of 4

### Requirement: Job detail

The job detail SHALL replace the list with a "職業列表" back button that returns to the list on that job's tier. It SHALL show the job's background image, the English name in script, the portrait for the character's sex (darkened when the job is locked, or `立繪待補` alone, without any image in its place, when there is none), and a panel with the job name and `Class <roman> <rank>`, `熟練度 Lv N` with `inLevel / forNextLevel` and one bar as on the registration card (`Lv Max`, no numbers and a full gold bar at level 5), and the job's description. Below the panel a "轉職" button SHALL be disabled with the text `目前職業` for the current job, disabled with the line `還有 N 項條件未達成` for a locked job (N is the number of unmet conditions), and enabled otherwise. A parchment SHALL first show `成長與補正`, one card with two parts: `每升一級` with six growth ranges in one row in the order HP, SP, 力量, 智力, 敏捷, 精神 as `+min–max` (`+N` when both ends are equal; the job's main stat highlighted), and `職業補正` with the job's `bonuses`, four to a row, in the fixed order 力量, 智力, 敏捷, 精神, 命中, 迴避, 物理暴擊, 魔法暴擊, 物理暴擊抵抗, 魔法暴擊抵抗, 魔法抵抗, 異常狀態抵抗, 物理護甲, 魔法護甲, each as its name above its value — `+N%` or `−N%` for a percent bonus and `+N` or `−N` for a flat bonus, the minus sign being U+2212 — positive values in the positive colour and negative values in the negative colour, or `無` when the job has no bonus. The parchment SHALL then list `職業技能`: one card per skill with its disc, name, `主動` or `被動`, `Lv N / M` (or `未學・最高 Lv M` when not learned) and description; pressing a card SHALL expand it to show `前置技能：<name> Lv N` first when the skill has one, then a level slider, then the skill information block (see "Skill information block") of the level the slider is on, marking only what that level adds over the level before it. The slider SHALL have one stop per level from 1 to M, SHALL be moved by dragging, by pressing a position on it and by the arrow keys, SHALL start on the character's current level (level 1 when the skill is not learned) every time the card is expanded, and SHALL show `Lv N / M` for the level it is on. Every level above 1 whose comparison with the level before it has a new line, added text or a struck line SHALL be drawn on the slider as a larger dot, and the slider SHALL be numbered at level 1, at level M and at each of those levels. A skill with one level SHALL show its block without a slider. A tier I job SHALL then list `進階路線` with a row for each job whose parent it is and for each job that names it in a proficiency requirement, each job once and in the order of the job list; a higher tier job SHALL list `轉職條件` with one line per condition in the content's order — each proficiency requirement as `<job name>熟練度 Lv <required level>` with `目前 Lv <current level>` on the right (`目前 Lv Max` when the character's level in that job is 5), then each stat requirement — each marked ✓ or ✕; there SHALL be no line for the character's level; followed by `前一階職業` and the parent job's row. Rows here SHALL open their job's detail like list rows. The parchment's seal SHALL be the tier I ancestor's seal.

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

### Requirement: Job detail shows proficiency rewards and the mastery skill

The job detail SHALL show, between 成長與補正 and 職業技能, a section headed 熟練度獎勵 with five cells in level order, one for each proficiency level. Each cell SHALL show `Lv N` and, for every `proficiencyLevelBonuses` entry of that level in the order of the response, the target's name (the same names as the job bonus cells, and 持續傷害 for `DamageOverTime`; a name longer than four characters breaks after the fourth) and the value. A value SHALL be written like a job bonus (`+10`, `+3%`, `−5%`); a percent with a decimal SHALL be written with it (`+1.5%`) and a whole percent without (`+2%`); the value of a `PhysicalCriticalDamage` or `MagicCriticalDamage` entry SHALL be followed by `%`. A cell whose entries have `reached` true SHALL be drawn as reached and the others as not reached. Below the cells, when the job has a `masterySkill`, the section SHALL show one mastery skill card: the skill's icon with a gold ring, its name followed by a "奧義" mark, its slot type (主動 or 被動), a status line reading `已習得` when `mastered` and `未習得・熟練度 Lv Max` otherwise (with the icon greyed), its description, and the skill information block of its single level. The card SHALL NOT expand and SHALL NOT offer learning.

#### Scenario: Level 3 of 5

- **GIVEN** a job whose level bonuses are `Strength` `Flat` 10 for each of the five levels, with `reached` true for levels 1 to 3, and whose mastery skill is not mastered
- **WHEN** the player opens its job detail
- **THEN** five cells read Lv 1 to Lv 5 with 力量 and +10, the first three drawn as reached, and the mastery card reads `未習得・熟練度 Lv Max`

#### Scenario: A level with two bonuses

- **GIVEN** a job whose level 5 has the bonuses `Strength` `Percent` 2 and `Intelligence` `Percent` 2
- **WHEN** the player opens its job detail
- **THEN** the section still has five cells, and the Lv 5 cell shows 力量 +2% and 智力 +2%

#### Scenario: Mastered

- **WHEN** the job's `masterySkill.mastered` is true
- **THEN** all five cells are drawn as reached and the mastery card reads `已習得`

#### Scenario: A job without a mastery skill

- **WHEN** the job's `masterySkill` is null
- **THEN** the section shows the five cells and no mastery card

##### Example: cell text

| Level bonus | Name | Value |
| --- | --- | --- |
| `Strength` `Flat` 10 | 力量 | +10 |
| `Agility` `Percent` 3 | 敏捷 | +3% |
| `Strength` `Percent` 1.5 | 力量 | +1.5% |
| `MagicArmor` `Percent` −5 | 魔法護甲 | −5% |
| `StatusResistance` `Flat` 100 | 異常狀態 / 抵抗 (two lines) | +100 |
| `MagicCriticalDamage` `Flat` 2 | 魔法暴擊 / 傷害 (two lines) | +2% |
| `DamageOverTime` `Percent` 4 | 持續傷害 | +4% |
