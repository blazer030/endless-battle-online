## MODIFIED Requirements

### Requirement: Job content carries level costs and proficiency requirements

Every job in `jobs.json` SHALL have `proficiencyLevelCosts` and `proficiencyRequirements`, a list of entries with `jobId` and `level`, empty for a job that needs none. Loading SHALL fail, naming the job, when `proficiencyLevelCosts` does not hold exactly five positive whole numbers, or when a requirement names a job that does not exist, names the job itself, repeats a job, or has a level outside 1 to 5. Job content SHALL NOT have `unlockLevel` or `proficiencyRequired`. In the official content every first-tier and second-tier job SHALL have the costs 4,000, 6,000, 9,000, 13,000 and 18,000, every first-tier job SHALL have no requirement, and every second-tier job SHALL require level 3 of its parent job; a second-tier job reached from two first-tier jobs SHALL require, after its parent job, level 3 of the other one, as its own capability says (`job-18` requires `job-6` and then `job-7`).

#### Scenario: The official content

- **WHEN** the official content is loaded
- **THEN** 戰士 (`job-6`) has no proficiency requirement, 狂戰士 (`job-10`) requires `job-6` at level 3, and 元素劍士 (`job-18`) requires `job-6` at level 3 and `job-7` at level 3, in this order

##### Example: rejected job content

| Content | Result |
| --- | --- |
| `proficiencyLevelCosts` with four numbers | loading fails |
| `proficiencyLevelCosts` 4000, 0, 9000, 13000, 18000 | loading fails |
| a requirement for `job-9999` | loading fails |
| `job-10` requiring `job-10` | loading fails |
| two requirements for `job-6` | loading fails |
| a requirement with level 6 | loading fails |
