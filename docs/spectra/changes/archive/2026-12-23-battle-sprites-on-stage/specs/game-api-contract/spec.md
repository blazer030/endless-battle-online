## ADDED Requirements

### Requirement: Skill events carry the skill's role

Every skill event of an adventure response SHALL carry `role`, the role of the skill it names: `Attack` or `Support`, as the skill's content defines it. The field SHALL be present on lasting and triggered skill events as well, and for skills of the player, the monster and the pet.

#### Scenario: Roles of the player's skills

##### Example: skill events and the content's role

| Skill in the content | `role` on its events |
| --- | --- |
| a skill whose `role` is `Attack` | `Attack` |
| a skill whose `role` is `Support` | `Support` |

- **WHEN** a signed-in client advances an adventure in which the character casts that skill
- **THEN** every skill event naming that skill has the `role` of the table

#### Scenario: A monster's skill event has a role

- **WHEN** a signed-in client advances an adventure in which the monster casts a skill whose `role` is `Support`
- **THEN** the skill event with `caster` `Monster` has `role` `Support`

### Requirement: The character reports its dominant attack kind

Every game API response that returns the character SHALL carry `dominantAttackKind`, `Physical` or `Magic`, computed in the Domain from the damage settings of the character's job: `Physical` when the job's `normalAttack` is `Physical`; `Magic` when it is `Magic`; when it is `Both`, the side whose multiplier is larger, and `Physical` when `physicalMultiplier` and `magicMultiplier` are equal.

#### Scenario: Dominant attack kind by job

##### Example: the jobs of the official content

| Job | `normalAttack` | `physicalMultiplier` | `magicMultiplier` | `dominantAttackKind` |
| --- | --- | --- | --- | --- |
| 戰士 (`job-6`) | Physical | 1 | 0.5 | Physical |
| 騎士 (`job-11`) | Physical | 0.9 | 0.5 | Physical |
| 術士 (`job-7`) | Magic | 0.5 | 1 | Magic |
| 祈禱師 (`job-13`) | Magic | 0.5 | 0.9 | Magic |
| 格鬥家 (`job-15`) | Both | 1 | 0.1 | Physical |
| 馴獸師 (`job-17`) | Both | 0.6 | 0.4 | Physical |
| 元素劍士 (`job-18`) | Both | 0.6 | 0.6 | Physical |
| 吟遊詩人 (`job-16`) | Both | 0.3 | 0.7 | Magic |

- **WHEN** the dominant attack kind of that job is computed
- **THEN** it is as in the table

#### Scenario: The character response carries it

- **WHEN** a signed-in client whose character is a 術士 requests its character
- **THEN** the response has `dominantAttackKind` `Magic`
