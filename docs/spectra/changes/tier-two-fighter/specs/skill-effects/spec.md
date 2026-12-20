## ADDED Requirements

### Requirement: Stacking a stat change on attack hits

A `StatChange` effect on the caster with `percent` (greater than 0) and `rounds` 0, in a level without conditions, SHALL accept `stacking` with `trigger` `AttackHit` and `maximum` (at least 1). Its value SHALL be `percent` × its current layers and SHALL be combined with other stat changes by the existing rules. The layers SHALL start at 0 in every battle, SHALL go up by one after each hit of the caster that lands — a normal attack, a hit of a skill's strikes or a follow-up hit; a two-sided hit lands when either part lands — and SHALL stop at `maximum`. The hit that adds a layer SHALL be computed with the layers before it. A hit of the caster's delayed strikes (capability `skill-strikes`, 「A level's strikes can be delayed」) is a hit of a skill's strikes: one that lands SHALL add a layer and one of which no part lands SHALL be a miss. A hit that lands SHALL add its layer whether its damage is taken from the defender's HP or, under `DamageToSkillPoints`, from the defender's SP. Damage over time, reflected damage, an execution and a pet's hits SHALL NOT add layers.

A `stacking`, on a `StatChange` or on an `ArmorIgnore`, SHALL accept an optional `rounds` (at least 1) and an optional `resetOnMiss` (true or false, taken as false when absent). With `rounds` N the layers SHALL stay through the N rounds that begin with the round of the caster's latest hit that landed (a hit that lands at the maximum counts too) and SHALL drop to 0 in the countdown of the round after them (step 3 of the round order, capability `battle-turn-flow`), as a lasting effect in its last round does. Delayed strikes land before that countdown, so a delayed hit of the caster thrown at the beginning of that round SHALL still be computed with the layers, and when it lands the N rounds SHALL begin again with the round of the landing. With `resetOnMiss` true the layers SHALL drop to 0 right after a hit of the caster of which no part lands, so that the next hit of the same action is computed with 0 layers; a follow-up hit of the caster of which no part lands SHALL drop them as any other hit of the caster does. An action lost to a stun, a strike entry skipped by its `when`, a magic part lowered by magic resistance and a pet's miss SHALL NOT drop the layers. A silence on the caster SHALL NOT change any of this: while the caster is silenced the layers go up, run out and drop as they do otherwise. Every effect with `stacking` SHALL keep its own layers.

#### Scenario: Layers raise the value

- **GIVEN** a caster with physical damage 100 to 100 and an always-on `StatChange` on its own `PhysicalDamage` of +5 percent with `stacking` of maximum 10

##### Example: physical damage of the next hit

| Hits landed before this one | Physical damage |
| --- | --- |
| 0 | 100 to 100 |
| 1 | 105 to 105 |
| 10 | 150 to 150 |
| 12 | 150 to 150 |

- **WHEN** a hit is resolved after the number of landed hits of a row
- **THEN** the caster's physical damage for that hit is the value of the row

#### Scenario: The layers run out after the rounds

- **GIVEN** the same effect with `stacking` `rounds` 5, a caster with 3 layers whose latest hit landed in round 2

##### Example: the caster cannot act for some rounds

| Stunned in rounds | Next hit in round | Layers for that hit |
| --- | --- | --- |
| 3 to 5 | 6 | 3 |
| 3 to 6 | 7 | 0 |

- **WHEN** the caster is stunned for the rounds of a row and then makes a hit
- **THEN** the hit is computed with the layers of the row

#### Scenario: A delayed hit lands before the layers run out

- **GIVEN** the same effect with `stacking` `rounds` 5, a caster with 3 layers whose latest hit landed in round 2, who is stunned in rounds 3 to 6, and whose delayed strikes of one hit are due in round 7

##### Example: the delayed hit of round 7

| The delayed hit | Layers for the delayed hit | Layers for the caster's hit in its action of round 7 | Layers for the caster's first hit of round 12 when no hit lands in rounds 8 to 11 |
| --- | --- | --- | --- |
| lands | 3 | 4 | 0 |
| misses, without `resetOnMiss` | 3 | 0 | 0 |

- **WHEN** the delayed hit of a row is thrown at the beginning of round 7
- **THEN** the layers are those of the row: a landing in round 7 keeps the layers through rounds 7 to 11

#### Scenario: A hit that lands keeps the layers alive

- **GIVEN** the same effect with `stacking` `rounds` 5 and a caster at the maximum of 10 layers
- **WHEN** a hit of the caster lands in every round
- **THEN** the layers stay at 10

#### Scenario: A miss drops the layers

- **GIVEN** the same effect with `resetOnMiss` true and a caster with 6 layers
- **WHEN** the first hit of a two-hit action misses and the second lands
- **THEN** the second hit is computed with 0 layers and the caster has 1 layer after the action

#### Scenario: Without the reset a miss changes nothing

- **GIVEN** the same effect without `resetOnMiss` and a caster with 6 layers
- **WHEN** a hit of the caster misses
- **THEN** the caster still has 6 layers

#### Scenario: What is a miss and what is not

##### Example: with `resetOnMiss` true and 6 layers

| What happens | Layers afterwards |
| --- | --- |
| the caster is stunned and makes no hit | 6 |
| a two-sided hit whose physical part misses and whose magic part lands | 7 |
| the first hit of an action misses and the strike entry after it, with `when` `AllPreviousStrikesHit`, is skipped | 0 (dropped by the miss; the skipped entry adds none and drops none) |
| the caster's pet misses | 6 |
| a follow-up hit of the caster, thrown by a skill of timing `AfterNormalAttackHit`, misses | 0 |
| a hit of the caster's delayed strikes misses | 0 |
| a hit of the caster lands and 99% of its damage, the most `DamageToSkillPoints` allows, is taken from the defender's SP | 7 |

- **WHEN** the event of a row happens
- **THEN** the caster has the layers of the row

#### Scenario: Silence does not touch the layers

- **GIVEN** the same effect with `resetOnMiss` true, a caster with 3 layers who is silenced
- **WHEN** a hit of the caster lands, and then a hit of the caster misses
- **THEN** the caster has 4 layers after the first hit and 0 after the second

#### Scenario: An armor ignore can use the same settings

- **GIVEN** a caster with an always-on `ArmorIgnore` 2 with `stacking` of maximum 5 and `resetOnMiss` true, and 3 layers
- **WHEN** a hit of the caster misses
- **THEN** the effect ignores 0% for the next hit

### Requirement: The fighter parts work for both sides

`countsAsNormalAttack` on a strike entry, `stacking` on a `StatChange`, and the `rounds` and `resetOnMiss` of a `stacking` SHALL behave the same for a monster's skill as for a character's, and for a pet's skill with the pet as the caster.

#### Scenario: A monster builds up layers

- **GIVEN** a monster with physical damage 100 to 100 whose skill is an always-on `StatChange` on its own `PhysicalDamage` of +5 percent with `stacking` of maximum 10 and `resetOnMiss` true
- **WHEN** two physical hits of the monster land and the third misses
- **THEN** the second hit is computed with physical damage 105 to 105 and the hit after the miss with 100 to 100

### Requirement: Effect text describes the fighter parts

The effect text generated for a skill level SHALL describe a `StatChange` with `stacking` as `每次攻擊命中 ` followed by the usual text of the stat change and the layers in parentheses, and SHALL add `持續 <n> 回合` and `落空時歸零` inside the parentheses of any effect whose `stacking` has `rounds` or `resetOnMiss` true, joined by `，`.

#### Scenario: The parts are written out

##### Example: wording

| Part | Text |
| --- | --- |
| `StatChange` caster `PhysicalDamage` +5 percent with `stacking` maximum 10, `rounds` 5 and `resetOnMiss` true | `每次攻擊命中 自己物理傷害 +5%（最多 10 層，持續 5 回合，落空時歸零）` |
| `StatChange` caster `MagicDamage` +5 percent with `stacking` maximum 10 | `每次攻擊命中 自己魔法傷害 +5%（最多 10 層）` |
| `ArmorIgnore` 2 with `stacking` maximum 5 and `resetOnMiss` true | `每次攻擊命中 再無視 2% 護甲（最多 5 層，落空時歸零）` |
| `ArmorIgnore` 2 with `stacking` maximum 5 and `rounds` 3 | `每次攻擊命中 再無視 2% 護甲（最多 5 層，持續 3 回合）` |
| `ArmorIgnore` 2 with `stacking` maximum 5 | unchanged: `每次攻擊命中 再無視 2% 護甲（最多 5 層）` |

- **WHEN** the text is generated for a level with the part of a row
- **THEN** the text contains the text of the row

### Requirement: The fighter parts are refused where they are not supported

Loading the content, and checking a draft, SHALL refuse a skill, with a `GameContentException` that names the skill and the level, when any of these holds: an effect other than a `StatChange` or an `ArmorIgnore` has `stacking`; a `StatChange` with `stacking` targets the opponent, targets `OwnSide`, has `amount` or `scaling` instead of `percent`, has a `percent` of 0 or below, has `rounds` other than 0, is in a level with conditions, is among a strike's `onHit` effects, or also has `chance`, `trigger`, `when`, `whileHitPointsBelow`, `openingRounds` or `extension`; a `stacking` has a `maximum` below 1, a `rounds` below 1, or a `resetOnMiss` that is neither true nor false.

#### Scenario: Unsupported placements are refused

##### Example: skill levels

| Skill level contains | Result |
| --- | --- |
| `DamageReduction` with `stacking` | refused |
| `StatChange` opponent `PhysicalArmor` −5 percent with `stacking` | refused |
| `StatChange` caster `PhysicalCriticalDamage` amount 5 with `stacking` | refused |
| `StatChange` `OwnSide` `PhysicalDamage` +5 percent with `stacking` | refused |
| `StatChange` caster `PhysicalDamage` with `scaling` and `stacking` | refused |
| `StatChange` caster `PhysicalDamage` −5 percent with `stacking` | refused |
| `StatChange` caster `PhysicalDamage` 0 percent with `stacking` | refused |
| `StatChange` caster `PhysicalDamage` +5 percent, `rounds` 3, with `stacking` | refused |
| `StatChange` caster `PhysicalDamage` +5 percent with `stacking`, in a level with the condition `Chance` 100 | refused |
| a strike whose `onHit` holds a `StatChange` with `stacking` | refused |
| `StatChange` caster `PhysicalDamage` +5 percent with `stacking` and `trigger` `Evaded` | refused |
| `StatChange` caster `PhysicalDamage` +5 percent with `stacking` and `openingRounds` 3 | refused |
| `StatChange` caster `PhysicalDamage` +5 percent with `stacking` and `chance` 50 | refused |
| `StatChange` caster `PhysicalDamage` +5 percent with `stacking` and `when` `AnyStrikeHit` | refused |
| `StatChange` caster `PhysicalDamage` +5 percent with `stacking` and `whileHitPointsBelow` 50 | refused |
| `StatChange` caster `PhysicalDamage` +5 percent with `stacking` and `extension` | refused |
| `stacking` with `maximum` 0 | refused |
| `stacking` with `rounds` 0 | refused |
| `stacking` with `resetOnMiss` 1 | refused |
| `StatChange` caster `HitRating` +2 percent with `stacking` maximum 5, on an always-on level | loads |
| `StatChange` caster `PhysicalDamage` +5 percent with `stacking` maximum 10, `rounds` 5 and `resetOnMiss` true, on an always-on level | loads |

- **WHEN** the content is loaded with a skill whose level is that of a row
- **THEN** the result is as the row says

### Requirement: The fighter parts beside the priest, bard and mage parts

The parts of this change SHALL meet the parts of the priest, of the bard and of the mage as the definitions of those parts already say:

- `Rescue` (「Restoring once when HP falls low」): a follow-up hit thrown after a hit of a flagged entry is a hit, so the side it damages SHALL be checked after it as after any hit.
- Being buffed (「A restore over rounds can wait for a buff」): a `StatChange` with `stacking` is an effect of an always-on skill and SHALL NOT make its holder buffed, whatever its layers.
- `BuffAmplify` and `CastAmplify`: neither SHALL change the value, the layers or the `maximum` of a `StatChange` with `stacking`, and an always-on skill that holds one SHALL NOT count towards the N of `BuffAmplify`.
- `Cleanse` (「Removing harmful effects from the caster」): the lowering an attack skill puts on its own caster is not an effect of an opposing combatant and SHALL NOT be ended by anyone's `Cleanse`; layers are not an effect of an opposing combatant either and SHALL NOT be changed by it.
- `GuaranteedStrike` (「Guaranteeing the hits of the next action」): the follow-up hits thrown between the hits of a flagged entry are follow-up strikes made in the same action and SHALL be treated as that requirement says.
- Delayed strikes (capability `skill-strikes`, 「A level's strikes can be delayed」): an entry of a level with `strikeDelayRounds` cannot have `countsAsNormalAttack` true, so a delayed hit SHALL never bring a `NormalAttackHit` effect into force or be followed; the layers of a `stacking` SHALL meet delayed hits as 「Stacking a stat change on attack hits」 says.

#### Scenario: A stacked stat change is not a buff

- **GIVEN** a holder with an always-on `RestoreOverTime` with `whileBuffed` true and an always-on `StatChange` on its own `PhysicalDamage` of +5 percent with `stacking` of maximum 10, at 4 layers, and no other positive effect
- **WHEN** the restore step of a round comes
- **THEN** nothing is restored

#### Scenario: Amplifying leaves the layers alone

- **GIVEN** a caster with physical damage 100 to 100, an always-on `BuffAmplify` of 10 percent, one lasting support skill with conditions in force, and an always-on `StatChange` on its own `PhysicalDamage` of +5 percent with `stacking` of maximum 10, at 2 layers
- **WHEN** a hit of the caster is computed
- **THEN** the stacked change is +10 percent, and the always-on skill is not counted in N

#### Scenario: A cleanse leaves the skill's own lowering

- **GIVEN** a caster whose attack skill has a `StatChange` on its own `HitRating` of −30 percent with `rounds` 1 and whose after-hit support skill has a `Cleanse` of count 2
- **WHEN** the support skill is activated between the hits of the attack skill
- **THEN** the later hits of the attack skill are still judged with the lowered hit rating

## MODIFIED Requirements

### Requirement: Ignoring armor as a standing effect

An always-on level SHALL accept the effect `ArmorIgnore` with `percent` (greater than 0, at most 100). Every hit of the caster — normal attack or skill strike, physical or magic — SHALL ignore that percent of the defender's armor of the hit's damage type, computed as the strike adjustment `IgnoreArmor` is; when the hit also has an `IgnoreArmor` adjustment the two percents SHALL add up, to at most 100. True damage SHALL NOT be affected. The effect SHALL accept an optional `stacking` with `trigger` `AttackHit` and `maximum` (at least 1): its value SHALL then be `percent` × the current layers, which start at 0 in every battle, go up by one after each hit of the caster that lands, stop at `maximum`, and last until the battle ends, unless the `stacking` has `rounds` or `resetOnMiss` (see 「Stacking a stat change on attack hits」). The hit that adds a layer SHALL be computed with the layers before it. Damage over time, reflected damage, an execution and a pet's hits SHALL NOT add layers. Loading SHALL fail, naming the skill and the level, for an `ArmorIgnore` on a level that is not always-on, a `percent` out of range, a `maximum` below 1, or `percent` × `maximum` above 100.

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

An effect SHALL accept the kind `ReduceCooldown` with `role` (`Attack` or `Support`) and `amount` (at least 1): when it comes into force, the remaining cooldown of each equipped active skill of the caster with that role SHALL go down by `amount`, not below 0. The effect field `trigger` SHALL accept `NormalAttackHit` on an always-on level: the effect SHALL come into force each time a normal attack of the caster lands, where a normal attack is what the timing `AfterNormalAttackHit` counts as one — which includes each hit of a strike entry with `countsAsNormalAttack` true (see the `skill-strikes` capability) — and a normal attack with a physical and a magic part SHALL count once when either part lands. Each time it comes into force a skill event of the skill with `triggered` true SHALL be recorded. The cooldown that an attack skill started at the activation whose hits bring the effect into force SHALL go down like any other. While the caster is silenced the effect SHALL NOT come into force and no skill event SHALL be recorded. Loading SHALL fail, naming the skill and the level, for an `amount` below 1, an unknown `role`, or `NormalAttackHit` on a level that is not always-on.

#### Scenario: Only the named role

- **GIVEN** a caster with an always-on `ReduceCooldown` `Attack` 1 on `NormalAttackHit`, an attack skill with 3 actions of cooldown left and a support skill with 3 left
- **WHEN** a normal attack of the caster lands
- **THEN** after the action the attack skill has 1 left and the support skill 2

#### Scenario: What does not count

- **WHEN** the caster's normal attack misses, a hit of an attack skill whose entry does not have `countsAsNormalAttack` true lands, or a follow-up hit of a skill of timing `AfterNormalAttackHit` lands
- **THEN** the effect does not come into force

#### Scenario: Silenced caster

- **GIVEN** a caster with an always-on `ReduceCooldown` `Attack` 1 on `NormalAttackHit` who is silenced, and an attack skill with 3 actions of cooldown left
- **WHEN** a normal attack of the caster lands
- **THEN** after the action the attack skill has 2 left and no skill event of the always-on skill is recorded

#### Scenario: Not below zero

- **GIVEN** an attack skill with no cooldown left
- **WHEN** the effect comes into force
- **THEN** the skill's cooldown stays 0

#### Scenario: Hits that count as normal attacks

- **GIVEN** a caster with an always-on `ReduceCooldown` `Attack` 1 on `NormalAttackHit`, and an attack skill of cooldown 5 with one entry of 5 hits with `countsAsNormalAttack` true, activated in round 1

##### Example: when the skill can activate again

| Hits of the entry that land | Skill events of the always-on skill | The attack skill can activate again from round |
| --- | --- | --- |
| 0 | 0 | 7 |
| 3 | 3 | 4 |
| 5 | 5 | 2 |

- **WHEN** the number of hits of a row land
- **THEN** the skill events and the round are those of the row
