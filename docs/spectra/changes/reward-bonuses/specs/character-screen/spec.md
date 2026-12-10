## ADDED Requirements

### Requirement: Reward bonuses are named in job bonus text

Wherever the character screen lists a job's bonuses, the targets `Experience`, `Money` and `DropRate` SHALL be shown as 經驗, 金錢 and 掉落率 with the value as a signed percent, in the same row style as the other job bonuses. A response carrying one of these targets SHALL be read without error on every screen that reads job bonuses.

#### Scenario: Job detail of a 術士

- **WHEN** the job detail of 術士, whose bonuses are Intelligence +10% and Experience +5%, is opened
- **THEN** the bonus rows show 智力 +10% and 經驗 +5%

#### Scenario: The bag still computes its stats

- **WHEN** the bag is opened by a character whose job has a `Money` bonus
- **THEN** the stats panel shows the same stats as it would without that bonus
