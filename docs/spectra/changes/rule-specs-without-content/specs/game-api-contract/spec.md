## MODIFIED Requirements

### Requirement: The character reports its dominant attack kind

Every game API response that returns the character SHALL carry `dominantAttackKind`, `Physical` or `Magic`, computed in the Domain from the damage settings of the character's job: `Physical` when the job's `normalAttack` is `Physical`; `Magic` when it is `Magic`; when it is `Both`, the side whose weights add up to more, and `Physical` when the two sums are equal. A response that carries a job's damage settings SHALL carry `physicalWeights` and `magicWeights` (each with `strength`, `intelligence`, `agility` and `spirit`) and SHALL NOT carry `weights`, `physicalMultiplier` or `magicMultiplier`.

#### Scenario: Dominant attack kind by job

##### Example: jobs and their dominant attack kind

| Job | `normalAttack` | Sum of physical weights | Sum of magic weights | `dominantAttackKind` |
| --- | --- | --- | --- | --- |
| 戰士 (`job-6`) | Physical | 1.6 | 0.8 | Physical |
| 格鬥家 (`job-15`) | Physical | 1.7 | 0.8 | Physical |
| 馴獸師 (`job-17`) | Physical | 1.6 | 0.7 | Physical |
| 術士 (`job-7`) | Magic | 0.8 | 1.6 | Magic |
| 吟遊詩人 (`job-16`) | Magic | 0.6 | 1.7 | Magic |
| 元素劍士 (`job-18`) | Both | 1.2 | 1.2 | Physical |
| a job with physical weights strength 0.3 and magic weights spirit 0.7 | Both | 0.3 | 0.7 | Magic |

- **WHEN** the dominant attack kind of that job is computed
- **THEN** it is as in the table

#### Scenario: The character response carries it

- **WHEN** a signed-in client whose character is a 術士 requests its character
- **THEN** the response has `dominantAttackKind` `Magic`
