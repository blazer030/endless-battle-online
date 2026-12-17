## MODIFIED Requirements

### Requirement: Job change conditions

A character SHALL be able to change to a job only when it is not the current job, every entry of the job's `proficiencyRequirements` is met — the character's proficiency level in that entry's job (see the `job-proficiency-levels` capability) is at least the entry's level — and every stat requirement is met by the character's adjusted base stat (see "Job bonuses adjust stats, ratings and armor" in the `job-bonuses` capability): its own stat plus its reached level bonuses and the bonus of its active equipment, with the percent bonuses of its current job and of its reached level bonuses applied. The conditions SHALL be checked only when the change is requested: a character whose adjusted stats later fall below a requirement of its current job SHALL stay in that job. When a condition is not met, `POST /api/jobs/change` SHALL respond 400 and SHALL change nothing; the `reasons` list SHALL contain, in this order, `SAME_JOB`, one `PROFICIENCY_LEVEL_TOO_LOW:<jobId>` per unmet proficiency requirement in the content's order, and one `STAT_TOO_LOW:<stat>` per unmet stat requirement, each only when it applies. The character's level SHALL NOT be a condition. An unknown job id SHALL be rejected with `JOB_UNKNOWN`.

#### Scenario: Parent job below the required level

- **WHEN** a 戰士 with 18,999 戰士 proficiency points (level 2) requests a change to 劍士 (`job-10`, requiring `job-6` at level 3)
- **THEN** the API responds 400 with `reasons` `PROFICIENCY_LEVEL_TOO_LOW:job-6` and the character is still a 戰士

##### Example: rejection reasons

| Character | Target | Reasons |
| --- | --- | --- |
| 戰士, 戰士 level 5 | 戰士 (`job-6`) | `SAME_JOB` |
| level 1 術士, 戰士 level 0 | 騎士 (`job-11`) | `PROFICIENCY_LEVEL_TOO_LOW:job-6` |
| 戰士, 戰士 level 3, 術士 level 1 | a job requiring `job-6` at level 3 and `job-7` at level 2, with a strength requirement the character does not meet | `PROFICIENCY_LEVEL_TOO_LOW:job-7`, `STAT_TOO_LOW:strength` |
| 戰士 | `job-9999` | `JOB_UNKNOWN` |

#### Scenario: Eligible change at a low character level

- **WHEN** a level 5 戰士 with 19,000 戰士 proficiency points (level 3) requests a change to 劍士
- **THEN** the API responds 200 with the character, whose job is 劍士

#### Scenario: A job that requires two jobs

- **GIVEN** a job requiring `job-6` at level 3 and `job-7` at level 3
- **WHEN** a character with 戰士 level 3 and 術士 level 3 requests a change to it
- **THEN** the API responds 200

#### Scenario: Equipment and level bonuses count toward a stat requirement

- **GIVEN** a job that requires strength 60; a character with own strength 46, 戰士 proficiency level 1 (`Strength` `Flat` 10), an active ring with strength 5, and a current job with no bonus on strength
- **WHEN** it requests a change to that job, meeting its proficiency requirements
- **THEN** the API responds 200 (46 + 10 + 5 = 61)

#### Scenario: Below the requirement without the ring

- **GIVEN** the same character without the ring
- **WHEN** it requests the change
- **THEN** the API responds 400 with `reasons` `STAT_TOO_LOW:strength`

#### Scenario: Stats fall after the change

- **GIVEN** a character that changed to a job requiring strength 60 while its adjusted strength was 61
- **WHEN** it takes off the ring and its adjusted strength becomes 56
- **THEN** it is still in that job

### Requirement: A job change only changes the job

A successful job change SHALL change only the character's job. The character's level, experience, base stats, money, equipped items (including the supply slot), bag, skill slots, learned skills and every job's proficiency SHALL stay as they were; the response SHALL be the updated character. Growth on later level-ups SHALL use the new job's growth ranges, and the proficiency of later level-ups SHALL go to the new job. A job change SHALL NOT fail because the bag is full.

#### Scenario: Equipment stays equipped

- **GIVEN** a level 162 戰士 with 3,500 戰士 proficiency wearing a weapon, a body armour and 5 potions in the supply slot
- **WHEN** the character changes to 劍士
- **THEN** the weapon, the body armour and the 5 potions are still equipped and the bag is unchanged

#### Scenario: Full bag does not block a change

- **GIVEN** an eligible character whose bag is full in every category and who wears equipment
- **WHEN** the character changes job
- **THEN** the change succeeds and the equipment stays equipped

#### Scenario: Skill slots and skills stay

- **WHEN** a character with 爆氣 at level 6 in skill slot 1 changes job
- **THEN** 爆氣 is still level 6 and still in slot 1

### Requirement: Job list reports every job with its proficiency

`GET /api/jobs` SHALL list every job in the content's order with its id, name, tier, parent id and name, stat requirements, `mainStat`, growth ranges for the four base stats and for maximum HP and SP, the starting HP and SP (null above the first tier), the condition status described by the `game-api-contract` capability (`current`, `met` per proficiency requirement and per stat requirement, `eligible`), and the character's proficiency in that job as the `job-proficiency-levels` capability defines it: `proficiency` (the accumulated points, at most the total of the five costs, 0 for a job the character never held), `proficiencyLevel` (0 to 5), `proficiencyInLevel` (the points inside the current level) and `proficiencyForNextLevel` (the points the next level needs, null at level 5). Each job SHALL carry `proficiencyRequirements`, one entry per requirement in the content's order with `jobId`, the required job's `name`, the required `level`, `currentLevel` (the character's level in that job) and `met`. The job list SHALL NOT carry `unlockLevel`, `proficiencyRequired`, `levelMet`, `parentProficiencyMet` or `proficiencyPercent`.

#### Scenario: Proficiency level and progress

- **GIVEN** a 戰士 with 12,450 戰士 proficiency points who never was a 術士
- **WHEN** the client requests `GET /api/jobs`
- **THEN** 戰士 has `proficiency` 12,450, `proficiencyLevel` 2, `proficiencyInLevel` 2,450 and `proficiencyForNextLevel` 9,000, and 術士 has `proficiency` 0, `proficiencyLevel` 0, `proficiencyInLevel` 0 and `proficiencyForNextLevel` 4,000

#### Scenario: A job at level 5

- **WHEN** a character with 50,000 戰士 proficiency points requests `GET /api/jobs`
- **THEN** 戰士 has `proficiencyLevel` 5, `proficiencyInLevel` 0 and `proficiencyForNextLevel` null

#### Scenario: Requirements with the character's levels

- **GIVEN** a 戰士 with 戰士 level 2
- **WHEN** the client requests `GET /api/jobs`
- **THEN** 劍士 has `proficiencyRequirements` with one entry: `jobId` `job-6`, `name` 戰士, `level` 3, `currentLevel` 2 and `met` false, and 戰士 has an empty `proficiencyRequirements`

#### Scenario: Growth and main stat

- **WHEN** the client requests `GET /api/jobs` with the official content
- **THEN** 術士 has `mainStat` `intelligence` and growth `maxManaPoints` 8–12, and no job's growth has `life`, `vitality`, `charisma` or `faith`
