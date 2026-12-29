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

### Requirement: Public job data for the information page

`GET /api/public/info/jobs` SHALL return, without a token, every job in the game content in content order, with everything the job section of the information page (capability `info-page`) shows. Each job SHALL carry its `id`, `name`, `tier`, `statRequirements` (each with `stat` and `minimum`), `proficiencyRequirements` (one entry per requirement in the content's order with `jobId`, that job's `name` and the required `level`; empty when the job needs none), `mainStat`, its `growth` as a minimum and maximum for each of `strength`, `intelligence`, `agility`, `spirit`, `maxHealthPoints` and `maxManaPoints`, `startingHealthPoints` and `startingManaPoints` (null for a job above the first tier), and its `bonuses`. Each job SHALL also carry `damage` with `physicalWeights` and `magicWeights` (each with `strength`, `intelligence`, `agility` and `spirit`, 0 for a stat the job does not use), `stability` and `normalAttack`; `combatWeights` with the same four numbers for each of `physicalArmor`, `magicArmor`, `hit`, `evasion`, `physicalCritical`, `magicCritical`, `physicalCriticalResistance`, `magicCriticalResistance`, `magicResistance` and `statusResistance`; `criticalDamage` with `physical` and `magic`; `proficiencyLevelCosts`, the proficiency needed for each of the five levels; and `proficiencyLevelBonuses`, one entry per bonus with `level`, `target`, `kind` and `value`.

Each job SHALL carry `skills`: the skills the job teaches in the same order as the skill page lists them, followed by its mastery skill when it has one. Each skill SHALL carry `id`, `name`, `type`, `description`, `icon`, `maxLevel`, `mastery` (true only for the mastery skill) and `levels`, one entry per level from 1 to the maximum with `level`, `money` (the cost of learning that level) and `rows` — the same information rows, each with `kind` and `text`, that the signed-in skill page returns for that skill and level.

The response SHALL NOT carry texts computed from the numbers (formulas, condition lines or totals). `GET /api/public/jobs` SHALL stay a separate endpoint whose fields are those of "Public job list with skills".

#### Scenario: Readable without a token

- **WHEN** a client without a token requests `GET /api/public/info/jobs`
- **THEN** the response is 200 with one entry per job in content order

#### Scenario: A job carries what the page computes from

- **GIVEN** the test content, with a job whose physical weights are strength 1.2 and agility 0.4, whose magic weights are intelligence 0.6, whose stability is 75, whose proficiency level costs are 100, 200, 400, 800 and 1600 and whose level bonuses include strength +10 at level 5
- **WHEN** a client requests `GET /api/public/info/jobs`
- **THEN** that job has `damage.physicalWeights` `{ "strength": 1.2, "intelligence": 0, "agility": 0.4, "spirit": 0 }`, `damage.magicWeights.intelligence` 0.6, `damage.stability` 75, `proficiencyLevelCosts` `[100, 200, 400, 800, 1600]` and a `proficiencyLevelBonuses` entry with level 5, target strength and value 10

#### Scenario: Requirements carry the job's name

- **GIVEN** the test content, with a job that requires level 3 of another job
- **WHEN** a client requests `GET /api/public/info/jobs`
- **THEN** that job's `proficiencyRequirements` has one entry with the other job's id, its name and level 3, and a job with no requirement has an empty list

#### Scenario: Skills end with the mastery skill

- **GIVEN** the test content, with a job that teaches two skills and has a mastery skill
- **WHEN** a client requests `GET /api/public/info/jobs`
- **THEN** that job's `skills` has three entries, the two taught skills in the skill page's order with `mastery` false and then the mastery skill with `mastery` true

#### Scenario: Skill levels carry the cost and the information rows

- **GIVEN** the test content, with a taught skill of 5 levels
- **WHEN** a client requests `GET /api/public/info/jobs`
- **THEN** the skill has 5 level entries, each with the money that level costs and the same rows as the signed-in skill page returns for that skill and level

#### Scenario: The creation job list is a separate endpoint

- **WHEN** a client requests `GET /api/public/jobs`
- **THEN** the response has the fields of "Public job list with skills" and none that only this endpoint gives
