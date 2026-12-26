## MODIFIED Requirements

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

- **GIVEN** content with a job whose main stat is intelligence and whose maximum SP grows 8 to 12 a level
- **WHEN** the client requests `GET /api/jobs`
- **THEN** that job has `mainStat` `intelligence` and growth `maxManaPoints` 8–12, and no job's growth has `life`, `vitality`, `charisma` or `faith`
