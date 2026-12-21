## MODIFIED Requirements

### Requirement: Activation conditions are a list

Condition kinds SHALL be `Chance`, `HitPointsBelow`, `HitPointsBelowOpponent`, `StatAbove`, `SkillPointsBelow`, `PetAbsentOrHitPointsBelow` and `AllyHitPointsBelow`. `AllyHitPointsBelow` SHALL have `percent` from 1 to 100, SHALL need no roll, and SHALL hold when the HP × 100 of any ally of the caster (requirement "Restores and cleanses can go to an ally") is below `percent` × that ally's maximum HP; for a caster whose only ally is itself it SHALL hold exactly when `HitPointsBelow` with the same percent would. `PetAbsentOrHitPointsBelow` SHALL have `percent` from 1 to 100, SHALL need no roll, and SHALL hold only when the caster is the hero (requirement "The tamer parts act only for a hero with a pet") with a carried pet that has not fallen and either that pet is off the field and its entry chance (capability `pet-combat`) is above 0, or that pet is on the field and its HP × 100 is below `percent` × its maximum HP. A skill SHALL activate only when all of its conditions hold, and all of its effects SHALL then apply. An effect kind whose catalogue entry has a `chance` value (`StatChange` on either side, `BonusDamage`, `Stun` and `Silence`) SHALL take effect only when its own roll succeeds, and this roll SHALL NOT affect the skill's other effects. `StatChange` and `BonusDamage` SHALL roll once after the skill activates; `Stun` SHALL roll before each of the opponent's actions while it lasts; `Silence` SHALL keep its chance for when monsters use skills. A level with no conditions SHALL be always on: it applies without a roll, and SHALL have no costs, zero effect rounds and zero cooldown. While any effect of an activated skill is still lasting, the skill SHALL NOT activate again, and no condition SHALL be checked or rolled for it. Checks SHALL run in this order: lasting or cooling down, conditions that need no roll, affordability of costs, then `Chance`; a failing check SHALL stop the rest, so no random number is drawn.

#### Scenario: Two conditions must both hold

- **GIVEN** a skill level with conditions `HitPointsBelow` 30 and `Chance` 30
- **WHEN** the player is at 50% HP
- **THEN** the skill does not activate and no random number is drawn for it

##### Example: combined conditions

| Player HP | Roll (1–100) | Activates |
| --------- | ------------ | --------- |
| 50% | not drawn | no |
| 20% | 25 | yes |
| 20% | 31 | no |

#### Scenario: Chance covers all effects

- **GIVEN** 施毒 with condition `Chance` 25 and effects `StatChange` opponent attack −8% and `DamageOverTime` intelligence × 10%
- **WHEN** the roll is 20
- **THEN** both effects apply

#### Scenario: An effect's own chance is rolled after activation

- **GIVEN** 斯巴達 with conditions `StatAbove` strength and `Chance` 40, and effects `StatChange` caster physicalCriticalChance +20 and `Stun` chance 12
- **WHEN** the player's strength is above the monster's, the activation roll is 30 and the stun roll is 50
- **THEN** the critical chance rises by 20 and the monster is not stunned

#### Scenario: A silenced side does not use skills

- **GIVEN** a combatant hit by `Silence` lasting 2 rounds, whose own skill has condition `Chance` 100
- **WHEN** the next two rounds are resolved
- **THEN** that combatant's skill does not activate and no random number is drawn for it, and it activates again in the round after

#### Scenario: A chance on an effect kind without chance support is rejected

- **WHEN** a `MultiHit` effect has a `chance` value
- **THEN** loading fails with a `GameContentException` that names the skill id and level

#### Scenario: No conditions means always on

- **GIVEN** a passive skill whose levels have no conditions
- **WHEN** the player enters a battle with it equipped
- **THEN** its effects apply from the first round without any roll

#### Scenario: A lasting skill does not activate again

- **GIVEN** a skill level with conditions `HitPointsBelow` 50 and `Chance` 100, and an effect lasting 3 rounds
- **WHEN** it activates in round 1 and the player's HP stays below 50% through round 4
- **THEN** it does not activate in rounds 2 and 3, no random number is drawn for it in those rounds, and it activates again in round 4

#### Scenario: A stat condition blocks the skill

- **GIVEN** 劍雨 with conditions `StatAbove` magicAttack and `Chance` 40
- **WHEN** the player's magic attack is 50 and the monster's magic attack is 60
- **THEN** the skill does not activate, no SP is spent, and no random number is drawn for it

