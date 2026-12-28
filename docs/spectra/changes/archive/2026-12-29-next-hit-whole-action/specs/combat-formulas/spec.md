## MODIFIED Requirements

### Requirement: Each part of a strike is rolled between its minimum and maximum

One strike SHALL consist of a physical part, a magic part, or both, according to the attacker. For each part that hits, the damage before armor SHALL be an integer rolled uniformly from its minimum to its maximum, inclusive. On a critical hit the part SHALL be rolled the same way, with the same single random number a part without a critical uses, and its damage SHALL be the rolled value × critical damage, rounded half away from zero. This SHALL hold for every critical part: a player's, a monster's or a pet's, of a normal attack or of a strike entry, and one made critical by `AlwaysCritical` or a `NextHit`. Critical damage SHALL be the attacker's physical or magic critical damage (see "Jobs define their critical damage" in the `combat-stat-weights` capability; 150% and 130% for a combatant without a job), plus the percentage points added or removed by skills for that part, and at least 100%. A part SHALL be checked for a critical only after it has hit.

#### Scenario: A normal part

- **WHEN** a part with minimum 158 and maximum 210 hits without a critical
- **THEN** its damage before armor is between 158 and 210 inclusive

#### Scenario: A critical part is rolled and multiplied

##### Example: critical damage of a part with minimum 158 and maximum 210

| Part | Rolled value | Critical damage bonus from skills | Damage before armor |
| --- | --- | --- | --- |
| physical | 210 | 0 | 315 |
| physical | 158 | 0 | 237 |
| physical | 180 | 50 | 360 |
| magic | 210 | 0 | 273 |
| magic | 158 | 50 | 284 |

- **WHEN** the part is a critical hit and its damage roll gives the value of a row
- **THEN** its damage before armor is as in the table

#### Scenario: Critical hits of one action differ

- **GIVEN** an attacker whose physical part has minimum 100 and maximum 200 and physical critical damage 150, and a normal attack of 2 hits that are both criticals
- **WHEN** the damage rolls give 120 and 180
- **THEN** the hits are 180 and 270 before armor
