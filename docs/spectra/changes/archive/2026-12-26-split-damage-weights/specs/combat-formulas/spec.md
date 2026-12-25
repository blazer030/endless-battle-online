## MODIFIED Requirements

### Requirement: Jobs define how damage is built

Every job in the content SHALL define, inside its `damage` settings, `physicalWeights` and `magicWeights` — each a set of weights for the four base stats (a stat not listed has weight 0, decimals allowed) — a stability from 1 to 100 and a normal attack (`Physical`, `Magic` or `Both`) that names the sides its normal attack strikes with. The two sets are independent of each other: either MAY name any of the four stats. The damage settings SHALL NOT have a physical multiplier, a magic multiplier or a single shared set of weights. Content loading SHALL fail, naming the job, when the damage settings are missing, when a weight is negative, when every weight of both sets is 0, when the stability is outside 1 to 100, when the normal attack is missing or is not one of the three values, when the normal attack names a side whose weights are all 0, or when the settings still carry `weights`, `physicalMultiplier` or `magicMultiplier`. The official content SHALL have these values:

| Job | Physical weights | Magic weights | Stability | Normal attack |
| --- | --- | --- | --- | --- |
| job-6 戰士 | strength 1.2, agility 0.4 | intelligence 0.6, spirit 0.2 | 75 | Physical |
| job-7 術士 | strength 0.6, agility 0.2 | intelligence 1.3, spirit 0.3 | 70 | Magic |
| job-8 盜賊 | agility 1.0, strength 0.6 | intelligence 0.6, spirit 0.2 | 65 | Physical |
| job-9 樂手 | spirit 0.5, agility 0.3 | spirit 1.0, intelligence 0.6 | 70 | Magic |
| job-10 劍士 | strength 1.5, agility 0.3 | intelligence 0.6, spirit 0.2 | 55 | Physical |
| job-11 騎士 | strength 1.1, spirit 0.3 | spirit 0.6, intelligence 0.3 | 85 | Physical |
| job-12 魔導師 | strength 0.6, agility 0.2 | intelligence 1.6, spirit 0.2 | 65 | Magic |
| job-13 祈禱師 | strength 0.5, spirit 0.2 | intelligence 1.0, spirit 0.5 | 80 | Magic |
| job-14 刺客 | agility 1.2, strength 0.5 | intelligence 0.6, spirit 0.2 | 60 | Physical |
| job-15 格鬥家 | agility 0.9, strength 0.8 | intelligence 0.6, spirit 0.2 | 75 | Physical |
| job-16 吟遊詩人 | agility 0.4, spirit 0.2 | spirit 1.1, intelligence 0.6 | 70 | Magic |
| job-17 馴獸師 | agility 0.9, spirit 0.7 | spirit 0.5, intelligence 0.2 | 70 | Physical |
| job-18 元素劍士 | strength 1.0, agility 0.2 | intelligence 1.0, spirit 0.2 | 70 | Both |
| job-19 咒術師 | agility 0.4, strength 0.2 | intelligence 1.2, agility 0.4 | 70 | Magic |

Only job-18 SHALL have the normal attack `Both`. For a job whose normal attack is `Both`, the weights of each set, each multiplied by that job's average growth per level of its stat and summed over both sets, SHALL NOT exceed the highest such sum that a job of the same tier whose normal attack is one side has over its own stronger set.

#### Scenario: Official jobs load with the table's values

- **WHEN** the official content is loaded
- **THEN** each of the fourteen jobs has the physical weights, magic weights, stability and normal attack of the table

#### Scenario: A job without damage settings is rejected

- **WHEN** the content has a job with no damage settings, or with every weight of both sets 0, or with a weight of −0.1, or with stability 0, or with a `physicalMultiplier`
- **THEN** loading throws a `GameContentException` that names the job

#### Scenario: A job with an invalid normal attack is rejected

- **WHEN** the content has a job with no normal attack, or with normal attack `Ranged`, or with every magic weight 0 and normal attack `Both`
- **THEN** loading throws a `GameContentException` that names the job

### Requirement: A character's damage comes from its job, stats and equipment

A character's physical damage maximum SHALL be the sum of each effective base stat (base stat plus equipment bonus, after job bonuses) multiplied by its job's physical weight for that stat, × (1 + equipment physical attack ÷ 100). Its magic damage maximum SHALL be the sum of each effective base stat multiplied by its job's magic weight for that stat, × (1 + equipment magic attack ÷ 100). Each SHALL be rounded half away from zero. The minimum of each SHALL be its maximum × stability, rounded half away from zero. A side whose weights are all 0 SHALL mean the character has no damage of that kind. The two sides SHALL NOT share a base damage: a stat counts toward a side only through that side's weight. Which kinds the character's normal attack strikes with SHALL be decided by the job's normal attack, not by the weights.

#### Scenario: A physical job

##### Example: 戰士 with a sword

- **GIVEN** a 戰士 (physical weights strength 1.2 and agility 0.4, magic weights intelligence 0.6 and spirit 0.2, stability 75, normal attack Physical) with effective strength 100, agility 50, intelligence 20 and spirit 30 and equipment physical attack 50
- **WHEN** its damage is computed
- **THEN** the physical maximum is 210 (140 × 1.5) and the minimum 158, and the magic maximum is 18 (12 + 6) and the minimum 14

