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
| job-17 馴獸師 | spirit 0.9, strength 0.8 | 0.6 | 0.4 | 70 | Both |

#### Scenario: Official jobs load with the table's values

- **WHEN** the official content is loaded
- **THEN** each of the twelve jobs has the weights, multipliers, stability and normal attack of the table

#### Scenario: A job without damage settings is rejected

- **WHEN** the content has a job with no damage settings, or with every weight 0, or with both multipliers 0, or with a multiplier of −0.1, or with stability 0
- **THEN** loading throws a `GameContentException` that names the job

#### Scenario: A job with an invalid normal attack is rejected

- **WHEN** the content has a job with no normal attack, or with normal attack `Ranged`, or with magic multiplier 0 and normal attack `Both`
- **THEN** loading throws a `GameContentException` that names the job
---
