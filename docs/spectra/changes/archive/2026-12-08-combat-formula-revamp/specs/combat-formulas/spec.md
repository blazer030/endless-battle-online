## Purpose

Combat formulas define how one fight is calculated: how a job turns stats into physical and magic damage, and how armor, hit, critical hits, initiative, escape and resistance are decided. They exist so that the job a character holds decides how it fights, and so that players, monsters, pets and mercenaries follow one set of rules.

## ADDED Requirements

### Requirement: Jobs define how damage is built

Every job in the content SHALL define damage weights for the four base stats (a stat not listed has weight 0), a physical multiplier and a magic multiplier (each 0 or more, decimals allowed, independent of each other) and a stability from 1 to 100. The two multipliers need not add up to 1: a job MAY add a small part of the other kind (for example physical 1 and magic 0.1) or deal less than the full base damage (for example physical 0.9). Content loading SHALL fail, naming the job, when the damage settings are missing, when every weight is 0, when a weight or a multiplier is negative, when both multipliers are 0, or when the stability is outside 1 to 100. The official content SHALL use these values:

| Job | Weights | Physical multiplier | Magic multiplier | Stability |
| --- | --- | --- | --- | --- |
| job-6 戰士 | strength 1.2, agility 0.4 | 1 | 0 | 75 |
| job-7 術士 | intelligence 1.3, spirit 0.3 | 0 | 1 | 70 |
| job-8 盜賊 | agility 1.0, strength 0.6 | 1 | 0 | 65 |
| job-9 樂手 | spirit 1.0, intelligence 0.6 | 0 | 1 | 70 |
| job-10 狂戰士 | strength 1.5, agility 0.3 | 1 | 0 | 55 |
| job-11 騎士 | strength 1.2, spirit 0.3 | 0.9 | 0 | 85 |
| job-12 魔導師 | intelligence 1.6, spirit 0.2 | 0 | 1 | 65 |
| job-13 風水師 | intelligence 1.1, spirit 0.6 | 0 | 0.9 | 80 |
| job-14 刺客 | agility 1.2, strength 0.5 | 1 | 0 | 60 |
| job-15 武術家 | agility 0.9, strength 0.8 | 1 | 0.1 | 75 |
| job-16 舞者 | spirit 1.1, agility 0.6 | 0.3 | 0.7 | 70 |
| job-17 獸師 | spirit 0.9, strength 0.8 | 0.6 | 0.4 | 70 |

#### Scenario: Official jobs load with the table's values

- **WHEN** the official content is loaded
- **THEN** each of the twelve jobs has the weights, multipliers and stability of the table

#### Scenario: A job without damage settings is rejected

- **WHEN** the content has a job with no damage settings, or with every weight 0, or with both multipliers 0, or with a multiplier of −0.1, or with stability 0
- **THEN** loading throws a `GameContentException` that names the job

### Requirement: A character's damage comes from its job, stats and equipment

A character's base damage SHALL be the sum of each effective base stat (base stat plus equipment bonus) multiplied by its job's weight for that stat. Its physical damage maximum SHALL be base damage × physical multiplier × (1 + equipment physical attack ÷ 100), and its magic damage maximum SHALL be base damage × magic multiplier × (1 + equipment magic attack ÷ 100), each rounded half away from zero. The minimum of each SHALL be its maximum × stability, rounded half away from zero. A multiplier of 0 SHALL mean the character makes no strike of that kind.

#### Scenario: A physical job

##### Example: 戰士 with a sword

- **GIVEN** a 戰士 (strength 1.2, agility 0.4, physical multiplier 1, magic multiplier 0, stability 75) with effective strength 100, effective agility 50 and equipment physical attack 50
- **WHEN** its damage is computed
- **THEN** base damage is 140, the physical maximum is 210, the physical minimum is 158, and it has no magic strike

#### Scenario: A mixed job

##### Example: 舞者 without equipment

