## MODIFIED Requirements

### Requirement: Fill the registry card at the guild counter

The character creation screen SHALL show the receptionist 莉瑟 with a speech bubble and an empty registry card with the rows 名字, 性別, 出身, 屬性, 職業 and 能力, plus HP and SP. Tapping one of the rows 名字, 性別, 出身, 屬性 and 職業 SHALL open that row's answer and change 莉瑟's line to the row's question; tapping the same row again or tapping the dimmed area SHALL close it without changing the row. The player SHALL be able to fill these rows in any order and change a filled row again. The 能力 row SHALL NOT be tappable and SHALL have no answer. The 出發 seal SHALL be enabled only when the five rows 名字, 性別, 出身, 屬性 and 職業 are filled.

- 名字 SHALL accept 2 to 12 characters after trimming; otherwise 莉瑟 SHALL say 名字要 2～12 個字喔。 and the row SHALL stay unfilled.
- 性別, 出身 and 屬性 SHALL offer the options from `GET /api/public/settings`; choosing 屬性 SHALL make 莉瑟 name the elements it is strong and weak against.
- 能力 SHALL list 力量, 智力, 敏捷 and 精神 in two columns. Before a job is chosen the four values and HP and SP SHALL be empty. After a job is chosen each stat SHALL show 10, the job's main stat SHALL show 15 in the seal red, and HP and SP SHALL show the job's starting values from `GET /api/public/jobs`; 莉瑟 SHALL then say a line that names the job and its main stat.

#### Scenario: Ready to depart

- **WHEN** 名字, 性別, 出身, 屬性 and 職業 have all been filled
- **THEN** the 出發 seal becomes enabled

#### Scenario: Choosing a job fills the stats

- **WHEN** the player takes 術士 in the job introduction book
- **THEN** the 能力 row shows 力量 10, 智力 15 in red, 敏捷 10 and 精神 10, HP shows 250 and SP shows 120

#### Scenario: The stats row cannot be opened

- **WHEN** the player taps the 能力 row
- **THEN** no answer opens and 莉瑟's line does not change

##### Example: name length

| Input | Result |
| --- | --- |
| "艾" | rejected, 名字要 2～12 個字喔。 |
| "  艾倫  " | accepted as 艾倫 |
| 12 characters | accepted |
| 13 characters | rejected |

### Requirement: Job introduction book

Tapping the 職業 row SHALL open the job introduction book showing the first-tier jobs from `GET /api/public/jobs`, one page per job selected by bookmarks. A page SHALL show the job's icon, name, portrait, role, description, growth per level as six values in the order HP, SP, 力量, 智力, 敏捷, 精神 (each as `+minimum～maximum`, or `+N` when both ends are equal) with the job's main stat highlighted, and every skill the job teaches with its prerequisite (or 入門 when it has none) and its one-line description from the skill content. The book SHALL NOT show a skill's maximum level or per-level effect summaries, because it introduces what each job is like rather than how to train its skills. The portrait SHALL be the content image `portraits/<job id>-female` when 性別 is 女 and `portraits/<job id>-male` otherwise, falling back to the portrait placeholder when missing. Pressing 就職 SHALL fill the 職業 row with the shown job and close the book.

#### Scenario: Female portrait

- **WHEN** 性別 is 女 and the book shows 術士 (`job-7`)
- **THEN** the page shows the content image `portraits/job-7-female`

#### Scenario: Skill entries

- **WHEN** the book shows 戰士 (`job-6`)
- **THEN** 爆氣 is marked 入門 with the description 爆發體內的鬥氣，接下來幾回合物攻提升。, 防禦心得 shows its prerequisite 爆氣 Lv3, and no 最高 Lv or level summary appears

#### Scenario: Growth of 戰士

- **WHEN** the book shows 戰士 (`job-6`)
- **THEN** the growth shows HP `+40～60`, SP `+2～4`, 力量 `+2～3` highlighted, 智力 `+0～1`, 敏捷 `+1` and 精神 `+1`
