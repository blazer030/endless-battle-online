## Purpose

A character's proficiency in each job is a number of points that gives a level from 0 to 5. These requirements describe how points become a level, where the points stop, and what the job content must define; what a level unlocks is described by the capabilities that use it.

## ADDED Requirements

### Requirement: Proficiency points give a level from 0 to 5

Each job SHALL define `proficiencyLevelCosts`, five positive whole numbers: the points needed to rise to level 1, 2, 3, 4 and 5, each counted from the previous level. A character's proficiency level in a job SHALL be the number of those costs its accumulated proficiency points cover in order, from 0 (also for a job the character never held) to 5. The points inside the current level SHALL be the accumulated points minus the costs of the levels already reached, and the points needed for the next level SHALL be that level's cost; at level 5 there SHALL be no next level and the points inside the level SHALL be 0. Staying in one job SHALL be enough to reach level 5. The level SHALL be computed from the points each time it is needed and SHALL NOT be stored.

#### Scenario: A level is reached exactly at its cost

- **GIVEN** a job with `proficiencyLevelCosts` 4,000, 6,000, 9,000, 13,000 and 18,000
- **WHEN** a character has 10,000 proficiency points in it
- **THEN** its level is 2 with 0 points inside the level and 9,000 needed for the next

##### Example: points to level

| Points | Level | Inside the level | Needed for the next |
| --- | --- | --- | --- |
| 0 | 0 | 0 | 4,000 |
| 3,999 | 0 | 3,999 | 4,000 |
| 4,000 | 1 | 0 | 6,000 |
| 9,999 | 1 | 5,999 | 6,000 |
| 19,000 | 3 | 0 | 13,000 |
| 49,999 | 4 | 17,999 | 18,000 |
| 50,000 | 5 | 0 | none |

### Requirement: Proficiency points stop at the total of the five costs

A job's accumulated proficiency points SHALL NOT rise above the sum of its `proficiencyLevelCosts`. A battle reward that would pass that sum SHALL add only the part that reaches it, and SHALL add nothing once it is reached; the skill points of the same reward SHALL be added in full. Stored points above the sum SHALL be read as the sum.

#### Scenario: A reward that passes the total

- **GIVEN** a 戰士 with 49,990 戰士 proficiency points and 100 戰士 skill points, where the costs add up to 50,000
- **WHEN** a settlement rewards 30 job experience
- **THEN** the 戰士 proficiency is 50,000 and the skill points are 130

#### Scenario: Nothing is added at the total

- **GIVEN** a 戰士 with 50,000 戰士 proficiency points
- **WHEN** a settlement rewards 30 job experience
- **THEN** the 戰士 proficiency is still 50,000 and the skill points rise by 30

#### Scenario: Older saves above the total

- **WHEN** a stored row has 62,000 proficiency points for a job whose costs add up to 50,000
- **THEN** the job is reported with 50,000 points at level 5

### Requirement: Job content carries level costs and proficiency requirements

Every job in `jobs.json` SHALL have `proficiencyLevelCosts` and `proficiencyRequirements`, a list of entries with `jobId` and `level`, empty for a job that needs none. Loading SHALL fail, naming the job, when `proficiencyLevelCosts` does not hold exactly five positive whole numbers, or when a requirement names a job that does not exist, names the job itself, repeats a job, or has a level outside 1 to 5. Job content SHALL NOT have `unlockLevel` or `proficiencyRequired`. In the official content every first-tier and second-tier job SHALL have the costs 4,000, 6,000, 9,000, 13,000 and 18,000, every first-tier job SHALL have no requirement, and every second-tier job SHALL require level 3 of its parent job.

#### Scenario: The official content

- **WHEN** the official content is loaded
- **THEN** 戰士 (`job-6`) has no proficiency requirement and 狂戰士 (`job-10`) requires `job-6` at level 3

##### Example: rejected job content

| Content | Result |
| --- | --- |
| `proficiencyLevelCosts` with four numbers | loading fails |
| `proficiencyLevelCosts` 4000, 0, 9000, 13000, 18000 | loading fails |
| a requirement for `job-9999` | loading fails |
| `job-10` requiring `job-10` | loading fails |
| two requirements for `job-6` | loading fails |
| a requirement with level 6 | loading fails |
