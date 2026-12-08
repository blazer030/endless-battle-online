## Purpose

Job mastery rewards define what a character keeps from the jobs it has trained: one permanent bonus for each proficiency level reached in a job, and a mastery skill granted when a job reaches proficiency level 5.

## ADDED Requirements

### Requirement: Jobs define five level bonuses and an optional mastery skill

Every job in the content SHALL define `proficiencyLevelBonuses`: exactly five entries, the n-th entry being the bonus of proficiency level n. Each entry SHALL carry `target`, `kind` and `value` with the same targets (the four base stats, the eight battle ratings, physical armor and magic armor) and kinds (`Percent`, `Flat`) as a job bonus in the `job-bonuses` capability. Two entries of one job MAY name the same target. A job MAY define `masterySkillId`, the id of its mastery skill. A mastery skill SHALL be a skill of the skill content with exactly one level whose money cost and skill-point cost are both 0, SHALL NOT be taught by any job in `job-skills.json`, and SHALL be the mastery skill of at most one job. Content that breaks any of these rules SHALL be rejected when it is loaded, with a message naming the job. In the official content every one of the 12 jobs SHALL define five level bonuses and a mastery skill.

#### Scenario: Official content

- **WHEN** the official content is loaded
- **THEN** 戰士 (`job-6`) has five level bonuses, each `Strength` `Flat` 10, and a mastery skill that is a passive skill with one level

##### Example: rejected job content

| Job content | Result |
| --- | --- |
| `proficiencyLevelBonuses` with four entries | rejected, names the job |
| `proficiencyLevelBonuses` missing | rejected, names the job |
| an entry with `value` 0 | rejected, names the job |
| an entry with `kind` `Percent` and `value` −101 | rejected, names the job |
| an entry with a target that is not one of the 14 | rejected, names the job |
| `masterySkillId` naming a skill that does not exist | rejected, names the job |
| `masterySkillId` naming a skill with two levels | rejected, names the job |
| `masterySkillId` naming a skill whose level costs 100 money | rejected, names the job |
| `masterySkillId` naming a skill that `job-skills.json` lists for a job | rejected, names the job |
| two jobs naming the same `masterySkillId` | rejected, names the second job |
| no `masterySkillId` | accepted, the job has no mastery skill |

### Requirement: Reached level bonuses of every job apply permanently

A character SHALL have, for every job, the first n entries of that job's `proficiencyLevelBonuses`, where n is the character's proficiency level in that job (see the `job-proficiency-levels` capability). These reached level bonuses SHALL apply whatever the character's current job is, and SHALL be combined with the current job's bonuses as the requirement "Job bonuses adjust stats, ratings and armor" of the `job-bonuses` capability defines. Reached level bonuses SHALL NOT change the character's stored base stats, level-up growth, maximum HP or maximum SP, and SHALL NOT be stored: they SHALL be derived from the stored proficiency points each time values are computed.

#### Scenario: A bonus stays after changing job

- **GIVEN** a character with 戰士 proficiency level 3, where each 戰士 level bonus is `Strength` `Flat` 10, whose current job is 術士
- **WHEN** its values are computed
- **THEN** its adjusted strength includes +30 from the 戰士 level bonuses

#### Scenario: A character with no proficiency level

- **GIVEN** a character whose proficiency level is 0 in every job
- **WHEN** its values are computed
- **THEN** every value equals the value computed with the current job's bonuses alone

##### Example: levels reached per job

| Proficiency | Level bonuses of the job | Reached bonuses |
| --- | --- | --- |
| 戰士 level 0 | five × `Strength` `Flat` 10 | none |
| 戰士 level 2 | five × `Strength` `Flat` 10 | `Strength` `Flat` 20 in total |
| 戰士 level 5 and 騎士 level 1 | 戰士 five × `Strength` `Flat` 10; 騎士 five × `PhysicalArmor` `Percent` 2 | `Strength` `Flat` 50 and `PhysicalArmor` `Percent` 2 |
| a job at level 3 whose entries are `Agility` `Flat` 5, `Evasion` `Flat` 50, `Agility` `Percent` 3, `Evasion` `Flat` 50, `Agility` `Percent` 3 | — | `Agility` `Flat` 5, `Evasion` `Flat` 50, `Agility` `Percent` 3 |

