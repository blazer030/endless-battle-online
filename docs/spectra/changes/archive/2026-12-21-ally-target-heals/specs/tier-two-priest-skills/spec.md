## MODIFIED Requirements

### Requirement: 治癒術

`skill-772` 治癒術 SHALL be an active support skill with timing `BeforeAttack`, 10 levels, the single condition `AllyHitPointsBelow` 60, a `SkillPoints` cost and a `Restore` effect of `HitPoints` with `target` `Ally`, `scaling` `Intelligence` at the level's ratio and `rounds` 0. From level 5 it SHALL also have a `Cleanse` effect with `target` `Ally`, `count` 1 and `rounds` 0. At level 10 the `Restore` SHALL have `lowHitPoints` with `below` 30 and `multiplier` 1.5.

#### Scenario: 治癒術 by level

##### Example: values

| Level | Money | SP cost | Cooldown | Intelligence ratio | Cleanse | While the healed ally's HP is below 30% |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 5000 | 26 | 6 | 3.0 | — | — |
| 2 | 15000 | 28 | 6 | 3.3 | — | — |
| 3 | 40000 | 30 | 6 | 3.7 | — | — |
| 4 | 90000 | 32 | 6 | 4.0 | — | — |
| 5 | 180000 | 34 | 6 | 4.3 | 1 | — |
| 6 | 320000 | 36 | 5 | 4.7 | 1 | — |
| 7 | 520000 | 38 | 5 | 5.0 | 1 | — |
| 8 | 800000 | 40 | 5 | 5.3 | 1 | — |
| 9 | 1200000 | 42 | 5 | 5.7 | 1 | — |
| 10 | 1800000 | 44 | 5 | 6.0 | 1 | restore ×1.5 |

- **WHEN** the released content is loaded
- **THEN** each level of `skill-772` has the values of its row

#### Scenario: It is cast only below 60 percent HP

- **GIVEN** a 祈禱師 with intelligence 100 and maximum HP 2000 with `skill-772` at level 1 equipped, off cooldown and with enough SP

##### Example: HP at the support phase

| HP | Result |
| --- | --- |
| 1200 | not activated |
| 1199 | activated, 300 HP restored |

- **WHEN** the support phase of a round is reached with the HP of a row
- **THEN** the result is as the row says

#### Scenario: Level 5 removes one harmful effect

- **GIVEN** a 祈禱師 at 1000 of 2000 HP on whom a monster's `StatChange` of `PhysicalArmor` −20 percent has 3 rounds left

##### Example: by level

| Level of `skill-772` | The armor reduction after the activation |
| --- | --- |
| 4 | still in force |
| 5 | ended |

- **WHEN** the skill is activated at the level of a row
- **THEN** the armor reduction is as the row says

#### Scenario: Level 10 heals more at low HP

- **GIVEN** a 祈禱師 with intelligence 100 and maximum HP 2000 using `skill-772` at level 10

##### Example: heal

| HP at the activation | Heal |
| --- | --- |
| 600 | 600 |
| 599 | 900 |

- **WHEN** the skill is activated with the HP of a row
- **THEN** the heal is the value of the row
#### Scenario: It heals the pet when the pet is lower

- **GIVEN** a 祈禱師 with intelligence 100 at 2000 of 2000 HP whose pet is on the field at 400 of 1000 HP, with `skill-772` at level 1 equipped, off cooldown and with enough SP
- **WHEN** the support phase of a round is reached
- **THEN** the skill is activated and the pet is at 700 HP

#### Scenario: Level 5 cleanses the pet when only the pet is afflicted

- **GIVEN** a 祈禱師 at 1000 of 2000 HP with no harmful effect, whose pet is on the field at full HP with a monster's `StatChange` of `PhysicalArmor` −20 percent on it, using `skill-772` at level 5
- **WHEN** the skill is activated
- **THEN** the 祈禱師 is healed and the pet's armor reduction ends
