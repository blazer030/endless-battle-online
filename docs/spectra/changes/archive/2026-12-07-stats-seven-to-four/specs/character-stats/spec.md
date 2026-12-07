## Purpose

Character stats define the four base stats of a character, how the battle values are derived from them and from equipment, how maximum HP and SP come from the job instead of from stats, and how content and stored data written for the earlier seven stats are converted.

## ADDED Requirements

### Requirement: Four base stats

A character SHALL have exactly four base stats: strength, intelligence, agility and spirit, with the codes `strength`, `intelligence`, `agility` and `spirit` and the labels 力量, 智力, 敏捷 and 精神. Life, vitality, charisma and faith SHALL NOT exist as stats of characters, monsters, items, jobs or skills. Every battle rule that read charisma SHALL read spirit instead: the magic critical chance, a pet's activation, skill effects that raise or lower a stat, skill scaling, and equipment requirements. The battle formulas and the order of random draws inside a battle SHALL otherwise stay as they were.

#### Scenario: Magic critical chance reads spirit

- **WHEN** a magic attack is resolved between an attacker with spirit 60 and a defender with spirit 20
- **THEN** the critical chance equals the chance the earlier rule gave for charisma 60 against charisma 20

#### Scenario: A monster carries spirit

- **WHEN** the content is loaded
- **THEN** each monster has a spirit value equal to the charisma value it had before this change, and has no vitality or faith

### Requirement: Battle values come from stats, equipment and the stored maximums

A character's battle values SHALL be: attack = effective strength + equipment attack; magic attack = effective intelligence + equipment magic attack; defense = equipment defense; magic defense = equipment magic defense; maximum HP = the character's base maximum HP + equipment maximum HP bonus; maximum SP = the character's base maximum SP. Effective strength and intelligence SHALL include equipment bonuses. No base stat SHALL add to defense, magic defense, maximum HP or maximum SP.

#### Scenario: Defense without equipment

- **WHEN** a character wears no equipment
- **THEN** its defense and magic defense are 0 whatever its base stats are

##### Example: derived values

- **GIVEN** a character with strength 40, intelligence 12, base maximum HP 900 and base maximum SP 80, wearing a sword (attack 30, strength 2) and an armor (defense 25, magic defense 6, maximum HP 100)
- **WHEN** its battle values are computed
- **THEN** attack is 72, magic attack is 12, defense is 25, magic defense is 6, maximum HP is 1000 and maximum SP is 80

### Requirement: Jobs define the main stat and the HP and SP growth

Every job in the content SHALL define a main stat (one of the four base stats), a growth range per level for each of the four base stats, and a growth range per level for maximum HP and for maximum SP. Every first-tier job SHALL also define a starting maximum HP and a starting maximum SP. Content loading SHALL fail, naming the job, when any of these is missing. The official content SHALL use these values:

| Job | Strength | Intelligence | Agility | Spirit | HP per level | SP per level | Starting HP / SP | Main stat |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| job-6 戰士 | 2–3 | 0–1 | 1–1 | 1–1 | 40–60 | 2–4 | 350 / 60 | strength |
| job-7 術士 | 0–1 | 2–3 | 1–1 | 1–1 | 25–40 | 8–12 | 250 / 120 | intelligence |
| job-8 盜賊 | 1–1 | 0–1 | 2–3 | 1–1 | 30–45 | 3–6 | 300 / 70 | agility |
| job-9 樂手 | 1–1 | 1–1 | 0–1 | 2–3 | 30–45 | 6–10 | 300 / 100 | spirit |
| job-10 狂戰士 | 3–5 | 0–1 | 1–3 | 1–2 | 45–70 | 2–4 | none | strength |
| job-11 騎士 | 3–4 | 1–2 | 1–2 | 1–2 | 60–90 | 4–6 | none | strength |
| job-12 魔導師 | 0–1 | 3–5 | 1–2 | 2–2 | 25–45 | 12–18 | none | intelligence |
| job-13 風水師 | 1–2 | 3–4 | 1–1 | 2–2 | 35–55 | 10–14 | none | intelligence |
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

### Requirement: Levelling up grows the stats and the maximums

Each level gained SHALL add one roll per base stat within the current job's growth range for that stat, one roll within the job's HP growth range to the base maximum HP, and one roll within the job's SP growth range to the base maximum SP. Current HP and SP SHALL NOT change when levelling up. The level-up event SHALL report the four stat rolls and the HP and SP rolls. Changing job SHALL NOT change the base maximums already gained.

#### Scenario: One level as a 戰士

- **GIVEN** a 戰士 with base maximum HP 350 and base maximum SP 60 whose experience exceeds the next level's requirement once
- **WHEN** the level-up is applied
- **THEN** its base maximum HP is between 390 and 410, its base maximum SP is between 62 and 64, its strength grew by 2 or 3, and its current HP and SP are unchanged

