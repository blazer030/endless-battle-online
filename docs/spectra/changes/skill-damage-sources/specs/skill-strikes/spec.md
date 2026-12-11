## Purpose

Attack skills can carry a strike of their own: which value it is computed from, how hard and how often it hits, and what type of damage it deals. This capability defines the content shape, the load checks, how such a strike is resolved in battle and how it is described to the player.

## ADDED Requirements

### Requirement: Attack skill levels can define a strike

A skill level in the content SHALL accept an optional `strike` object with `source` (`PhysicalDamage`, `MagicDamage`, `Strength`, `Intelligence`, `Agility` or `Spirit`), `percent` (a number greater than 0 and at most 10000, decimals allowed), `hits` (an integer from 1 to 20), `damageType` (`Physical`, `Magic` or `True`) and `judgedAs` (`Physical` or `Magic`). The judged side of a strike SHALL be the side of its source when the source is `PhysicalDamage` (physical) or `MagicDamage` (magic), and `judgedAs` when the source is a base stat. A skill without `strike` SHALL behave as before this capability existed. The official skill content SHALL NOT define a strike on any skill.

#### Scenario: A strike is loaded with its values

- **WHEN** the content has an attack skill whose level 1 has `"strike": { "source": "PhysicalDamage", "percent": 150, "hits": 1, "damageType": "True" }`
- **THEN** the loaded level has a strike computed from physical damage at 150%, one hit, true damage, judged as physical

#### Scenario: A stat source names its judged side

- **WHEN** the content has an attack skill whose level 1 has `"strike": { "source": "Spirit", "percent": 200, "hits": 2, "damageType": "Magic", "judgedAs": "Magic" }`
- **THEN** the loaded level has a strike computed from spirit at 200%, two hits, magic damage, judged as magic

#### Scenario: The official skills have no strike

- **WHEN** the official content is loaded
- **THEN** no level of any skill has a strike

### Requirement: Strike settings are checked at load

Content loading SHALL fail with a `GameContentException` that names the skill and the level when a `strike` is on a skill whose role is not `Attack`, when some levels of a skill have a `strike` and others do not, when `source`, `damageType` or `judgedAs` is not one of the allowed values, when `percent` is not greater than 0 or is greater than 10000, when `hits` is not an integer from 1 to 20, when the source is a base stat and `judgedAs` is missing, when the source is `PhysicalDamage` or `MagicDamage` and `judgedAs` is present, or when the same level also has a `MultiHit` effect.

#### Scenario: Rejected strikes

##### Example: each line is a separate content file

| Strike or skill | Loading |
| --- | --- |
| a `Support` skill with a strike | fails, names the skill |
| level 1 has a strike, level 2 has none | fails, names the skill |
| `"source": "Luck"` | fails, names the skill and level |
| `"percent": 0` | fails, names the skill and level |
| `"percent": 10001` | fails, names the skill and level |
| `"hits": 0` and `"hits": 21` | fails, names the skill and level |
| `"source": "Spirit"` without `judgedAs` | fails, names the skill and level |
| `"source": "MagicDamage"` with `"judgedAs": "Physical"` | fails, names the skill and level |
| a level with a strike and a `MultiHit` effect | fails, names the skill and level |

### Requirement: A strike replaces the normal attack of that action

When an attack skill activates and its level has a strike, the attack of that action SHALL be the strike instead of the normal attack: it SHALL make `hits` hits, each hit SHALL have exactly one part resolved on its own, and the hits SHALL stop as soon as the defender has 0 HP. Each hit SHALL be its own attack event and the hits SHALL be spread evenly within one action, as the hits of a multi-hit are. An attack skill whose level has no strike SHALL be followed by the normal attack with the skill's effects, as before. The rule SHALL be the same for the player, for monsters and for skills carried by weapons. A hit of a monster's strike SHALL be subject to the pet's guard as a hit of its normal attack is.

#### Scenario: A strike of three hits

- **GIVEN** a player whose first attack skill has a strike with 3 hits and activates, against a monster that survives all of them
- **WHEN** the player acts
- **THEN** the round has the skill event followed by three attack events of one part each, and no normal attack is made in that action

#### Scenario: The hits stop when the defender falls

- **GIVEN** a strike of 3 hits whose first hit brings the monster to 0 HP
- **WHEN** the player acts
- **THEN** one attack event is recorded and the battle ends

