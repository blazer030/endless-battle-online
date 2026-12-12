## ADDED Requirements

### Requirement: An effect can require the caster's HP to be low

A `StatChange` effect whose target is the caster and a `DamageReduction` effect SHALL accept an optional `whileHitPointsBelow`, an integer from 1 to 99. Such an effect SHALL count for a hit only when, just before that hit is resolved, the caster's HP × 100 is less than `whileHitPointsBelow` × the caster's maximum HP; this SHALL be judged anew for every hit, both the caster's own hits and the hits against the caster. Without `whileHitPointsBelow` an effect SHALL behave as before this requirement existed. Content loading SHALL fail with a `GameContentException` that names the skill and the level when `whileHitPointsBelow` is outside 1 to 99, is on an effect of another kind, is on an effect that also has `when` or `trigger`, or is on an effect of an `onHit` list.

#### Scenario: The reduction doubles below the threshold

- **GIVEN** a caster with 1000 maximum HP, a `DamageReduction` of 8% and a second `DamageReduction` of 8% with `whileHitPointsBelow` 30, both always on
- **WHEN** a physical hit is resolved against the caster at 300 HP, and another at 299 HP
- **THEN** the first hit is reduced by 8% and the second by 16%

#### Scenario: The threshold is crossed between two hits of one action

- **GIVEN** the same caster at 320 HP
- **WHEN** the opponent's action has two hits and the first brings the caster to 250 HP
- **THEN** the first hit is reduced by 8% and the second by 16%

##### Example: load checks

| `whileHitPointsBelow` | On | Result |
| --- | --- | --- |
| 30 | `DamageReduction` | loaded |
| 30 | `StatChange` on the caster | loaded |
| 0 | `DamageReduction` | rejected |
| 100 | `DamageReduction` | rejected |
| 30 | `StatChange` on the opponent | rejected |
| 30 | `Restore` | rejected |
| 30 | an `onHit` effect | rejected |

### Requirement: An effect can start when the caster evades

A `StatChange` effect whose target is the caster, in a level without conditions, SHALL accept an optional `trigger` with the value `Evaded`. Such an effect SHALL NOT be in force when the battle starts. It SHALL come into force when a hit judged as physical against the caster misses, and SHALL stay in force until the caster's next action has ended; an action in which the caster is stunned SHALL count as that action. Evading again while it is in force SHALL change nothing, and it SHALL come into force again at the next evasion after it has stopped. A hit that a pet takes for the player SHALL NOT count as an evasion. Content loading SHALL fail with a `GameContentException` that names the skill and the level for any other value of `trigger`, for a `trigger` on an effect of another kind or target, in a level with conditions, in an `onHit` list, together with `when`, or with `rounds` other than 0.

#### Scenario: The bonus covers the next action only

- **GIVEN** a caster with an always-on `StatChange` of `HitRate` +20 on itself with `trigger` `Evaded`
- **WHEN** the opponent acts first in round 1 and its physical hit misses, the caster acts in round 1 and again in round 2
- **THEN** the caster's hit rate is 20 percentage points higher for its action in round 1 and not for its action in round 2

#### Scenario: Evading after acting carries to the next round

- **GIVEN** the same caster
- **WHEN** the caster acts first in round 1, then the opponent's physical hit misses, and the caster acts in round 2
- **THEN** the caster's hit rate is 20 percentage points higher for its action in round 2

#### Scenario: A hit that lands starts nothing

- **WHEN** every hit against the caster lands
- **THEN** the effect is never in force

### Requirement: Restoring over rounds

An effect of kind `RestoreOverTime` SHALL have `resource` (`HitPoints` or `SkillPoints`), `scaling` (as other scaled effects) and `rounds` (an integer of 1 or more). It SHALL restore nothing when the skill is activated. At the start of each of the next `rounds` rounds, in the step of the round that resolves damage over time and after that damage, each skill with such an effect in force SHALL restore its caster the scaled amount, limited to what the caster is missing; the player's skills SHALL be resolved before the monster's. A skill event with `lasting` true and the restored amount SHALL be recorded for each skill that restores more than 0, and each SHALL take one action of battle time; a skill that restores 0 SHALL record nothing and take no time. A side brought to 0 HP by damage over time SHALL NOT be restored. The skill SHALL NOT be activated again while the effect lasts. Content loading SHALL fail with a `GameContentException` that names the skill and the level when `rounds` is less than 1, when `scaling` is missing or empty, when `resource` is not one of the two values, or when the effect is in an `onHit` list or has `when`, `trigger` or `whileHitPointsBelow`.

