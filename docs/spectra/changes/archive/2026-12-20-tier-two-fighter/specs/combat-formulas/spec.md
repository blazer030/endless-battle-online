## MODIFIED Requirements

### Requirement: Jobs define how damage is built

Every job in the content SHALL define damage weights for the four base stats (a stat not listed has weight 0), a physical multiplier and a magic multiplier (each 0 or more, decimals allowed, independent of each other), a stability from 1 to 100 and a normal attack (`Physical`, `Magic` or `Both`) that names the sides its normal attack strikes with. The two multipliers need not add up to 1: a job MAY add a small part of the other kind (for example physical 1 and magic 0.1) or deal less than the full base damage (for example physical 0.9). Content loading SHALL fail, naming the job, when the damage settings are missing, when every weight is 0, when a weight or a multiplier is negative, when both multipliers are 0, when the stability is outside 1 to 100, when the normal attack is missing or is not one of the three values, or when the normal attack names a side whose multiplier is 0. The official content SHALL use these values:

| Job | Weights | Physical multiplier | Magic multiplier | Stability | Normal attack |
| --- | --- | --- | --- | --- | --- |
| job-6 戰士 | strength 1.2, agility 0.4 | 1 | 0.5 | 75 | Physical |
| job-7 術士 | intelligence 1.3, spirit 0.3 | 0.5 | 1 | 70 | Magic |
| job-8 盜賊 | agility 1.0, strength 0.6 | 1 | 0.5 | 65 | Physical |
| job-9 樂手 | spirit 1.0, intelligence 0.6 | 0.5 | 1 | 70 | Magic |
| job-10 劍士 | strength 1.5, agility 0.3 | 1 | 0.5 | 55 | Physical |
| job-11 騎士 | strength 1.2, spirit 0.3 | 0.9 | 0.5 | 85 | Physical |
| job-12 魔導師 | intelligence 1.6, spirit 0.2 | 0.5 | 1 | 65 | Magic |
| job-13 祈禱師 | intelligence 1.1, spirit 0.6 | 0.5 | 0.9 | 80 | Magic |
| job-14 刺客 | agility 1.2, strength 0.5 | 1 | 0.5 | 60 | Physical |
| job-15 格鬥家 | agility 0.9, strength 0.8 | 1 | 0.1 | 75 | Both |
| job-16 吟遊詩人 | spirit 1.1, agility 0.6 | 0.3 | 0.7 | 70 | Both |
| job-17 獸師 | spirit 0.9, strength 0.8 | 0.6 | 0.4 | 70 | Both |

#### Scenario: Official jobs load with the table's values

- **WHEN** the official content is loaded
- **THEN** each of the twelve jobs has the weights, multipliers, stability and normal attack of the table

#### Scenario: A job without damage settings is rejected

- **WHEN** the content has a job with no damage settings, or with every weight 0, or with both multipliers 0, or with a multiplier of −0.1, or with stability 0
- **THEN** loading throws a `GameContentException` that names the job

#### Scenario: A job with an invalid normal attack is rejected

- **WHEN** the content has a job with no normal attack, or with normal attack `Ranged`, or with magic multiplier 0 and normal attack `Both`
- **THEN** loading throws a `GameContentException` that names the job

### Requirement: A character's damage comes from its job, stats and equipment

A character's base damage SHALL be the sum of each effective base stat (base stat plus equipment bonus) multiplied by its job's weight for that stat. Its physical damage maximum SHALL be base damage × physical multiplier × (1 + equipment physical attack ÷ 100), and its magic damage maximum SHALL be base damage × magic multiplier × (1 + equipment magic attack ÷ 100), each rounded half away from zero. The minimum of each SHALL be its maximum × stability, rounded half away from zero. A multiplier of 0 SHALL mean the character has no damage of that kind. Which kinds the character's normal attack strikes with SHALL be decided by the job's normal attack, not by the multipliers.

#### Scenario: A physical job

##### Example: 戰士 with a sword

- **GIVEN** a 戰士 (strength 1.2, agility 0.4, physical multiplier 1, magic multiplier 0.5, stability 75, normal attack Physical) with effective strength 100, effective agility 50 and equipment physical attack 50
- **WHEN** its damage is computed
- **THEN** base damage is 140, the physical maximum is 210, the physical minimum is 158, the magic maximum is 70 and the magic minimum is 53

#### Scenario: A mixed job

##### Example: 吟遊詩人 without equipment

- **GIVEN** a 吟遊詩人 (spirit 1.1, agility 0.6, physical multiplier 0.3, magic multiplier 0.7, stability 70) with effective spirit 100 and effective agility 50 and no equipment
- **WHEN** its damage is computed
- **THEN** base damage is 140, the physical maximum is 42 and minimum 29, and the magic maximum is 98 and minimum 69

#### Scenario: A job that adds a small magic part

##### Example: 格鬥家 without equipment

- **GIVEN** a 格鬥家 (agility 0.9, strength 0.8, physical multiplier 1, magic multiplier 0.1, stability 75) with effective agility 100 and effective strength 100 and no equipment
- **WHEN** its damage is computed
- **THEN** base damage is 170, the physical maximum is 170 and minimum 128, and the magic maximum is 17 and minimum 13

#### Scenario: A defensive job deals less than its base damage

##### Example: 騎士 without equipment

- **GIVEN** a 騎士 (strength 1.2, spirit 0.3, physical multiplier 0.9, magic multiplier 0.5, stability 85) with effective strength 100 and effective spirit 50 and no equipment
- **WHEN** its damage is computed
- **THEN** base damage is 135, the physical maximum is 122 and minimum 104, and the magic maximum is 68 and minimum 58

#### Scenario: A job with a multiplier of 0

- **GIVEN** a job with physical multiplier 1, magic multiplier 0 and normal attack Physical
- **WHEN** a character of that job is computed
- **THEN** it has no magic damage and its stat breakdown reports null for magic damage