#### Scenario: An attack skill without a strike keeps the normal attack

- **GIVEN** a 舞者 whose attack skill has a `BonusDamage` effect and no strike
- **WHEN** the skill activates
- **THEN** the action is a normal attack with a physical part and a magic part and the bonus damage added

#### Scenario: A monster's strike

- **GIVEN** a monster whose attack skill has a strike of 2 hits computed from magic damage
- **WHEN** the skill activates on the monster's action
- **THEN** the monster makes two hits of one part each and makes no normal attack in that action

### Requirement: A strike's damage is computed from its source

For a source of `PhysicalDamage` or `MagicDamage`, the minimum and the maximum of a hit SHALL be the caster's current minimum and maximum of that damage (with every effect in force on the caster, including the activated skill's own effects on the caster) each multiplied by `percent` ÷ 100 and rounded half away from zero; when the caster has no damage of that kind (multiplier 0) both SHALL be 0. For a base stat source, the maximum SHALL be the caster's value of that stat in battle × `percent` ÷ 100, rounded half away from zero, and the minimum SHALL be the maximum × the caster's stability, rounded half away from zero; effects that change physical or magic damage SHALL NOT change it. A hit that is not critical SHALL be rolled uniformly between the minimum and the maximum, inclusive. A critical hit SHALL NOT be rolled: it SHALL be the maximum × the critical damage of the judged side, rounded half away from zero. `BonusDamage` effects in force on the caster SHALL be added before defense when their attack kind is the judged side or `Any`; an `Any` bonus SHALL be added whole.

#### Scenario: Physical damage at 150%

##### Example: 戰士

- **GIVEN** a caster with physical damage 158 to 210 and a strike of `PhysicalDamage` at 150%
- **WHEN** a hit is not critical
- **THEN** it is rolled between 237 and 315
- **AND** a critical hit with physical critical damage 150% is 473 before defense

#### Scenario: A support buff applies to its own side only

- **GIVEN** a caster with physical damage 158 to 210, magic damage 53 to 70 and a support effect in force that raises physical damage by 20%
- **WHEN** it makes a strike of `MagicDamage` at 100%
- **THEN** the hit is rolled between 53 and 70

#### Scenario: A stat source

##### Example: spirit at 200%

- **GIVEN** a caster with spirit 80 and stability 70, under an effect that raises magic damage by 30%, and a strike of `Spirit` at 200%
- **WHEN** a hit is not critical
- **THEN** it is rolled between 112 and 160

#### Scenario: A source the caster has no damage for

- **GIVEN** a caster whose job has magic multiplier 0 and a strike of `MagicDamage` at 150% of type `Magic`
- **WHEN** a hit lands
- **THEN** the defender loses 1 HP

### Requirement: Hit and critical follow the judged side

A hit judged as physical SHALL be checked for hit with the caster's hit rating against the defender's evasion rating (with the hit percentage points of skills, as a physical part of a normal attack is), and for a critical with the caster's physical critical rating against the defender's physical critical resistance, using physical critical damage. A hit judged as magic SHALL always hit and SHALL be checked for a critical with the magic critical rating against the magic critical resistance, using magic critical damage. The damage type SHALL NOT change these checks. A skill with the `AfterHit` timing SHALL trigger after a hit judged as physical lands, whatever its damage type, and SHALL NOT trigger after a hit judged as magic.

#### Scenario: A physical-judged true strike can miss

- **GIVEN** a strike of `PhysicalDamage` with damage type `True` and a hit roll that fails
- **WHEN** the hit is resolved
- **THEN** the part is reported as missed with damage 0

#### Scenario: A magic-judged physical strike always hits

- **GIVEN** a strike of `MagicDamage` with damage type `Physical` against a defender with evasion rating 100000
- **WHEN** the hit is resolved
- **THEN** no hit roll is made, the part hits and its critical check uses the magic critical rating

#### Scenario: A stat source follows judgedAs

- **GIVEN** a strike of `Agility` with `judgedAs` `Physical`
- **WHEN** the hit is resolved
- **THEN** a hit roll is made and the critical check uses the physical critical rating

### Requirement: Defense follows the damage type

