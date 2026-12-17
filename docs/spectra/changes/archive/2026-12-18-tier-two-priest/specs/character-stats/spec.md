## MODIFIED Requirements

### Requirement: Jobs define the main stat and the HP and SP growth

Every job in the content SHALL define a main stat (one of the four base stats), a growth range per level for each of the four base stats, and a growth range per level for maximum HP and for maximum SP. Every first-tier job SHALL also define a starting maximum HP and a starting maximum SP. Content loading SHALL fail, naming the job, when any of these is missing. The official content SHALL use these values:

| Job | Strength | Intelligence | Agility | Spirit | HP per level | SP per level | Starting HP / SP | Main stat |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| job-6 戰士 | 2–3 | 0–1 | 1–1 | 1–1 | 40–60 | 2–4 | 350 / 60 | strength |
| job-7 術士 | 0–1 | 2–3 | 1–1 | 1–1 | 25–40 | 8–12 | 250 / 120 | intelligence |
| job-8 盜賊 | 1–1 | 0–1 | 2–3 | 1–1 | 30–45 | 3–6 | 300 / 70 | agility |
| job-9 樂手 | 1–1 | 1–1 | 0–1 | 2–3 | 30–45 | 6–10 | 300 / 100 | spirit |
| job-10 劍士 | 3–5 | 0–1 | 1–3 | 1–2 | 45–70 | 2–4 | none | strength |
| job-11 騎士 | 3–4 | 1–2 | 1–2 | 1–2 | 60–90 | 4–6 | none | strength |
| job-12 魔導師 | 0–1 | 3–5 | 1–2 | 2–2 | 25–45 | 12–18 | none | intelligence |
| job-13 祈禱師 | 1–2 | 3–4 | 1–1 | 2–2 | 35–55 | 10–14 | none | intelligence |
| job-14 刺客 | 1–3 | 0–1 | 3–5 | 1–2 | 35–55 | 4–8 | none | agility |
| job-15 武術家 | 2–3 | 0–1 | 3–4 | 1–2 | 45–65 | 3–6 | none | agility |
| job-16 舞者 | 0–1 | 1–2 | 2–2 | 3–5 | 30–50 | 8–12 | none | spirit |
| job-17 獸師 | 2–2 | 1–2 | 1–1 | 3–4 | 40–60 | 6–10 | none | spirit |

#### Scenario: Official jobs load with the table's values

- **WHEN** the official content is loaded
- **THEN** each of the twelve jobs has the growth ranges, HP and SP growth, starting values and main stat of the table

#### Scenario: A first-tier job without starting values

- **WHEN** the content has a first-tier job with no starting maximum HP
- **THEN** content loading fails and the error names that job

### Requirement: Existing characters and stored enhancements are converted

After the migrations, an existing character SHALL keep its base strength, intelligence and agility, SHALL have base spirit equal to its earlier base charisma, and SHALL have base maximum HP and SP equal to the starting value of its job's first-tier ancestor plus the midpoint of its current job's growth range times (level − 1), rounded down, where the midpoint is (minimum + maximum) ÷ 2. The `characters` table SHALL NOT keep columns for life, vitality or faith. A stored refine bonus or socketed stone written with the earlier keys SHALL read back converted by the same rules as content (life × 25 to maximum HP, vitality to defense, faith to magic defense, charisma to spirit), and enhancement data SHALL be written with the keys `str`, `smart`, `agi`, `spirit`, `at`, `mat`, `df`, `mdf` and `hpMax` only.

#### Scenario: A level 50 戰士 is converted

- **GIVEN** a level 50 戰士 with base charisma 60 before the migrations
- **WHEN** the migrations have been applied
- **THEN** its base spirit is 60, its base maximum HP is 2800 (350 + 50 × 49) and its base maximum SP is 207 (60 + 3 × 49)

#### Scenario: A level 150 劍士 is converted

- **WHEN** the migrations have been applied to a level 150 劍士
- **THEN** its base maximum HP is 8917 (350 + 57.5 × 149, rounded down) and its base maximum SP is 507 (60 + 3 × 149)

#### Scenario: Stored refine bonus with earlier keys

- **WHEN** an inventory row's stored refine bonus is `{"str":2,"smart":0,"life":2,"vit":3,"agi":0,"au":4,"be":5,"at":3,"mat":0,"df":1,"mdf":0,"hpMax":10}`
- **THEN** the item's refine bonus reads back as strength 2, spirit 4, attack 3, defense 4, magic defense 5 and maximum HP 60, and writing it back stores only the keys `str`, `smart`, `agi`, `spirit`, `at`, `mat`, `df`, `mdf` and `hpMax`
