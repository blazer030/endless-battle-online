## MODIFIED Requirements

### Requirement: Skill overview lists the current job's skills and other learned skills

`GET /api/skills` SHALL return `jobId` (the current job), `skills`, `slots` and `jobs`. `skills` SHALL list every skill the current job teaches in the order of `skills.json`, followed by every learned skill the current job does not teach in the order of `skills.json`. Each skill SHALL carry its level (0 when not learned), maximum level, the current level's summary (null when not learned), `taughtByCurrentJob`, its prerequisite with `met` (null when it has none), and `next` for the next level (null at the maximum level) with its money, its summary, `enoughMoney` and `canLearn`. A skill whose learned level is above the content's maximum level SHALL be treated as being at the maximum level. The overview SHALL NOT carry `skillPoints`, and `next` SHALL NOT carry `proficiency`, `skillPoints`, `enoughProficiency` or `enoughSkillPoints`.

#### Scenario: Current job skills come first

- **GIVEN** a 戰士 (`job-6`) who has learned 連擊 (`skill-705`, taught by 盜賊) at level 2 and 重斬 (`skill-701`) at level 1
- **WHEN** the client requests `GET /api/skills`
- **THEN** `skills` lists 重斬, 鐵壁, then 連擊, and 連擊 has `taughtByCurrentJob` false

#### Scenario: Unlearned skill

- **WHEN** a skill the current job teaches has not been learned
- **THEN** it has level 0, a null summary, and `next.level` 1

#### Scenario: No skill-point fields

- **WHEN** the client requests `GET /api/skills`
- **THEN** the response has no `skillPoints`, and no `next` has `proficiency`, `skillPoints`, `enoughProficiency` or `enoughSkillPoints`

### Requirement: Learning raises a skill by one level

`POST /api/skills/learn` with `skillId` SHALL raise the skill by exactly one level when every condition is met, deduct the next level's money from the character, leave every job's proficiency unchanged, and return the updated skill overview. Money SHALL be the only cost of learning. The request SHALL NOT take a job.

#### Scenario: Learning the first level

- **GIVEN** a 戰士 with 1,500 money and 0 戰士 proficiency points who has not learned 重斬 (level 1 costs 1,000 money)
- **WHEN** the client posts `POST /api/skills/learn { "skillId": "skill-701" }`
- **THEN** 重斬 is level 1, the character has 500 money, and the 戰士's proficiency is unchanged

#### Scenario: Learning the next level

- **GIVEN** a 戰士 with 重斬 at level 1 and 8,000 money (level 2 costs 5,000 money)
- **WHEN** the client posts `POST /api/skills/learn { "skillId": "skill-701" }`
- **THEN** 重斬 is level 2 and the character has 3,000 money

### Requirement: Learning rejections and their order

