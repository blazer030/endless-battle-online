## MODIFIED Requirements

### Requirement: Job abilities comparison

`GET /admin/balance/job-abilities` SHALL take `strength`, `intelligence`, `agility` and `spirit` (integers from 0 to 99,999, all required) and SHALL return one entry per job, in content order, with the values a character of that job would have with exactly those own base stats, no equipment and no reached level bonuses, with the job's bonuses applied: `jobId`, `name`, `tier`, `physicalDamage` and `magicDamage` (the maximums, 0 when the job makes no strike of that kind), `stability`, the eight battle ratings, `physicalArmor`, `magicArmor`, `physicalCriticalDamage`, `magicCriticalDamage`, and `breakdown` — how those values are built, in the same shape as the game's stat breakdown (the `job-mastery-rewards` capability). The values SHALL come from the same computation as a character's values; the endpoint SHALL only call it. The jobs SHALL be read from the draft when one exists and from the official content otherwise, like the balance report, so an unsaved-to-official weight change shows in the comparison. When the draft does not pass the content checks the endpoint SHALL answer 409, as the balance report does. A parameter that is not an integer SHALL be rejected in the same `{field, message}` shape as one out of range. A parameter that is missing or out of range SHALL be rejected with the admin API's validation error. The balance report page SHALL have a 職業能力對照 section with four number inputs for 力量, 智力, 敏捷 and 精神 (each starting at 100) and a table with one row per job and one column per returned value, which reloads when an input changes; a row SHALL expand to list the lines of that job's breakdown (the terms, flat amounts, percents and result of each value, and the lines of each damage). The existing report SHALL stay as it is.

#### Scenario: The same base stats under two jobs

- **GIVEN** job A without bonuses, with physical weights strength 1.2 and agility 0.4, no magic weights, stability 75, hit weights strength 0.3 and agility 0.7 and `physicalArmor` weight strength 0.2; and job B with the bonus `Agility` Percent 10, physical weights agility 1 and strength 0.6, stability 65, hit weight agility 1 and `physicalArmor` weight agility 0.12
- **WHEN** the comparison is requested with every base stat 300
- **THEN** job A's entry has `physicalDamage` 480, `stability` 75, `hit` 300, `physicalArmor` 60 and a `breakdown` whose hit entry has the terms strength 300 × 0.3 and agility 300 × 0.7, and job B's entry has `physicalDamage` 510 (330 + 180), `stability` 65, `hit` 330 and `physicalArmor` 40 (39.6)

#### Scenario: Out-of-range input

- **WHEN** the comparison is requested with `strength` −1, or without `spirit`
- **THEN** the request is rejected with a validation error