#### Scenario: An always-on level cannot have costs

- **WHEN** a skill level lists no conditions and a `SkillPoints` cost of 3
- **THEN** loading fails with a `GameContentException` that names the skill id and level

#### Scenario: A stat change on the caster can have its own chance

- **GIVEN** a skill level with condition `Chance` 100 and the effect `StatChange` caster physicalDamage +50% for 3 rounds with `chance` 50
- **WHEN** the content is loaded
- **THEN** loading succeeds, and in a battle the effect is in force only when its own roll succeeds
---

#### Scenario: The pet condition

- **GIVEN** a skill level whose only condition is `PetAbsentOrHitPointsBelow` 50, with a skill point cost and a cooldown
- **WHEN** the condition does not hold
- **THEN** the skill does not activate, no SP is spent, no cooldown starts and no random number is drawn for it

##### Example: when it holds

| The caster's pet | Holds |
| --- | --- |
| none carried | no |
| off the field, entry chance 26% | yes |
| off the field, entry chance 0% | no |
| on the field at 400 of 1000 HP | yes |
| on the field at 500 of 1000 HP | no |
| fallen | no |

---

### Requirement: A restore can be multiplied while the caster's HP is low

A `Restore` effect SHALL accept an optional `lowHitPoints` with `below`, a whole number from 1 to 99, and `multiplier`, a number above 1 and at most 10. When the restore is resolved and the caster's HP × 100 is below `below` × the caster's maximum HP, the restored amount SHALL be multiplied by `multiplier` before it is rounded; the HP read SHALL be the caster's HP just before this restore is added and after the costs of the activation are paid. The field SHALL be accepted with each of `scaling`, `percentOfDamage` and `percentOfMaximum`, for either `resource`, in a level's effect list and in a strike's `onHit`; it SHALL read the caster's HP, except on a `Restore` with `target` `Ally` (requirement "Restores and cleanses can go to an ally"), where it SHALL read the HP and the maximum HP of the ally that restore goes to, just before the restore is added. When a `criticalMultiplier` also applies, both SHALL multiply the amount. A `RestoreOverTime` SHALL NOT accept it.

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
---

### Requirement: Removing harmful effects from the caster

An effect of kind `Cleanse` SHALL have `count`, a whole number from 1 to 10, and `rounds` 0, and SHALL be accepted only in the effect list of a level with conditions. When the skill is activated it SHALL end up to `count` harmful effects that are in force on its caster, or, with `target` `Ally`, on the one ally that the requirement "Restores and cleanses can go to an ally" picks. A harmful effect SHALL be an effect of an opposing combatant's skill that lasts for rounds — it came into force from an activation, an `onHit` or a `when` with `rounds` of 1 or more — and is a `Stun`, a `DamageOverTime`, or a `StatChange` whose target is the opponent and whose value — its `percent`, its `amount`, or the amount its `scaling` works out to at that moment — is negative. An effect with a chance of its own whose roll failed is not in force and SHALL NOT count. Whether such an effect is in force on the caster or on an ally at that moment SHALL follow the rules of the `pet-combat` capability. An effect of a level without conditions (with or without `openingRounds`), a silence, and an effect an opposing combatant has on itself SHALL NOT be ended.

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
---

### Requirement: Restoring over rounds

An effect of kind `RestoreOverTime` SHALL have `resource` (`HitPoints` or `SkillPoints`), exactly one of `scaling` (as other scaled effects) and `percentOfMaximum` (a number above 0 and at most 100, a share of the caster's maximum of that resource — of the receiving ally's maximum HP when the effect has `target` `Ally`, requirement "Restores and cleanses can go to an ally" — rounded as other restored amounts), and `rounds`.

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
---

### Requirement: The tamer parts beside the parts of the other tier-two jobs

The parts of this capability that came with 祈禱師, 吟遊詩人, 魔導師, 格鬥家, 元素劍士 and 咒術師 SHALL meet the tamer parts as follows; where a point only repeats an existing rule it says so.