Learning SHALL fail with `400` and every unmet reason in this order: `WRONG_JOB` (the skill is not learned and the current job does not teach it), `PREREQUISITE` (the prerequisite skill's learned level is below the required level), `MAX_LEVEL` (the skill is at its maximum level) and `NOT_ENOUGH_MONEY` (the character's money is below the next level's money). At the maximum level the money reason SHALL NOT be reported. An unknown `skillId` SHALL fail with `SKILL_UNKNOWN`, and a request without `skillId` SHALL fail with `REQUEST_INVALID`. Learning SHALL NOT fail with `NOT_ENOUGH_PROFICIENCY`, `NOT_LEARNED` or `JOB_UNKNOWN`. A rejected request SHALL change nothing.

#### Scenario: Every reason in order

- **WHEN** a request breaks several conditions at once
- **THEN** the reasons are listed in the order above

##### Example: rejection reasons

Unless stated, the character is a 戰士 with 1,000,000 money.

| Situation | Reasons |
| --- | --- |
| learns 連擊 (`skill-705`, taught by 盜賊), not learned | `WRONG_JOB` |
| is a 狂戰士 (`job-10`); learns 無我 (`skill-132`, prerequisite 戰神之怒 level 3) with 戰神之怒 at level 2 and 0 money | `PREREQUISITE`, `NOT_ENOUGH_MONEY` |
| learns 重斬 at level 5 (its maximum) with 0 money | `MAX_LEVEL` |
| was a 盜賊; learns 急影 (`skill-706`, not learned) | `WRONG_JOB` |
| learns 連擊 (not learned) with 0 money | `WRONG_JOB`, `NOT_ENOUGH_MONEY` |
| `skillId` `skill-9999` | `SKILL_UNKNOWN` |

#### Scenario: Rejection changes nothing

- **WHEN** learning fails for any reason
- **THEN** the character's money, every job's proficiency, and the learned skills are unchanged

### Requirement: A learned skill can be upgraded in any job

A skill the character has learned (level 1 or above) SHALL be upgradable by `POST /api/skills/learn` whatever the character's current job is, under the prerequisite, maximum-level and money conditions only. The first level of a skill SHALL be learnable only while the character's current job teaches it. The character SHALL stay in its current job.

#### Scenario: Upgrading a previous job's skill

- **GIVEN** a 戰士 with 8,000 money who learned 連擊 (`skill-705`, taught by 盜賊) at level 1 as a 盜賊 (level 2 costs 5,000 money)
- **WHEN** the client posts `POST /api/skills/learn { "skillId": "skill-705" }`
- **THEN** 連擊 is level 2, the character has 3,000 money, and the character is still a 戰士

#### Scenario: A previous job's unlearned skill

- **GIVEN** a 戰士 who was a 盜賊 and never learned 急影 (`skill-706`)
- **WHEN** the client posts `POST /api/skills/learn { "skillId": "skill-706" }`
- **THEN** the request fails with `WRONG_JOB`

#### Scenario: A skill no job teaches

- **GIVEN** a character who learned a skill from a mission reward that no row of `job-skills.json` names, at level 1 of 3, with enough money
- **WHEN** the client posts `POST /api/skills/learn` with that skill
- **THEN** the skill is level 2

### Requirement: Skill overview lists the jobs that teach learned skills

The skill overview (from `GET /api/skills` and `POST /api/skills/learn`) SHALL carry `jobs`: the current job first, then every other job that teaches at least one skill the character has learned, in the order of `jobs.json`. Each entry SHALL carry `jobId`, `jobName`, `tier`, `current` and `skills`, and SHALL NOT carry `skillPoints`. For the current job `skills` SHALL list every skill it teaches in the order of `skills.json`, learned or not; for another job it SHALL list only the skills it teaches that the character has learned, in the same order. Each skill SHALL carry `id`, `name`, `slotType`, `timing`, `description`, `icon`, `level`, `maxLevel`, `rows` (the current level's detail rows, null when not learned), `prerequisite` with `met` (null when it has none), and `next` (null at the maximum level) with `level`, `money`, `rows`, `enoughMoney` and `canLearn`: `canLearn` SHALL be `true` exactly when learning that skill would succeed. The entries SHALL NOT carry reason codes.

#### Scenario: A previous job lists only learned skills

- **GIVEN** a 戰士 who was a 盜賊, with 連擊 learned at level 3 and 急影 not learned
- **WHEN** the client requests `GET /api/skills`
- **THEN** `jobs` has the 戰士 entry first with `current` true and its two skills, then the 盜賊 entry with `current` false and only 連擊

#### Scenario: A previous job without a proficiency row

- **GIVEN** a 戰士 who learned 連擊 as a 盜賊 and left 盜賊 without gaining a level, so no 盜賊 proficiency row exists
- **WHEN** the client requests `GET /api/skills`
- **THEN** `jobs` still has the 盜賊 entry with 連擊

#### Scenario: A previous job without learned skills

- **WHEN** the character has proficiency in a job whose skills it never learned
- **THEN** that job has no entry in `jobs`

#### Scenario: Money decides canLearn

- **GIVEN** a 戰士 with 1,000,000 money who learned 連擊 at level 1 as a 盜賊
- **WHEN** the client requests `GET /api/skills`
- **THEN** in the 盜賊 entry 連擊's `next` has `enoughMoney` true and `canLearn` true
