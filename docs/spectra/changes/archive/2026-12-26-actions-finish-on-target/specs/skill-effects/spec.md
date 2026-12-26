## MODIFIED Requirements

### Requirement: Executing a weakened opponent on a critical hit

The effect field `trigger` SHALL accept the value `CriticalHit` on an effect of kind `Execute` in a level without conditions. An `Execute` effect SHALL have `opponentHitPointsBelow`, a number from 1 to 99, and `rounds` 0. After a hit of its holder — a normal attack or a skill strike, follow-up strikes included — has landed as a critical and its damage has been applied, when the defender is still alive and the defender's HP × 100 is below `opponentHitPointsBelow` × its maximum HP, the rest of the defender's HP SHALL be removed. A hit with a physical and a magic part SHALL count as a critical when either part is one.

The removed amount SHALL NOT pass armor, magic resistance or damage reduction, SHALL NOT be limited by a `DamageCap`, SHALL NOT be reflected, and SHALL NOT count as a hit: it starts no on-hit effect, layer, extension or follow-up. An `Endure` of the defender SHALL hold against it as against any damage. A hit whose own damage the defender endured — the hit alone would have left it at 0 HP — SHALL NOT execute: the effects of one hit are settled together, the hit was lethal by itself, and the `Endure` answers it. The execution SHALL be checked before the hit is reflected: a defender left at 0 HP by it SHALL NOT reflect the hit, and a defender that endures SHALL reflect the hit as usual. When the defender is left at 0 HP, the strikes left in the same action SHALL still be thrown at it (capability `battle-turn-flow`, requirement "An action is thrown in full at the target it began with"); none of them can execute again, the defender not being alive. Damage over time and reflected damage SHALL NOT execute. An execution SHALL belong to the combatant that holds it and SHALL read the HP of the combatant the hit was resolved against: the holder's effect SHALL NOT be used by the hits of the holder's pet, a pet that holds the effect SHALL execute with its own hits, and a monster's critical hit aimed at the pet SHALL be judged on the pet's HP and SHALL remove the pet's HP (capability `pet-combat`). While the holder is silenced the effect SHALL NOT come into force. Each execution SHALL be recorded as a skill event of the skill with `triggered` true and `triggerKind` `Executed`, carrying the HP removed as its damage and the defender's remaining HP.

#### Scenario: The threshold is read after the critical's damage

- **GIVEN** a holder of an always-on `Execute` with `opponentHitPointsBelow` 15 and a defender with maximum HP 1000 and 300 HP

##### Example: the holder's hit

| Hit | Damage after armor | HP after the hit | Result |
| --- | --- | --- | --- |
| critical | 160 | 140 | executed: 140 more HP removed, defender at 0 |
| critical | 150 | 150 | not executed, defender at 150 |
| not critical | 200 | 100 | not executed, defender at 100 |

- **WHEN** the hit of a row lands
- **THEN** the result is as the row says, and only the executed row records a skill event with `triggerKind` `Executed`

#### Scenario: Enduring holds against the execution

- **GIVEN** the same holder, and a defender with maximum HP 1000, 300 HP and an always-on `Endure` with `uses` 1
- **WHEN** the holder's critical hit of 160 after armor lands, and later another critical hit of 1 after armor lands
- **THEN** after the first hit the defender has 1 HP and the `Executed` skill event carries damage 139, and after the second hit the defender is at 0 HP

#### Scenario: A lethal critical that is endured does not execute

- **GIVEN** the same holder, and a defender with maximum HP 1000, 100 HP and an always-on `Endure` with `uses` 1
- **WHEN** the holder's critical hit of 200 after armor lands
- **THEN** the defender has 1 HP, its `Endure` has no use left, and no skill event with `triggerKind` `Executed` is recorded

#### Scenario: A damage cap limits the hit, not the execution

- **GIVEN** the same holder, and a defender with maximum HP 1000 and an always-on `DamageCap` 10

##### Example: the holder's critical hit of 160 after armor

| Defender HP before | Lost to the hit | HP after the hit | Result |
| --- | --- | --- | --- |
| 300 | 100 | 200 | not executed |
| 240 | 100 | 140 | executed: the remaining 140 HP removed |

- **WHEN** the hit lands on the defender of a row
- **THEN** the result is as the row says

#### Scenario: An executed defender does not reflect

