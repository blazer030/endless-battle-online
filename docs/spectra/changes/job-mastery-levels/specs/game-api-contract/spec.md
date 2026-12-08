## MODIFIED Requirements

### Requirement: Job list and skill overview report conditions as status

Successful game API responses SHALL NOT carry reason codes. `GET /api/jobs` SHALL report, for each job, `current`, `met` on each entry of `proficiencyRequirements` (the character's proficiency level in that job is at least the entry's `level`), `met` on each entry of `statRequirements` (the base stat is at least `minimum`), and `eligible`, which SHALL be `true` only when the job is not current and every condition is met; it SHALL NOT have `reasons`. `GET /api/skills` SHALL report, for each skill, `taughtByCurrentJob`, `met` on `prerequisite` when the skill has one, and on `next` (absent at the maximum level) `enoughMoney`, `enoughProficiency` and `canLearn`, which SHALL be `true` only when the skill is taught by the current job, its prerequisite is met, and money and skill points are enough; `next` SHALL NOT have `reasons`. Changing job or learning a skill that does not meet these conditions SHALL still fail with the reason codes in the error response.

#### Scenario: A job reports which conditions are met

- **GIVEN** a character whose base strength is 20, and an advanced job that requires a job at a proficiency level the character has reached and another job at a level it has not, and a strength requirement of 50
- **WHEN** the client requests `GET /api/jobs`
- **THEN** that job's first proficiency requirement has `met` true and its second `met` false, its strength requirement has `met` false, `eligible` is false, and it has no `reasons`, `levelMet` or `parentProficiencyMet`

#### Scenario: The current job is not eligible

- **WHEN** the client requests `GET /api/jobs`
- **THEN** the character's current job has `current` true and `eligible` false

#### Scenario: A skill's next level reports money and skill points

- **GIVEN** a skill taught by the current job without a prerequisite, whose next level costs more skill points than the character has and less money than the character has
- **WHEN** the client requests `GET /api/skills`
- **THEN** that skill has `taughtByCurrentJob` true, and `next` has `enoughMoney` true, `enoughProficiency` false, `canLearn` false and no `reasons`

#### Scenario: A skill reports its prerequisite

- **GIVEN** a skill whose prerequisite is 爆氣 level 3, and a character with 爆氣 level 2
- **WHEN** the client requests `GET /api/skills`
- **THEN** that skill's `prerequisite` has `met` false and `next.canLearn` is false