### Requirement: A job at proficiency level 5 grants its mastery skill

A character SHALL have mastered a job's mastery skill exactly when its proficiency level in that job is 5; this SHALL be derived from the stored proficiency points and SHALL NOT be written to the character's learned skills. A mastered mastery skill SHALL be usable in a skill slot of its slot type as a learned skill at level 1, whatever the character's current job is: `PUT /api/skills/slots` SHALL accept it, and a battle SHALL use it from the slot with the conditions, costs, cooldown and effects of its single level, like any other slotted skill. A mastery skill that is not mastered SHALL be refused in a slot with `NOT_LEARNED`. A mastery skill SHALL NOT have any effect while it is not in a slot. `POST /api/skills/learn` SHALL refuse a mastery skill with `WRONG_JOB` and SHALL change nothing.

#### Scenario: Mastered skill used after changing job

- **GIVEN** a character with 50,000 戰士 proficiency points whose current job is 術士
- **WHEN** it puts the 戰士 mastery skill (a passive skill) into slot 4 and fights
- **THEN** the slot change is accepted and the skill's effect applies in the battle

#### Scenario: Not mastered

- **GIVEN** a character with 49,999 戰士 proficiency points
- **WHEN** it requests `PUT /api/skills/slots` with the 戰士 mastery skill in slot 4
- **THEN** the API responds 400 with `NOT_LEARNED` and the slots are unchanged

#### Scenario: Wrong slot type

- **WHEN** a character that mastered 戰士 puts the passive 戰士 mastery skill into slot 1
- **THEN** the request is refused the same way as any passive skill in an active slot

#### Scenario: Learning a mastery skill

- **WHEN** a character requests `POST /api/skills/learn` for a mastery skill
- **THEN** the API responds 400 with `WRONG_JOB` and its money, skill points and learned skills are unchanged

### Requirement: APIs report level bonuses and mastery skills

`GET /api/jobs` SHALL carry for every job `proficiencyLevelBonuses`, five entries in level order each with `level` (1 to 5), `target`, `kind`, `value` and `reached` (whether the character's proficiency level in that job is at least `level`), and `masterySkill`: null when the job has none, otherwise `id`, `name`, `slotType`, `timing`, `description`, `icon`, `rows` (the detail rows of its single level, in the same form as a skill's level rows) and `mastered`. `GET /api/characters/me` SHALL carry `proficiencyBonuses`: the character's reached level bonuses over all jobs, summed into one entry per `target` and `kind` with `value`, in the order of the 14 targets and `Flat` before `Percent`; an empty list when there are none. The stats, battle ratings, damage and armor that `GET /api/characters/me` and every other character response report SHALL include the reached level bonuses.

#### Scenario: Job list for a character at level 2

- **GIVEN** a character with 戰士 proficiency level 2
- **WHEN** the client requests `GET /api/jobs`
- **THEN** the 戰士 entry's `proficiencyLevelBonuses` has `reached` true for levels 1 and 2 and false for levels 3 to 5, and its `masterySkill.mastered` is false

#### Scenario: Character totals

- **GIVEN** a character with 戰士 level 5 (five × `Strength` `Flat` 10) and 騎士 level 1 (`PhysicalArmor` `Percent` 2)
- **WHEN** the client requests `GET /api/characters/me`
- **THEN** `proficiencyBonuses` is `Strength` `Flat` 50 followed by `PhysicalArmor` `Percent` 2

#### Scenario: No level reached

- **WHEN** a new character requests `GET /api/characters/me`
- **THEN** `proficiencyBonuses` is an empty list