- **GIVEN** the same holder, and a defender with maximum HP 1000, 300 HP and a `Reflect` of 100 percent in force
- **WHEN** the holder's critical hit of 160 after armor lands
- **THEN** the defender is at 0 HP and no skill event with `triggerKind` `Reflected` is recorded

#### Scenario: What does not execute

##### Example: sources

| Source | Result |
| --- | --- |
| a critical hit of the holder's pet, which does not hold the effect, that leaves the defender at 100 of 1000 HP | not executed |
| a tick of damage over time that leaves the defender at 100 of 1000 HP | not executed |
| a critical hit of a silenced holder that leaves the defender at 100 of 1000 HP | not executed |

- **WHEN** the source of a row leaves the defender below the threshold
- **THEN** the defender keeps its HP and no `Executed` skill event is recorded

#### Scenario: The rest of the action is still thrown

- **GIVEN** the same holder activating an attack skill of 3 strikes
- **WHEN** the first strike lands as a critical and the defender is executed
- **THEN** the second and third strikes are thrown at the defender at 0 HP, no second execution is recorded, and the battle ends after the third as after a lethal hit

### Requirement: Returning a fallen pet

An effect of kind `PetRevive` SHALL have `uses`, at least 1, `percentOfMaximumHitPoints`, greater than 0 and at most 100, and `rounds` 0, as `Endure` has, and SHALL be allowed only in a level without conditions. When the hero's pet falls (capability `pet-combat`, requirement "A pet at 0 HP leaves the fight"), whatever brought it to 0 HP, and the hero has a `PetRevive` with a use left in that fight, one use SHALL be spent and the pet SHALL return to the field with its maximum HP × the percent ÷ 100, rounded half away from zero and at least 1. The pet falls, and so returns, only once the action that brought it to 0 HP is over (capability `battle-turn-flow`, requirement "An action is thrown in full at the target it began with"): the hits left in that action land on the pet at 0 HP first. Right after the pet-defeat event and at the same battle time, a skill event of the hero SHALL be recorded with the skill's id, name and level, `triggered` true and `triggerKind` `PetRevived`, followed by a pet-enter event with the HP the pet returns with.

