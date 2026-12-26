## MODIFIED Requirements

### Requirement: Jobs define how damage is built

Every job in the content SHALL define, inside its `damage` settings, `physicalWeights` and `magicWeights` — each a set of weights for the four base stats (a stat not listed has weight 0, decimals allowed) — a stability from 1 to 100 and a normal attack (`Physical`, `Magic` or `Both`) that names the sides its normal attack strikes with. The two sets are independent of each other: either MAY name any of the four stats. The damage settings SHALL NOT have a physical multiplier, a magic multiplier or a single shared set of weights. Content loading SHALL fail, naming the job, when the damage settings are missing, when a weight is negative, when every weight of both sets is 0, when the stability is outside 1 to 100, when the normal attack is missing or is not one of the three values, when the normal attack names a side whose weights are all 0, or when the settings still carry `weights`, `physicalMultiplier` or `magicMultiplier`.

For a job whose normal attack is `Both`, the weights of each set, each multiplied by that job's average growth per level of its stat and summed over both sets, SHALL NOT exceed the highest such sum that a job of the same tier whose normal attack is one side has over its own stronger set.

#### Scenario: A job without damage settings is rejected

- **WHEN** the content has a job with no damage settings, or with every weight of both sets 0, or with a weight of −0.1, or with stability 0, or with a `physicalMultiplier`
- **THEN** loading throws a `GameContentException` that names the job

#### Scenario: A job with an invalid normal attack is rejected

- **WHEN** the content has a job with no normal attack, or with normal attack `Ranged`, or with every magic weight 0 and normal attack `Both`
- **THEN** loading throws a `GameContentException` that names the job

### Requirement: Battle values and item bonuses use the new names in the APIs

A character's `stats` in the game API SHALL contain `strength`, `intelligence`, `agility`, `spirit`, `physicalDamage`, `magicDamage`, `physicalArmor`, `magicArmor`, `hit`, `evasion`, `physicalCritical`, `magicCritical`, `physicalCriticalResistance`, `magicCriticalResistance`, `magicResistance`, `statusResistance`, `maxHealthPoints` and `maxManaPoints`, where the two damage values are the maximums and the eight ratings include equipment, and SHALL NOT contain `attack`, `magicAttack`, `defense` or `magicDefense`. Item bonuses, refine ranges and stone values in the game API and item records in the admin API SHALL use `physicalAttack`, `magicAttack`, `physicalArmor`, `magicArmor` and `armorPenetration`, SHALL carry the eight battle ratings under the names `hit`, `evasion`, `physicalCritical`, `magicCritical`, `physicalCriticalResistance`, `magicCriticalResistance`, `magicResistance` and `statusResistance`, and SHALL NOT use `attack`, `defense` or `magicDefense`. Item content MAY give the eight ratings in `bonus`, in a fixed stone's values, in a random stone's values and in a refine stone's ranges, checked like the other bonus values (not negative, minimum not above maximum; a refine stone that gives only rating ranges is valid). Stored refine and stone data written before this change SHALL still be read. `GET /api/inventory` SHALL carry `jobDamage` with the current job's `weights` (`strength`, `intelligence`, `agility`, `spirit`), `physicalMultiplier` and `magicMultiplier`, and `combatWeights` with the current job's combat weights (see the `combat-stat-weights` capability), so that the bag screen can preview battle values; it SHALL NOT carry `ratingPerStat`.

#### Scenario: Inventory carries the job's damage settings

- **WHEN** a 戰士 requests `GET /api/inventory`
- **THEN** `jobDamage` is `{"weights":{"strength":1.2,"intelligence":0,"agility":0.4,"spirit":0},"physicalMultiplier":1,"magicMultiplier":0}`

#### Scenario: A new character's stats

##### Example: a new character

- **GIVEN** a character with no equipment (strength 15, the other stats 10) whose job has no bonuses, damage weights strength 1.2 and agility 0.4 with physical multiplier 1 and magic multiplier 0, hit weights strength 0.3 and agility 0.7, agility 1 for evasion, physical critical and physical critical resistance, spirit 1 for the other four ratings, `physicalArmor` strength 0.2 and `magicArmor` spirit 0.1
- **WHEN** the client requests `GET /api/characters/me`
- **THEN** `stats.physicalDamage` is 22, `stats.magicDamage` is 0, `stats.physicalArmor` is 3, `stats.magicArmor` is 1, `stats.hit` is 12 (4.5 + 7 = 11.5) and each of the other seven ratings in `stats` is 10

#### Scenario: An equipped rating bonus reaches the stats

- **GIVEN** a character with adjusted agility 10 whose job's physical critical weight is agility 1, wearing an item whose bonus has `physicalCritical` 40
- **WHEN** the client requests `GET /api/characters/me` and `GET /api/inventory`
- **THEN** `stats.physicalCritical` is 50 and the item's `bonus.physicalCritical` is 40

#### Scenario: Item bonuses use the new names

- **WHEN** a signed-in client requests `GET /api/inventory` holding a weapon whose content bonus is 8 attack and an armor whose content bonus is 3 defense and 1 magic defense
- **THEN** the weapon's `bonus` has `physicalAttack` 8, the armor's `bonus` has `physicalArmor` 3 and `magicArmor` 1, and neither has `attack`, `defense` or `magicDefense`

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
