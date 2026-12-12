## MODIFIED Requirements

### Requirement: Attack skill levels can define a strike

A skill level in the content SHALL accept an optional `strikes` list of one or more entries, resolved in the order they are written. Each entry SHALL have `source` (`PhysicalDamage`, `MagicDamage`, `BothDamage`, `NormalAttack`, `Strength`, `Intelligence`, `Agility` or `Spirit`), `percent` (a number greater than 0 and at most 10000, decimals allowed), `damageType` (`Physical`, `Magic` or `True`), `judgedAs` (`Physical` or `Magic`) and an optional `hits` (an integer of 1 or more; 1 when omitted). The hits of a level SHALL be the sum of the hits of its entries and SHALL be at most 20. The judged side of an entry SHALL be the side of its source when the source is `PhysicalDamage` (physical) or `MagicDamage` (magic), and `judgedAs` when the source is a base stat. An entry whose source is `NormalAttack` SHALL have neither `damageType` nor `judgedAs`: its damage type and judged side SHALL be those of the caster's normal attack. An entry whose source is `BothDamage` SHALL have `physicalPercent` and `magicPercent` (each a number greater than 0 and at most 10000, decimals allowed) instead of `percent`, and neither `damageType` nor `judgedAs`: each of its hits SHALL have a physical part and a magic part. An entry of any other source SHALL have neither `physicalPercent` nor `magicPercent`. A level without `strikes` SHALL behave as before this capability existed. The skills imported from the original game SHALL NOT define strikes; the skills of the `tier-one-job-skills` capability MAY.

#### Scenario: A single strike is loaded with its values

- **WHEN** the content has an attack skill whose level 1 has `"strikes": [{ "source": "PhysicalDamage", "percent": 150, "damageType": "True" }]`
- **THEN** the loaded level has one entry computed from physical damage at 150%, one hit, true damage, judged as physical

#### Scenario: A stat source names its judged side

- **WHEN** the content has an attack skill whose level 1 has `"strikes": [{ "source": "Spirit", "percent": 200, "hits": 2, "damageType": "Magic", "judgedAs": "Magic" }]`
- **THEN** the loaded level has one entry computed from spirit at 200%, two hits, magic damage, judged as magic

#### Scenario: Entries keep their order and their own values

- **WHEN** the content has an attack skill whose level 1 has `"strikes": [{ "source": "PhysicalDamage", "percent": 80, "hits": 2, "damageType": "Physical" }, { "source": "PhysicalDamage", "percent": 200, "damageType": "True" }]`
- **THEN** the loaded level has two entries in that order, the first with two hits at 80% of physical type and the second with one hit at 200% of true type, three hits in all

#### Scenario: A normal-attack source is loaded without a type

- **WHEN** the content has a skill of timing `AfterNormalAttackHit` whose level 1 has `"strikes": [{ "source": "NormalAttack", "percent": 20 }]`
- **THEN** the loaded level has one entry computed from the caster's normal attack at 20%, one hit

#### Scenario: Only the new skills have strikes

- **WHEN** the official content is loaded
- **THEN** the skills `skill-701`, `skill-703`, `skill-705` and `skill-708` have strikes at every level and no other skill has strikes

#### Scenario: A two-sided source is loaded with its two percentages

- **WHEN** the content has an attack skill whose level 1 has `"strikes": [{ "source": "BothDamage", "physicalPercent": 90, "magicPercent": 120 }]`
- **THEN** the loaded level has one entry of source `BothDamage` with physical percent 90 and magic percent 120, one hit

### Requirement: Strike settings are checked at load

Content loading SHALL fail with a `GameContentException` that names the skill and the level when `strikes` is on a skill whose role is not `Attack` and whose timing is not `AfterNormalAttackHit`, when a skill whose timing is `AfterNormalAttackHit` has a level without `strikes`, when some levels of a skill have `strikes` and others do not, when `strikes` is an empty list, when a level has a `strike` key (the single-object form is not accepted), when an entry's `source`, `damageType` or `judgedAs` is not one of the allowed values, when its source is not `BothDamage` and its `percent` is not greater than 0 or is greater than 10000, when its `hits` is not an integer of 1 or more, when the hits of the level add up to more than 20, when an entry's source is a base stat and `judgedAs` is missing, when its source is `PhysicalDamage` or `MagicDamage` and `judgedAs` is present, when its source is `NormalAttack` or `BothDamage` and `damageType` or `judgedAs` is present, when its source is neither `NormalAttack` nor `BothDamage` and `damageType` is missing, when its source is `BothDamage` and `percent` is present, when its source is `BothDamage` and `physicalPercent` or `magicPercent` is missing, is not greater than 0 or is greater than 10000, when its source is not `BothDamage` and `physicalPercent` or `magicPercent` is present, or when the same level also has a `MultiHit` effect. The levels of a skill MAY differ in how many entries they have.

