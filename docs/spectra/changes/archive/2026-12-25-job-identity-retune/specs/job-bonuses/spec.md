## MODIFIED Requirements

### Requirement: Jobs define bonuses

Job content SHALL be able to give each job a list `bonuses`; a job without the list has no bonuses. Each entry SHALL have a `target`, a `kind` and a `value`. `target` SHALL be one of `Strength`, `Intelligence`, `Agility`, `Spirit`, `Hit`, `Evasion`, `PhysicalCritical`, `MagicCritical`, `PhysicalCriticalResistance`, `MagicCriticalResistance`, `MagicResistance`, `StatusResistance`, `PhysicalArmor`, `MagicArmor`, `PhysicalCriticalDamage`, `MagicCriticalDamage` and `DamageOverTime`. `kind` SHALL be `Percent` or `Flat`; it SHALL be `Flat` for the two critical damage targets, whose value is in percentage points (see "Jobs define their critical damage" in the `combat-stat-weights` capability), and SHALL be `Percent` for `DamageOverTime`. `value` SHALL be a number other than 0; negative values SHALL be accepted. A `Flat` value SHALL be an integer. A `Percent` value SHALL have at most one decimal and SHALL be at least −100. A job SHALL have at most one entry per target. Loading SHALL fail, naming the job and the entry, when a target or kind is unknown, a value is 0, a `Flat` value is not an integer, a `Percent` value has more than one decimal or is below −100, a critical damage target has kind `Percent`, `DamageOverTime` has kind `Flat`, or a target appears twice.

#### Scenario: A job without bonuses loads

- **WHEN** a job in the content has no `bonuses` list
- **THEN** the content loads and that job has no bonuses

##### Example: valid and invalid entries

| Entry | Result |
| --- | --- |
| `{ "target": "Strength", "kind": "Percent", "value": 10 }` | loads |
| `{ "target": "Strength", "kind": "Percent", "value": 1.5 }` | loads |
| `{ "target": "Evasion", "kind": "Flat", "value": -30 }` | loads |
| `{ "target": "DamageOverTime", "kind": "Percent", "value": 2 }` | loads |
| `{ "target": "Luck", "kind": "Percent", "value": 10 }` | loading fails |
| `{ "target": "Strength", "kind": "Percent", "value": 0 }` | loading fails |
| `{ "target": "Strength", "kind": "Percent", "value": 1.25 }` | loading fails |
| `{ "target": "Strength", "kind": "Flat", "value": 1.5 }` | loading fails |
| `{ "target": "Spirit", "kind": "Percent", "value": -101 }` | loading fails |
| `{ "target": "DamageOverTime", "kind": "Flat", "value": 5 }` | loading fails |
| two entries with target `Agility` | loading fails |

## ADDED Requirements

### Requirement: A percent with one decimal is applied as written

The `Percent` values that apply to one target SHALL be summed with their decimals and the sum SHALL be applied once, as the requirement "Job bonuses adjust stats, ratings and armor" defines; the result SHALL be rounded half away from zero, computed in decimal arithmetic so that a result ending in exactly .5 is rounded away from zero. The responses that report a bonus value or a percent sum (the job list, the inventory's bonus lists and the stat breakdown) SHALL report it as a number with at most one decimal. The game frontend's own bonus calculation SHALL give the same results.

#### Scenario: Two level bonuses with decimals

- **GIVEN** a character whose strength before bonuses is 200, with no job bonus on strength and reached level bonuses `Strength` `Percent` 1 and `Strength` `Percent` 1.5
- **WHEN** its values are computed
- **THEN** its adjusted strength is 205

##### Example: applying a percent sum

| Value before the percent | Percent sum | Result |
| --- | --- | --- |
| 200 | 2.5 | 205 |
| 100 | 2.5 | 103 |
| 130 | 2.5 | 133 |
| 50 | 1.5 | 51 |
| 200 | 10 | 220 |

### Requirement: Damage over time bonuses strengthen the character's own damage over time

The sum of the `Percent` values of the `DamageOverTime` entries among a character's current job bonuses and reached level bonuses SHALL be added to the percent sum of the character's `DamageOverTimeBoost` skill effects in force (see "Strengthening damage over time" in the `skill-effects` capability), and SHALL be applied wherever that sum is applied: every tick of damage over time dealt by the character's own skills is multiplied by 1 + (the combined sum ÷ 100) before the resistance rate and rounding. The bonus SHALL NOT change the damage over time dealt by the skills of the character's pet or mercenary, and SHALL NOT appear in the stat breakdown.

#### Scenario: A level bonus alone

- **GIVEN** a character whose reached level bonuses are `DamageOverTime` `Percent` 2 and `DamageOverTime` `Percent` 4, with no `DamageOverTimeBoost` in force, whose skill deals a damage over time tick of 100 against an opponent that does not resist it
- **WHEN** the tick is dealt
- **THEN** the opponent loses 106 HP

#### Scenario: Together with a skill boost

- **GIVEN** the same character with a `DamageOverTimeBoost` of `percent` 15 in force
- **WHEN** the tick is dealt
- **THEN** the opponent loses 121 HP

#### Scenario: The pet's damage over time is not changed

- **GIVEN** a character with reached level bonuses `DamageOverTime` `Percent` 6 whose pet's skill deals a damage over time tick of 100
- **WHEN** the pet's tick is dealt
- **THEN** the opponent loses 100 HP
