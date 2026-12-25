## MODIFIED Requirements

### Requirement: Jobs define five level bonuses and an optional mastery skill

Every job in the content SHALL define `proficiencyLevelBonuses`, a list of entries that each carry `level` (an integer from 1 to 5), `target`, `kind` and `value`. Every level from 1 to 5 SHALL have at least one entry and MAY have several. The entries SHALL be listed in ascending order of `level`. `level` SHALL be written as a JSON number with an integer value (`1.0` counts as 1; a quoted `"1"` is refused); the game's content loading and the admin SHALL accept and refuse the same forms of `level`, and the message SHALL name the job, the entry and the field. Within one level a target SHALL appear at most once; entries of different levels MAY name the same target. `target`, `kind` and `value` SHALL follow the same rules as a job bonus in the requirement "Jobs define bonuses" of the `job-bonuses` capability, with the same 17 targets. A job MAY define `masterySkillId`, the id of its mastery skill. A mastery skill SHALL be a skill of the skill content with exactly one level whose money cost is 0, SHALL NOT be taught by any job in `job-skills.json`, and SHALL be the mastery skill of at most one job. Content that breaks any of these rules SHALL be rejected when it is loaded, with a message naming the job. In the official content every job SHALL define level bonuses for all five levels and a mastery skill.

#### Scenario: Official content

- **WHEN** the official content is loaded
- **THEN** every job of the content has at least one level bonus for each of the levels 1 to 5 and a mastery skill that has one level

#### Scenario: Two bonuses in one level

- **WHEN** a job's `proficiencyLevelBonuses` has one entry for each of the levels 1 to 4 and, for level 5, `Strength` `Percent` 2 and `Intelligence` `Percent` 2
- **THEN** the content loads and level 5 of that job has both bonuses

##### Example: rejected job content

| Job content | Result |
| --- | --- |
| entries for the levels 1 to 4 only | rejected, names the job |
| `proficiencyLevelBonuses` missing | rejected, names the job |
| an entry with `level` 0, `level` 6 or `level` 1.5 | rejected, names the job |
| an entry of level 2 listed before an entry of level 1 | rejected, names the job |
| two entries of level 5 with target `Strength` | rejected, names the job |
| an entry with `value` 0 | rejected, names the job |
| an entry with `kind` `Percent` and `value` −101 | rejected, names the job |
| an entry with `kind` `Percent` and `value` 1.25 | rejected, names the job |
| an entry with target `MagicCriticalDamage` and `kind` `Percent` | rejected, names the job |
| an entry with a target that is not one of the 17 | rejected, names the job |
| `masterySkillId` naming a skill that does not exist | rejected, names the job |
| `masterySkillId` naming a skill with two levels | rejected, names the job |
| `masterySkillId` naming a skill whose level costs 100 money | rejected, names the job |
| `masterySkillId` naming a skill that `job-skills.json` lists for a job | rejected, names the job |
| two jobs naming the same `masterySkillId` | rejected, names the second job |
| no `masterySkillId` | accepted, the job has no mastery skill |

### Requirement: Reached level bonuses of every job apply permanently

A character SHALL have, for every job, every entry of that job's `proficiencyLevelBonuses` whose `level` is at most the character's proficiency level in that job (see the `job-proficiency-levels` capability). These reached level bonuses SHALL apply whatever the character's current job is, and SHALL be combined with the current job's bonuses as the requirement "Job bonuses adjust stats, ratings and armor" of the `job-bonuses` capability defines. A reached level bonus on `PhysicalCriticalDamage` or `MagicCriticalDamage` SHALL be added to the critical damage of the character's current job. Reached level bonuses SHALL NOT change the character's stored base stats, level-up growth, maximum HP or maximum SP, and SHALL NOT be stored: they SHALL be derived from the stored proficiency points each time values are computed.

#### Scenario: A bonus stays after changing job

- **GIVEN** a character with 戰士 proficiency level 3, where the 戰士 level bonuses are `Strength` `Flat` 10, 20, 30, 40 and 50 for the levels 1 to 5, whose current job is 術士
- **WHEN** its values are computed
- **THEN** its adjusted strength includes +60 from the 戰士 level bonuses

#### Scenario: A character with no proficiency level

- **GIVEN** a character whose proficiency level is 0 in every job
- **WHEN** its values are computed
- **THEN** every value equals the value computed with the current job's bonuses alone

#### Scenario: A critical damage bonus

- **GIVEN** a character whose current job has magic critical damage 150 and who has reached level bonuses `MagicCriticalDamage` `Flat` 2 and `MagicCriticalDamage` `Flat` 4
- **WHEN** its values are computed
- **THEN** its magic critical damage is 156

##### Example: levels reached per job

| Proficiency | Level bonuses of the job | Reached bonuses |
| --- | --- | --- |
| level 0 | `Strength` `Flat` 10, 20, 30, 40, 50 for the levels 1 to 5 | none |
| level 2 | `Strength` `Flat` 10, 20, 30, 40, 50 for the levels 1 to 5 | `Strength` `Flat` 30 in total |
| level 5 | `Strength` `Percent` 1, 1.5, 2, 2.5, 3 for the levels 1 to 5 | `Strength` `Percent` 10 in total |
| level 4 | level 1 to 4 one entry each; level 5 `Strength` `Percent` 2 and `Intelligence` `Percent` 2 | the four entries of the levels 1 to 4 |
| level 5 | level 1 to 4 one entry each; level 5 `Strength` `Percent` 2 and `Intelligence` `Percent` 2 | all six entries |

### Requirement: APIs report level bonuses and mastery skills

`GET /api/jobs` SHALL carry for every job `proficiencyLevelBonuses`, one entry for every level bonus of the job in the order of the content, each with `level` (1 to 5), `target`, `kind`, `value` (a number with at most one decimal) and `reached` (whether the character's proficiency level in that job is at least `level`), and `masterySkill`: null when the job has none, otherwise `id`, `name`, `slotType`, `timing`, `description`, `icon`, `rows` (the detail rows of its single level, in the same form as a skill's level rows) and `mastered`. The stats, battle ratings, damage, armor and critical damage that `GET /api/characters/me` and every other character response report SHALL include the reached level bonuses.

#### Scenario: Job list for a character at level 2

- **GIVEN** a character with 戰士 proficiency level 2
- **WHEN** the client requests `GET /api/jobs`
- **THEN** the 戰士 entry's `proficiencyLevelBonuses` has `reached` true for the entries of the levels 1 and 2 and false for the entries of the levels 3 to 5, and its `masterySkill.mastered` is false

#### Scenario: A job with two bonuses in level 5

- **GIVEN** a job whose content has one level bonus for each of the levels 1 to 4 and two for level 5
- **WHEN** the client requests `GET /api/jobs`
- **THEN** that job's `proficiencyLevelBonuses` has six entries and the last two have `level` 5

#### Scenario: Character values include reached level bonuses

- **GIVEN** a 術士 with 戰士 proficiency level 3, where the 戰士 level bonuses are `Strength` `Flat` 10, 20, 30, 40 and 50 for the levels 1 to 5
- **WHEN** the client requests `GET /api/characters/me`
- **THEN** its strength is 60 higher than that of the same character with no 戰士 proficiency