- **GIVEN** a 舞者 (spirit 1.1, agility 0.6, physical multiplier 0.3, magic multiplier 0.7, stability 70) with effective spirit 100 and effective agility 50 and no equipment
- **WHEN** its damage is computed
- **THEN** base damage is 140, the physical maximum is 42 and minimum 29, and the magic maximum is 98 and minimum 69

#### Scenario: A job that adds a small magic part

##### Example: 武術家 without equipment

- **GIVEN** a 武術家 (agility 0.9, strength 0.8, physical multiplier 1, magic multiplier 0.1, stability 75) with effective agility 100 and effective strength 100 and no equipment
- **WHEN** its damage is computed
- **THEN** base damage is 170, the physical maximum is 170 and minimum 128, and the magic maximum is 17 and minimum 13

#### Scenario: A defensive job deals less than its base damage

##### Example: 騎士 without equipment

- **GIVEN** a 騎士 (strength 1.2, spirit 0.3, physical multiplier 0.9, magic multiplier 0, stability 85) with effective strength 100 and effective spirit 50 and no equipment
- **WHEN** its damage is computed
- **THEN** base damage is 135, the physical maximum is 122 and minimum 104, and it has no magic strike

### Requirement: Each part of a strike is rolled between its minimum and maximum

One strike SHALL consist of a physical part, a magic part, or both, according to the attacker. For each part that hits, the damage before armor SHALL be an integer rolled uniformly from its minimum to its maximum, inclusive. On a critical hit the part SHALL NOT be rolled: its damage SHALL be its maximum × critical damage, rounded half away from zero. Critical damage SHALL be 150% for a physical part and 130% for a magic part, plus the percentage points added by skills for that part. A part SHALL be checked for a critical only after it has hit.

#### Scenario: A normal part

- **WHEN** a part with minimum 158 and maximum 210 hits without a critical
- **THEN** its damage before armor is between 158 and 210 inclusive

#### Scenario: A critical part takes the maximum

##### Example: critical damage

| Part | Maximum | Critical damage bonus from skills | Damage before armor |
| --- | --- | --- | --- |
| physical | 210 | 0 | 315 |
| physical | 210 | 50 | 420 |
| magic | 210 | 0 | 273 |
| magic | 210 | 50 | 378 |

- **WHEN** the part is a critical hit
- **THEN** its damage before armor is as in the table and no damage roll is made

### Requirement: Armor reduces each part by its own damage

Physical parts SHALL be reduced by the defender's physical armor and magic parts by its magic armor. The reduction SHALL be armor ÷ (armor + coefficient × the part's damage), capped at 90%, with coefficient 1. The attacker's armor penetration percent SHALL first multiply the defender's armor by (1 − penetration ÷ 100). The damage after armor SHALL be rounded half away from zero and SHALL be at least 1 for a part that hit. A character's armor penetration SHALL be the sum from its equipment; a monster's SHALL come from its content; skills MAY add to it.

#### Scenario: Reduction by armor

##### Example: reduction table

| Armor | Damage before armor | Penetration | Damage after armor |
| --- | --- | --- | --- |
| 0 | 200 | 0 | 200 |
| 1000 | 200 | 0 | 33 |
| 1000 | 1000 | 0 | 500 |
| 1000 | 5000 | 0 | 4167 |
| 4000 | 1000 | 0 | 200 |
| 20000 | 1000 | 0 | 100 |
| 1000 | 1000 | 50 | 667 |
| 100000 | 3 | 0 | 1 |

- **WHEN** a part with the damage and penetration of a row hits a defender with that armor
- **THEN** the damage after armor is as in the row

### Requirement: Battle ratings come from stats with one coefficient