#### Scenario: Rejected strikes

##### Example: each line is a separate content file

| Strikes or skill | Loading |
| --- | --- |
| a `Support` skill of timing `BeforeAttack` with strikes | fails, names the skill |
| a skill of timing `AfterNormalAttackHit` with a level without strikes | fails, names the skill |
| an entry with `"source": "NormalAttack"` and `"damageType": "Physical"` | fails, names the skill and level |
| level 1 has strikes, level 2 has none | fails, names the skill |
| `"strikes": []` | fails, names the skill and level |
| `"strike": { ... }` instead of `strikes` | fails, names the skill and level |
| an entry with `"source": "Luck"` | fails, names the skill and level |
| an entry with `"percent": 0` | fails, names the skill and level |
| an entry with `"percent": 10001` | fails, names the skill and level |
| an entry with `"hits": 0` | fails, names the skill and level |
| two entries with `"hits": 20` and `"hits": 1` | fails, names the skill and level |
| an entry with `"source": "Spirit"` without `judgedAs` | fails, names the skill and level |
| an entry with `"source": "MagicDamage"` and `"judgedAs": "Physical"` | fails, names the skill and level |
| a level with strikes and a `MultiHit` effect | fails, names the skill and level |

#### Scenario: Accepted strikes

##### Example: each line is a separate content file

| Strikes | Loading |
| --- | --- |
| one entry with `"hits": 20` | succeeds |
| level 1 has one entry, level 2 has three entries | succeeds |
| a `Support` skill of timing `AfterNormalAttackHit` with one entry of source `NormalAttack` at every level | succeeds |

#### Scenario: Wrong fields on a two-sided entry are rejected

##### Example: rejected two-sided entries

| Entry | Why it is rejected |
| --- | --- |
| `{ "source": "BothDamage", "physicalPercent": 90 }` | `magicPercent` is missing |
| `{ "source": "BothDamage", "physicalPercent": 0, "magicPercent": 90 }` | `physicalPercent` is not greater than 0 |
| `{ "source": "BothDamage", "percent": 90, "physicalPercent": 90, "magicPercent": 90 }` | `percent` is present |
| `{ "source": "BothDamage", "physicalPercent": 90, "magicPercent": 90, "damageType": "Physical" }` | `damageType` is present |
| `{ "source": "PhysicalDamage", "percent": 90, "magicPercent": 90, "damageType": "Physical" }` | `magicPercent` on another source |

- **WHEN** the content has an attack skill whose level 1 has the entry of a row
- **THEN** loading throws a `GameContentException` that names the skill and level 1

### Requirement: A strike replaces the normal attack of that action

When an attack skill activates and its level has strikes, the attack of that action SHALL be those strikes instead of the normal attack: the entries SHALL be resolved in order, each entry SHALL make its `hits` hits, each hit SHALL have exactly one part resolved on its own with the source, percent, damage type and judged side of its own entry (a hit of an entry whose source is `NormalAttack` or `BothDamage` SHALL instead have the parts that source defines, inside the same hit), and the hits SHALL stop as soon as the defender has 0 HP, leaving any later entries unresolved. Each hit SHALL be its own attack event and all the hits of the level SHALL be spread evenly within one action, as the hits of a multi-hit are. An attack skill whose level has no strikes SHALL be followed by the normal attack with the skill's effects, as before. The rule SHALL be the same for the player, for monsters and for skills carried by weapons. A hit of a monster's strikes SHALL be subject to the pet's guard as a hit of its normal attack is.

#### Scenario: A strike of three hits

- **GIVEN** a player whose first attack skill has one entry with 3 hits and activates, against a monster that survives all of them
- **WHEN** the player acts
- **THEN** the round has the skill event followed by three attack events of one part each, and no normal attack is made in that action