#### Scenario: Strength does not raise magic damage

- **GIVEN** the 戰士 of the example above with its effective strength raised from 100 to 200
- **WHEN** its damage is computed
- **THEN** the physical maximum is 390 and the magic maximum is still 18

#### Scenario: A job that strikes with both sides

##### Example: 元素劍士 without equipment

- **GIVEN** a 元素劍士 (physical weights strength 1.0 and agility 0.2, magic weights intelligence 1.0 and spirit 0.2, stability 70) with effective strength 100, agility 50, intelligence 80 and spirit 50 and no equipment
- **WHEN** its damage is computed
- **THEN** the physical maximum is 110 and minimum 77, and the magic maximum is 90 and minimum 63

#### Scenario: A stat can count toward both sides

##### Example: 騎士 without equipment

- **GIVEN** a 騎士 (physical weights strength 1.1 and spirit 0.3, magic weights spirit 0.6 and intelligence 0.3, stability 85) with effective strength 100, spirit 50 and intelligence 20 and no equipment
- **WHEN** its damage is computed
- **THEN** the physical maximum is 125 and minimum 106, and the magic maximum is 36 and minimum 31

#### Scenario: A side without weights

- **GIVEN** a job with physical weight strength 1, every magic weight 0 and normal attack Physical
- **WHEN** a character of that job is computed
- **THEN** it has no magic damage and its stat breakdown reports null for magic damage

### Requirement: Hit compares a hit value with an evasion value

A physical part SHALL roll its hit; a magic part SHALL always hit. The hit chance of a physical part SHALL be computed from the attacker's hit rating (the hit value) and the defender's evasion rating (the evasion value), in two straight segments that meet at 70% when the two values are equal:

- when the hit value is at least the evasion value: 70% + 30% × (hit value ÷ evasion value − 1), which reaches 100% when the hit value is twice the evasion value;
- when the hit value is lower than the evasion value: 70% − 20% × (evasion value ÷ hit value − 1), which reaches 10% when the evasion value is four times the hit value;
- when the hit value is 0 and the evasion value is greater than 0: 10%;
- when the evasion value is 0 and the hit value is greater than 0: 100%;
- when both are 0: 70%.

The chance of the list above SHALL first be limited to 10% through 100%. The percentage points that skills add to the attacker's hit rate SHALL then be added and those that skills add to the defender's evasion subtracted, in every case of the list, and the total SHALL again be limited to 10% through 100%. The chance SHALL NOT be rounded. Hit-rate and evasion changes from skills SHALL NOT affect magic parts.

#### Scenario: Hit chance by ratio

##### Example: hit chance table

| Hit value | Evasion value | Skill points | Hit chance |
| --- | --- | --- | --- |
| 100 | 2000 | 0 | 10% |
| 100 | 400 | 0 | 10% |
| 100 | 300 | 0 | 30% |
| 100 | 200 | 0 | 50% |
| 100 | 150 | 0 | 60% |
| 100 | 100 | 0 | 70% |
| 125 | 100 | 0 | 77.5% |
| 150 | 100 | 0 | 85% |
| 200 | 100 | 0 | 100% |
| 300 | 100 | 0 | 100% |
| 100 | 100 | −40 | 30% |
| 100 | 100 | −90 | 10% |
| 100 | 2000 | 30 | 40% |
| 300 | 100 | −20 | 80% |
| 0 | 100 | 0 | 10% |
| 100 | 0 | 0 | 100% |
| 0 | 0 | 0 | 70% |

- **WHEN** a physical part is rolled with the values of a row
- **THEN** its hit chance is as in the row, to one decimal place

#### Scenario: A magic part always hits

- **GIVEN** a 術士 with spirit 1 striking a monster whose evasion value is 100000
- **WHEN** the magic part is resolved
- **THEN** it hits and no hit roll is made

#### Scenario: A mixed strike can hit with one part only

- **GIVEN** a 元素劍士 whose physical part misses
- **WHEN** the strike is resolved
- **THEN** the target loses only the magic part's damage and the strike reports one missed part and one hit part

### Requirement: Skill effects apply to the new battle values

Skill content SHALL name battle values as `PhysicalDamage`, `MagicDamage`, `PhysicalArmor`, `MagicArmor`, `PhysicalCriticalDamage` and `MagicCriticalDamage`; loading SHALL fail when a skill uses `Attack`, `MagicAttack`, `Defense`, `MagicDefense`, `PhysicalCriticalCap` or `MagicCriticalCap`. Effects SHALL apply as follows:

| Effect | Applies to |
| --- | --- |
| `PhysicalDamage` / `MagicDamage` percent | multiplies that part's maximum and minimum |
| `PhysicalDamage` / `MagicDamage` amount or scaling | adds to that part's maximum; the minimum is the new maximum × stability |
| `PhysicalArmor` / `MagicArmor` | changes that armor |
| `HitRating`, `EvasionRating`, `PhysicalCriticalRating`, `MagicCriticalRating`, `PhysicalCriticalResistanceRating`, `MagicCriticalResistanceRating`, `MagicResistanceRating`, `StatusResistanceRating` | changes that battle rating only (see "Skills change battle ratings, not base stats" in the `combat-stat-weights` capability); a base stat cannot be named |
| `HitRate` / `Evasion` | percentage points on the hit chance of the physical part only |
| `PhysicalCriticalChance` / `MagicCriticalChance` | percentage points on that part's critical chance |
| `PhysicalCriticalDamage` / `MagicCriticalDamage` | percentage points on that part's critical damage |
| bonus damage `Physical` / `Magic` | added to that part's damage before armor, only when the part hits |
| bonus damage `Any` | split between the parts in proportion to the sum of the attacker's job's physical weights and the sum of its magic weights; a monster gives all of it to the part it strikes with |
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

- **GIVEN** a job with physical weights strength 0.3 and magic weights spirit 0.5 and intelligence 0.2 and normal attack Both, and a character of that job with a bonus damage of 100 of kind `Any`, both parts hitting
- **WHEN** it strikes
- **THEN** 30 is added to the physical part and 70 to the magic part before armor

#### Scenario: Old value names are rejected

- **WHEN** a skill effect uses stat `attack` or `PhysicalCriticalCap`
- **THEN** loading throws a `GameContentException` that names the skill

#### Scenario: Official skills keep their numbers

- **WHEN** the official skills are loaded after the rename
- **THEN** every effect has the same target, numbers and rounds as before, with only the value names changed, except that 假死 has no stat adjustment on its stun chance

### Requirement: Attack events carry one entry per part

An attack event in the game API SHALL carry `parts`, a list of one or two entries, each with `kind` (`Physical` or `Magic`, the side the part is judged on), `damageType` (`Physical`, `Magic` or `True`), `hit`, `critical`, `resisted` and `damage` (after armor, magic resistance and reductions, 0 when missed), together with the total `damage`, `targetHealthPointsAfter` and `targetManaPointsLoss`. `targetManaPointsLoss` SHALL be the part of that hit's damage that was taken from the target's SP instead of its HP (`DamageToSkillPoints`, capability `skill-effects`, 「Taking a share of damage from SP」), 0 when there is none; when it is above 0, the `damage` of the parts and the total `damage` SHALL be the share taken from HP, the SP share having been taken off the part of damage type `Magic` first, then off the other part. A part of a normal attack SHALL have a `damageType` equal to its `kind`; a hit of a skill's strike SHALL have the strike's damage type. The event SHALL NOT carry `kind`, `hit` or `critical` of its own. A stunned attacker's event SHALL have an empty `parts` list. Each hit of a multi-hit and each hit of a skill's strike SHALL be its own event.

#### Scenario: A mixed strike

- **GIVEN** a 元素劍士 whose physical part hits for 20 and whose magic part is a critical for 90
- **WHEN** the strike is reported
- **THEN** the event has `parts` `[{"kind":"Physical","damageType":"Physical","hit":true,"critical":false,"resisted":false,"damage":20},{"kind":"Magic","damageType":"Magic","hit":true,"critical":true,"resisted":false,"damage":90}]` and `damage` 110

#### Scenario: A physical job's strike

- **WHEN** a 戰士 strikes
- **THEN** the event's `parts` has one entry of kind `Physical`

#### Scenario: A skill's strike dealt as true damage

- **GIVEN** a strike of `PhysicalDamage` with damage type `True` that hits for 300
- **WHEN** the hit is reported
- **THEN** the event has `parts` `[{"kind":"Physical","damageType":"True","hit":true,"critical":false,"resisted":false,"damage":300}]`

### Requirement: A normal attack strikes with the sides the job names

A character's normal attack — an action with no activated attack skill, or with an activated attack skill that has no strike — SHALL strike with a physical part when its job's normal attack is `Physical`, a magic part when it is `Magic`, and both parts when it is `Both`. A side the normal attack does not name SHALL NOT be struck even though the character has damage of that kind. A monster's normal attack SHALL keep choosing one part by the existing rule.

#### Scenario: A physical job with magic damage strikes once

- **GIVEN** a 戰士 with physical damage 158 to 210 and magic damage 14 to 18
- **WHEN** it makes a normal attack
- **THEN** the attack has one physical part and no magic part

#### Scenario: A job whose normal attack is Both

- **WHEN** a 元素劍士 makes a normal attack
- **THEN** the attack has a physical part and a magic part

#### Scenario: Jobs that used to strike with both sides

- **WHEN** a 格鬥家, a 馴獸師 and a 吟遊詩人 each make a normal attack
- **THEN** the 格鬥家 and the 馴獸師 strike with one physical part and the 吟遊詩人 with one magic part

#### Scenario: The weaker side still feeds skills

- **GIVEN** a 戰士 with magic damage 14 to 18 under a `BonusDamage` effect of kind `Physical` scaled by `MagicDamage` at ratio 1
- **WHEN** it makes a normal attack that hits
- **THEN** 18 is added to the physical part before armor