Every combatant SHALL have eight battle ratings: hit, evasion, physical critical, magic critical, physical critical resistance, magic critical resistance, magic resistance and status resistance. A character's rating SHALL be its effective stat × 10 plus the sum of that rating from its equipment (item bonuses, socketed stones and refinement): hit, evasion, physical critical and physical critical resistance use effective agility; magic critical, magic critical resistance, magic resistance and status resistance use effective spirit. A monster SHALL use the rating in its content when present and its stat × 10 otherwise. A combatant's spirit rating, used as the attacker's side of the magic resistance and status resistance checks, SHALL be its effective spirit × 10; no equipment and no content field adds to it. The coefficient 10 SHALL be defined in one place and used for every rating. A stat of 0 SHALL give a rating of 0; no stat or rating SHALL be raised to 1. A rating SHALL never be below 0 in a fight. In every formula of this capability that compares two combatants' values (hit, critical, magic resistance, status resistance, initiative and escape), when both values are 0 the chance SHALL be computed as if both were 1, so that nothing is divided by zero. A skill that changes agility or spirit SHALL change the ratings computed from that stat, and SHALL NOT change a rating a monster's content gives directly. Initiative and escape SHALL compare agility itself, not a rating.

#### Scenario: Ratings of a character

##### Example: ratings with and without equipment

| Effective agility | Effective spirit | Equipment bonus | hit | evasion | physical critical | physical critical resistance | magic critical | magic critical resistance | magic resistance | status resistance |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 15 | 12 | none | 150 | 150 | 150 | 150 | 120 | 120 | 120 | 120 |
| 15 | 12 | physical critical 40, status resistance 25 | 150 | 150 | 190 | 150 | 120 | 120 | 120 | 145 |

- **WHEN** the ratings of a character with the values of a row are computed
- **THEN** they are as in the row

#### Scenario: The coefficient alone changes no chance

- **GIVEN** an attacker with agility 15 and a defender with agility 6, neither with equipment or content ratings
- **WHEN** the physical critical chance and the hit chance are computed
- **THEN** the critical chance is 26.4% (5% + 150 ÷ (150 + 60) × 30%) and the hit chance is 100%, the same as comparing agility 15 with agility 6

#### Scenario: A stat of 0 stays 0

- **GIVEN** a monster with agility 0 and spirit 0 and no ratings in its content, fighting a character with agility 10
- **WHEN** the ratings and the physical critical chances are computed
- **THEN** each of the monster's eight ratings and its spirit rating is 0, the character's critical chance against it is 35% and the monster's critical chance against the character is 5%

#### Scenario: Two zeros do not divide by zero

- **WHEN** a physical critical chance, a status resistance and an initiative chance are computed between two combatants whose agility and spirit are 0
- **THEN** they are 20%, 30% and 50%

#### Scenario: An equipment rating shifts the chance

- **GIVEN** the same attacker wearing equipment that adds physical critical 40
- **WHEN** the physical critical chance against the same defender is computed
- **THEN** it is 27.8% (5% + 190 ÷ (190 + 60) × 30%)

### Requirement: Hit compares a hit value with an evasion value

A physical part SHALL roll its hit; a magic part SHALL always hit. The hit chance of a physical part SHALL be hit value × 125 ÷ (hit value + evasion value × 0.3) percent, plus the percentage points that skills add to the attacker's hit rate, minus those that skills add to the defender's evasion, then limited to 20% through 100%. It SHALL use the attacker's hit rating as the hit value and the defender's evasion rating as the evasion value. Hit-rate and evasion changes from skills SHALL NOT affect magic parts.

#### Scenario: Hit chance by ratio

##### Example: hit chance table

| Hit value | Evasion value | Skill points | Hit chance |
| --- | --- | --- | --- |
| 100 | 2000 | 0 | 20% |
| 100 | 400 | 0 | 56.8% |
| 100 | 200 | 0 | 78.1% |
| 100 | 100 | 0 | 96.2% |
| 100 | 80 | 0 | 100% |
| 100 | 100 | −70 | 26.2% |
| 100 | 100 | −90 | 20% |

- **WHEN** a physical part is rolled with the values of a row
- **THEN** its hit chance is as in the row, to one decimal place

#### Scenario: A magic part always hits

- **GIVEN** a 術士 with spirit 1 striking a monster whose evasion value is 100000
- **WHEN** the magic part is resolved
- **THEN** it hits and no hit roll is made

