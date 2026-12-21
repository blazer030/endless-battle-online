## ADDED Requirements

### Requirement: Stat changes on the caster's pet

A `StatChange` effect SHALL accept the target `Pet`. With that target the effect SHALL change the abilities of the pet carried by the hero who has the effect, and SHALL NOT change the caster's or the opponent's. The stats accepted with target `Pet` SHALL be `PhysicalDamage`, `MagicDamage`, `PhysicalArmor`, `MagicArmor` and the eight battle ratings, each with `percent` or `amount`, and `EntryRate`, a stat that exists for this target only, with `amount` in percentage points (capability `pet-combat`, requirement "The pet's entry is rolled once a round until it enters").

While the effect is in force and the pet is on the field, the pet's abilities SHALL be computed in this order: the pet's own effects on itself, then the hero's changes with target `Pet` applied to that result the way a caster's own changes are applied, then the hero's changes with target `OwnSide`, then the monster's changes on the pet. The change SHALL hold for every hit the pet throws and every hit it takes, whether or not the pet acts in that round. The effect SHALL count down with its skill whether or not the pet is on the field, and SHALL change nothing while the pet is off the field or has fallen (`EntryRate` excepted, which acts on a pet off the field). The effect SHALL NOT end when the pet falls: it keeps counting down and acts again on a pet that a `PetRevive` returns. A change with target `Pet` SHALL NOT be multiplied by `BuffAmplify`, and SHALL NOT be raised by `CastAmplify`; a lasting support skill whose effects are all parts on the pet SHALL NOT be counted by `BuffAmplify`, as the requirement "The tamer parts beside the parts of the other tier-two jobs" says.

#### Scenario: The order with a change on the own side

- **GIVEN** a pet on the field with physical damage 100 to 100 whose own skill raises its physical damage by 50%, a hero's always-on `StatChange` with target `Pet` raising `PhysicalDamage` by 20%, and a hero's `StatChange` with target `OwnSide` raising `PhysicalDamage` by 10% in force
- **WHEN** the pet's physical damage in force is computed
- **THEN** it is 198 to 198, the three changes applied in the order the pet's own, the hero's on the pet, the hero's on the own side

#### Scenario: The pet hits harder

- **GIVEN** a hero with an always-on `StatChange` with target `Pet` raising `PhysicalDamage` by 20%, and a pet on the field with physical damage 100 to 100
- **WHEN** the pet's normal attack lands without a critical on a monster with physical armor 0
- **THEN** the monster loses 120 HP, and the hero's own physical damage is unchanged

#### Scenario: The pet's own change comes first

##### Example: pet physical damage 100 to 100

| The pet's own skill | The hero's change on the pet | Physical damage in force |
| --- | --- | --- |
| none | +20% | 120 to 120 |
| +50% | +20% | 180 to 180 |
| +50% | none | 150 to 150 |

#### Scenario: A change for one round ends with it

- **GIVEN** a hero's support skill with a `StatChange` with target `Pet` raising `MagicDamage` by 25% for 1 round, activated in round 3
- **WHEN** the pet strikes in round 3 and in round 4
- **THEN** the pet's magic damage is raised in round 3 and is its own value in round 4

### Requirement: The pet strikes along with an attack skill

An effect of kind `PetAssist` SHALL have `percent`, a number greater than 0 and at most 10000, an optional `alwaysHit`, an optional `bonus` with `petHitPointsAbove` (1 to 99) and `percent` (greater than 0), and `rounds` 0. When the hero's attack skill of that level has thrown its strikes, the effects waiting for the strikes have been settled, and neither the hero nor the monster has fallen, a pet that was on the field when the skill activated and is still on the field SHALL throw one extra hit at the monster, inside the hero's action.

The extra hit SHALL be resolved as one hit of a strike entry of source `NormalAttack` at `percent`, thrown by the pet: its side is chosen the way the pet's normal attack chooses it, and hit, critical, damage, element, armor and magic resistance SHALL come from the pet's own abilities and effects against the monster. With `alwaysHit` true the hit SHALL be resolved as with the strike adjustment `AlwaysHit`. With `bonus`, when the pet's HP × 100 is above `petHitPointsAbove` × its maximum HP at that moment, the hit's multiplier SHALL be `percent` × (100 + `bonus.percent`) ÷ 100, applied to the damage before armor in one step with one rounding.

