## MODIFIED Requirements

### Requirement: Fill the registry card at the guild counter

The character creation screen SHALL show the receptionist 莉瑟 with a speech bubble and an empty registry card with the rows 名字, 性別, 出身, 職業 and 能力, plus HP and SP. The card SHALL NOT have a 屬性 row. Tapping one of the rows 名字, 性別, 出身 and 職業 SHALL open that row's answer and change 莉瑟's line to the row's question; tapping the same row again or tapping the dimmed area SHALL close it without changing the row. The player SHALL be able to fill these rows in any order and change a filled row again. The 能力 row SHALL NOT be tappable and SHALL have no answer. The 出發 seal SHALL be enabled only when the four rows 名字, 性別, 出身 and 職業 are filled.

- 名字 SHALL accept 2 to 12 characters after trimming; otherwise 莉瑟 SHALL say 名字要 2～12 個字喔。 and the row SHALL stay unfilled.
- 性別 and 出身 SHALL offer the options from `GET /api/public/settings`.
- 能力 SHALL list 力量, 智力, 敏捷 and 精神 in two columns. Before a job is chosen the four values and HP and SP SHALL be empty. After a job is chosen each stat SHALL show 10, the job's main stat SHALL show 15 in the seal red, and HP and SP SHALL show the job's starting values from `GET /api/public/jobs`; 莉瑟 SHALL then say a line that names the job and its main stat.

#### Scenario: Ready to depart

- **WHEN** 名字, 性別, 出身 and 職業 have all been filled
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