#### Scenario: A mixed strike can hit with one part only

- **GIVEN** a 舞者 whose physical part misses
- **WHEN** the strike is resolved
- **THEN** the target loses only the magic part's damage and the strike reports one missed part and one hit part

### Requirement: Spirit gives magic resistance

A magic part that hits SHALL be checked for magic resistance by the defender. The chance SHALL be the defender's magic resistance rating ÷ (the defender's magic resistance rating + the attacker's spirit rating) × 40%. A resisted part's damage after armor SHALL be multiplied by 50%, rounded half away from zero and at least 1. A critical magic part SHALL be resistible. Physical parts and true damage SHALL NOT be resisted. Magic resistance SHALL apply to players and monsters alike, and SHALL be computed separately from the status resistance that reduces stun, silence and damage over time.

#### Scenario: Magic resistance chance by ratio

##### Example: magic resistance table

| Defender's magic resistance rating | Attacker's spirit rating | Chance | A magic part of 200 after armor, when resisted |
| --- | --- | --- | --- |
| 1000 | 4000 | 8% | 100 |
| 1000 | 1000 | 20% | 100 |
| 3000 | 1000 | 30% | 100 |
| 1500 | 1000 | 24% | 100 |

- **WHEN** a magic part hits a defender with the values of a row
- **THEN** the chance and the resisted damage are as in the row

#### Scenario: A physical part is never resisted

- **WHEN** a 戰士 strikes a monster whose spirit is 100000
- **THEN** no magic resistance roll is made

### Requirement: Critical chance follows the ratio of agility or spirit

The critical chance of a physical part SHALL be 5% + attacker's physical critical rating ÷ (attacker's physical critical rating + defender's physical critical resistance rating) × 30%, and of a magic part the same with the magic critical rating and the magic critical resistance rating. Skills MAY add percentage points; the total SHALL be limited to 75%. Each part SHALL roll its own critical.

#### Scenario: Critical chance by ratio

##### Example: critical chance table

| Attacker's critical rating | Defender's critical resistance rating | Skill points | Critical chance |
| --- | --- | --- | --- |
| 1000 | 1000 | 0 | 20% |
| 3000 | 1000 | 0 | 27.5% |
| 1000 | 3000 | 0 | 12.5% |
| 1000 | 1000 | 30 | 50% |
| 1000 | 1000 | 80 | 75% |

- **WHEN** a part is rolled with the values of a row
- **THEN** its critical chance is as in the row

### Requirement: Initiative follows the squared ratio of agility

Each round, the chance that the player strikes first SHALL be player's agility² ÷ (player's agility² + monster's agility²), limited to 5% through 95%, using the agility after skill changes of that round.

#### Scenario: Initiative by ratio

##### Example: initiative table

| Player's agility | Monster's agility | Chance to strike first |
| --- | --- | --- |
| 100 | 400 | 5.9% |
| 100 | 200 | 20% |
| 100 | 100 | 50% |
| 200 | 100 | 80% |
| 500 | 100 | 95% |
| 100 | 500 | 5% |

- **WHEN** a round decides who strikes first with the values of a row
- **THEN** the player's chance is as in the row, to one decimal place

### Requirement: Escape chance follows agility

When the player tries to escape, the chance SHALL be 10% + player's agility ÷ (player's agility + monster's agility) × 80% + the percentage points added by skills, limited to 90%. When escape is tried SHALL stay as before: from round 2 on, after potions, when HP is below the escape threshold, once per round, with no penalty on failure.

#### Scenario: Escape chance by ratio

##### Example: escape table

| Player's agility | Monster's agility | Skill points | Escape chance |
| --- | --- | --- | --- |
| 100 | 400 | 0 | 26% |
| 100 | 100 | 0 | 50% |
| 200 | 100 | 0 | 63.3% |
| 100 | 100 | 50 | 90% |

- **WHEN** the player tries to escape with the values of a row
- **THEN** the chance is as in the row, to one decimal place