The extra hit SHALL NOT be the pet's action: no vigor roll and no stun roll SHALL be made for it, it SHALL be thrown in a round in which the pet is skipped, the pet's attack skills SHALL NOT be tried for it, and a pet that acts in that round SHALL still make its own strike after the hero's action. It SHALL be recorded as an attack event with attacker `Pet` and target `Monster` and SHALL take one action of battle time, as a strike of the pet does. For the monster it SHALL be a hit like any other — a reflection of the monster falls on the pet, the monster's damage cap and endurance apply, the monster's evade trigger starts on a physical miss — its damage SHALL count toward the damage dealt, and the monster falling to it SHALL win the fight. It SHALL NOT trigger any skill or effect of the pet (after-hit skills, follow-ups, layers, executions) and SHALL NOT count as a hit of the hero (no `onHit`, no count for `when`, no extension, no layer, no normal-attack trigger).

#### Scenario: The pet adds its hit

- **GIVEN** a hero's attack skill with one strike and a `PetAssist` of 80, and a pet on the field with physical damage 100 to 100 and no magic damage
- **WHEN** the skill activates against a monster with physical armor 0 and the pet's hit lands without a critical
- **THEN** after the hero's attack event an attack event with attacker `Pet` is recorded and the monster loses 80 HP to it

#### Scenario: A skipped pet still adds its hit

- **GIVEN** a pet on the field whose vigor roll failed in this round, and a hero's attack skill with a `PetAssist` that activates
- **WHEN** the round runs
- **THEN** exactly one attack event with attacker `Pet` is recorded in that round, right after the hero's strikes, and the monster's hits of that round are resolved against the hero

#### Scenario: A pet that acts hits twice

- **GIVEN** a pet that acts in this round and a hero's attack skill with a `PetAssist` that activates
- **WHEN** nobody falls
- **THEN** two attack events with attacker `Pet` are recorded after the hero's strikes: the extra hit, then the pet's own strike

#### Scenario: The bonus looks at the pet's HP

##### Example: `PetAssist` 120 with bonus above 50 of 30 percent, pet physical damage 100 to 100, no critical

| The pet's HP | Damage before armor |
| --- | --- |
| 600 of 1000 | 156 |
| 500 of 1000 | 120 |
| 100 of 1000 | 120 |

#### Scenario: A sure hit

- **GIVEN** a `PetAssist` with `alwaysHit` true and a monster whose evasion makes every physical hit miss
- **WHEN** the pet's extra hit is physical
- **THEN** it lands

#### Scenario: No pet on the field

- **GIVEN** a scripted random source and a hero's attack skill with a `PetAssist`, with the pet off the field, fallen, or brought onto the field by a `PetEntry` of the same activation
- **WHEN** the skill activates
- **THEN** no attack event with attacker `Pet` is recorded for the extra hit and no random number is consumed for it

#### Scenario: The monster falls to the hero's strike

- **WHEN** the hero's strike brings the monster to 0 HP
- **THEN** the pet throws no extra hit

### Requirement: Bringing the pet onto the field

An effect of kind `PetEntry` SHALL have `rolled`, true or false, and `rounds` 0. When it takes effect and the hero carries a pet that is off the field and has not fallen: with `rolled` false the pet SHALL enter when its entry chance (capability `pet-combat`) is above 0, and SHALL stay off the field when it is 0, without a roll; with `rolled` true the entry chance SHALL be rolled once and the pet SHALL enter when the roll succeeds, a chance of 0 still consuming its roll. In every other case — no pet carried, the pet on the field, the pet fallen, or the monster or the hero already at 0 HP when the effect would take effect — the effect SHALL do nothing and SHALL consume no random number. The effect SHALL be allowed as a level effect of a support skill, taking effect at the activation, and as a level effect with `when` of an attack skill with strikes, taking effect when the strikes are done and the `when` holds. What entering means for the rest of the round SHALL be as capability `pet-combat` defines.