A hit that lands SHALL be multiplied by the element multiplier as a part of a normal attack is, whatever its damage type. A hit of damage type `Physical` SHALL then be reduced by the defender's physical armor (less the caster's armor penetration) and by the defender's damage-reduction effects against physical damage, and SHALL NOT be checked for magic resistance. A hit of damage type `Magic` SHALL be reduced by the defender's magic armor (less the caster's armor penetration), SHALL be checked for magic resistance and halved when it triggers, and SHALL be reduced by the defender's damage-reduction effects against magic damage. A hit of damage type `True` SHALL NOT be changed by armor, magic resistance or damage-reduction effects. A hit that lands SHALL deal at least 1.

#### Scenario: Physical damage dealt as true damage

##### Example: against heavy armor

- **GIVEN** a strike of `PhysicalDamage` at 150% with damage type `True` that rolls 300, no element advantage, against a defender with physical armor 100000 and a 50% reduction of physical damage in force
- **WHEN** the hit lands
- **THEN** the defender loses 300 HP

#### Scenario: Physical damage dealt as magic damage

- **GIVEN** a strike of `PhysicalDamage` with damage type `Magic` against a defender with physical armor 100000 and magic armor 0
- **WHEN** the hit lands
- **THEN** the damage is not reduced by armor, a magic resistance check is made, and the hit is halved when the check triggers

#### Scenario: Magic damage dealt as physical damage

- **GIVEN** a strike of `MagicDamage` with damage type `Physical` against a defender with magic resistance rating 100000
- **WHEN** the hit lands
- **THEN** it is reduced by physical armor and no magic resistance check is made

### Requirement: Effect text describes the strike

The effect summary of a level with a strike SHALL list, before its other effects, one line describing the strike: `造成 <percent>% <source name>` when the damage type is the side of a damage source, `造成 <percent>% <source name>的<type name>` when a damage source is dealt as another type, and `造成<stat name> <percent>% 的<type name>` for a base stat source, where the source names are `物理傷害` and `魔法傷害`, the stat names are `力量`, `智力`, `敏捷` and `精神`, and the type names are `物理傷害`, `魔法傷害` and `真實傷害`. With more than one hit the line SHALL begin `造成 <hits> 次 ` instead of `造成 `. The judged side SHALL NOT be written. Percentages SHALL be written without trailing zeros.

#### Scenario: Strike lines

##### Example: one line per strike

| Strike | Line |
| --- | --- |
| `PhysicalDamage`, 150%, 1 hit, `Physical` | `造成 150% 物理傷害` |
| `PhysicalDamage`, 150%, 1 hit, `True` | `造成 150% 物理傷害的真實傷害` |
| `MagicDamage`, 150%, 1 hit, `Physical` | `造成 150% 魔法傷害的物理傷害` |
| `Spirit`, 200%, 1 hit, `Magic`, judged as magic | `造成精神 200% 的魔法傷害` |
| `PhysicalDamage`, 80%, 3 hits, `Physical` | `造成 3 次 80% 物理傷害` |

### Requirement: A level with a strike needs no effect

A skill level that has a `strike` SHALL be valid with an empty `effects` list; the rule that every level has at least one effect SHALL apply only to levels without a `strike`. The rule that a skill whose effects are all restores does not activate while the resources it restores are full SHALL NOT apply to a level that has a `strike`: such a level SHALL activate under its other conditions and deliver its strike. The effect summary of a level with a `strike` and no effects SHALL be the strike line alone. The same rules SHALL apply to monster skills and to the admin draft checks.

#### Scenario: A level with only a strike loads and strikes

- **WHEN** an Attack skill whose every level has a `strike` and an empty `effects` list is loaded, and its conditions hold in battle
- **THEN** content loading succeeds, and the action delivers the strike with no normal attack

##### Example: strike only

- **GIVEN** an Attack skill whose level 1 has `strike` { source PhysicalDamage, percent 150, hits 1, damageType True } and `effects` []
- **WHEN** it activates for an attacker at full HP and SP
- **THEN** the action has one attack event with one part of damageType True, and the level's effect summary is `造成 150% 物理傷害的真實傷害`

#### Scenario: A strike with a restore still strikes at full health

- **WHEN** a level has a `strike` and one effect that restores HP, and the caster's HP is full
- **THEN** the skill activates and the strike is delivered

#### Scenario: A level without a strike still needs an effect

- **WHEN** a skill level has neither a `strike` nor any effect
- **THEN** content loading fails with a `GameContentException` that names the skill and the level
