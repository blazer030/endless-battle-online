## MODIFIED Requirements

### Requirement: job-19 is 咒術師 and requires 術士 and 盜賊

The released content SHALL define the job `job-19` named 咒術師 with tier 2, `parentId` `job-7`, `mainStat` `Intelligence`, no stat requirements and the mastery skill `skill-614`. Its `proficiencyRequirements` SHALL be exactly two entries in this order: `job-7` at level 3 and `job-8` at level 3. A character SHALL be able to change to `job-19` only when both entries are met, by the rules of the `job-change` capability. The job's other values (growth, damage settings, combat weights, critical damage, bonuses, proficiency costs and level bonuses) are content and are not fixed by this requirement.

#### Scenario: The job record

- **WHEN** the released content is loaded
- **THEN** `job-19` is named 咒術師, has tier 2, parent `job-7`, main stat `Intelligence`, the proficiency requirements `job-7` level 3 followed by `job-8` level 3, and the mastery skill `skill-614`

#### Scenario: Both jobs are needed

##### Example: a 術士 requesting the change to job-19

| 術士 proficiency level | 盜賊 proficiency level | Response |
| --- | --- | --- |
| 3 | 3 | 200, the character's job is 咒術師 |
| 3 | 2 | 400 with `reasons` `PROFICIENCY_LEVEL_TOO_LOW:job-8` |
| 2 | 5 | 400 with `reasons` `PROFICIENCY_LEVEL_TOO_LOW:job-7` |
| 0 | 0 | 400 with `reasons` `PROFICIENCY_LEVEL_TOO_LOW:job-7`, `PROFICIENCY_LEVEL_TOO_LOW:job-8` |

- **WHEN** the character of a row sends `POST /api/jobs/change` for `job-19`
- **THEN** the response is as the row says, and a rejected character keeps its job

#### Scenario: The job list shows both conditions

- **GIVEN** a character with 術士 at proficiency level 3 and 盜賊 at proficiency level 1
- **WHEN** the player requests the job list
- **THEN** `job-19` is listed as not eligible with two proficiency requirements, 術士 level 3 met with current level 3 and 盜賊 level 3 not met with current level 1, and its parent is `job-7`