#### Scenario: The pet is called in

- **GIVEN** a pet off the field with an entry chance of 26% and a hero's support skill with a `PetEntry` with `rolled` false
- **WHEN** the skill activates
- **THEN** a pet-enter event is recorded right after the skill event and no random number is consumed for the entry

#### Scenario: A pet too strong to enter stays out

- **GIVEN** a pet off the field with an entry chance of 0% and a `PetEntry` with `rolled` false
- **WHEN** the effect takes effect
- **THEN** no pet-enter event is recorded

#### Scenario: A roll after the strike lands

- **GIVEN** a scripted random source, a pet off the field and a hero's attack skill with one strike and a `PetEntry` with `rolled` true and `when` `AnyStrikeHit`
- **WHEN** the strike lands
- **THEN** exactly one random number is consumed for the entry, and on success a pet-enter event is recorded after the attack event

#### Scenario: No roll after a miss

- **GIVEN** the same skill
- **WHEN** the strike misses
- **THEN** no random number is consumed for the entry

#### Scenario: No roll after the monster falls

- **GIVEN** the same skill, a scripted random source and a pet off the field
- **WHEN** the strike lands and brings the monster to 0 HP
- **THEN** no random number is consumed for the entry, no pet-enter event is recorded and the fight is won

### Requirement: Restoring the pet

An effect of kind `PetRestore` SHALL have `percentOfMaximumHitPoints`, greater than 0 and at most 100, and `rounds` 0, and SHALL be allowed only as a level effect of a support skill's level that has conditions. When it takes effect and the hero's pet is on the field, the pet SHALL regain its maximum HP × the percent ÷ 100, rounded half away from zero, and not more than brings it to its maximum HP. When the amount regained is above 0, a skill event SHALL be recorded right after the skill event of the cast, at the same battle time, with `caster` `Pet`, the id, name and level of the hero's skill, `triggered` true, `triggerKind` null, `heal` the amount regained and `manaPointsAfter` the pet's SP. When the pet is not on the field or nothing is regained, no such event SHALL be recorded.

#### Scenario: The pet regains HP

##### Example: pet maximum HP 1000

| Pet HP before | Percent | Pet HP after | `heal` of the pet's skill event |
| --- | --- | --- | --- |
| 400 | 15 | 550 | 150 |
| 950 | 30 | 1000 | 50 |
| 1000 | 30 | 1000 | no event |

#### Scenario: A pet off the field is not restored

- **GIVEN** a hero's support skill with a `PetRestore` and a pet that has fallen
- **WHEN** the skill activates
- **THEN** no skill event with `caster` `Pet` is recorded

### Requirement: Keeping the pet active

An effect of kind `PetAlwaysActs` SHALL have `rounds` of at least 1 and SHALL be allowed only as a level effect of a support skill's level that has conditions. While it is in force, the hero's pet on the field SHALL act in each pet step without a vigor roll (capability `pet-combat`, requirement "A pet on the field acts only when its vigor roll passes"); a stun of the monster carried into the round SHALL still be rolled first and SHALL still skip the pet when it stuns. `rounds` SHALL count as for every lasting effect, the round of the activation included; as the pet step of that round has passed when a support skill activates, an effect with `rounds` 3 covers the pet steps of the two rounds that follow. The effect SHALL NOT change the entry roll of a pet off the field.

#### Scenario: Two rounds without a vigor roll

- **GIVEN** a scripted random source, a pet on the field at 10% HP, and a hero's support skill with `PetAlwaysActs` for 3 rounds activated in round 2
- **WHEN** rounds 3, 4 and 5 run and the pet is not stunned
- **THEN** no random number is consumed for vigor in rounds 3 and 4 and the pet acts in both, and in round 5 the vigor roll is made again

### Requirement: Returning a fallen pet

