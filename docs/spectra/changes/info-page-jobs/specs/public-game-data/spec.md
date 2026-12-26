## ADDED Requirements

### Requirement: Public job data for the information page

`GET /api/public/info/jobs` SHALL return, without a token, every job in the game content in content order, with everything the job section of the information page (capability `info-page`) shows. Each job SHALL carry its `id`, `name`, `tier`, `statRequirements` (each with `stat` and `minimum`), `proficiencyRequirements` (one entry per requirement in the content's order with `jobId`, that job's `name` and the required `level`; empty when the job needs none), `mainStat`, its `growth` as a minimum and maximum for each of `strength`, `intelligence`, `agility`, `spirit`, `maxHealthPoints` and `maxManaPoints`, `startingHealthPoints` and `startingManaPoints` (null for a job above the first tier), and its `bonuses`. Each job SHALL also carry `damage` with `physicalWeights` and `magicWeights` (each with `strength`, `intelligence`, `agility` and `spirit`, 0 for a stat the job does not use), `stability` and `normalAttack`; `combatWeights` with the same four numbers for each of `physicalArmor`, `magicArmor`, `hit`, `evasion`, `physicalCritical`, `magicCritical`, `physicalCriticalResistance`, `magicCriticalResistance`, `magicResistance` and `statusResistance`; `criticalDamage` with `physical` and `magic`; `proficiencyLevelCosts`, the proficiency needed for each of the five levels; and `proficiencyLevelBonuses`, one entry per bonus with `level`, `target`, `kind` and `value`.

Each job SHALL carry `skills`: the skills the job teaches in the same order as the skill page lists them, followed by its mastery skill when it has one. Each skill SHALL carry `id`, `name`, `type`, `description`, `icon`, `maxLevel`, `mastery` (true only for the mastery skill) and `levels`, one entry per level from 1 to the maximum with `level`, `money` (the cost of learning that level) and `rows` — the same information rows, each with `kind` and `text`, that the signed-in skill page returns for that skill and level.

The response SHALL NOT carry texts computed from the numbers (formulas, condition lines or totals). `GET /api/public/jobs` SHALL be unchanged.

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

#### Scenario: The creation job list is unchanged

- **WHEN** a client requests `GET /api/public/jobs`
- **THEN** the response has the same fields as before this endpoint was added
