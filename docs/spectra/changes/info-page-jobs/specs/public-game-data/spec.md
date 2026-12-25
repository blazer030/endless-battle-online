## MODIFIED Requirements

### Requirement: Public job list with skills

`GET /api/public/jobs` SHALL return every job in the game content in content order. Each job SHALL carry its id, name, tier, parent job id (null for first-tier jobs), its proficiency requirements as `proficiencyRequirements` (one entry per requirement in the content's order with `jobId`, that job's `name` and the required `level`; empty when the job needs none), stat requirements, its main stat as `mainStat`, its growth as a minimum and maximum for each of `strength`, `intelligence`, `agility`, `spirit`, `maxHealthPoints` and `maxManaPoints`, and `startingHealthPoints` and `startingManaPoints` (null for a job above the first tier). Each job SHALL also carry its `bonuses`; `damage` with `physicalWeights` and `magicWeights` (each with `strength`, `intelligence`, `agility` and `spirit`, 0 for a stat the job does not use), `stability` and `normalAttack`; `combatWeights` with the same four numbers for each of `physicalArmor`, `magicArmor`, `hit`, `evasion`, `physicalCritical`, `magicCritical`, `physicalCriticalResistance`, `magicCriticalResistance`, `magicResistance` and `statusResistance`; `criticalDamage` with `physical` and `magic`; `proficiencyLevelCosts`, the proficiency needed for each of the five levels; `proficiencyLevelBonuses`, one entry per bonus with `level`, `target`, `kind` and `value`; and `masterySkill`, the job's mastery skill in the same shape as a taught skill, or null when the job has none. The response SHALL NOT carry texts computed from these numbers. Each job SHALL list the skills its job teaches, in the same order as the skill page lists them (the order of `backend/content/skills.json`); each skill SHALL carry its id, name, description, maximum level, prerequisite (skill id, skill name and required level, or null), and one entry per level with the level number and the effect summary text that the skill page shows for that level. Each skill SHALL also carry `slotType` and `icon`, and each level entry SHALL carry the information rows the job detail of the game shows for that skill and level (timing, chance, cost, cooldown and one row per effect), in the same shape as the signed-in job options return them.

#### Scenario: Job carries its skills in teaching order

- **WHEN** a client requests `GET /api/public/jobs`
- **THEN** each job lists the skills that `backend/content/job-skills.json` assigns to it, in the same order as the skill page, each with a summary for every level from 1 to its maximum level

##### Example: warrior skills

- **GIVEN** the official content, where `job-6` (戰士) teaches `skill-701` 重斬 and `skill-702` 鐵壁 (each max level 5, no prerequisite)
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

- **WHEN** a client requests `GET /api/public/jobs` with the official content
- **THEN** `job-6` (戰士) has `mainStat` `strength`, growth `strength` 2–3, `maxHealthPoints` 40–60 and `maxManaPoints` 2–4, `startingHealthPoints` 350 and `startingManaPoints` 60, and `job-10` (劍士) has `startingHealthPoints` null

#### Scenario: Job carries what the information page computes from

- **GIVEN** the test content, with a job whose physical weights are strength 1.2 and agility 0.4, whose magic weights are intelligence 0.6, whose stability is 75, whose proficiency level costs are 100, 200, 400, 800 and 1600, whose only level bonus is strength +10 at level 5 and which has a mastery skill
- **WHEN** a client requests `GET /api/public/jobs` without a token
- **THEN** that job has `damage.physicalWeights` `{ "strength": 1.2, "intelligence": 0, "agility": 0.4, "spirit": 0 }`, `damage.magicWeights.intelligence` 0.6, `damage.stability` 75, `proficiencyLevelCosts` `[100, 200, 400, 800, 1600]`, one `proficiencyLevelBonuses` entry at level 5, and a `masterySkill` with a level entry for each of its levels

#### Scenario: Skill levels carry the information rows

- **WHEN** a client requests `GET /api/public/jobs`
- **THEN** each level of each skill has the same information rows as the signed-in job options return for that skill and level