An effect of kind `PetRevive` SHALL have `uses`, at least 1, `percentOfMaximumHitPoints`, greater than 0 and at most 100, and `rounds` 0, as `Endure` has, and SHALL be allowed only in a level without conditions. When the hero's pet falls (capability `pet-combat`, requirement "A pet at 0 HP leaves the fight"), whatever brought it to 0 HP, and the hero has a `PetRevive` with a use left in that fight, one use SHALL be spent and the pet SHALL return to the field at once with its maximum HP × the percent ÷ 100, rounded half away from zero and at least 1. Right after the pet-defeat event and at the same battle time, a skill event of the hero SHALL be recorded with the skill's id, name and level, `triggered` true and `triggerKind` `PetRevived`, followed by a pet-enter event with the HP the pet returns with.

Whatever felled the pet SHALL end for that pet as it does for a pet that stays down, although the pet is back at once: the hit that felled it SHALL NOT go on to an `Execute`, be reflected by the pet, start a `Rescue` of the pet or give the monster the follow-up cast of a hit on a standing target; the other damage-over-time ticks and the other delayed strikes that were due on the pet in that step SHALL NOT land on it; a silence the monster put on the pet SHALL end with the monster's other effects on it; a delayed strike of the monster that was aimed at the pet SHALL fall on the hero, as it does after a pet that stays down; and a pet felled inside its own strike or its own follow-up cast SHALL throw no further hit of that action and the effects of that strike that wait for its hits SHALL NOT apply. Right after the pet returns the abilities of all three combatants SHALL be recomputed, so the pet's always-on effects count again at once.

Everything else of the fall SHALL stand: the lasting effects the pet cast and the monster's effects on it have stopped, the pet SHALL NOT act for the rest of that round, and the hero SHALL be the monster's target for the rest of that round. A pet that falls in the middle of its own strike — to a reflection of the monster — SHALL throw no further hit of that strike after it returns, and a pet that falls to the reflection of its `PetAssist` hit SHALL NOT make its own strike in that round. From the next pet step on the returned pet SHALL be a pet on the field like any other: it SHALL roll its vigor, unless a `PetAlwaysActs` effect of the hero is in force, in which case it acts without the roll; its SP and its cooldowns SHALL be as they were. The hero's effects on the pet — a `StatChange` with target `Pet` and `PetAlwaysActs` — SHALL NOT end when the pet falls: they keep counting down and act on the returned pet. Uses SHALL be counted per skill in slot order and under the same conditions as the uses of `Endure`. With no use left the pet SHALL leave the fight.

What the pet itself has against falling SHALL come first: a pet left at 1 HP by its own `Endure` has not fallen and no use of `PetRevive` is spent; the pet's own `Rescue` restores it by its own rule first, and `PetRevive` is used only when the pet reaches 0 HP.

#### Scenario: The pet returns once

- **GIVEN** a hero with an always-on `PetRevive` of 1 use and 30 percent, and a pet with maximum HP 1000 that is the monster's target
- **WHEN** the first of the monster's three hits brings the pet to 0 HP
- **THEN** the events after that hit are a pet-defeat event, the hero's skill event with `triggerKind` `PetRevived` and a pet-enter event with `healthPoints` 300, the second and third hits have `target` `Player`, and the pet does not strike in that round

#### Scenario: Vigor is rolled in the next round

- **GIVEN** the pet of the previous scenario back on the field at 300 of 1000 HP, and no `PetAlwaysActs` effect in force
- **WHEN** the next round's pet step runs
- **THEN** a vigor roll is made with a chance of 30%

#### Scenario: A returned pet that is kept active does not roll

- **GIVEN** a scripted random source, a hero's `PetAlwaysActs` effect with 2 rounds left, and a pet that fell and was returned at 300 of 1000 HP in this round
- **WHEN** the next round's pet step runs
- **THEN** no random number is consumed for vigor and the pet acts in that round

#### Scenario: The hero's change on the pet outlasts the fall

- **GIVEN** a hero with an always-on `StatChange` with target `Pet` raising `PhysicalDamage` by 20%, and a pet with physical damage 100 to 100 that fell and was returned
- **WHEN** the returned pet's normal attack lands without a critical on a monster with physical armor 0 in a later round
- **THEN** the monster loses 120 HP

#### Scenario: What the pet cast and what was on the pet stay ended

