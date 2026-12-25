## MODIFIED Requirements

### Requirement: Job detail shows proficiency rewards and the mastery skill

The job detail SHALL show, between 成長與補正 and 職業技能, a section headed 熟練度獎勵 with five cells in level order, one for each proficiency level. Each cell SHALL show `Lv N` and, for every `proficiencyLevelBonuses` entry of that level in the order of the response, the target's name (the same names as the job bonus cells, and 持續傷害 for `DamageOverTime`; a name longer than four characters breaks after the fourth) and the value. A value SHALL be written like a job bonus (`+10`, `+3%`, `−5%`); a percent with a decimal SHALL be written with it (`+1.5%`) and a whole percent without (`+2%`); the value of a `PhysicalCriticalDamage` or `MagicCriticalDamage` entry SHALL be followed by `%`. A cell whose entries have `reached` true SHALL be drawn as reached and the others as not reached. Below the cells, when the job has a `masterySkill`, the section SHALL show one mastery skill card: the skill's icon with a gold ring, its name followed by a "奧義" mark, its slot type (主動 or 被動), a status line reading `已習得` when `mastered` and `未習得・熟練度 Lv Max` otherwise (with the icon greyed), its description, and its `rows`. The card SHALL NOT expand and SHALL NOT offer learning.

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
