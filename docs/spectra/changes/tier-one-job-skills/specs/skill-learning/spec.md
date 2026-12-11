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