- **GIVEN** a pet whose skill lowering the opponent's physical armor by 50% has 2 rounds left on a monster with physical armor 100, a monster's `Stun` of chance 100 and a monster's lowering of the opponent's physical damage by 50%, both with 2 rounds left on the pet, and a hero with a `PetRevive` use left
- **WHEN** the pet falls, returns, and the next round runs
- **THEN** the hero's physical hit of that round is resolved against physical armor 100, no stun roll is made for the pet in the pet step, and the pet's physical damage is its own value

#### Scenario: Felled by a reflection in its own strike

- **GIVEN** a pet at 10 HP that acts in this round and whose attack skill has three strikes, a monster whose reflection returns 50 damage for the first strike, and a hero with a `PetRevive` use left
- **WHEN** the pet's first strike lands
- **THEN** the events are the pet's attack event, the monster's `Reflected` skill event, a pet-defeat event, the hero's `PetRevived` skill event and a pet-enter event, and no second or third attack event of the pet is recorded in that round

#### Scenario: Felled by the reflection of the extra hit

- **GIVEN** a pet at 10 HP that acts in this round, a hero's attack skill with a `PetAssist` that activates, a monster whose reflection returns 50 damage for the extra hit, and a hero with a `PetRevive` use left
- **WHEN** the extra hit lands
- **THEN** the pet falls and returns, and no attack event of the pet's own strike is recorded in that round

#### Scenario: The pet's own endurance comes first

- **GIVEN** a pet whose species has an always-on `Endure` of 1 use, and a hero with a `PetRevive` of 1 use
- **WHEN** a hit would bring the pet to 0 HP, and a later hit brings it to 0 HP
- **THEN** the first time the pet is left at 1 HP with a skill event of the pet with `triggerKind` `Endured` and no pet-defeat event, and the second time the pet falls and is returned by `PetRevive`

#### Scenario: The second fall is final

- **GIVEN** a pet that has been returned once by a `PetRevive` of 1 use
- **WHEN** it falls again in the same fight
- **THEN** only the pet-defeat event is recorded and no entry roll and no vigor roll is made in the rounds after

#### Scenario: Returned from poison at the start of a round

- **GIVEN** a pet on the field brought to 0 HP by a monster's damage over time at the start of a round, and a hero with a `PetRevive` use left
- **WHEN** that round goes on
- **THEN** the pet returns, and the pet step of that same round makes a vigor roll for it

### Requirement: The tamer parts act only for a hero with a pet

The parts of this change — a `StatChange` with target `Pet`, `PetAssist`, `PetEntry`, `PetRestore`, `PetAlwaysActs`, `PetRevive` and the condition `PetAbsentOrHitPointsBelow` — SHALL act only when the caster is the hero, that is the combatant on the player's side of the fight (a mercenary fighting in the player's place included), and only on the pet that hero carries. A skill a weapon gives is the hero's skill. A hero without a carried pet SHALL fight exactly as if the skill had none of these effects: the effects do nothing, consume no random number and record no event, the condition never holds, and every other part of the skill — its strikes, its costs, its cooldown — works as usual. In a monster's skill and in a pet's own skill these parts SHALL load, SHALL do nothing, SHALL consume no random number, and the condition SHALL never hold.

#### Scenario: A hero without a pet uses the attack skill alone

- **GIVEN** a scripted random source and a hero without a carried pet whose attack skill has one strike, a `PetAssist` and a `PetEntry` with `rolled` true and `when` `AnyStrikeHit`
- **WHEN** the skill activates and the strike lands
- **THEN** the skill point cost is paid, the hero's strike is resolved, and the events and the random numbers consumed are the same as for the same skill without the two effects

#### Scenario: A monster's skill with the parts

- **GIVEN** a monster whose attack skill has one strike and a `PetAssist`, and whose always-on skill has a `PetRevive`
- **WHEN** a fight is fought against a hero with a pet
- **THEN** the monster's strike is resolved as usual, no extra hit is thrown for the monster, and the hero's pet leaves the fight when it falls

#### Scenario: A pet's own skill with the parts