#### Scenario: Three rounds give three restores

- **GIVEN** a caster with spirit 100 and 500 of 1000 HP, and a skill with `RestoreOverTime` of `HitPoints`, `Spirit` × 0.30 and 3 rounds
- **WHEN** the skill is activated in round 2
- **THEN** the caster is restored 30 HP at the start of rounds 3, 4 and 5, each with a skill event that has `lasting` true and heal 30, and nothing at the start of round 6

#### Scenario: Nothing is recorded at full HP

- **WHEN** a restore is due and the caster is at maximum HP
- **THEN** no skill event is recorded and no battle time passes for it

#### Scenario: Damage over time comes first

- **GIVEN** a player at 20 HP with a restore of 30 HP due and a monster's damage over time of 25 due
- **WHEN** the round starts
- **THEN** the player falls to 0 HP and the battle ends without the restore

### Requirement: A skill point cost can be a share of the current SP

A cost of kind `SkillPoints` SHALL accept `percentOfCurrent` (a number greater than 0 and at most 100) with an optional `maximum` (an integer of 1 or more) instead of `amount`, `percent` or `all`. The amount SHALL be the caster's SP at activation × `percentOfCurrent` ÷ 100, rounded half away from zero, and at most `maximum` when it is given. A skill with such a cost SHALL NOT be activated when the amount is 0. Content loading SHALL fail with a `GameContentException` that names the skill and the level when `percentOfCurrent` is outside its range, when `maximum` is less than 1, when `maximum` is given without `percentOfCurrent`, when `percentOfCurrent` is given together with `amount`, `percent` or `all`, or when it is on a cost of another kind.

#### Scenario: A share of the current SP is spent

##### Example: 10% with a maximum of 50

| SP at activation | Amount spent | Notes |
| --- | --- | --- |
| 430 | 43 | |
| 800 | 50 | capped by `maximum` |
| 15 | 2 | 1.5 rounds half away from zero |
| 4 | 0 | the skill is not activated |

### Requirement: Skills can follow the caster's magic hits

A skill SHALL accept the timing `AfterMagicHit`. Such a skill SHALL be tried right after each part of a hit of its caster that is judged as magic and lands, with that part's damage as the damage of the hit, under the rules that a skill with timing `AfterHit` follows after a physical part. A `Restore` effect that uses `percentOfDamage` SHALL accept an optional `criticalMultiplier`, a number greater than 1: when the hit that the skill follows was critical, the restored amount SHALL be multiplied by it before rounding. This SHALL hold for the timings `AfterHit` and `AfterMagicHit` alike. Content loading SHALL fail with a `GameContentException` that names the skill and the level when `criticalMultiplier` is not greater than 1 or is on a `Restore` effect that does not use `percentOfDamage`.

#### Scenario: A magic hit restores SP

- **GIVEN** a caster with an always-on skill of timing `AfterMagicHit` that restores SP by 2% of the damage, and 100 SP missing
- **WHEN** a magic hit of the caster lands for 400 damage and is not critical
- **THEN** the caster gains 8 SP and a skill event with that gain is recorded at the time of the hit

#### Scenario: A critical hit multiplies the restore

- **GIVEN** the same skill with `criticalMultiplier` 2
- **WHEN** a magic hit of the caster lands for 400 damage and is critical
- **THEN** the caster gains 16 SP

#### Scenario: A physical hit does not trigger it

- **WHEN** a physical hit of the caster lands
- **THEN** the skill is not tried

#### Scenario: Each magic hit of a skill's strikes triggers it

- **WHEN** an attack skill of the caster makes two hits judged as magic and both land
- **THEN** the skill is tried twice, once after each hit