#### Scenario: Maximums stay after a job change

- **WHEN** a 戰士 with base maximum HP 2000 changes job to 騎士
- **THEN** its base maximum HP is still 2000, and its next level adds between 60 and 90

### Requirement: Content written for the seven stats is converted by value

The official content SHALL be converted once so that what an item gave before is kept: on item bonuses, stone bonuses (fixed, and both ends of a random range) and refine stone ranges, life n SHALL become maximum HP n × 25, vitality n SHALL become defense n, faith n SHALL become magic defense n, and charisma n SHALL become spirit n; a converted value SHALL be added to a value the item already has in the same field. An equipment requirement on charisma SHALL become a requirement on spirit. A refine stone SHALL be able to roll maximum HP. Random stones and refining SHALL roll in the order strength, intelligence, agility, spirit, attack, magic attack, defense, magic defense, maximum HP. In `skills.json`, `charisma` SHALL become `spirit` and `vitality` SHALL become `strength`. In `monsters.json` charisma SHALL become spirit with the same value, and vitality and faith SHALL be removed. Item and skill names SHALL NOT be changed by the conversion. The content files SHALL use the stat keys `str`, `smart`, `agi` and `spirit`, and content loading SHALL fail, naming the record, when an item, job or monster uses `life`, `vit`, `be` or `au`, or a skill uses `charisma`, `vitality` or `faith`.

#### Scenario: Converted equipment keeps what it gave

- **WHEN** the official content is loaded
- **THEN** `item-1384` 巨石槌 has the bonus strength 5, intelligence 13, spirit 15, attack 225, defense 14 and magic defense 16, and requires strength 145

##### Example: conversion of bonuses

| Before | After |
| --- | --- |
| life 2 | maximum HP 50 |
| vitality 3, defense 10 | defense 13 |
| faith 4 | magic defense 4 |
| charisma 7 | spirit 7 |
| refine range life 1–2 | refine range maximum HP 25–50 |
| requirement charisma 120 | requirement spirit 120 |

#### Scenario: A removed key is refused

- **WHEN** the content has an item whose bonus uses the key `vit`
- **THEN** content loading fails and the error names that item

### Requirement: Stat potions raise base stats or the base maximum HP

Using a stat potion SHALL add the potion's strength, intelligence, agility and spirit bonus to the character's base stats and its maximum HP bonus to the character's base maximum HP, permanently. In the official content 生命之水 and 體質之水 SHALL give base maximum HP 75, and 信仰之水 and 魅力之水 SHALL give spirit 3; 力量之水, 智力之水 and 速度之水 SHALL keep their bonus.

#### Scenario: Drinking 生命之水

- **WHEN** a character with base maximum HP 350 uses 生命之水
- **THEN** its base maximum HP is 425 and its base stats are unchanged

### Requirement: Existing characters and stored enhancements are converted

After the migrations, an existing character SHALL keep its base strength, intelligence and agility, SHALL have base spirit equal to its earlier base charisma, and SHALL have base maximum HP and SP equal to the starting value of its job's first-tier ancestor plus the midpoint of its current job's growth range times (level − 1), rounded down, where the midpoint is (minimum + maximum) ÷ 2. The `characters` table SHALL NOT keep columns for life, vitality or faith. A stored refine bonus or socketed stone written with the earlier keys SHALL read back converted by the same rules as content (life × 25 to maximum HP, vitality to defense, faith to magic defense, charisma to spirit), and enhancement data SHALL be written with the keys `str`, `smart`, `agi`, `spirit`, `at`, `mat`, `df`, `mdf` and `hpMax` only.

#### Scenario: A level 50 戰士 is converted

- **GIVEN** a level 50 戰士 with base charisma 60 before the migrations
- **WHEN** the migrations have been applied
- **THEN** its base spirit is 60, its base maximum HP is 2800 (350 + 50 × 49) and its base maximum SP is 207 (60 + 3 × 49)

#### Scenario: A level 150 狂戰士 is converted

- **WHEN** the migrations have been applied to a level 150 狂戰士
- **THEN** its base maximum HP is 8917 (350 + 57.5 × 149, rounded down) and its base maximum SP is 507 (60 + 3 × 149)

#### Scenario: Stored refine bonus with earlier keys

- **WHEN** an inventory row's stored refine bonus is `{"str":2,"smart":0,"life":2,"vit":3,"agi":0,"au":4,"be":5,"at":3,"mat":0,"df":1,"mdf":0,"hpMax":10}`
- **THEN** the item's refine bonus reads back as strength 2, spirit 4, attack 3, defense 4, magic defense 5 and maximum HP 60, and writing it back stores only the keys `str`, `smart`, `agi`, `spirit`, `at`, `mat`, `df`, `mdf` and `hpMax`
