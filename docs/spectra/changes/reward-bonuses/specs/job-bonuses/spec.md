## MODIFIED Requirements

### Requirement: Jobs define bonuses

Job content SHALL be able to give each job a list `bonuses`; a job without the list has no bonuses. Each entry SHALL have a `target`, a `kind` and a `value`. `target` SHALL be one of `Strength`, `Intelligence`, `Agility`, `Spirit`, `Hit`, `Evasion`, `PhysicalCritical`, `MagicCritical`, `PhysicalCriticalResistance`, `MagicCriticalResistance`, `MagicResistance`, `StatusResistance`, `PhysicalArmor`, `MagicArmor`, `PhysicalCriticalDamage`, `MagicCriticalDamage`, `Experience`, `Money` and `DropRate`. `kind` SHALL be `Percent` or `Flat`, SHALL be `Flat` for the two critical damage targets, whose value is in percentage points (see "Jobs define their critical damage" in the `combat-stat-weights` capability), and SHALL be `Percent` for the three reward targets `Experience`, `Money` and `DropRate` (see the `reward-bonuses` capability). The three reward targets SHALL NOT change any base stat, battle rating, armor or critical damage, and SHALL NOT be accepted in a job's `proficiencyLevelBonuses`. `value` SHALL be an integer other than 0; negative values SHALL be accepted; a `Percent` value SHALL be at least −100. A job SHALL have at most one entry per target. Loading SHALL fail, naming the job and the entry, when a target or kind is unknown, a value is 0 or not an integer, a percent is below −100, a critical damage target has kind `Percent`, a reward target has kind `Flat`, a reward target appears in `proficiencyLevelBonuses`, or a target appears twice.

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
| `{ "target": "Experience", "kind": "Percent", "value": 5 }` | loads |
| `{ "target": "DropRate", "kind": "Flat", "value": 5 }` | loading fails |
| `{ "target": "Money", "kind": "Percent", "value": 5 }` as a level bonus | loading fails |

#### Scenario: A reward target leaves the stats alone

- **WHEN** a job has the bonus `{ "target": "Experience", "kind": "Percent", "value": 5 }`
- **THEN** the character's base stats, battle ratings, armor and critical damage are the same as without that entry
