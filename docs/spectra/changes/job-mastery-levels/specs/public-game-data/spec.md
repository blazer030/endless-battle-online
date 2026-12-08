## MODIFIED Requirements

### Requirement: Public job list with skills

`GET /api/public/jobs` SHALL return every job in the game content in content order. Each job SHALL carry its id, name, tier, parent job id (null for first-tier jobs), its proficiency requirements as `proficiencyRequirements` (one entry per requirement in the content's order with `jobId`, that job's `name` and the required `level`; empty when the job needs none), stat requirements, its main stat as `mainStat`, its growth as a minimum and maximum for each of `strength`, `intelligence`, `agility`, `spirit`, `maxHealthPoints` and `maxManaPoints`, and `startingHealthPoints` and `startingManaPoints` (null for a job above the first tier). Each job SHALL list the skills its job teaches, in the same order as the skill page lists them (the order of `backend/content/skills.json`); each skill SHALL carry its id, name, description, maximum level, prerequisite (skill id, skill name and required level, or null), and one entry per level with the level number and the effect summary text that the skill page shows for that level.

#### Scenario: Job carries its skills in teaching order

- **WHEN** a client requests `GET /api/public/jobs`
- **THEN** each job lists the skills that `backend/content/job-skills.json` assigns to it, in the same order as the skill page, each with a summary for every level from 1 to its maximum level

##### Example: warrior skills

- **GIVEN** the official content, where `job-6` (戰士) teaches `skill-1` 爆氣 (max level 10, no prerequisite), `skill-61` 防禦心得 (max level 5, prerequisite 爆氣 level 3), `skill-71` 破滅一擊 and `skill-77` 嗜血
- **WHEN** a client requests `GET /api/public/jobs`
- **THEN** the `job-6` entry lists 爆氣, 防禦心得, 破滅一擊, 嗜血 in that order; 防禦心得 has `maxLevel` 5, prerequisite `{ "skillId": "skill-1", "name": "爆氣", "level": 3 }` and 5 level entries; 爆氣 has prerequisite null and 10 level entries

#### Scenario: Level summary matches the skill page

- **WHEN** the job list includes a skill level
- **THEN** that level's summary text equals the summary the skill page shows for the same skill and level

#### Scenario: Job carries its main stat, growth and starting values

- **WHEN** a client requests `GET /api/public/jobs` with the official content
- **THEN** `job-6` (戰士) has `mainStat` `strength`, growth `strength` 2–3, `maxHealthPoints` 40–60 and `maxManaPoints` 2–4, `startingHealthPoints` 350 and `startingManaPoints` 60, and `job-10` (狂戰士) has `startingHealthPoints` null

---

#### Scenario: Job carries its proficiency requirements

- **WHEN** a client requests `GET /api/public/jobs` with the official content
- **THEN** `job-10` (狂戰士) has `proficiencyRequirements` `[{ "jobId": "job-6", "name": "戰士", "level": 3 }]`, `job-6` (戰士) has an empty list, and no job has `unlockLevel` or `proficiencyRequired`