### Requirement: Enduring a lethal blow

An effect of kind `Endure` SHALL have `uses`, an integer of 1 or more, and SHALL be allowed only in a level without conditions, with `rounds` 0. When damage of any source (a hit, damage over time, or a skill's damage to current HP) would bring the side that has the effect in force to 0 HP and that side has used the effect fewer than `uses` times in this battle, the side SHALL be left at 1 HP, one use SHALL be counted, and a skill event of that skill with `triggered` true and `triggerKind` `Endured` SHALL be recorded at the time of the damage, right after the event of that damage. The count SHALL start at 0 in every battle. A side at 1 HP that is damaged again after its uses are spent SHALL fall. Content loading SHALL fail with a `GameContentException` that names the skill and the level when `uses` is less than 1, when the level has conditions, when `rounds` is not 0, or when the effect is in an `onHit` list or has `when`, `trigger` or `whileHitPointsBelow`.

#### Scenario: One use per battle

- **GIVEN** a player with 50 HP and an always-on `Endure` with `uses` 1
- **WHEN** a hit of 300 damage lands on the player and, later in the same battle, another
- **THEN** the first attack event shows the player at 1 HP and is followed by a skill event with `triggerKind` `Endured`, and the second brings the player to 0 HP

#### Scenario: Two hits of one action

- **GIVEN** the same player
- **WHEN** the monster's action has two hits that each would be lethal
- **THEN** the player is at 1 HP after the first and falls at the second

#### Scenario: A new battle starts fresh

- **WHEN** the next battle starts after the use was spent
- **THEN** the effect can be used once again

### Requirement: Free skill point costs

An effect of kind `FreeSkillPoints` SHALL have `rounds` of 1 or more. While it is in force, activating any skill of its caster SHALL deduct no SP, and the SP check of a cost SHALL pass whatever the caster's SP is; costs of HP and money SHALL be unchanged. The activation that brings the effect into force SHALL pay its own costs in full. A `percentOfCurrent` cost SHALL still compute its amount, the skill SHALL still not activate when that amount is 0, and adjustments that depend on the SP spent SHALL use the computed amount. The skill event of an activation under this effect SHALL report an SP cost of 0. Content loading SHALL fail with a `GameContentException` that names the skill and the level when `rounds` is less than 1, or when the effect is in an `onHit` list or has `trigger` or `whileHitPointsBelow`.

#### Scenario: Skills cost no SP for three rounds

- **GIVEN** a caster with a skill of `FreeSkillPoints` for 3 rounds and an attack skill that costs 8 SP with cooldown 1
- **WHEN** the first is activated in round 1 and the attack skill in rounds 1, 3 and 5
- **THEN** the attack skill spends 0 SP in rounds 1 and 3 and 8 SP in round 5

#### Scenario: A share of the current SP still scales the hit

- **GIVEN** a caster with 430 SP under `FreeSkillPoints`, and an attack skill that costs 10% of the current SP with a hit adjusted by `DamagePerSkillPointSpent` 1.4
- **WHEN** the attack skill is activated
- **THEN** the caster keeps 430 SP and the hit is multiplied by 1.602

### Requirement: Acting first

An effect of kind `ActsFirst` SHALL be allowed only in a level without conditions, with `rounds` 0. In the step of a round that decides the first attacker, when exactly one side has the effect in force, that side SHALL be the first attacker and the roll that otherwise decides it SHALL NOT be made. When both sides or neither side has it, the first attacker SHALL be decided as before this requirement existed. Content loading SHALL fail with a `GameContentException` that names the skill and the level when the level has conditions, when `rounds` is not 0, or when the effect is in an `onHit` list or has `when`, `trigger` or `whileHitPointsBelow`.

#### Scenario: The slower side acts first

- **GIVEN** a player with agility 10 and an always-on `ActsFirst`, and a monster with agility 500 and no such effect
- **WHEN** a round reaches the step that decides the first attacker
- **THEN** the player acts first and no random number is used for the decision

#### Scenario: Both sides have it

- **WHEN** the player and the monster both have `ActsFirst` in force
- **THEN** the first attacker is decided by the same rule and roll as without the effect

### Requirement: Amplifying buffs

An effect of kind `BuffAmplify` SHALL have `percent`, a number greater than 0, and SHALL be allowed only in a level without conditions, with `rounds` 0. Let N be the number of its caster's skills that have role `Support`, have conditions, are lasting after an activation, and have no `BuffAmplify` effect. While N is 1 or more, these values of those N skills SHALL be multiplied by 1 + N × `percent` ÷ 100: the `percent`, `amount` or scaled value of a `StatChange` on the caster when it is positive; the `percent` of a `DamageReduction`; and the amount of each restore of a `RestoreOverTime`, before rounding. Effects on the opponent and negative changes SHALL NOT be changed, but a skill that has only such effects still counts towards N when it meets the conditions above. Always-on skills SHALL NOT be changed and SHALL NOT be counted, including an always-on skill that makes strikes after a normal attack. Content loading SHALL fail with a `GameContentException` that names the skill and the level when `percent` is not greater than 0, when the level has conditions, when `rounds` is not 0, or when the effect is in an `onHit` list or has `when`, `trigger` or `whileHitPointsBelow`.

#### Scenario: Buffs grow with their number

##### Example: `BuffAmplify` 10

| Lasting support skills of the caster | Their values | Values in force |
| --- | --- | --- |
| none | | unchanged |
| A: physical damage +20% | 20 | 22 |
| A: physical damage +20%; B: damage taken −10% | 20, 10 | 24, 12 |
| A: physical damage +20% and physical armor −10% | 20, −10 | 22, −10 |
| C: restores spirit × 0.30 each round, spirit 100 | 30 | 33 |

#### Scenario: Always-on skills are left alone

- **GIVEN** a caster with `BuffAmplify` 10, an always-on `DamageReduction` of 8% and one lasting support skill
- **WHEN** a hit is resolved against the caster
- **THEN** the always-on reduction is 8%

### Requirement: The new parts work for both sides

Every part added by this change SHALL follow the same rules for a monster's skills as for a player's, with the monster as the caster and the player as the opponent, as the `monster-skills` capability says for the other parts.

#### Scenario: A monster endures

- **GIVEN** a monster with a skill that has an always-on `Endure` with `uses` 1
- **WHEN** a hit of the player would bring the monster to 0 HP
- **THEN** the monster is left at 1 HP and a skill event of the monster with `triggerKind` `Endured` is recorded

#### Scenario: A monster restores over rounds

- **WHEN** a monster's skill with `RestoreOverTime` is lasting and the round starts
- **THEN** the monster is restored after the player's restores of that step

### Requirement: Effect text describes the new parts

The effect text generated for a skill level SHALL describe the new parts with the wording of the table, joined to the rest of the text by the existing rules. A prefix SHALL come before the text of the effect it belongs to. The text of a skill whose timing is `AfterMagicHit` SHALL start its effects with `魔法命中後 `, and that of a skill whose timing is `AfterNormalAttackHit` with `普通攻擊命中後 `.

#### Scenario: The new parts are written out

##### Example: wording

| Part | Text |
| --- | --- |
| `DamageReduction` physical 8 with `whileHitPointsBelow` 30 | `HP 低於 30% 時 受到的物理傷害 -8%` |
| `StatChange` caster `HitRate` +20 with `trigger` `Evaded` | `迴避後下一次出手 自己命中率 +20%` |
| `RestoreOverTime` `HitPoints`, `Spirit` × 0.30, 3 rounds | `每回合回復 HP 精神×30%，3 回合` |
| cost `SkillPoints` `percentOfCurrent` 10, `maximum` 50 | `SP 目前值×10%（最多 50）` |
| cost `SkillPoints` `percentOfCurrent` 10 without `maximum` | `SP 目前值×10%` |
| `Restore` `SkillPoints` `percentOfDamage` 2, `criticalMultiplier` 2 | `回復 SP 傷害×2%（暴擊時 ×2）` |
| `Endure` `uses` 1 | `HP 歸零時以 1 HP 撐住（每場 1 次）` |
| `FreeSkillPoints` 3 rounds | `技能不消耗 SP，3 回合` |
| `ActsFirst` | `必定先手` |
| `BuffAmplify` 10 | `每有一招發動中的輔助技能，增益效果 +10%` |
| `ResetCooldown` with `when` `AnyStrikeCritical` | `任一下暴擊後 不進入冷卻` |
| adjustment `DamagePerSkillPointSpent` 1.4 | `每消耗 1 SP 傷害 +1.4%` |
| strike of source `NormalAttack` at 20% | `造成 20% 普通攻擊的傷害` |

#### Scenario: A follow-up skill reads as one line

- **WHEN** the text is generated for a level of timing `AfterNormalAttackHit` with one strike of `NormalAttack` at 30% and the `onHit` effect `Stun` chance 50 for 1 round
- **THEN** the effect text is `普通攻擊命中後 造成 30% 普通攻擊的傷害、命中後 對手無法行動 機率 50%，1 回合`

## MODIFIED Requirements

### Requirement: Skills are assembled from conditions, costs and effects

Every skill SHALL have basic data: name, optional icon, description, slot type (Active or Passive), timing (BeforeAttack, AfterHit, AfterMagicHit, AfterNormalAttackHit or RoundEnd), role (`Attack` or `Support`, see `battle-turn-flow`), `maxLevel` and an optional prerequisite. Every level SHALL list zero or more conditions, zero or more costs and zero or more effects, and each of them SHALL have a kind and values. A level SHALL have at least one effect or one strike. Apart from the role, skills SHALL NOT have a category; categories SHALL only group effect kinds. Every level of a skill SHALL list the same kinds of conditions and costs in the same order. The effects of each level SHALL be set on their own: the levels of a skill MAY differ in the kinds, number and order of their effects, so a later level can add an effect, drop one or replace one. Content loading SHALL fail with a `GameContentException` that names the skill and the level when the conditions or costs of a level differ in kind or order from those of level 1.

#### Scenario: A skill combines several effects

- **GIVEN** a skill level with effects `BonusDamage` physical strength × 45% and `StatChange` caster hitRate −70
- **WHEN** the skill activates for a player with strength 100
- **THEN** that attack deals 45 extra damage and the player's hit rate is lowered by 70 for that round

#### Scenario: A buff raises attack by its level's percent

- **GIVEN** the skill `skill-1` 爆氣 whose level 3 effect is `StatChange` caster attack percent 3 for 3 rounds
- **WHEN** a player with attack 200 activates level 3 of it
- **THEN** the player's attack is 206 in that round and the next two rounds

#### Scenario: Levels have their own effects

##### Example: effect kinds by level, each line a separate skill

| Level 1 | Level 2 | Level 3 | Loading |
| --- | --- | --- | --- |
| `DamageReduction` | `DamageReduction` | `DamageReduction`, `DamageReduction` | succeeds |
| none, with strikes | none, with strikes | `ResetCooldown`, with strikes | succeeds |
| `BonusDamage`, `StatChange` | `BonusDamage`, `StatChange` | `BonusDamage` | succeeds |
| `DamageReduction` | `StatChange`, `DamageReduction` | `Restore` | succeeds |

#### Scenario: A drawback goes away at a higher level

- **GIVEN** an attack skill whose levels 1 and 2 have `BonusDamage` and a `StatChange` on the caster of hit rate −30, and whose level 3 has only the `BonusDamage`
- **WHEN** the skill is activated at level 2 and, by another character, at level 3
- **THEN** the hit rate is lowered by 30 at level 2 and is not lowered at level 3

#### Scenario: Conditions and costs still match

##### Example: each line a separate skill

| Level 1 | Level 2 | Loading |
| --- | --- | --- |
| condition `Chance`, cost `SkillPoints` | condition `Chance`, cost `SkillPoints` | succeeds |
| condition `Chance` | conditions `Chance`, `HitPointsBelow` | fails, names the skill and level 2 |
| cost `SkillPoints` | cost `HitPoints` | fails, names the skill and level 2 |
