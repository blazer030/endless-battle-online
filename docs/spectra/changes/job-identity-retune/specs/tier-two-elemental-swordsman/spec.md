## MODIFIED Requirements

### Requirement: job-18 is 元素劍士, a second-tier job of 戰士 and 術士

The released content SHALL define the job `job-18` named 元素劍士 with tier 2, `parentId` `job-6`, `mainStat` `Strength`, no stat requirements, `damage.normalAttack` `Both`, the mastery skill `skill-613`, and `proficiencyRequirements` of exactly two entries in this order: `job-6` at level 3 and `job-7` at level 3. It SHALL have no starting HP or SP. The job–skill relation SHALL pair `job-18` with exactly `skill-791`, `skill-792` and `skill-793`. The job's other values (growth, the other damage settings, combat weights, critical damage, bonuses, proficiency costs and level bonuses) are content and are not fixed by this requirement.

#### Scenario: The released content loads with the new job

- **WHEN** the released content is loaded
- **THEN** `job-18` is named 元素劍士, has tier 2, parent `job-6`, main stat `Strength`, normal attack `Both` and the mastery skill `skill-613`

#### Scenario: The job list shows both requirements

- **WHEN** a client requests `GET /api/public/jobs` with the released content
- **THEN** the `job-18` entry is named 元素劍士, has tier 2 and parent `job-6`, `proficiencyRequirements` `job-6` 戰士 level 3 followed by `job-7` 術士 level 3, `startingHealthPoints` null, and lists the skills 元素斬, 元素汲取 and 元素護體

#### Scenario: Both first-tier jobs are needed

##### Example: change requests to `job-18`

| Character | Response |
| --- | --- |
| 戰士 with 戰士 level 3 and 術士 level 0 | 400 with `reasons` `PROFICIENCY_LEVEL_TOO_LOW:job-7` |
| 術士 with 術士 level 3 and 戰士 level 2 | 400 with `reasons` `PROFICIENCY_LEVEL_TOO_LOW:job-6` |
| 盜賊 with 戰士 level 0 and 術士 level 0 | 400 with `reasons` `PROFICIENCY_LEVEL_TOO_LOW:job-6`, `PROFICIENCY_LEVEL_TOO_LOW:job-7` |
| 術士 with 戰士 level 3 and 術士 level 3 | 200, and the character's job is 元素劍士 |

- **WHEN** the character of a row requests `POST /api/jobs/change` to `job-18`
- **THEN** the response is as in the row

#### Scenario: The normal attack strikes with both sides

- **GIVEN** a 元素劍士 with physical damage 100 to 100 and magic damage 80 to 80
- **WHEN** its normal attack is resolved
- **THEN** the attack event has one physical part and one magic part

#### Scenario: Mastery is reached at proficiency level 5

- **WHEN** a character reaches proficiency level 5 in `job-18`
- **THEN** the character has the mastery skill `skill-613` 元素共鳴
