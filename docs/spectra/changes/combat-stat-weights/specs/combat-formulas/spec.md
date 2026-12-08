## MODIFIED Requirements

### Requirement: Battle values and item bonuses use the new names in the APIs

A character's `stats` in the game API SHALL contain `strength`, `intelligence`, `agility`, `spirit`, `physicalDamage`, `magicDamage`, `physicalArmor`, `magicArmor`, `hit`, `evasion`, `physicalCritical`, `magicCritical`, `physicalCriticalResistance`, `magicCriticalResistance`, `magicResistance`, `statusResistance`, `maxHealthPoints` and `maxManaPoints`, where the two damage values are the maximums and the eight ratings include equipment, and SHALL NOT contain `attack`, `magicAttack`, `defense` or `magicDefense`. Item bonuses, refine ranges and stone values in the game API and item records in the admin API SHALL use `physicalAttack`, `magicAttack`, `physicalArmor`, `magicArmor` and `armorPenetration`, SHALL carry the eight battle ratings under the names `hit`, `evasion`, `physicalCritical`, `magicCritical`, `physicalCriticalResistance`, `magicCriticalResistance`, `magicResistance` and `statusResistance`, and SHALL NOT use `attack`, `defense` or `magicDefense`. Item content MAY give the eight ratings in `bonus`, in a fixed stone's values, in a random stone's values and in a refine stone's ranges, checked like the other bonus values (not negative, minimum not above maximum; a refine stone that gives only rating ranges is valid); the official content SHALL NOT set any of them in this change. Stored refine and stone data written before this change SHALL still be read. `GET /api/inventory` SHALL carry `jobDamage` with the current job's `weights` (`strength`, `intelligence`, `agility`, `spirit`), `physicalMultiplier` and `magicMultiplier`, and `combatWeights` with the current job's combat weights (see the `combat-stat-weights` capability), so that the bag screen can preview battle values; it SHALL NOT carry `ratingPerStat`.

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

### Requirement: Monsters use the same formulas with their content values

A monster's physical and magic damage maximums SHALL be its content `physicalDamage` and `magicDamage`, its minimums SHALL be the maximums × its stability (70 when its content gives none), and its physical and magic armor SHALL be its content `physicalArmor` and `magicArmor`. Each monster strike SHALL have one part: physical when its physical maximum is at least its magic maximum, otherwise magic with 80% chance and physical with 20%. Monster content MAY give `stability` (1 to 100), `armorPenetration` (0 or more) and any of the eight battle ratings `hit`, `evasion`, `physicalCritical`, `magicCritical`, `physicalCriticalResistance`, `magicCriticalResistance`, `magicResistance` and `statusResistance` (each 0 or more); loading SHALL fail, naming the monster, when stability is out of range or armor penetration or a rating is negative.

#### Scenario: A monster without the new fields

##### Example: 水妖

- **GIVEN** monster-6 水妖 with attack 20, magic attack 25, defense 5, magic defense 12, agility 6 and spirit 12, and none of the new fields
- **WHEN** it fights
- **THEN** its physical part is 14 to 20, its magic part is 18 to 25, its physical armor is 5 and magic armor 12, its hit, evasion, physical critical and physical critical resistance ratings are 6, its magic critical, magic critical resistance, magic resistance and status resistance ratings are 12, and each strike is magic with 80% chance

#### Scenario: Out-of-range monster fields are rejected

- **WHEN** a monster has stability 0, armor penetration −1 or `magicResistance` −1
- **THEN** loading throws a `GameContentException` that names the monster

#### Scenario: Armor penetration above 100 is accepted

- **WHEN** a monster has armor penetration 300
- **THEN** the content loads and the monster's strikes subtract 300 from the defender's armor

### Requirement: Spirit gives magic resistance

A magic part that hits SHALL be checked for magic resistance by the defender. The chance SHALL be the defender's magic resistance rating ÷ (the defender's magic resistance rating + the attacker's intelligence) × 40%, where the attacker's intelligence is its adjusted intelligence as the `combat-stat-weights` capability defines the attacker's side. A resisted part's damage after armor SHALL be multiplied by 50%, rounded half away from zero and at least 1. A critical magic part SHALL be resistible. Physical parts and true damage SHALL NOT be resisted. Magic resistance SHALL apply to players and monsters alike, and SHALL be computed separately from the status resistance that reduces stun, silence and damage over time.

#### Scenario: Magic resistance chance by ratio

##### Example: magic resistance table

| Defender's magic resistance rating | Attacker's intelligence | Chance | A magic part of 200 after armor, when resisted |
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

#### Scenario: The attacker's spirit does not matter

- **GIVEN** a defender with magic resistance 100 and two attackers with intelligence 100, one with spirit 10 and one with spirit 1000
- **WHEN** each lands a magic part
- **THEN** the chance to resist is 20% against both

### Requirement: Each part of a strike is rolled between its minimum and maximum

One strike SHALL consist of a physical part, a magic part, or both, according to the attacker. For each part that hits, the damage before armor SHALL be an integer rolled uniformly from its minimum to its maximum, inclusive. On a critical hit the part SHALL NOT be rolled: its damage SHALL be its maximum × critical damage, rounded half away from zero. Critical damage SHALL be the attacker's physical or magic critical damage (see "Jobs define their critical damage" in the `combat-stat-weights` capability; 150% and 130% for a combatant without a job), plus the percentage points added or removed by skills for that part, and at least 100%. A part SHALL be checked for a critical only after it has hit.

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

---

### Requirement: Spirit resists stun, silence and damage over time

A combatant's status resistance against an opponent SHALL be its status resistance rating ÷ (its status resistance rating + the opponent's spirit) × 60%; the opponent's value SHALL be its spirit itself, not one of its battle ratings. The chance of a stun or a silence aimed at it SHALL be the effect's chance × (1 − resistance). Damage over time SHALL always apply and SHALL be multiplied by (1 − resistance), rounded half away from zero and at least 1. Resistance SHALL apply to players and monsters alike.

#### Scenario: Resistance by ratio

##### Example: resistance table

| Target's status resistance rating | Caster's spirit | Resistance | A 50% stun becomes | 100 damage over time becomes |
| --- | --- | --- | --- | --- |
| 1000 | 4000 | 12% | 44% | 88 |
| 1000 | 1000 | 30% | 35% | 70 |
| 2000 | 1000 | 40% | 30% | 60 |
| 4000 | 1000 | 48% | 26% | 52 |

- **WHEN** an effect is aimed at a target with the values of a row
- **THEN** the resistance and the results are as in the row

---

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

---

## REMOVED Requirements

### Requirement: Battle ratings come from stats with one coefficient

**Reason**: Ratings are no longer one stat multiplied by a shared coefficient; each job weighs the four base stats for every rating, and the coefficient 10 is removed.

**Migration**: The requirement "Battle ratings come from weighted stats" of the `combat-stat-weights` capability replaces it, including the rules about zero values, monsters' content ratings, and the attacker's side of the resistance checks; skills now change ratings directly instead of base stats. Combatants without a job use the default weights, which give the same chances as before.
