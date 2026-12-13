## ADDED Requirements

### Requirement: Ignoring armor as a standing effect

An always-on level SHALL accept the effect `ArmorIgnore` with `percent` (greater than 0, at most 100). Every hit of the caster — normal attack or skill strike, physical or magic — SHALL ignore that percent of the defender's armor of the hit's damage type, computed as the strike adjustment `IgnoreArmor` is; when the hit also has an `IgnoreArmor` adjustment the two percents SHALL add up, to at most 100. True damage SHALL NOT be affected. The effect MAY have `stacking` with `trigger` `AttackHit` and `maximum` (at least 1): its value SHALL then be `percent` × the current layers, which start at 0 in every battle, go up by one after each hit of the caster that lands, stop at `maximum`, and last until the battle ends. The hit that adds a layer SHALL be computed with the layers before it. Damage over time, reflected damage and a pet's hits SHALL NOT add layers. Loading SHALL fail, naming the skill and the level, for an `ArmorIgnore` on a level that is not always-on, a `percent` out of range, a `maximum` below 1, or `percent` × `maximum` above 100.

#### Scenario: A share of the armor is ignored

- **GIVEN** a caster with an always-on `ArmorIgnore` 25 and a defender with physical armor 80
- **WHEN** a physical hit of the caster is resolved
- **THEN** the hit is reduced by armor 60

#### Scenario: Adds to the strike adjustment

- **GIVEN** the same caster using a strike with `IgnoreArmor` 30
- **WHEN** the hit is resolved against physical armor 80
- **THEN** the hit is reduced by armor 36 (55% ignored)

#### Scenario: Layers

##### Example: `ArmorIgnore` 2 with stacking, maximum 5

| Hits landed before this one | Ignored by this effect |
| --- | --- |
| 0 | 0% |
| 1 | 2% |
| 5 | 10% |
| 8 | 10% |

- **WHEN** a hit is resolved after the number of landed hits of a row
- **THEN** the effect ignores the share of the row
- **AND** a miss adds no layer, and a new battle starts again at 0

### Requirement: Reducing cooldowns when a normal attack lands

An effect SHALL accept the kind `ReduceCooldown` with `role` (`Attack` or `Support`) and `amount` (at least 1): when it comes into force, the remaining cooldown of each equipped active skill of the caster with that role SHALL go down by `amount`, not below 0. The effect field `trigger` SHALL accept `NormalAttackHit` on an always-on level: the effect SHALL come into force each time a normal attack of the caster lands, where a normal attack is what the timing `AfterNormalAttackHit` counts as one, and a normal attack with a physical and a magic part SHALL count once when either part lands. Each time it comes into force a skill event of the skill with `triggered` true SHALL be recorded. While the caster is silenced the effect SHALL NOT come into force and no skill event SHALL be recorded. Loading SHALL fail, naming the skill and the level, for an `amount` below 1, an unknown `role`, or `NormalAttackHit` on a level that is not always-on.

#### Scenario: Only the named role

- **GIVEN** a caster with an always-on `ReduceCooldown` `Attack` 1 on `NormalAttackHit`, an attack skill with 3 actions of cooldown left and a support skill with 3 left
- **WHEN** a normal attack of the caster lands
- **THEN** after the action the attack skill has 1 left and the support skill 2

#### Scenario: What does not count

- **WHEN** the caster's normal attack misses, a hit of an attack skill lands, or a follow-up hit of a skill of timing `AfterNormalAttackHit` lands
- **THEN** the effect does not come into force

#### Scenario: Silenced caster

- **GIVEN** a caster with an always-on `ReduceCooldown` `Attack` 1 on `NormalAttackHit` who is silenced, and an attack skill with 3 actions of cooldown left
- **WHEN** a normal attack of the caster lands
- **THEN** after the action the attack skill has 2 left and no skill event of the always-on skill is recorded

#### Scenario: Not below zero

- **GIVEN** an attack skill with no cooldown left
- **WHEN** the effect comes into force
- **THEN** the skill's cooldown stays 0