### Requirement: Spirit resists stun, silence and damage over time

A combatant's status resistance against an opponent SHALL be its status resistance rating ÷ (its status resistance rating + the opponent's spirit rating) × 60%. The chance of a stun or a silence aimed at it SHALL be the effect's chance × (1 − resistance). Damage over time SHALL always apply and SHALL be multiplied by (1 − resistance), rounded half away from zero and at least 1. Resistance SHALL apply to players and monsters alike.

#### Scenario: Resistance by ratio

##### Example: resistance table

| Target's status resistance rating | Caster's spirit rating | Resistance | A 50% stun becomes | 100 damage over time becomes |
| --- | --- | --- | --- | --- |
| 1000 | 4000 | 12% | 44% | 88 |
| 1000 | 1000 | 30% | 35% | 70 |
| 2000 | 1000 | 40% | 30% | 60 |
| 4000 | 1000 | 48% | 26% | 52 |

- **WHEN** an effect is aimed at a target with the values of a row
- **THEN** the resistance and the results are as in the row

### Requirement: True damage ignores armor

Damage over time and damage that removes a percent of the opponent's current HP SHALL be true damage: armor and damage-reduction effects SHALL NOT change it. Skill events that deal such damage SHALL be marked as true damage.

#### Scenario: Damage over time against high armor

- **GIVEN** a target with magic armor 100000 and spirit equal to the caster's, under a damage-over-time effect of 100
- **WHEN** the round ends
- **THEN** the target loses 70 HP and the skill event is marked as true damage

### Requirement: Monsters use the same formulas with their content values

A monster's physical and magic damage maximums SHALL be its content `physicalDamage` and `magicDamage`, its minimums SHALL be the maximums × its stability (70 when its content gives none), and its physical and magic armor SHALL be its content `physicalArmor` and `magicArmor`. Each monster strike SHALL have one part: physical when its physical maximum is at least its magic maximum, otherwise magic with 80% chance and physical with 20%. Monster content MAY give `stability` (1 to 100), `armorPenetration` (0 to 100) and any of the eight battle ratings `hit`, `evasion`, `physicalCritical`, `magicCritical`, `physicalCriticalResistance`, `magicCriticalResistance`, `magicResistance` and `statusResistance` (each 0 or more); loading SHALL fail, naming the monster, when stability or armor penetration is out of range or a rating is negative.

#### Scenario: A monster without the new fields

##### Example: 水妖

- **GIVEN** monster-6 水妖 with attack 20, magic attack 25, defense 5, magic defense 12, agility 6 and spirit 12, and none of the new fields
- **WHEN** it fights
- **THEN** its physical part is 14 to 20, its magic part is 18 to 25, its physical armor is 5 and magic armor 12, its hit, evasion, physical critical and physical critical resistance ratings are 60, its magic critical, magic critical resistance, magic resistance and status resistance ratings are 120, and each strike is magic with 80% chance

#### Scenario: Out-of-range monster fields are rejected

- **WHEN** a monster has stability 0, armor penetration 101 or `magicResistance` −1
- **THEN** loading throws a `GameContentException` that names the monster

### Requirement: Skill effects apply to the new battle values

Skill content SHALL name battle values as `PhysicalDamage`, `MagicDamage`, `PhysicalArmor`, `MagicArmor`, `PhysicalCriticalDamage` and `MagicCriticalDamage`; loading SHALL fail when a skill uses `Attack`, `MagicAttack`, `Defense`, `MagicDefense`, `PhysicalCriticalCap` or `MagicCriticalCap`. Effects SHALL apply as follows:

