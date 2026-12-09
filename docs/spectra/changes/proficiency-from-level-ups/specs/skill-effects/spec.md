## MODIFIED Requirements

### Requirement: Every level is set separately up to the maximum level

Every skill SHALL declare `maxLevel`, and its levels SHALL be exactly levels 1 through `maxLevel`. Each level SHALL carry its own learning money, cooldown, condition values, cost values and effect values. A level SHALL NOT carry a `proficiency` value, and loading SHALL fail when one does. Domain SHALL NOT derive any skill value from the level number.

#### Scenario: Levels must match the maximum level

- **WHEN** a skill declares `maxLevel` 5 and lists levels 1 through 4
- **THEN** loading fails with a `GameContentException` that names the skill id

#### Scenario: A level's values are used as written

- **GIVEN** a skill whose level 2 has `Chance` 70 and `StatChange` attack percent 9, while level 1 has `Chance` 40 and percent 1
- **WHEN** a player with attack 200 has learned level 2
- **THEN** the activation roll uses 70 and the attack for that round is 218

#### Scenario: A level with a proficiency cost is rejected

- **WHEN** a skill level in `skills.json` has `"proficiency": 35`
- **THEN** loading fails with a `GameContentException` that names the skill id and the key

### Requirement: Jobs choose their skills

Skills SHALL NOT name a job, and jobs SHALL NOT list skills. Which job teaches which skill SHALL be a row in the job–skill relation table `job-skills.json`; one skill can appear in rows for several jobs, and a job–skill pair SHALL NOT repeat. Loading SHALL fail when a row names a missing job or skill, or repeats a pair. A character SHALL learn the first level of a skill only when a row pairs the character's current job with that skill and its prerequisite skill has reached the required level; learning SHALL spend only money (see the `skill-learning` capability).

#### Scenario: A skill listed by the current job can be learned

- **GIVEN** a `job-skills.json` row pairs `job-6` 戰士 with `skill-1` 爆氣, and a 戰士 character with enough money
- **WHEN** the character learns 爆氣 level 1
- **THEN** learning succeeds and the character's money drops by level 1's money

#### Scenario: A skill not listed by the current job is refused

- **WHEN** a 戰士 character who has not learned it tries to learn a skill that no `job-skills.json` row pairs with 戰士
- **THEN** learning is refused with reason `WRONG_JOB`

#### Scenario: A relation row naming a missing skill is rejected

- **WHEN** a `job-skills.json` row pairs `job-6` with a skill id that does not exist
- **THEN** loading fails with a `GameContentException` that names the row's job and skill

#### Scenario: A missing prerequisite is refused

- **GIVEN** a skill whose prerequisite is 爆氣 level 3, and a character who has 爆氣 level 2
- **WHEN** the character tries to learn it
- **THEN** learning is refused with reason `PREREQUISITE`