### Requirement: Lasting effects can be extended by attack skill hits

An effect with `rounds` of at least 1 SHALL accept `extension` with `trigger` `AttackSkillHit`, `rounds` (at least 1) and `maximum` (at least 1). While the effect is in force, each hit of a strike of an attack skill of the caster that lands SHALL add `rounds` to the effect's remaining rounds, until the rounds added since the activation reach `maximum`. Normal attacks, follow-up hits and a pet's hits SHALL NOT extend. The rule that a skill cannot activate again while it is lasting SHALL use the extended rounds. Loading SHALL fail, naming the skill and the level, for an `extension` on an effect without rounds or with `rounds` or `maximum` below 1.

#### Scenario: Extended up to the maximum

##### Example: an effect of 4 rounds with extension 1 round, maximum 2

| Attack skill hits landed while in force | Rounds added |
| --- | --- |
| 0 | 0 |
| 1 | 1 |
| 2 | 2 |
| 5 | 2 |

- **WHEN** the caster lands the hits of a row
- **THEN** the effect lasts 4 rounds plus the rounds of the row

#### Scenario: A normal attack does not extend

- **WHEN** a normal attack of the caster lands while the effect is in force
- **THEN** the remaining rounds are unchanged

### Requirement: The swordsman parts work for both sides

`ArmorIgnore` with or without `stacking`, `ReduceCooldown`, the trigger `NormalAttackHit`, `extension` and a strike entry's `when` SHALL behave the same for a monster's skill as for a character's.

#### Scenario: A monster ignores armor

- **GIVEN** a monster whose skill is an always-on `ArmorIgnore` 25 and a character with physical armor 80
- **WHEN** the monster's physical hit is resolved
- **THEN** the hit is reduced by armor 60

### Requirement: Effect text describes the swordsman parts

The effect text generated for a skill level SHALL describe the parts with the wording of the table, joined to the rest of the text by the existing rules.

#### Scenario: The parts are written out

##### Example: wording

| Part | Text |
| --- | --- |
| `ArmorIgnore` 25 | `攻擊無視 25% 護甲` |
| `ArmorIgnore` 2 with `stacking` maximum 5 | `每次攻擊命中 再無視 2% 護甲（最多 5 層）` |
| `ReduceCooldown` `Attack` 1 with `trigger` `NormalAttackHit` | `普通攻擊命中後 攻擊技能冷卻 -1` |
| `StatChange` caster `PhysicalDamage` +40 for 4 rounds with `extension` 1, maximum 2 | `自己物理傷害 +40%，4 回合（攻擊技能命中時 +1 回合，最多 +2）` |

- **WHEN** the text is generated for a level with the part of a row
- **THEN** the text contains the text of the row

### Requirement: The swordsman parts are refused where they are not supported

Loading the content, and checking a draft, SHALL refuse a skill when any of these holds: a `ReduceCooldown` effect has no `trigger` `NormalAttackHit`; an effect of another kind has the trigger `NormalAttackHit`; a `ReduceCooldown` effect or an effect with `extension` is among a strike's after-hit effects (`onHit`); an effect has `extension` together with a `when` or a `trigger`; an `ArmorIgnore` effect has `rounds`.

#### Scenario: Unsupported placements are refused

- **WHEN** the content is loaded with a skill that breaks one of the rules
- **THEN** loading is refused

##### Example: refused skills

| Skill level contains | Result |
| --- | --- |
| `ReduceCooldown` without `trigger` | refused |
| `StatChange` with `trigger` `NormalAttackHit` | refused |
| a strike whose `onHit` holds a `ReduceCooldown` | refused |
| a strike whose `onHit` holds an effect with `extension` | refused |
| an effect with `extension` and `when` `AllStrikesHit` | refused |
| `ArmorIgnore` with `rounds` 0 | refused |
| `ReduceCooldown` with `trigger` `NormalAttackHit` on an always-on level | loads |