#### Scenario: Entries of different settings

##### Example: two light hits, then a true hit

- **GIVEN** a player whose attack skill has the entries { PhysicalDamage, 80%, 2 hits, Physical } and { PhysicalDamage, 200%, True }, against a monster that survives
- **WHEN** the skill activates
- **THEN** the action has three attack events in that order: the first two with a part of damageType Physical computed at 80%, the third with a part of damageType True computed at 200%

#### Scenario: The hits stop when the defender falls

- **GIVEN** strikes of two entries whose first hit brings the monster to 0 HP
- **WHEN** the player acts
- **THEN** one attack event is recorded and the battle ends

#### Scenario: An attack skill without strikes keeps the normal attack

- **GIVEN** a 舞者 whose attack skill has a `BonusDamage` effect and no strikes
- **WHEN** the skill activates
- **THEN** the action is a normal attack with a physical part and a magic part and the bonus damage added

#### Scenario: A monster's strikes

- **GIVEN** a monster whose attack skill has one entry of 2 hits computed from magic damage
- **WHEN** the skill activates on the monster's action
- **THEN** the monster makes two hits of one part each and makes no normal attack in that action

### Requirement: Adjustments change the hits of their entry

Every hit of an entry SHALL be resolved with the modifiers of that entry and SHALL NOT be changed by the modifiers of another entry. Before a hit is resolved, each modifier of its entry that has a `chance` SHALL be rolled once, in list order, and SHALL apply to this hit only when the roll succeeds; a modifier without `chance` SHALL always apply and SHALL draw no random number. The rolls SHALL be drawn before the hit roll. A modifier that applies SHALL act as follows:

- `DamageMultiplier`: the minimum and the maximum of the hit (after the entry's `percent`) SHALL each be multiplied by `percent` ÷ 100 and rounded half away from zero. Bonus damage SHALL NOT be multiplied.
- `HitRate`: `amount` SHALL be added to the percentage points of the hit chance, which SHALL still be clamped to 20–100.
- `CriticalChance`: `amount` SHALL be added to the percentage points of the critical chance, which SHALL still be limited to 100.
- `AlwaysHit`: the hit SHALL land and no hit roll SHALL be drawn.
- `AlwaysCritical`: the hit, when it lands, SHALL be critical whatever the cap and the defender's critical resistance, and no critical roll SHALL be drawn.
- `IgnoreArmor`: when the defender's armor of the kind the damage type is reduced by is greater than 0, it SHALL be multiplied by (1 − `percent` ÷ 100) and rounded half away from zero before armor penetration is subtracted; an armor of 0 or less SHALL be unchanged.

A strike list in which no entry has modifiers SHALL be resolved exactly as before this requirement existed, drawing the same random numbers.

#### Scenario: A damage multiplier scales the range

- **GIVEN** a caster with physical damage 100 to 200 and an entry `PhysicalDamage` 80% with `DamageMultiplier` 150
- **WHEN** a hit is not critical
- **THEN** it is rolled between 120 and 240

#### Scenario: A modifier with a chance is rolled per hit

- **GIVEN** an entry of 2 hits with `DamageMultiplier` 150 and `chance` 50, and rolls where the first chance roll succeeds and the second fails
- **WHEN** the two hits are resolved
- **THEN** the first hit uses the multiplied range and the second the plain range
- **AND** each hit drew its chance roll before its hit roll

#### Scenario: Hit rate points

##### Example: hit chance of a physical-judged hit

| Chance without the modifier | `HitRate` amount | Chance of the hit |
| --- | --- | --- |
| 90 | −10 | 80 |
| 90 | −100 | 20 |
| 95 | 10 | 100 |

#### Scenario: Critical chance points

##### Example: critical chance of a hit

| Chance without the modifier | `CriticalChance` amount | Chance of the hit |
| --- | --- | --- |
| 26.4 | 10 | 36.4 |
| 70 | 10 | 80 |
| 95 | 10 | 100 |
| 26.4 | −100 | 0 |

#### Scenario: Always hit and always critical draw no roll

- **GIVEN** a physical-judged entry with `AlwaysHit` and `AlwaysCritical`, against a defender the caster would hit 20% of the time
- **WHEN** a hit is resolved
- **THEN** it lands and is critical
- **AND** the random numbers drawn are those of a hit without a hit roll and without a critical roll

#### Scenario: Always critical on a hit that misses

- **GIVEN** a physical-judged entry with `AlwaysCritical` and a hit roll that fails
- **WHEN** the hit is resolved
- **THEN** it misses and deals 0

#### Scenario: Ignoring armor

##### Example: the armor the hit is reduced by

| Defender's armor of that kind | `IgnoreArmor` percent | Armor used, before penetration |
| --- | --- | --- |
| 100 | 30 | 70 |
| 100 | 100 | 0 |
| 15 | 50 | 8 |
| 0 | 50 | 0 |
| −50 | 50 | −50 |

#### Scenario: Modifiers stay on their own entry

- **GIVEN** a list of two entries, the first with `AlwaysCritical`, the second without modifiers
- **WHEN** the action is resolved
- **THEN** the hits of the first entry are critical and the hits of the second roll their critical chance as usual

#### Scenario: A list without modifiers is unchanged

- **GIVEN** the strike list `PhysicalDamage` 80% 2 hits then `PhysicalDamage` 200% `True`, with no modifiers, and a fixed sequence of random numbers
- **WHEN** the action is resolved
- **THEN** the attack events and the random numbers drawn are the same as before this requirement existed

## ADDED Requirements

### Requirement: A two-sided entry deals physical and magic damage in one hit

A hit of an entry whose source is `BothDamage` SHALL be one attack event with two parts, the physical part first and the magic part second, whatever the caster's normal attack is. The physical part's minimum and maximum before defense SHALL be the caster's physical damage minimum and maximum × `physicalPercent` ÷ 100, and the magic part's SHALL be the caster's magic damage minimum and maximum × `magicPercent` ÷ 100, each rounded half away from zero; a side the caster has no damage for SHALL be computed from 0. Everything else about the hit — the hit roll of the physical part and the magic part always landing, each part's own critical roll and critical damage, element, bonus damage, armor, magic resistance, the entry's adjustments, its `onHit` effects, the level's effects with `when`, and the skills of timing `AfterHit` and `AfterMagicHit` it tries — SHALL be as for a hit of source `NormalAttack` thrown by a caster whose normal attack strikes both sides. The `DamageMultiplier` and `DamagePerSkillPointSpent` adjustments SHALL multiply both parts. The rule SHALL be the same for the player, for monsters and for skills carried by weapons.

#### Scenario: One hit carries both parts

##### Example: a two-sided hit

- **GIVEN** a caster whose normal attack is physical only, with physical damage 100 to 200 and magic damage 50 to 100, and an attack skill whose level has `"strikes": [{ "source": "BothDamage", "physicalPercent": 90, "magicPercent": 120 }]`
- **WHEN** the skill activates and its hit lands on a defender with no armor
- **THEN** the action has one attack event with a physical part rolled from 90 to 180 and a magic part rolled from 60 to 120

#### Scenario: The physical part can miss while the magic part lands

- **WHEN** the hit roll of a two-sided hit fails
- **THEN** the physical part deals no damage, the magic part still lands and is rolled for its own critical, and the hit counts as landed for the level's effects with `when`

#### Scenario: Several hits each carry both parts

- **WHEN** an entry of source `BothDamage` has `hits` 2
- **THEN** the action has two attack events, each with a physical part and a magic part, and the hits of the level count as 2

### Requirement: Effect text describes a two-sided entry

In the line that describes the strikes of a level, the phrase of an entry whose source is `BothDamage` SHALL be `造成 <physicalPercent>% 物理傷害與 <magicPercent>% 魔法傷害`, beginning `造成 <hits> 次 ` instead of `造成 ` when the entry has more than one hit. Percentages SHALL be written without trailing zeros, and the phrase SHALL be joined with other entries as the other phrases are.

#### Scenario: Text of a two-sided entry

##### Example: two-sided phrases

| Entry | Phrase |
| --- | --- |
| `{ "source": "BothDamage", "physicalPercent": 90, "magicPercent": 120 }` | `造成 90% 物理傷害與 120% 魔法傷害` |
| `{ "source": "BothDamage", "physicalPercent": 62.5, "magicPercent": 40, "hits": 2 }` | `造成 2 次 62.5% 物理傷害與 40% 魔法傷害` |

- **WHEN** the effect summary of a level whose only entry is the entry of a row is produced
- **THEN** its strike line is the phrase of the row