- **GIVEN** a pet whose species has an always-on skill with a `StatChange` with target `Pet` raising `PhysicalDamage` by 20% and a `PetRevive`
- **WHEN** a fight is fought
- **THEN** the pet's physical damage is its own value and the pet leaves the fight when it falls

#### Scenario: The pet condition never holds for a monster

- **GIVEN** a monster's support skill whose only condition is `PetAbsentOrHitPointsBelow` 50
- **WHEN** a fight is fought
- **THEN** the skill never activates and no random number is drawn for it

### Requirement: The tamer parts beside the parts of the other tier-two jobs

The parts of this capability that came with 祈禱師, 吟遊詩人, 魔導師, 格鬥家, 元素劍士 and 咒術師 SHALL meet the tamer parts as follows; where a point only repeats an existing rule it says so.

- Delayed strikes (capability `skill-strikes`, 「A level's strikes can be delayed」): a level with `strikeDelayRounds` SHALL NOT hold a `PetAssist` or a `PetEntry`. The pet's extra hit of a `PetAssist` is a hit thrown now and SHALL NOT be delayed by anything. Pending delayed strikes of the pet are lost when it falls, as that requirement already says, and SHALL stay lost when a `PetRevive` returns it.
- Follow-up skills (timing `AfterNormalAttackHit`): such a skill SHALL NOT hold a `PetAssist` or a `PetEntry`. The pet's extra hit SHALL NOT start a follow-up skill of the hero or of the pet, and a follow-up skill of the hero thrown in the same action comes after the extra hit only when the hero's own hit that started it comes after — the order of the hero's hits is unchanged.
- `countsAsNormalAttack`: an attack skill whose entries count as normal attacks MAY hold a `PetAssist`; the extra hit is the pet's, so it SHALL NOT count as a normal attack of the hero for any trigger.
- `stacking` (「Stacking a stat change on attack hits」): a `StatChange` with target `Pet` SHALL NOT take a `stacking`. The pet's extra hit SHALL add no layer to a `stacking` of the hero and none to one of the pet.
- `SkillActivationChance`: it is not among the stats accepted with target `Pet`. A change of the hero with target `OwnSide` reaches the pet as that part already says.
- `BuffAmplify`, `CastAmplify` and `whileBuffed`: a `StatChange` with target `Pet`, a `PetAlwaysActs` and a `PetRevive` are not effects on their caster: they SHALL NOT be amplified, SHALL NOT be counted by a `BuffAmplify`, and SHALL NOT make the hero buffed for `whileBuffed`. A support skill whose effects are only tamer parts SHALL draw no `CastAmplify` roll.
- `Cleanse`: the tamer parts are not harmful effects and no `Cleanse` ends them. A `Cleanse` of the hero SHALL NOT end what the monster put on the pet.
- Layered damage over time (「Damage over time can build up in layers」): the layers the monster has on the pet are effects on the pet and SHALL end with every layer when the pet falls; on a pet that a `PetRevive` returns, a later application SHALL start from no layers. The layers of the pet's own skill on the monster are effects the pet cast and SHALL end when it falls.
- `DamageOverTimeBoost`: it raises the ticks of its holder's own skills only; the hero's does not raise the pet's ticks and a `StatChange` with target `Pet` does not either.
- `DamageToSkillPoints`, `DamageCap`, `Endure`, `Reflect`, `Rescue` of the monster: the pet's extra hit is a hit of the pet for each of them, as the requirement 「The pet strikes along with an attack skill」 says. The pet's own `DamageToSkillPoints`, `DamageCap`, `Endure` and `Rescue` act on the hits the pet takes as before, and come before a `PetRevive`.
- `TrueDamageShare`, a random or fixed element of the hero's skill, `NextHit` of the hero: they belong to the hero's hits and SHALL NOT change the pet's extra hit; the extra hit takes the pet's own `NextHit` when the pet has one in force and uses it up, as a hit of the pet does.
- `Rescue` of the hero does not act for the pet, and a `PetRestore` is not a heal of the hero: nothing that looks at the hero's heals sees it.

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

### Requirement: Effect text describes the tamer parts

The effect text generated for a skill level SHALL describe the parts with the wording of the table, joined to the rest of the text by the existing rules (a `when` prefix and a trailing `，<n> 回合` included), and the trigger row SHALL describe the condition with the wording of its row.

#### Scenario: The parts are written out

##### Example: wording

| Part | Text |
| --- | --- |
| `StatChange` with target `Pet`, `PhysicalDamage`, percent 10, `rounds` 0 | `寵物物理傷害 +10%` |
| `StatChange` with target `Pet`, `MagicDamage`, percent 25, 1 round | `寵物魔法傷害 +25%，1 回合` |
| `StatChange` with target `Pet`, `EntryRate`, amount 10, `rounds` 0 | `寵物登場率 +10%` |
| `PetAssist` 80 | `寵物在場時追擊 80% 普通攻擊的傷害` |
| `PetAssist` 98 with `alwaysHit` | `寵物在場時追擊 98% 普通攻擊的傷害（必定命中）` |
| `PetAssist` 120 with `alwaysHit` and bonus above 50 of 30 percent | `寵物在場時追擊 120% 普通攻擊的傷害（必定命中、寵物 HP 高於 50% 時傷害 +30%）` |
| `PetEntry` with `rolled` false | `寵物登場` |
| `PetEntry` with `rolled` true and `when` `AnyStrikeHit` | `任一下命中後 擲一次寵物登場` |
| `PetRestore` 15 | `回復寵物 HP 最大值×15%` |
| `PetAlwaysActs` for 3 rounds | `寵物必定行動，3 回合` |
| `PetRevive` with 1 use and 30 percent | `寵物倒下時以最大 HP 的 30% 回到場上（每場 1 次）` |
| condition `PetAbsentOrHitPointsBelow` 50 | `寵物不在場或寵物 HP 低於 50%` |

- **WHEN** the text is generated for a level with the part of a row
- **THEN** the text contains the text of the row

### Requirement: The tamer parts are refused where they are not supported

Loading the content, and checking a draft, SHALL refuse a skill when any of these holds:

- a `StatChange` with target `Pet` names a stat other than `PhysicalDamage`, `MagicDamage`, `PhysicalArmor`, `MagicArmor`, the eight battle ratings and `EntryRate`; has `scaling`, `chance`, `when`, `trigger`, `whileHitPointsBelow`, `openingRounds`, `extension` or `stacking`; is among a strike's `onHit`; or is in an attack skill;
- a `StatChange` names `EntryRate` with a target other than `Pet`, or with `percent`;
- a `PetAssist` has a `percent` of 0 or less or above 10000, an `alwaysHit` or a `bonus` written as `null`, a `bonus` whose `petHitPointsAbove` is outside 1 to 99 or whose `percent` is 0 or less, a `rounds` other than 0, a `when` or a `trigger`; is among a strike's `onHit`; is in a level without strikes, in a level with `strikeDelayRounds`, in a skill that is not an attack skill or in a skill of timing `AfterNormalAttackHit`; or is the second `PetAssist` of its level;
- a `PetEntry` has no `rolled`, has a `rounds` other than 0 or a `trigger`, is among a strike's `onHit`, is in a level without conditions, is in an attack skill without `when`, is in a support skill with `when`, is in a level with `strikeDelayRounds`, or is in a skill of timing `AfterNormalAttackHit`;
- a `PetRestore` has a `percentOfMaximumHitPoints` of 0 or less or above 100, a `rounds` other than 0, a `when` or a `trigger`; is among a strike's `onHit`; is in a level without conditions; or is in an attack skill;
- a `PetAlwaysActs` has `rounds` below 1, a `when`, a `trigger` or an `extension`; is among a strike's `onHit`; is in a level without conditions; or is in an attack skill;
- a `PetRevive` has `uses` below 1, a `percentOfMaximumHitPoints` of 0 or less or above 100, a `rounds` other than 0, a `when` or a `trigger`; is among a strike's `onHit`; or is in a level with conditions;
- a `PetAbsentOrHitPointsBelow` condition has a `percent` outside 1 to 100.

The error SHALL be a `GameContentException` that names the skill and the level.

#### Scenario: Unsupported placements are refused

- **WHEN** the content is loaded with a skill that breaks one of the rules
- **THEN** loading is refused

##### Example: refused skills

| Skill level contains | Result |
| --- | --- |
| `StatChange` with target `Pet` on `HitRate` | refused |
| `StatChange` with target `Pet` with `scaling` | refused |
| a strike whose `onHit` holds a `StatChange` with target `Pet` | refused |
| `StatChange` with target `Pet` in an attack skill's level | refused |
| `StatChange` with target `Caster` on `EntryRate` | refused |
| `StatChange` with target `Pet` on `EntryRate` with `percent` | refused |
| `PetAssist` 0 | refused |
| `PetAssist` 10000 in an attack skill's level with strikes | loads |
| `PetAssist` 10001 | refused |
| `PetAssist` 80 with `alwaysHit` written as `null` | refused |
| `PetAssist` 80 with `bonus` written as `null` | refused |
| `PetAssist` 80 with bonus above 100 | refused |
| `PetAssist` 80 in a support skill's level | refused |
| two `PetAssist` in one level | refused |
| `PetEntry` without `rolled` | refused |
| `PetEntry` in an always-on level | refused |
| `PetEntry` without `when` in an attack skill's level | refused |
| `PetRestore` 0 | refused |
| `PetRestore` 100 in a support skill's level with conditions | loads |
| `PetRestore` 101 | refused |
| `PetRestore` 15 in an attack skill's level | refused |
| `PetAlwaysActs` with `rounds` 0 | refused |
| `PetRevive` with `uses` 0 | refused |
| `PetRevive` with 1 use and 101 percent | refused |
| `PetRevive` in a level with a `Chance` condition | refused |
| `PetRevive` with `rounds` 3 | refused |
| `PetRestore` 15 with `rounds` 2 | refused |
| condition `PetAbsentOrHitPointsBelow` 0 | refused |
| condition `PetAbsentOrHitPointsBelow` 100 | loads |
| condition `PetAbsentOrHitPointsBelow` 101 | refused |
| `StatChange` with target `Pet` on `PhysicalDamage` percent 10 in an always-on level | loads |
| `PetAssist` 80 in an attack skill's level with strikes | loads |
| `PetEntry` with `rolled` true and `when` `AnyStrikeHit` in an attack skill's level with strikes | loads |
| `PetRevive` with 1 use, 30 percent and `rounds` 0 in an always-on level | loads |
| `PetRevive` with 1 use and 30 percent and no `rounds` written in an always-on level | loads |

## MODIFIED Requirements

### Requirement: Activation conditions are a list

Condition kinds SHALL be `Chance`, `HitPointsBelow`, `HitPointsBelowOpponent`, `StatAbove`, `SkillPointsBelow` and `PetAbsentOrHitPointsBelow`. `PetAbsentOrHitPointsBelow` SHALL have `percent` from 1 to 100, SHALL need no roll, and SHALL hold only when the caster is the hero (requirement "The tamer parts act only for a hero with a pet") with a carried pet that has not fallen and either that pet is off the field and its entry chance (capability `pet-combat`) is above 0, or that pet is on the field and its HP × 100 is below `percent` × its maximum HP. A skill SHALL activate only when all of its conditions hold, and all of its effects SHALL then apply. An effect kind whose catalogue entry has a `chance` value (`StatChange` on either side, `BonusDamage`, `Stun` and `Silence`) SHALL take effect only when its own roll succeeds, and this roll SHALL NOT affect the skill's other effects. `StatChange` and `BonusDamage` SHALL roll once after the skill activates; `Stun` SHALL roll before each of the opponent's actions while it lasts; `Silence` SHALL keep its chance for when monsters use skills. A level with no conditions SHALL be always on: it applies without a roll, and SHALL have no costs, zero effect rounds and zero cooldown. While any effect of an activated skill is still lasting, the skill SHALL NOT activate again, and no condition SHALL be checked or rolled for it. Checks SHALL run in this order: lasting or cooling down, conditions that need no roll, affordability of costs, then `Chance`; a failing check SHALL stop the rest, so no random number is drawn.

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
