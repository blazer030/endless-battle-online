## MODIFIED Requirements

### Requirement: Job bonuses adjust stats, ratings and armor

A character's values SHALL be computed with the bonuses of its current job and its reached level bonuses of every job (see the `job-mastery-rewards` capability), in this order. The bonuses that apply to one target SHALL be the current job's bonus for that target, if any, together with every reached level bonus for that target; the bonuses of a job the character is not currently in SHALL NOT apply, only that job's reached level bonuses. Applying the bonuses of one target to a value SHALL first add the sum of their `Flat` values, then apply the sum of their `Percent` values once. An adjusted base stat SHALL be the character's own stat plus the stat bonus of its active equipment, with the bonuses for that stat applied. Damage and the eight battle ratings SHALL be computed from the adjusted base stats wherever they were computed from the effective base stats. A battle rating SHALL then be the adjusted base stats weighted by the job's combat weights (see the `combat-stat-weights` capability) plus the active equipment's bonus to that rating, with the bonuses for that rating applied. Physical armor and magic armor SHALL be the base armor from the job's combat weights plus the active equipment's armor, with the bonuses for that armor applied. Applying a `Percent` sum SHALL add the value's magnitude × (bonus ÷ 100) to the value and round half away from zero, so that a positive percent always raises the value and a negative percent always lowers it, also when the value is negative; applying a `Flat` sum SHALL add it. An adjusted base stat or battle rating below 0 SHALL be 0. Physical armor and magic armor SHALL NOT be floored: armor below 0 stays below 0 (see "Armor reduces each part by its own damage" in the `combat-formulas` capability). Job bonuses and reached level bonuses SHALL NOT change the character's stored base stats, level-up growth, maximum HP or maximum SP.

#### Scenario: Another job's bonuses do not apply

- **GIVEN** a character that was a job with strength +10% and is now a job with no bonuses, with no reached level bonus on strength
- **WHEN** its values are computed
- **THEN** its adjusted strength equals its own strength plus the active equipment's strength bonus

##### Example: percent on a stat flows into damage and ratings

- **GIVEN** a job with damage weights strength 1.2 and agility 0.4, physical multiplier 1, agility 1 as the only hit weight and the only evasion weight, and the bonuses strength +10% and evasion +10%; a character with own strength 40 and agility 20 wearing a sword with physical attack 30 and strength 2
- **WHEN** its values are computed
- **THEN** adjusted strength is 46 (42 × 1.1 = 46.2), physical damage maximum is 82 ((46 × 1.2 + 20 × 0.4) × 1.3 = 82.16), hit is 20 and evasion is 22

##### Example: flat values are added before the summed percent

| Value before bonuses | Current job's bonus | Reached level bonuses | Result |
| --- | --- | --- | --- |
| strength 42 (own 40, sword 2) | `Strength` Percent 10 | `Strength` Flat 30 | 79 ((42 + 30) × 1.1 = 79.2) |
| strength 42 | `Strength` Percent 10 | `Strength` Flat 30 and `Strength` Percent 5 | 83 (72 × 1.15 = 82.8) |
| strength 42 | none | `Strength` Flat 30 | 72 |
| strength 42 | `Strength` Percent 10 | none | 46 (46.2) |
| physical armor 25 | `PhysicalArmor` Percent 10 | `PhysicalArmor` Percent 2 five times | 30 (25 × 1.2) |
| evasion 200 | `Evasion` Flat 30 | `Evasion` Flat 100 | 330 |
| spirit 12 | `Spirit` Percent −10 | `Spirit` Flat −20 | 0 |

##### Example: rounding, flat values, the floor and negative armor

| Value before the job bonus | Job bonus | Result |
| --- | --- | --- |
| physical armor 25 | `PhysicalArmor` Percent 10 | 28 (27.5 rounds away from zero) |
| spirit 15 | `Spirit` Percent −10 | 14 (13.5 rounds away from zero) |
| evasion 200 | `Evasion` Flat 30 | 230 |
| magic armor 12 | `MagicArmor` Flat −20 | −8 |
| spirit 12 | `Spirit` Flat −20 | 0 |
| physical armor −250 | `PhysicalArmor` Percent 10 | −225 |
| physical armor −250 | `PhysicalArmor` Percent −10 | −275 |
| physical armor −250 | none | −250 |
| physical armor 0 | `PhysicalArmor` Percent 20 | 0 |

### Requirement: Jobs define bonuses

Job content SHALL be able to give each job a list `bonuses`; a job without the list has no bonuses. Each entry SHALL have a `target`, a `kind` and a `value`. `target` SHALL be one of `Strength`, `Intelligence`, `Agility`, `Spirit`, `Hit`, `Evasion`, `PhysicalCritical`, `MagicCritical`, `PhysicalCriticalResistance`, `MagicCriticalResistance`, `MagicResistance`, `StatusResistance`, `PhysicalArmor`, `MagicArmor`, `PhysicalCriticalDamage` and `MagicCriticalDamage`. `kind` SHALL be `Percent` or `Flat`, and SHALL be `Flat` for the two critical damage targets, whose value is in percentage points (see "Jobs define their critical damage" in the `combat-stat-weights` capability). `value` SHALL be an integer other than 0; negative values SHALL be accepted; a `Percent` value SHALL be at least −100. A job SHALL have at most one entry per target. Loading SHALL fail, naming the job and the entry, when a target or kind is unknown, a value is 0 or not an integer, a percent is below −100, a critical damage target has kind `Percent`, or a target appears twice.

#### Scenario: A job without bonuses loads

- **WHEN** a job in the content has no `bonuses` list
- **THEN** the content loads and that job has no bonuses

##### Example: valid and invalid entries

| Entry | Result |
| --- | --- |
| `{ "target": "Strength", "kind": "Percent", "value": 10 }` | loads |
| `{ "target": "Evasion", "kind": "Flat", "value": -30 }` | loads |
| `{ "target": "Luck", "kind": "Percent", "value": 10 }` | loading fails |
| `{ "target": "Strength", "kind": "Percent", "value": 0 }` | loading fails |
| `{ "target": "Spirit", "kind": "Percent", "value": -101 }` | loading fails |
| two entries with target `Agility` | loading fails |