| Effect | Applies to |
| --- | --- |
| `PhysicalDamage` / `MagicDamage` percent | multiplies that part's maximum and minimum |
| `PhysicalDamage` / `MagicDamage` amount or scaling | adds to that part's maximum; the minimum is the new maximum × stability |
| `PhysicalArmor` / `MagicArmor` | changes that armor |
| `Agility` / `Spirit` | changes the stat, and with it the battle ratings computed from it, initiative and escape |
| `HitRate` / `Evasion` | percentage points on the hit chance of the physical part only |
| `PhysicalCriticalChance` / `MagicCriticalChance` | percentage points on that part's critical chance |
| `PhysicalCriticalDamage` / `MagicCriticalDamage` | percentage points on that part's critical damage |
| bonus damage `Physical` / `Magic` | added to that part's damage before armor, only when the part hits |
| bonus damage `Any` | split between the parts in proportion to the attacker's physical and magic multipliers; a monster gives all of it to the part it strikes with |
| multi-hit `Physical` / `Magic` | that part strikes the given number of times |
| damage reduction | multiplies the part's damage after armor |
| scaling basis `PhysicalDamage` / `MagicDamage` / `PhysicalArmor` | the caster's maximum of that part, or that armor |

Element multipliers SHALL multiply each part's damage before armor. Elixir and lodging buffs SHALL keep their kinds: `Attack` multiplies the physical maximum, `Magic` the magic maximum, `Defense` the physical armor and `MagicDefense` the magic armor.

#### Scenario: A percent increase

##### Example: 爆氣 level 10

- **GIVEN** a 戰士 whose physical part is 158 to 210 and an active `PhysicalDamage` +10%
- **WHEN** it strikes
- **THEN** the part is rolled from 174 to 231

#### Scenario: Bonus damage of any kind on a mixed job

- **GIVEN** a 舞者 (physical multiplier 0.3, magic multiplier 0.7) with a bonus damage of 100 of kind `Any`, both parts hitting
- **WHEN** it strikes
- **THEN** 30 is added to the physical part and 70 to the magic part before armor

#### Scenario: Old value names are rejected

- **WHEN** a skill effect uses stat `attack` or `PhysicalCriticalCap`
- **THEN** loading throws a `GameContentException` that names the skill

#### Scenario: Official skills keep their numbers

- **WHEN** the official skills are loaded after the rename
- **THEN** every effect has the same target, numbers and rounds as before, with only the value names changed, except that 假死 has no stat adjustment on its stun chance

### Requirement: A pet's strike uses the new critical and armor rules

A pet's activation chance, its 2-in-3 hit chance and its even choice between physical and magic SHALL stay as before. Its critical chance SHALL follow the critical formula comparing the player's agility plus spirit with the monster's agility plus spirit, and its critical damage SHALL be 150%. Its damage before armor SHALL be the pet's attack or magic value (× 1.5 on a critical) without a roll, reduced by the monster's physical or magic armor; a pet's strike SHALL NOT be resisted. A pet guarding the player SHALL absorb the damage the monster's strike would have dealt to the player.

#### Scenario: A pet's physical strike

##### Example: pet strike

- **GIVEN** a pet with attack 100, a player whose agility plus spirit equals the monster's, and a monster with physical armor 100
- **WHEN** the pet's physical strike hits
- **THEN** it deals 50 without a critical and 90 with one, and its critical chance is 20%

### Requirement: The job decides the attack, not a setting

The adventure settings SHALL NOT include an attack method. A character SHALL strike with the parts its job defines in every fight, including mercenary fights. `PUT /api/characters/me/settings` SHALL ignore an `attack` field, the settings in responses SHALL NOT contain one, and the reason code `invalidAttack` SHALL NOT be returned.

#### Scenario: Settings without an attack method

- **WHEN** a signed-in client requests `GET /api/characters/me`
- **THEN** the character's settings have the five thresholds and no `attack` field

#### Scenario: An attack field is ignored

- **WHEN** a client sends `PUT /api/characters/me/settings` with valid thresholds and `"attack": 7`
- **THEN** the response is successful and the thresholds are saved

### Requirement: Battle values and item bonuses use the new names in the APIs

