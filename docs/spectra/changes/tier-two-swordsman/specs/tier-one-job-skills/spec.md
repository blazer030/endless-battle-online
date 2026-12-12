## MODIFIED Requirements

### Requirement: Tier-one jobs teach the new skills

The job–skill relation of the released content SHALL pair each tier-one job with exactly these skills and no others: 戰士 (`job-6`) with `skill-701` and `skill-702`; 術士 (`job-7`) with `skill-703` and `skill-704`; 盜賊 (`job-8`) with `skill-705` and `skill-706`; 樂手 (`job-9`) with `skill-707` and `skill-708`. The skills `skill-701` to `skill-708` SHALL have 5 levels, no prerequisite, and the learning money 1000, 5000, 20000, 60000 and 150000 for levels 1 to 5. The mastery skills of the four jobs SHALL stay `skill-601`, `skill-602`, `skill-603` and `skill-604`, each with 1 level and money 0.

#### Scenario: A new 戰士 sees two skills to learn

- **WHEN** a 戰士 who has learned nothing opens the skill overview
- **THEN** the skills of the current job are 重斬 and 鐵壁 and no other skill

#### Scenario: The four jobs have exactly these skills

- **WHEN** the released content is loaded
- **THEN** the job–skill rows of `job-6`, `job-7`, `job-8` and `job-9` are exactly those of the example

##### Example: skills by job

| Job | Skills | Mastery |
| --- | --- | --- |
| 戰士 `job-6` | `skill-701` 重斬, `skill-702` 鐵壁 | `skill-601` 不屈 |
| 術士 `job-7` | `skill-703` 魔力過載, `skill-704` 魔力吸收 | `skill-602` 魔力奔流 |
| 盜賊 `job-8` | `skill-705` 連擊, `skill-706` 急影 | `skill-603` 先機 |
| 樂手 `job-9` | `skill-707` 祝福之曲, `skill-708` 迴響 | `skill-604` 合奏 |
