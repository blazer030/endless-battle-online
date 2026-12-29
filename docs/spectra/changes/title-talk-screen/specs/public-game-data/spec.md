## MODIFIED Requirements

### Requirement: Public job list with skills

`GET /api/public/jobs` SHALL return every job in the game content in content order. Each job SHALL carry its id, name, tier, parent job id (null for first-tier jobs), its proficiency requirements as `proficiencyRequirements` (one entry per requirement in the content's order with `jobId`, that job's `name` and the required `level`; empty when the job needs none), stat requirements, its main stat as `mainStat`, its growth as a minimum and maximum for each of `strength`, `intelligence`, `agility`, `spirit`, `maxHealthPoints` and `maxManaPoints`, and `startingHealthPoints` and `startingManaPoints` (null for a job above the first tier). Each job SHALL list the skills its job teaches, in the same order as the skill page lists them (the order of `backend/content/skills.json`); each skill SHALL carry its id, name, description, its slot type as `slotType` (the same value `GET /api/jobs` gives for that skill), maximum level, prerequisite (skill id, skill name and required level, or null), and one entry per level with the level number and the effect summary text that the skill page shows for that level.

#### Scenario: Job carries its skills in teaching order

- **WHEN** a client requests `GET /api/public/jobs`
- **THEN** each job lists the skills that `backend/content/job-skills.json` assigns to it, in the same order as the skill page, each with a summary for every level from 1 to its maximum level

##### Example: warrior skills

- **GIVEN** content where `job-6` (戰士) teaches `skill-701` 重斬 and `skill-702` 鐵壁 (each max level 5, no prerequisite)
- **WHEN** a client requests `GET /api/public/jobs`
- **THEN** the `job-6` entry lists 重斬, 鐵壁 in that order, each with prerequisite null and 5 level entries

##### Example: a skill with a prerequisite

- **GIVEN** the test content (`backend/EndlessBattle.Tests/TestContent`), where `berserker` (測試劍士) teaches `advanced-burst` 狂暴爆氣 (max level 5, prerequisite 爆氣 `burst` level 3)
- **WHEN** a client requests `GET /api/public/jobs`
- **THEN** in the `berserker` entry 狂暴爆氣 has `maxLevel` 5, prerequisite `{ "skillId": "burst", "name": "爆氣", "level": 3 }` and 5 level entries

#### Scenario: Level summary matches the skill page

- **WHEN** the job list includes a skill level
- **THEN** that level's summary text equals the summary the skill page shows for the same skill and level

#### Scenario: Job carries its main stat, growth and starting values

- **GIVEN** content in which `job-6` (戰士) is a first-tier job with the values below and `job-10` (劍士) is a second-tier job
- **WHEN** a client requests `GET /api/public/jobs`
- **THEN** `job-6` (戰士) has `mainStat` `strength`, growth `strength` 2–3, `maxHealthPoints` 40–60 and `maxManaPoints` 2–4, `startingHealthPoints` 350 and `startingManaPoints` 60, and `job-10` (劍士) has `startingHealthPoints` null

#### Scenario: A skill carries its slot type

- **GIVEN** a job that teaches one active skill and one passive skill
- **WHEN** `GET /api/public/jobs` is requested
- **THEN** the first skill's `slotType` is the active value and the second's is the passive value, the same values `GET /api/jobs` gives for them