A character's `stats` in the game API SHALL contain `strength`, `intelligence`, `agility`, `spirit`, `physicalDamage`, `magicDamage`, `physicalArmor`, `magicArmor`, `hit`, `evasion`, `physicalCritical`, `magicCritical`, `physicalCriticalResistance`, `magicCriticalResistance`, `magicResistance`, `statusResistance`, `maxHealthPoints` and `maxManaPoints`, where the two damage values are the maximums and the eight ratings include equipment, and SHALL NOT contain `attack`, `magicAttack`, `defense` or `magicDefense`. Item bonuses, refine ranges and stone values in the game API and item records in the admin API SHALL use `physicalAttack`, `magicAttack`, `physicalArmor`, `magicArmor` and `armorPenetration`, SHALL carry the eight battle ratings under the names `hit`, `evasion`, `physicalCritical`, `magicCritical`, `physicalCriticalResistance`, `magicCriticalResistance`, `magicResistance` and `statusResistance`, and SHALL NOT use `attack`, `defense` or `magicDefense`. Item content MAY give the eight ratings in `bonus`, in a fixed stone's values, in a random stone's values and in a refine stone's ranges, checked like the other bonus values (not negative, minimum not above maximum; a refine stone that gives only rating ranges is valid); the official content SHALL NOT set any of them in this change. Stored refine and stone data written before this change SHALL still be read. `GET /api/inventory` SHALL carry `jobDamage` with the current job's `weights` (`strength`, `intelligence`, `agility`, `spirit`), `physicalMultiplier` and `magicMultiplier`, and `ratingPerStat` with the rating coefficient, so that the bag screen can preview battle values.

#### Scenario: Inventory carries the job's damage settings

- **WHEN** a 戰士 requests `GET /api/inventory`
- **THEN** `jobDamage` is `{"weights":{"strength":1.2,"intelligence":0,"agility":0.4,"spirit":0},"physicalMultiplier":1,"magicMultiplier":0}`

#### Scenario: A new character's stats

##### Example: new 戰士

- **GIVEN** a character created as 戰士 with no equipment (strength 15, the other stats 10)
- **WHEN** the client requests `GET /api/characters/me`
- **THEN** `stats.physicalDamage` is 22, `stats.magicDamage` is 0, `stats.physicalArmor` and `stats.magicArmor` are 0, and each of the eight ratings in `stats` is 100

#### Scenario: An equipped rating bonus reaches the stats

- **GIVEN** a character with agility 10 wearing an item whose bonus has `physicalCritical` 40
- **WHEN** the client requests `GET /api/characters/me` and `GET /api/inventory`
- **THEN** `stats.physicalCritical` is 140, the item's `bonus.physicalCritical` is 40 and the inventory's `ratingPerStat` is 10

#### Scenario: Item bonuses use the new names

- **WHEN** a signed-in client requests `GET /api/inventory` holding a weapon whose content bonus is 8 attack and an armor whose content bonus is 3 defense and 1 magic defense
- **THEN** the weapon's `bonus` has `physicalAttack` 8, the armor's `bonus` has `physicalArmor` 3 and `magicArmor` 1, and neither has `attack`, `defense` or `magicDefense`

### Requirement: Attack events carry one entry per part

An attack event in the game API SHALL carry `parts`, a list of one or two entries, each with `kind` (`Physical` or `Magic`), `hit`, `critical`, `resisted` and `damage` (after armor, magic resistance and reductions, 0 when missed), together with the total `damage` and `targetHealthPointsAfter`. The event SHALL NOT carry `kind`, `hit` or `critical` of its own. A stunned attacker's event SHALL have an empty `parts` list. Each hit of a multi-hit SHALL be its own event.

#### Scenario: A mixed strike

- **GIVEN** a 舞者 whose physical part hits for 20 and whose magic part is a critical for 90
- **WHEN** the strike is reported
- **THEN** the event has `parts` `[{"kind":"Physical","hit":true,"critical":false,"resisted":false,"damage":20},{"kind":"Magic","hit":true,"critical":true,"resisted":false,"damage":90}]` and `damage` 110

#### Scenario: A physical job's strike

- **WHEN** a 戰士 strikes
- **THEN** the event's `parts` has one entry of kind `Physical`
