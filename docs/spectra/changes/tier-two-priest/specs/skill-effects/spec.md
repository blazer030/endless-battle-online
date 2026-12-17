## MODIFIED Requirements

### Requirement: Restoring over rounds

An effect of kind `RestoreOverTime` SHALL have `resource` (`HitPoints` or `SkillPoints`), exactly one of `scaling` (as other scaled effects) and `percentOfMaximum` (a number above 0 and at most 100, a share of the caster's maximum of that resource, rounded as other restored amounts), and `rounds`.

In a level with conditions `rounds` SHALL be an integer of 1 or more. The effect SHALL restore nothing when the skill is activated. At the start of each of the next `rounds` rounds, in the step of the round that resolves damage over time and after that damage, each skill with such an effect in force SHALL restore its caster the amount, limited to what the caster is missing; the player's skills SHALL be resolved before the monster's. A skill event with `lasting` true and the restored amount SHALL be recorded for each skill that restores more than 0, and each SHALL take one action of battle time; a skill that restores 0 SHALL record nothing and take no time. The skill SHALL NOT be activated again while the effect lasts.

In a level without conditions `rounds` SHALL be 0. The effect SHALL then restore in that same step of every round of the battle, round 1 included, for as long as the skill is equipped, with the same limit. The order of the step SHALL be the hero's skills, then the skills of a pet that is on the field, then the monster's; a pet SHALL be restored only in a round whose restore step finds it on the field, so neither before it enters nor after it falls. A silence on the holder SHALL NOT stop an always-on restore. A skill event with `lasting` true and the restored amount SHALL be recorded for each skill that restores more than 0, at the battle time reached when it is resolved — after the damage over time of that round and after the restores resolved before it in the step — and it SHALL NOT advance the battle time; a skill that restores 0 SHALL record nothing. An effect that amplifies buffs SHALL NOT change the amount of an always-on restore. In a battle a skill SHALL count as always-on as it does for every other always-on part, by its first level having no conditions; the load check SHALL judge each level by that level's own conditions.

A side brought to 0 HP by damage over time SHALL NOT be restored. Content loading SHALL fail with a `GameContentException` that names the skill and the level when `rounds` is less than 1 in a level with conditions or is not 0 in a level without conditions, when neither or both of `scaling` and `percentOfMaximum` are given, when `scaling` is empty, when `percentOfMaximum` is 0 or less or above 100, when `resource` is not one of the two values, or when the effect is in an `onHit` list or has `when`, `trigger` or `whileHitPointsBelow`.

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

#### Scenario: An always-on restore gives a share of the maximum every round

- **GIVEN** a caster with maximum SP 500 and an always-on `RestoreOverTime` of `SkillPoints` with `percentOfMaximum` 2 and `rounds` 0

##### Example: SP when the round starts

| SP | Restored | Skill event |
| --- | --- | --- |
| 300 | 10 | `lasting` true, SP gain 10 |
| 495 | 5 | `lasting` true, SP gain 5 |
| 500 | 0 | none |

- **WHEN** a round starts with the SP of a row
- **THEN** the caster is restored the amount of the row and the event is as the row says

#### Scenario: An always-on restore takes no battle time

- **GIVEN** the same caster at 300 SP

##### Example: what is resolved at the start of round 3 before the restore

| Resolved before the restore | Time of the restore's skill event | Time of the event after it |
| --- | --- | --- |
| nothing | the time of the round event of round 3 | that same time |
| one tick of the opponent's damage over time on the caster, recorded at the time of the round event and taking one action | the time of the round event plus one action | that same time |

- **WHEN** round 3 starts with the row's events before the restore
- **THEN** the skill event of the restore and the event after it have the times of the row, and no event of the battle has a time earlier than the event before it

#### Scenario: A silenced holder is still restored

- **GIVEN** the same caster at 300 SP, silenced by the opponent for round 2
- **WHEN** round 2 starts
- **THEN** the caster is restored 10 SP with a skill event that has `lasting` true

#### Scenario: A pet is restored only while it is on the field

- **GIVEN** a carried pet with maximum HP 1000 and 500 HP that has an always-on `RestoreOverTime` of `HitPoints` with `percentOfMaximum` 5, and a hero and a monster that each have an always-on restore that restores more than 0

##### Example: the pet when the restore step is reached

| The pet | Result |
| --- | --- |
| has not entered yet | the pet is not restored and no skill event of the pet is recorded |
| entered in an earlier round and is on the field | the pet is restored 50 HP, its skill event coming after the hero's and before the monster's |
| has fallen | the pet is not restored and no skill event of the pet is recorded |

- **WHEN** the restore step of a round is reached with the pet of a row
- **THEN** the result is as the row says

#### Scenario: An activated restore can use a share of the maximum

- **GIVEN** a caster with maximum HP 1000 and 500 HP, and a skill with `RestoreOverTime` of `HitPoints`, `percentOfMaximum` 5 and 2 rounds
- **WHEN** the skill is activated in round 1
- **THEN** the caster is restored 50 HP at the start of rounds 2 and 3, each taking one action of battle time

## ADDED Requirements

### Requirement: A restore can be multiplied while the caster's HP is low

A `Restore` effect SHALL accept an optional `lowHitPoints` with `below`, a whole number from 1 to 99, and `multiplier`, a number above 1 and at most 10. When the restore is resolved and the caster's HP × 100 is below `below` × the caster's maximum HP, the restored amount SHALL be multiplied by `multiplier` before it is rounded; the HP read SHALL be the caster's HP just before this restore is added and after the costs of the activation are paid. The field SHALL be accepted with each of `scaling`, `percentOfDamage` and `percentOfMaximum`, for either `resource`, in a level's effect list and in a strike's `onHit`; it SHALL always read the caster's HP. When a `criticalMultiplier` also applies, both SHALL multiply the amount. A `RestoreOverTime` SHALL NOT accept it.

#### Scenario: A heal from damage doubles below the threshold

- **GIVEN** a caster with maximum HP 1000 whose strike entry has an `onHit` `Restore` of `HitPoints` with `percentOfDamage` 20 and `lowHitPoints` below 50, multiplier 2, and the hit deals 300 damage

##### Example: heal

| Caster HP before the hit | Heal |
| --- | --- |
| 500 | 60 |
| 499 | 120 |

- **WHEN** the hit lands with the HP of a row
- **THEN** the heal is the value of the row

#### Scenario: A scaled heal grows below the threshold

- **GIVEN** a caster with intelligence 100 and maximum HP 2000 whose support skill has a `Restore` of `HitPoints` with `Intelligence` × 6 and `lowHitPoints` below 30, multiplier 1.5

##### Example: heal

| Caster HP at the activation | Heal |
| --- | --- |
| 600 | 600 |
| 599 | 900 |

- **WHEN** the skill is activated with the HP of a row
- **THEN** the heal is the value of the row

#### Scenario: A restore of SP reads the caster's HP

- **GIVEN** a caster with maximum HP 1000, 400 HP, maximum SP 500 and 100 SP, whose skill has a `Restore` of `SkillPoints` with `percentOfMaximum` 10 and `lowHitPoints` below 50, multiplier 2
- **WHEN** the skill is activated
- **THEN** 100 SP is restored

### Requirement: Removing harmful effects from the caster

An effect of kind `Cleanse` SHALL have `count`, a whole number from 1 to 10, and `rounds` 0, and SHALL be accepted only in the effect list of a level with conditions. When the skill is activated it SHALL end up to `count` harmful effects that are in force on its caster. A harmful effect SHALL be an effect of an opposing combatant's skill that lasts for rounds — it came into force from an activation, an `onHit` or a `when` with `rounds` of 1 or more — and is a `Stun`, a `DamageOverTime`, or a `StatChange` whose target is the opponent and whose value — its `percent`, its `amount`, or the amount its `scaling` works out to at that moment — is negative. An effect with a chance of its own whose roll failed is not in force and SHALL NOT count. Whether such an effect is in force on the caster at that moment SHALL follow the rules of the `pet-combat` capability. An effect of a level without conditions (with or without `openingRounds`), a silence, and an effect an opposing combatant has on itself SHALL NOT be ended.

The effects SHALL be ended in this order: every `Stun` before any `DamageOverTime`, every `DamageOverTime` before any `StatChange`; within a kind the effect with more rounds left first; then, for equal rounds, the player's before the pet's, the earlier skill slot first, and the earlier effect of its list first. One effect of a skill SHALL count as one, also when the same activation put several effects on the caster. An ended effect SHALL stop at once: an ended `Stun` is not rolled again, an ended `DamageOverTime` deals no further damage, and an ended `StatChange` no longer counts from the next hit on. Ending an effect SHALL NOT change the other effects of that activation and SHALL NOT let the opposing skill be activated sooner than it would have been. When no harmful effect is in force the `Cleanse` SHALL do nothing and the other effects of the level SHALL resolve as usual. A `Cleanse` SHALL NOT add a field to the skill event of the activation.

#### Scenario: One effect is ended, in order

- **GIVEN** a caster on whom an opponent's skills have put a `Stun` with 1 round left, a `DamageOverTime` with 3 rounds left and a `StatChange` of `PhysicalArmor` −20 percent with 2 rounds left

##### Example: by count

| `count` | Ended | Still in force |
| --- | --- | --- |
| 1 | the stun | the damage over time and the armor reduction |
| 2 | the stun and the damage over time | the armor reduction |
| 3 | all three | none |

- **WHEN** the caster's skill with a `Cleanse` of the row's `count` is activated
- **THEN** the effects are as the row says

#### Scenario: Within a kind the longer one goes first

- **GIVEN** a caster with an opponent's `StatChange` of `HitRating` −30 percent with 4 rounds left and another of `PhysicalArmor` −20 percent with 2 rounds left
- **WHEN** the caster's skill with a `Cleanse` of `count` 1 is activated
- **THEN** the hit rating reduction is ended and the armor reduction stays

#### Scenario: An ended effect stops at once

- **GIVEN** a caster with physical armor 200 under an opponent's `StatChange` of `PhysicalArmor` −20 percent, and the caster's `Cleanse` is activated in the support phase of round 3
- **WHEN** the opponent's hit of round 3 is resolved
- **THEN** it is resolved against physical armor 200

#### Scenario: The opposing skill does not come back sooner

- **GIVEN** an opponent's support skill with cooldown 2 whose only effect is a `StatChange` on its opponent for 4 rounds, activated in round 1 and ended by a `Cleanse` in round 2
- **WHEN** rounds 3 and 4 are fought
- **THEN** the opponent's skill is not activated in round 3 or round 4, as it would not have been without the `Cleanse`

#### Scenario: Scaled reductions count and failed rolls do not

##### Example: the only effect an opponent's skill has put on the caster, for 3 rounds

| Effect | Result |
| --- | --- |
| a `StatChange` of the caster's `PhysicalArmor` with `scaling` `Spirit` × −0.5 | ended |
| a `StatChange` of the caster's `PhysicalArmor` −20 percent with `chance` 50, whose roll failed | nothing is ended, and the effect was never in force |

- **WHEN** the caster's skill with a `Cleanse` of `count` 1 is activated with the effect of a row
- **THEN** the result is as the row says

#### Scenario: What is not ended

##### Example: effects on the caster

| Effect | Result |
| --- | --- |
| an opponent's always-on `StatChange` of the caster's `HitRating` −10 percent | stays |
| an opponent's always-on `StatChange` with `openingRounds` 3, in round 2 | stays |
| the opponent's own `StatChange` of `PhysicalDamage` +30 percent for 3 rounds | stays |
| an opponent's `StatChange` on the caster with a positive `percent` for 3 rounds | stays |

- **WHEN** the caster's skill with a `Cleanse` of `count` 1 is activated and the effect of a row is the only one
- **THEN** the result is as the row says and the rest of the skill resolves as usual

### Requirement: Restoring once when HP falls low

An effect of kind `Rescue` SHALL have `hitPointsBelow`, a whole number from 1 to 99, `percentOfMaximumHitPoints`, a number above 0 and at most 100, `uses`, an integer of 1 or more, and `rounds` 0, and SHALL be accepted only in the effect list of a level without conditions. After damage greater than 0 of any source — a hit, a tick of damage over time, a skill's damage to current HP, a reflection — has been applied to the side that has the effect in force, and everything that damage sets off at once (an `Endure`, an `Execute`, a `Reflect`) has been settled, when that side is still alive, its HP × 100 is below `hitPointsBelow` × its maximum HP and it has used the effect fewer than `uses` times in this battle, it SHALL be restored `percentOfMaximumHitPoints` percent of its maximum HP, rounded as other restored amounts and limited to what it is missing, and one use SHALL be counted. The count SHALL start at 0 in every battle.

The effect SHALL be checked only after damage: entering a battle below the threshold or paying an HP cost SHALL NOT start it, and neither SHALL a hit that misses or a hit or tick whose damage is 0. The HP that is read SHALL include what the holder's own `Reflect` restored for that hit: a holder brought back to the threshold or above by it SHALL NOT be restored and SHALL keep its use. A pet SHALL be checked only for damage the pet itself takes while it is on the field; a pet that falls SHALL NOT be restored. It SHALL NOT hold against a lethal blow: a side brought to 0 HP falls. A side left at 1 HP by an `Endure` SHALL be restored, the `Endured` skill event coming first. In an action of several hits the check SHALL be made after each hit, so that a later hit lands on the restored HP. A silence on the holder SHALL NOT stop it. When several equipped skills have the effect, they SHALL be checked in slot order, each against the HP at its turn. A restore whose amount rounds to 0 SHALL NOT count a use and SHALL NOT be recorded. When one hit sets off several reflections, the side they damage SHALL be checked after each reflection's damage, so that a later reflection lands on the restored HP; the holder of the reflections SHALL still be checked once after all of them have settled. Each restore SHALL be recorded as a skill event of the skill with `triggered` true, `triggerKind` `Rescued` and the restored amount as its heal, at the time of the damage, after the events that damage set off, and SHALL take no battle time.

#### Scenario: The threshold is read after the damage

- **GIVEN** a holder of an always-on `Rescue` with `hitPointsBelow` 25, `percentOfMaximumHitPoints` 40 and `uses` 1, with maximum HP 1000 and 400 HP

##### Example: a hit on the holder

| Damage of the hit | HP after the hit | Result |
| --- | --- | --- |
| 150 | 250 | not restored, holder at 250 |
| 151 | 249 | restored 400, holder at 649 |
| 400 | 0 | not restored, the holder falls |

- **WHEN** the hit of a row lands
- **THEN** the result is as the row says, and only the restored row records a skill event with `triggerKind` `Rescued`

#### Scenario: Damage of 0 does not start it

- **GIVEN** the same holder entering the battle at 200 HP

##### Example: the opponent's first hit

| The hit | Result |
| --- | --- |
| misses | not restored, the use is kept |
| lands and deals 1 | restored 400, holder at 599 |

- **WHEN** the hit of a row is resolved
- **THEN** the result is as the row says

#### Scenario: The holder's own reflection heal is counted first

- **GIVEN** the same holder at 400 HP with a `Reflect` in force whose `restore` has `percentOfMaximumHitPoints` 10, and an opponent whose hit is reflected for more than 0 damage and survives it

##### Example: a hit on the holder

| Damage of the hit | HP after the hit and the reflection's restore | Result |
| --- | --- | --- |
| 160 | 340 | not restored, the use is kept |
| 300 | 200 | restored 400, holder at 600, the `Reflected` skill event coming before the `Rescued` one |

- **WHEN** the hit of a row lands
- **THEN** the result is as the row says

#### Scenario: A pet that falls is not restored

- **GIVEN** a pet on the field with maximum HP 1000, 1000 HP and the same always-on `Rescue`
- **WHEN** the monster's hit of 1000 lands on the pet
- **THEN** the pet falls, no skill event with `triggerKind` `Rescued` is recorded, and the hero's HP is unchanged

#### Scenario: One use per battle

- **GIVEN** the same holder
- **WHEN** a hit leaves it at 249 HP, it is restored, a later hit of the same battle leaves it at 200 HP, and the next battle starts
- **THEN** nothing is restored after the later hit, and in the next battle the effect can be used once again

#### Scenario: Other sources of damage count

##### Example: sources that leave the holder at 200 of 1000 HP

| Source | Result |
| --- | --- |
| a tick of damage over time at the start of a round | restored 400 |
| the opponent's skill that removes a share of current HP | restored 400 |
| damage reflected back at the holder | restored 400 |
| the HP cost of the holder's own skill | not restored |

- **WHEN** the source of a row leaves the holder below the threshold
- **THEN** the result is as the row says

#### Scenario: Enduring comes first

- **GIVEN** a holder with maximum HP 1000, 100 HP, an always-on `Endure` with `uses` 1 and the same `Rescue`
- **WHEN** a hit of 300 lands on the holder
- **THEN** the holder has 401 HP, and the attack event is followed by a skill event with `triggerKind` `Endured` and then one with `triggerKind` `Rescued` and heal 400

#### Scenario: An execution comes first

- **GIVEN** the same `Rescue` on a defender with maximum HP 1000 and 300 HP, and an attacker with an always-on `Execute` with `opponentHitPointsBelow` 15

##### Example: the attacker's critical hit

| Damage after armor | HP after the hit | Result |
| --- | --- | --- |
| 160 | 140 | executed, the defender falls and is not restored |
| 100 | 200 | not executed, restored 400, defender at 600 |

- **WHEN** the hit of a row lands
- **THEN** the result is as the row says

#### Scenario: The next hit of the action lands on the restored HP

- **GIVEN** the same holder at 400 HP and an opponent whose action has two hits of 200 damage each
- **WHEN** the action is resolved
- **THEN** the holder has 200 HP after the first hit, 600 after the restore and 400 after the second hit

### Requirement: The priest parts work for both sides

`lowHitPoints`, `Cleanse`, the always-on `RestoreOverTime` with `percentOfMaximum`, and `Rescue` SHALL behave the same for a monster's skill and for a pet's skill as for a character's.

#### Scenario: A monster's heal grows at low HP

- **GIVEN** a monster with intelligence 100, maximum HP 2000 and 599 HP whose skill has a `Restore` of `HitPoints` with `Intelligence` × 6 and `lowHitPoints` below 30, multiplier 1.5
- **WHEN** the monster's skill is activated
- **THEN** the monster is restored 900 HP

#### Scenario: A monster ends the character's damage over time

- **GIVEN** a monster on which the character's skill has put a `DamageOverTime` with 3 rounds left, and a monster skill with a `Cleanse` of `count` 1
- **WHEN** the monster's skill is activated in round 2
- **THEN** the monster takes no damage over time at the start of round 3

#### Scenario: A monster restores SP every round

- **GIVEN** a monster with maximum SP 1000 and 500 SP and an always-on `RestoreOverTime` of `SkillPoints` with `percentOfMaximum` 5
- **WHEN** a round starts
- **THEN** the monster has 550 SP and a skill event of the monster with `lasting` true and SP gain 50 is recorded

#### Scenario: A monster is rescued

- **GIVEN** a monster with maximum HP 1000, 400 HP and an always-on `Rescue` with `hitPointsBelow` 25, `percentOfMaximumHitPoints` 40 and `uses` 1
- **WHEN** the character's hit of 200 lands on the monster
- **THEN** the monster has 600 HP and a skill event of the monster with `triggerKind` `Rescued` and heal 400 is recorded

#### Scenario: A pet is rescued

- **GIVEN** a pet on the field with maximum HP 1000, 1000 HP and the same always-on `Rescue`
- **WHEN** the monster's hit of 800 lands on the pet
- **THEN** the pet has 600 HP, the character's HP is unchanged, and a skill event of the pet with `triggerKind` `Rescued` and heal 400 is recorded

### Requirement: Effect text describes the priest parts

The effect text generated for a skill level SHALL describe the parts with the wording of the table, joined to the rest of the text by the existing rules. The text of `lowHitPoints` SHALL come in full-width brackets right after the amount of its `Restore`, after the text of a `criticalMultiplier` when both are present.

#### Scenario: The parts are written out

##### Example: wording

| Part | Text |
| --- | --- |
| `Restore` `HitPoints` `percentOfDamage` 22 with `lowHitPoints` below 50, multiplier 2 | `回復 HP 傷害×22%（HP 低於 50% 時 ×2）` |
| `Restore` `HitPoints` `Intelligence` × 6 with `lowHitPoints` below 30, multiplier 1.5 | `回復 HP 智力×600%（HP 低於 30% 時 ×1.5）` |
| `Cleanse` with `count` 1 | `解除自己身上 1 個減益` |
| always-on `RestoreOverTime` `SkillPoints` with `percentOfMaximum` 2 | `每回合回復 SP 最大值×2%` |
| `RestoreOverTime` `HitPoints` with `percentOfMaximum` 5 for 2 rounds | `每回合回復 HP 最大值×5%，2 回合` |
| `Rescue` with `hitPointsBelow` 25, `percentOfMaximumHitPoints` 40, `uses` 1 | `HP 低於 25% 時回復最大 HP 的 40%（每場 1 次）` |

- **WHEN** the text is generated for a level with the part of a row
- **THEN** the text contains the text of the row

### Requirement: The priest parts are refused where they are not supported

Loading the content, and checking a draft, SHALL refuse a skill when any of these holds: a `lowHitPoints` lacks `below` or `multiplier`, has a `below` under 1 or above 99, has a `multiplier` of 1 or less or above 10, or is on an effect that is not a `Restore`; a `Cleanse` has a `count` under 1 or above 10 or a `rounds` other than 0, is in a level without conditions, is among a strike's `onHit`, or has a `when`, a `trigger`, a `whileHitPointsBelow`, an `extension` or an `openingRounds`; a `RestoreOverTime` breaks a rule of 「Restoring over rounds」; a `Rescue` has a `hitPointsBelow` under 1 or above 99, a `percentOfMaximumHitPoints` of 0 or less or above 100, a `uses` under 1 or a `rounds` other than 0, is in a level with conditions, is among a strike's `onHit`, or has a `when`, a `trigger`, a `whileHitPointsBelow`, an `extension` or an `openingRounds`. The error SHALL be a `GameContentException` that names the skill and the level.

#### Scenario: Unsupported placements are refused

- **WHEN** the content is loaded with a skill that breaks one of the rules
- **THEN** loading is refused

##### Example: refused skills

| Skill level contains | Result |
| --- | --- |
| a `Restore` with `lowHitPoints` below 0, multiplier 2 | refused |
| a `Restore` with `lowHitPoints` below 100, multiplier 2 | refused |
| a `Restore` with `lowHitPoints` below 50, multiplier 1 | refused |
| a `Restore` with `lowHitPoints` below 50, multiplier 11 | refused |
| a `Restore` with `lowHitPoints` below 50 and no `multiplier` | refused |
| a `Restore` with `lowHitPoints` multiplier 2 and no `below` | refused |
| a `RestoreOverTime` with `lowHitPoints` below 50, multiplier 2 | refused |
| a `Cleanse` with `count` 0 | refused |
| a `Cleanse` with `count` 11 | refused |
| a `Cleanse` with a `when` | refused |
| a `Cleanse` with a `trigger` | refused |
| a `Cleanse` with a `whileHitPointsBelow` | refused |
| a `Cleanse` with an `extension` | refused |
| a `Cleanse` with an `openingRounds` | refused |
| a `Cleanse` in a level without conditions | refused |
| a strike whose `onHit` holds a `Cleanse` | refused |
| a `Cleanse` with `rounds` 2 | refused |
| an always-on `RestoreOverTime` with `rounds` 3 | refused |
| a `RestoreOverTime` with `rounds` 0 in a level with a `Chance` condition | refused |
| a `RestoreOverTime` with both `scaling` and `percentOfMaximum` | refused |
| a `RestoreOverTime` with neither `scaling` nor `percentOfMaximum` | refused |
| a `RestoreOverTime` with `percentOfMaximum` 0 | refused |
| a `RestoreOverTime` with `percentOfMaximum` 101 | refused |
| a `Rescue` with `hitPointsBelow` 0 | refused |
| a `Rescue` with `hitPointsBelow` 100 | refused |
| a `Rescue` with `percentOfMaximumHitPoints` 0 | refused |
| a `Rescue` with `percentOfMaximumHitPoints` 101 | refused |
| a `Rescue` with `uses` 0 | refused |
| a `Rescue` with `rounds` 2 | refused |
| a `Rescue` with a `when` | refused |
| a `Rescue` with a `trigger` | refused |
| a `Rescue` with a `whileHitPointsBelow` | refused |
| a `Rescue` with an `extension` | refused |
| a `Rescue` with an `openingRounds` | refused |
| a `Rescue` in a level with a `Chance` condition | refused |
| a strike whose `onHit` holds a `Rescue` | refused |
| a `Restore` with `lowHitPoints` below 50, multiplier 2 in a strike's `onHit` | loads |
| a `Cleanse` with `count` 1 in a support skill's level with a `HitPointsBelow` condition | loads |
| an always-on `RestoreOverTime` of `SkillPoints` with `percentOfMaximum` 2 and `rounds` 0 | loads |
| an always-on `Rescue` 25, 40, `uses` 1 | loads |