- Delayed strikes (capability `skill-strikes`, 「A level's strikes can be delayed」): a level with `strikeDelayRounds` SHALL NOT hold a `PetAssist` or a `PetEntry`. The pet's extra hit of a `PetAssist` is a hit thrown now and SHALL NOT be delayed by anything. Pending delayed strikes of the pet are lost when it falls, as that requirement already says, and SHALL stay lost when a `PetRevive` returns it.
- Follow-up skills (timing `AfterNormalAttackHit`): such a skill SHALL NOT hold a `PetAssist` or a `PetEntry`. The pet's extra hit SHALL NOT start a follow-up skill of the hero or of the pet, and a follow-up skill of the hero thrown in the same action comes after the extra hit only when the hero's own hit that started it comes after — the order of the hero's hits is unchanged.
- `countsAsNormalAttack`: an attack skill whose entries count as normal attacks MAY hold a `PetAssist`; the extra hit is the pet's, so it SHALL NOT count as a normal attack of the hero for any trigger.
- `stacking` (「Stacking a stat change on attack hits」): a `StatChange` with target `Pet` SHALL NOT take a `stacking`. The pet's extra hit SHALL add no layer to a `stacking` of the hero and none to one of the pet.
- `SkillActivationChance`: it is not among the stats accepted with target `Pet`. A change of the hero with target `OwnSide` reaches the pet as that part already says.
- `BuffAmplify`, `CastAmplify` and `whileBuffed`: a `StatChange` with target `Pet`, a `PetAlwaysActs` and a `PetRevive` are not effects on their caster: they SHALL NOT be amplified, SHALL NOT be counted by a `BuffAmplify`, and SHALL NOT make the hero buffed for `whileBuffed`. A support skill whose effects are only tamer parts SHALL draw no `CastAmplify` roll.
- `Cleanse`: the tamer parts are not harmful effects and no `Cleanse` ends them. A `Cleanse` of the hero without `target` `Ally` SHALL NOT end what the monster put on the pet; one with `target` `Ally` MAY, as the requirement "Restores and cleanses can go to an ally" says.
- Layered damage over time (「Damage over time can build up in layers」): the layers the monster has on the pet are effects on the pet and SHALL end with every layer when the pet falls; on a pet that a `PetRevive` returns, a later application SHALL start from no layers. The layers of the pet's own skill on the monster are effects the pet cast and SHALL end when it falls.
- `DamageOverTimeBoost`: it raises the ticks of its holder's own skills only; the hero's does not raise the pet's ticks and a `StatChange` with target `Pet` does not either.
- `DamageToSkillPoints`, `DamageCap`, `Endure`, `Reflect`, `Rescue` of the monster: the pet's extra hit is a hit of the pet for each of them, as the requirement 「The pet strikes along with an attack skill」 says. The pet's own `DamageToSkillPoints`, `DamageCap`, `Endure` and `Rescue` act on the hits the pet takes as before, and come before a `PetRevive`.
- `TrueDamageShare`, a random or fixed element of the hero's skill, `NextHit` of the hero: they belong to the hero's hits and SHALL NOT change the pet's extra hit; the extra hit takes the pet's own `NextHit` when the pet has one in force and uses it up, as a hit of the pet does.
- `Rescue` of the hero does not act for the pet, and a `PetRestore`, or a `Restore` or `RestoreOverTime` with `target` `Ally` that goes to the pet, is not a heal of the hero: nothing that looks at the hero's heals sees it.

#### Scenario: The pet parts cannot be delayed or follow up

##### Example: refused levels

| Skill level contains | Result |
| --- | --- |
| `strikeDelayRounds` 2 and a `PetAssist` 80 | refused |
| `strikeDelayRounds` 2 and a `PetEntry` with `rolled` true and `when` `AnyStrikeHit` | refused |
| a skill of timing `AfterNormalAttackHit` with a `PetAssist` 80 | refused |
| a skill of timing `AfterNormalAttackHit` with a `PetEntry` with `rolled` true and `when` `AnyStrikeHit` | refused |
| a `StatChange` with target `Pet` and a `stacking` | refused |
| a `StatChange` with target `Pet` on `SkillActivationChance` | refused |
| an attack skill whose entry has `countsAsNormalAttack` and a `PetAssist` 80 | loads |

- **WHEN** the content is loaded with the level of a row
- **THEN** the result is as the row says

#### Scenario: The extra hit starts nothing of the hero

- **GIVEN** a hero with a follow-up skill of timing `AfterNormalAttackHit` and a `stacking` stat change, whose attack skill with `countsAsNormalAttack` and a `PetAssist` activates and misses with every own hit, and a pet on the field whose extra hit lands
- **WHEN** the action is over
- **THEN** the follow-up skill was not thrown and the `stacking` gained no layer

#### Scenario: A change on the pet is not a buff of the hero

##### Example: a hero with a `BuffAmplify` of 10% and a support skill raising the hero's own physical damage by 20% in force

| Also in force | Buffs the `BuffAmplify` counts | The pet's change in force |
| --- | --- | --- |
| an always-on `StatChange` with target `Pet`, `PhysicalDamage` +20% | 1 | +20% |
| a lasting `StatChange` with target `Pet`, `MagicDamage` +25% | 1 | +25% |

- **WHEN** the effects of a row are in force
- **THEN** the count and the pet's change are as the row says

#### Scenario: A support skill of tamer parts only draws no amplify roll

- **GIVEN** a scripted random source and a hero with an always-on `CastAmplify`, whose support skill holds only a `PetEntry`, a `PetRestore`, a `PetAlwaysActs` and a `StatChange` with target `Pet`
- **WHEN** the support skill activates
- **THEN** no random number is consumed for the `CastAmplify` and no `Amplified` event is recorded

#### Scenario: The poison on the pet ends with the fall

- **GIVEN** a monster's layered damage over time with 3 layers and 2 rounds left on the pet, and a hero with a `PetRevive` use left
- **WHEN** the pet falls, returns, and the monster's next application on the pet passes
- **THEN** no tick is taken by the pet in between, and after the application the pet has `perApplication` layers

#### Scenario: The pet's pending strikes stay lost

- **GIVEN** a pet whose delayed strikes are due in round 4, and a hero with a `PetRevive` use left
- **WHEN** the pet falls and returns in round 3
- **THEN** no strike of that skill lands in round 4
---

## ADDED Requirements

### Requirement: Restores and cleanses can go to an ally

A `Restore` of resource `HitPoints`, a `RestoreOverTime` of resource `HitPoints` and a `Cleanse` SHALL accept an optional `target` with the single value `Ally`; without it they SHALL act on the caster as before. The allies of a caster SHALL be the hero and the hero's pet when the caster is the hero and the pet is on the field (it has entered, capability `pet-combat`, and has not fallen); for every other caster — a monster, a pet, a hero without a pet or whose pet is off the field or has fallen — the only ally SHALL be the caster itself, and an effect with `target` `Ally` SHALL then act exactly as the same effect without `target`. A pet that is off the field or has fallen SHALL NOT be brought in or returned by these effects.

A `Restore` with `target` `Ally` SHALL go to the ally whose HP ÷ maximum HP is lower when the restore is resolved, after the costs of the activation are paid; the two SHALL be compared exactly (HP × the other's maximum HP), and when they are equal it SHALL go to the hero. The amount SHALL be worked out as it is for a restore on the caster, from the caster's own stats and with every multiplier that applies to the caster's restores, except that `percentOfMaximum` SHALL be a share of the receiving ally's maximum HP and `lowHitPoints` SHALL read the receiving ally's HP; the amount given SHALL NOT be more than brings that ally to its maximum HP. When it goes to the pet, the skill event of the cast SHALL have `heal` 0 and, when the amount regained is above 0, a skill event SHALL be recorded right after it, at the same battle time, with `caster` `Pet`, the id, name and level of the hero's skill, `triggered` true, `triggerKind` null, `heal` the amount regained and `manaPointsAfter` the pet's SP — the event a `PetRestore` records.

A `RestoreOverTime` with `target` `Ally` SHALL pick its ally by the same rule once, when the skill is activated, and SHALL restore that ally at each of its ticks; the skill SHALL be lasting, cooling down and counted by every other rule exactly as when it restores the caster. When it restores the pet, each tick that regains HP SHALL be recorded as a skill event with `caster` `Pet`, the id, name and level of the hero's skill, `lasting` true, `heal` the amount regained and `manaPointsAfter` the pet's SP, at the time the hero's own tick would have; and the effect SHALL end when the pet falls, also when a `PetRevive` returns the pet at once.

A `Cleanse` with `target` `Ally` SHALL act on the hero when at least one harmful effect is in force on the hero, otherwise on the pet when at least one is in force on the pet, otherwise on nobody; all of its `count` SHALL go to that one ally, by the order the requirement "Removing harmful effects from the caster" sets. One activation SHALL cleanse at most one ally through `target` `Ally`: when a level has several `Cleanse` effects with `target` `Ally`, the ally SHALL be picked once, after the level's `Cleanse` effects without `target` have acted on the caster, and the counts of all of them SHALL go to that one ally, the other ally keeping its harmful effects even when counts are left over. A `Restore` and a `Cleanse` of one activation pick separately and MAY go to different allies.

#### Scenario: Two cleanses of one cast stay on one ally

- **GIVEN** a hero and a pet on the field, each with one harmful effect of the monster in force, and a skill with two `Cleanse` effects, each with `count` 1 and `target` `Ally`
- **WHEN** the skill is activated
- **THEN** the hero's harmful effect ends and the pet's stays

#### Scenario: The heal goes to the ally with the lower share of HP

- **GIVEN** a hero with intelligence 100 and maximum HP 2000 whose pet, maximum HP 1000, is on the field, casting a support skill with `Restore` `HitPoints`, `Intelligence` × 3 and `target` `Ally`

##### Example: who is healed

| Hero HP | Pet HP | Receives | HP after | Events |
| --- | --- | --- | --- | --- |
| 1500 | 400 | pet | pet 700 | the cast with `heal` 0, then a `caster` `Pet` event with `heal` 300 |
| 800 | 500 | hero | hero 1100 | the cast with `heal` 300 |
| 1000 | 500 | hero | hero 1300 | the cast with `heal` 300 |
| 2000 | 900 | pet | pet 1000 | the cast with `heal` 0, then a `caster` `Pet` event with `heal` 100 |

- **WHEN** the skill is activated with the HP of a row
- **THEN** the ally of the row receives the heal and the events are as the row says

#### Scenario: Without a pet on the field it heals the caster

##### Example: the caster and the pet

| Caster | Pet | Receives |
| --- | --- | --- |
| a hero who carries no pet | — | the hero |
| a hero whose pet has not entered this fight | off the field at 100 of 1000 HP | the hero |
| a hero whose pet has fallen | fallen | the hero |
| a monster | — | the monster |
| a pet on the field next to a hero at 100 of 2000 HP | — | the pet itself |

- **WHEN** a `Restore` with `target` `Ally` is resolved for the caster of a row
- **THEN** the combatant of the row receives it, the pet does not enter or return, and the events are those of the same effect without `target`

#### Scenario: The condition looks at both allies

- **GIVEN** a hero with maximum HP 2000 and a skill with the single condition `AllyHitPointsBelow` 60

##### Example: at the support phase

| Hero HP | Pet | Result |
| --- | --- | --- |
| 1200 | on the field at 600 of 1000 HP | not activated |
| 1200 | on the field at 599 of 1000 HP | activated |
| 1199 | on the field at 1000 of 1000 HP | activated |
| 1200 | off the field at 100 of 1000 HP | not activated |
| 1200 | fallen | not activated |
| 1199 | none carried | activated |

- **WHEN** the support phase is reached in the state of a row
- **THEN** the result is as the row says, and no random number is drawn for the condition

#### Scenario: The low-HP multiplier reads the ally that is healed

- **GIVEN** a hero at 2000 of 2000 HP with intelligence 100 and a `Restore` `HitPoints`, `Intelligence` × 6, `target` `Ally`, `lowHitPoints` below 30 with multiplier 1.5, whose pet has maximum HP 2000

##### Example: heal

| Pet HP | Heal of the pet |
| --- | --- |
| 600 | 600 |
| 599 | 900 |

- **WHEN** the restore is resolved with the pet at the HP of a row
- **THEN** the pet regains the value of the row

#### Scenario: A share of the maximum is of the ally's maximum

- **GIVEN** a hero at 2000 of 2000 HP whose pet is on the field at 100 of 1000 HP
- **WHEN** a `Restore` `HitPoints` with `percentOfMaximum` 20 and `target` `Ally` is resolved
- **THEN** the pet regains 200 HP

#### Scenario: A restore over rounds stays with the ally picked at the cast

- **GIVEN** a hero with spirit 100 at 1000 of 1000 HP whose pet is on the field at 700 of 1000 HP, and a skill with `RestoreOverTime` `HitPoints`, `Spirit` × 0.3, 3 rounds, `target` `Ally`
- **WHEN** the skill is activated in round 2 and the hero falls to 300 HP in round 3
- **THEN** the pet regains 30 HP at the tick of each of rounds 3, 4 and 5, each recorded with `caster` `Pet` and `lasting` true, the hero regains nothing from the skill, and the skill is not activated again while it lasts

#### Scenario: The restore over rounds ends when the pet falls

- **GIVEN** the restore over rounds of the scenario above on the pet, and a hero with a `PetRevive`
- **WHEN** the pet falls in round 3 and returns at once
- **THEN** no further tick of the skill restores the pet or the hero, and the skill can be activated again once it has cooled down

#### Scenario: The cleanse goes to the ally that has a harmful effect

- **GIVEN** a hero whose pet is on the field, a monster's `StatChange` of `PhysicalArmor` −20 percent with 3 rounds left, and a `Cleanse` with `count` 1 and `target` `Ally`

##### Example: who is cleansed

| The reduction is in force on | Ended |
| --- | --- |
| the pet only | the pet's |
| the hero only | the hero's |
| both | the hero's; the pet's stays |
| neither | nothing |

- **WHEN** the skill is activated in the state of a row
- **THEN** the result is as the row says

#### Scenario: The heal and the cleanse of one cast go to different allies

- **GIVEN** a hero at 1900 of 2000 HP on whom a monster's armor reduction is in force, whose pet is on the field at 400 of 1000 HP with no harmful effect, and a skill with a `Restore` and a `Cleanse`, both with `target` `Ally`
- **WHEN** the skill is activated
- **THEN** the pet is healed and the hero's armor reduction ends

### Requirement: Effect text describes the ally parts

The generated text SHALL describe the condition `AllyHitPointsBelow` and the effects with `target` `Ally` as the table says; every other part of the text SHALL stay as it is for the same effect without `target`.

#### Scenario: Text of the ally parts

##### Example: text

| Part | Text |
| --- | --- |
| condition `AllyHitPointsBelow` 60 | `我方任一個 HP 低於 60%` |
| `Restore` `HitPoints`, `Intelligence` × 3, `target` `Ally` | `回復我方 HP 較低者的 HP 智力×300%` |
| the same with `lowHitPoints` below 30, multiplier 1.5 | `回復我方 HP 較低者的 HP 智力×300%（對象 HP 低於 30% 時 ×1.5）` |
| `RestoreOverTime` `HitPoints`, `Spirit` × 0.30, 3 rounds, `target` `Ally` | `每回合回復我方 HP 較低者的 HP 精神×30%，3 回合` |
| `Cleanse` with `count` 1 and `target` `Ally` | `解除我方 1 個減益` |

- **WHEN** the text of a part of a row is generated
- **THEN** it is the text of the row

### Requirement: The ally parts are refused where they are not supported

Loading SHALL fail, naming the skill and the level, when `target` on a `Restore`, a `RestoreOverTime` or a `Cleanse` is written with a value other than `Ally` (`null` included), or when an effect with `target` `Ally` is a `Restore` or `RestoreOverTime` of resource `SkillPoints`, is a `Restore` with `percentOfDamage`, is a `RestoreOverTime` with `whileBuffed`, has `when` or `trigger`, is in a strike's `onHit`, is in a level without conditions, or is in a skill that is not a support skill. Loading SHALL also fail when `AllyHitPointsBelow` has a `percent` outside 1 to 100 or is written twice in one level. The effect preview of the admin SHALL report the same problems with the same messages.

#### Scenario: Refused at load

##### Example: content

| Content | Result |
| --- | --- |
| `Restore` `HitPoints` with `target` `Ally` in a support skill's level with conditions | loaded |
| `Cleanse` with `target` `Ally` | loaded |
| `Restore` with `target` `Pet` | refused |
| `Restore` with `target` null | refused |
| `Restore` `SkillPoints` with `target` `Ally` | refused |
| `Restore` `HitPoints` `percentOfDamage` 20 with `target` `Ally` | refused |
| `RestoreOverTime` `SkillPoints` with `target` `Ally` | refused |
| `RestoreOverTime` with `whileBuffed` and `target` `Ally` | refused |
| `Restore` with `target` `Ally` in a level without conditions | refused |
| `Restore` with `target` `Ally` in an attack skill | refused |
| `Restore` with `target` `Ally` in a strike's `onHit` | refused |
| `Restore` with `target` `Ally` and `when` | refused |
| condition `AllyHitPointsBelow` 0 | refused |
| condition `AllyHitPointsBelow` 100 | loaded |
| condition `AllyHitPointsBelow` 101 | refused |

- **WHEN** content with the part of a row is loaded
- **THEN** the result is as the row says, and a refusal names the skill and the level