Whatever felled the pet SHALL end for that pet as it does for a pet that stays down, although the pet is back: the hit that felled it SHALL NOT go on to an `Execute`, be reflected by the pet or start a `Rescue` of the pet (the monster's follow-up of that hit is cast as usual, capability `battle-turn-flow`, requirement "An action is thrown in full at the target it began with"); the other damage-over-time ticks and the other delayed strikes that were due on the pet in that step SHALL NOT land on it; a silence the monster put on the pet SHALL end with the monster's other effects on it; a delayed strike of the monster that was aimed at the pet SHALL fall on the hero, as it does after a pet that stays down; and a pet felled inside its own strike or its own follow-up cast SHALL throw no further hit of that action and the effects of that strike that wait for its hits SHALL NOT apply. Right after the pet returns the abilities of all three combatants SHALL be recomputed, so the pet's always-on effects count again at once.

Everything else of the fall SHALL stand: the lasting effects the pet cast and the monster's effects on it have stopped, the pet SHALL NOT act for the rest of that round, and the hero SHALL be the monster's target for the rest of that round. A pet that falls in the middle of its own strike — to a reflection of the monster — SHALL throw no further hit of that strike after it returns, and a pet that falls to the reflection of its `PetAssist` hit SHALL NOT make its own strike in that round. From the next pet step on the returned pet SHALL be a pet on the field like any other: it SHALL roll its vigor, unless a `PetAlwaysActs` effect of the hero is in force, in which case it acts without the roll; its SP and its cooldowns SHALL be as they were. The hero's effects on the pet — a `StatChange` with target `Pet` and `PetAlwaysActs` — SHALL NOT end when the pet falls: they keep counting down and act on the returned pet. Uses SHALL be counted per skill in slot order and under the same conditions as the uses of `Endure`. With no use left the pet SHALL leave the fight.

What the pet itself has against falling SHALL come first: a pet left at 1 HP by its own `Endure` has not fallen and no use of `PetRevive` is spent; the pet's own `Rescue` restores it by its own rule first, and `PetRevive` is used only when the pet reaches 0 HP.

#### Scenario: The pet returns once

- **GIVEN** a hero with an always-on `PetRevive` of 1 use and 30 percent, and a pet with maximum HP 1000 that is the monster's target
- **WHEN** the first of the monster's three hits brings the pet to 0 HP
- **THEN** the second and third hits have `target` `Pet` and leave it at 0 HP, the events after the third hit are a pet-defeat event, the hero's skill event with `triggerKind` `PetRevived` and a pet-enter event with `healthPoints` 300, and the pet does not strike in that round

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

### Requirement: The pet strikes along with an attack skill

An effect of kind `PetAssist` SHALL have `percent`, a number greater than 0 and at most 10000, an optional `alwaysHit`, an optional `bonus` with `petHitPointsAbove` (1 to 99) and `percent` (greater than 0), and `rounds` 0. When the hero's attack skill of that level has thrown its strikes, the effects waiting for the strikes have been settled, and the hero has not fallen, a pet that was on the field when the skill activated and is still on the field SHALL throw one extra hit at the monster, inside the hero's action.

The extra hit SHALL be resolved as one hit of a strike entry of source `NormalAttack` at `percent`, thrown by the pet: its side is chosen the way the pet's normal attack chooses it, and hit, critical, damage, element, armor and magic resistance SHALL come from the pet's own abilities and effects against the monster. With `alwaysHit` true the hit SHALL be resolved as with the strike adjustment `AlwaysHit`. With `bonus`, when the pet's HP × 100 is above `petHitPointsAbove` × its maximum HP at that moment, the hit's multiplier SHALL be `percent` × (100 + `bonus.percent`) ÷ 100, applied to the damage before armor in one step with one rounding.

The extra hit SHALL NOT be the pet's action: no vigor roll and no stun roll SHALL be made for it, it SHALL be thrown in a round in which the pet is skipped, the pet's attack skills SHALL NOT be tried for it, and a pet that acts in that round SHALL still make its own strike after the hero's action. It SHALL be recorded as an attack event with attacker `Pet` and target `Monster` and SHALL take one action of battle time, as a strike of the pet does. For the monster it SHALL be a hit like any other — a reflection of the monster falls on the pet, the monster's damage cap and endurance apply, the monster's evade trigger starts on a physical miss — its damage SHALL count toward the damage dealt, and the monster falling to it SHALL win the fight. It SHALL be thrown even when the hero's strikes have already brought the monster to 0 HP, being part of the hero's action (capability `battle-turn-flow`, requirement "An action is thrown in full at the target it began with"). It SHALL NOT trigger any skill or effect of the pet (after-hit skills, follow-ups, layers, executions) and SHALL NOT count as a hit of the hero (no `onHit`, no count for `when`, no extension, no layer, no normal-attack trigger).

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
- **THEN** the pet still throws its extra hit at the monster at 0 HP, and the monster's defeat is recorded after it

### Requirement: Element effects can roll a random element each round

The `element` of an `AttackElement` or `DefenseElement` effect SHALL accept the value `Random`, and an effect with `element` `Random` SHALL accept `excludeDisadvantaged`, true or false, false when left out. An effect with `element` `Random` SHALL be allowed only in a level without conditions of a skill with timing `BeforeAttack`, SHALL have `rounds` 0, and SHALL NOT have `when`, `trigger`, `whileHitPointsBelow`, `extension` or `openingRounds`. An effect with a fixed element SHALL NOT have `excludeDisadvantaged`.

For every such effect of an equipped skill, one element SHALL be rolled in each round, the first round included, after the pet step and before the support phase of the round order of the `battle-turn-flow` capability, in the order player, pet on the field, monster, and for one combatant its `AttackElement` effects before its `DefenseElement` effects, each in the combatant's skill order. A pet that is not on the field at that moment SHALL NOT roll. A silence on the holder SHALL NOT stop the roll or the element, as for any always-on level. The rolled element SHALL be the holder's attack element or defense element from that roll until the effect's next roll (so for the rest of that round and for the steps of the next round that come before its roll), used exactly as the element of a fixed `AttackElement` or `DefenseElement` effect is, and SHALL stay for the round even when the combatant it was rolled against falls during the round.

The candidates SHALL be the six elements 1 to 6. With `excludeDisadvantaged` true, one element SHALL be left out when the opponent has an element: for an `AttackElement`, the element whose multiplier attacking the opponent's element is the disadvantage multiplier; for a `DefenseElement`, the element against which the opponent's element has the advantage multiplier. The opponent SHALL be the monster for a player and a pet, and the monster's target of the round, decided in the pet step, for the monster. The opponent's element SHALL be the element it entered the battle with — the element of its definition for a monster, the element of its species for a pet, none for a player — and SHALL NOT be an element given by a skill effect. When the opponent has no element, no candidate SHALL be left out. The roll SHALL pick one candidate with equal chance from the battle's random source: with the candidates in ascending order of element number, a roll of k from 1 to the number of candidates picks the k-th.

When several `AttackElement` effects, or several `DefenseElement` effects, are in force on one combatant, the one later in the combatant's skill order SHALL give the element, whether it is fixed or `Random`; every `Random` effect SHALL still make its roll. A battle in which no combatant has such an effect SHALL consume the same random numbers and record the same events as before this capability had the value. No event SHALL be recorded for a roll.

#### Scenario: The defense element changes every round

- **GIVEN** a holder of an always-on `DefenseElement` with `element` `Random`, a monster of element 2 (水), and a random source whose element rolls are 3 in round 1 and 1 in round 2
- **WHEN** the monster's hit lands in both rounds
- **THEN** the attack event of round 1 has `elementMultiplier` 1.2 and that of round 2 has `elementMultiplier` 0.8

#### Scenario: Leaving out the disadvantaged element

##### Example: the opponent is a monster of element 2 (水)

| Effect | Candidates | Never rolled |
| --- | --- | --- |
| `DefenseElement` `Random` | 1, 2, 3, 4, 5, 6 | — |
| `DefenseElement` `Random`, `excludeDisadvantaged` | 1, 2, 4, 5, 6 | 3 (火), which 水 beats |
| `AttackElement` `Random` | 1, 2, 3, 4, 5, 6 | — |
| `AttackElement` `Random`, `excludeDisadvantaged` | 1, 2, 4, 5, 6 | 3 (火), which is weak against 水 |

- **WHEN** the effect of a row is rolled
- **THEN** the candidates are those of the row, and a roll of 3 among five candidates picks element 4

#### Scenario: An opponent without an element

- **GIVEN** a monster with an always-on `AttackElement` `Random` with `excludeDisadvantaged` true, fighting a player with no element effect and no pet on the field
- **WHEN** the element is rolled
- **THEN** there are six candidates, and every hit of the monster has `elementMultiplier` 1

#### Scenario: The monster's candidates follow its target of the round

##### Example: a monster with an always-on `AttackElement` `Random` with `excludeDisadvantaged` true

| The monster's target of the round | Candidates |
| --- | --- |
| the player | 1, 2, 3, 4, 5, 6 |
| a pet of element 2 (水) | 1, 2, 4, 5, 6 |
| the player, in the round after that pet fell | 1, 2, 3, 4, 5, 6 |

- **WHEN** the monster's element is rolled in a round with the target of a row
- **THEN** the candidates are those of the row

#### Scenario: The rolled element stays when the target falls

- **GIVEN** a monster whose attack element of the round was rolled against a pet, and the pet is brought to 0 HP before the monster's later action of that round
- **WHEN** that action lands on the player
- **THEN** the monster attacks with the element rolled for the round

#### Scenario: The later skill gives the element

##### Example: a player with two always-on skills, a monster of element 2 (水)

| Earlier skill | Later skill | Attack element of the round | Element rolls made |
| --- | --- | --- | --- |
| `AttackElement` 地 | `AttackElement` `Random`, rolled 3 | 3 (火) | 1 |
| `AttackElement` `Random`, rolled 3 | `AttackElement` 地 | 1 (地) | 1 |
| `AttackElement` `Random`, rolled 3 | `AttackElement` `Random`, rolled 5 | 5 (風) | 2 |

- **WHEN** the round of a row is resolved
- **THEN** the attack element and the number of rolls are those of the row

#### Scenario: A silenced holder still rolls

- **GIVEN** a silenced holder of an always-on `DefenseElement` `Random`, a monster of element 2 (水) and an element roll of 3
- **WHEN** the monster's hit lands in that round
- **THEN** the attack event has `elementMultiplier` 1.2

#### Scenario: Battles without the effect are unchanged

- **GIVEN** a scripted random source and two sides whose skills have no `Random` element effect
- **WHEN** the battle runs
- **THEN** its events and the random numbers it consumes are the same as before this change

#### Scenario: One roll a round for each effect

- **GIVEN** a player with an always-on `AttackElement` `Random` and an always-on `DefenseElement` `Random`
- **WHEN** a round begins
- **THEN** two element rolls are made after the pet step and before the support phase, the attack element first
