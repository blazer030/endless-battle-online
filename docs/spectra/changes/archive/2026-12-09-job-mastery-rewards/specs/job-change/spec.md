## MODIFIED Requirements

### Requirement: Job change conditions

A character SHALL be able to change to a job only when it is not the current job, every entry of the job's `proficiencyRequirements` is met — the character's proficiency level in that entry's job (see the `job-proficiency-levels` capability) is at least the entry's level — and every stat requirement is met by the character's adjusted base stat (see "Job bonuses adjust stats, ratings and armor" in the `job-bonuses` capability): its own stat plus its reached level bonuses and the bonus of its active equipment, with the percent bonuses of its current job and of its reached level bonuses applied. The conditions SHALL be checked only when the change is requested: a character whose adjusted stats later fall below a requirement of its current job SHALL stay in that job. When a condition is not met, `POST /api/jobs/change` SHALL respond 400 and SHALL change nothing; the `reasons` list SHALL contain, in this order, `SAME_JOB`, one `PROFICIENCY_LEVEL_TOO_LOW:<jobId>` per unmet proficiency requirement in the content's order, and one `STAT_TOO_LOW:<stat>` per unmet stat requirement, each only when it applies. The character's level SHALL NOT be a condition. An unknown job id SHALL be rejected with `JOB_UNKNOWN`.

#### Scenario: Parent job below the required level

- **WHEN** a 戰士 with 18,999 戰士 proficiency points (level 2) requests a change to 狂戰士 (`job-10`, requiring `job-6` at level 3)
- **THEN** the API responds 400 with `reasons` `PROFICIENCY_LEVEL_TOO_LOW:job-6` and the character is still a 戰士

##### Example: rejection reasons

| Character | Target | Reasons |
| --- | --- | --- |
| 戰士, 戰士 level 5 | 戰士 (`job-6`) | `SAME_JOB` |
| level 1 術士, 戰士 level 0 | 騎士 (`job-11`) | `PROFICIENCY_LEVEL_TOO_LOW:job-6` |
| 戰士, 戰士 level 3, 術士 level 1 | a job requiring `job-6` at level 3 and `job-7` at level 2, with a strength requirement the character does not meet | `PROFICIENCY_LEVEL_TOO_LOW:job-7`, `STAT_TOO_LOW:strength` |
| 戰士 | `job-9999` | `JOB_UNKNOWN` |

#### Scenario: Eligible change at a low character level

- **WHEN** a level 5 戰士 with 19,000 戰士 proficiency points (level 3) requests a change to 狂戰士
- **THEN** the API responds 200 with the character, whose job is 狂戰士

#### Scenario: A job that requires two jobs

- **GIVEN** a job requiring `job-6` at level 3 and `job-7` at level 3
- **WHEN** a character with 戰士 level 3 and 術士 level 3 requests a change to it
- **THEN** the API responds 200

---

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
