## ADDED Requirements

### Requirement: Stun, silence and damage over time are applied once

A `Stun`, a `Silence` and a `DamageOverTime` SHALL be status ailments. A status ailment SHALL be rolled once, at the moment it starts — the activation of its level, the landing hit of its `onHit` entry, the firing of its `when` or trigger, or, for a `Stun` with `openingRounds`, the beginning of the battle — at its chance × (1 − the afflicted combatant's status resistance rate against the caster, capability `combat-formulas`). A `Stun` and a `Silence` SHALL use their own `chance` (a `Silence` with its `chanceBonus` where it has one); a `DamageOverTime`, layered or not, SHALL have a chance of 100. The rolls of one activation SHALL be made in this order: each effect's own chance as today, then `Stun`, then `Silence`, then `DamageOverTime`, each in the order of the effect list.

When the roll fails the ailment is not applied: it SHALL do nothing, SHALL NOT count as an effect in force, SHALL NOT be rolled again by that activation, and by itself SHALL record no event. When it passes the ailment SHALL work in full for its rounds: no further roll SHALL be made for it and status resistance SHALL NOT reduce it. A tick of a `DamageOverTime` that was applied SHALL be its full amount.

A stun of `rounds` N SHALL stun the afflicted combatant for N rounds, counted from the current round when that combatant's action of this round is still ahead (its attack, or for a pet its strike, has not come yet and it has not been skipped), and from the next round otherwise. While a combatant is stunned, another stun applied to it SHALL NOT stack: the combatant SHALL stay stunned until the later of the two ends. A `StatChange` on the opponent SHALL NOT be a status ailment and SHALL apply as before.

The rule SHALL be the same for the player, the pet and the monster, and for skills of every timing.

#### Scenario: A stun is rolled when it is applied, not at each action

- **GIVEN** a scripted random source, a player's attack skill whose strike has an `onHit` `Stun` of chance 50 for 2 rounds, the player as first attacker, and a monster whose status resistance rate against the player is 30%
- **WHEN** the hit lands in round 1
- **THEN** one roll is made at 35 percent; when it passes the monster loses its actions of rounds 1 and 2 without another roll, and when it fails the monster acts in both rounds without another roll

#### Scenario: A stun that comes after the action counts from the next round

- **GIVEN** a monster that has already attacked in round 1 and a player's `onHit` `Stun` of chance 100 for 1 round that is not resisted
- **WHEN** the player's hit lands later in round 1
- **THEN** the monster is stunned for round 2: it casts no support skill and loses its action in round 2, and acts as usual in round 3

#### Scenario: Stuns do not stack

- **GIVEN** a monster stunned for rounds 1 and 2
- **WHEN** another stun for 1 round is applied to it in round 1 before its action
- **THEN** the monster is stunned for rounds 1 and 2 and acts in round 3

#### Scenario: Damage over time is all or nothing

##### Example: a damage over time of 100 for 3 rounds without layers

| Status resistance rate | Application roll | Each of the 3 ticks |
| --- | --- | --- |
| 0% | none can fail | 100 |
| 30% | passes at 70 percent | 100 |
| 30% | fails | no tick, no event |

- **WHEN** the effect starts on a combatant of a row
- **THEN** the ticks are as the row says

### Requirement: A stunned combatant does nothing

In a round for which a combatant is stunned it SHALL do nothing of its own: it SHALL try no skill of any timing — support, attack, `AfterHit`, `AfterMagicHit`, `AfterNormalAttackHit`, `RoundEnd` — and none of its always-on effects that fire on a trigger or throw a hit SHALL fire (an execution, a reflection, a follow-up strike, a cooldown shortened by a hit, a guaranteed strike gained by evading); it SHALL NOT attack; a stunned player SHALL drink no supply potion and SHALL make no escape check; a stunned pet SHALL make no vigor roll and SHALL be skipped as after a failed one. Skills it does not try SHALL draw no random number, pay no cost and start no cooldown.

Everything else SHALL go on: it is hit, and evades, resists criticals and reduces damage as usual; damage over time on it and restores over rounds on it are settled; its always-on `StatChange` effects and the lasting effects it cast before stay in force and keep counting down, as do its cooldowns.

The turn in which a stunned player or monster would have attacked SHALL be recorded as an attack event with `stunned` true, as today, once per round; a pet stunned at the pet step SHALL be recorded as a pet-idle event with `stunned` true, and a pet stunned later in the round as an attack event with attacker `Pet` and `stunned` true (capability `pet-combat`).

#### Scenario: A stunned monster casts no support skill

- **GIVEN** a holder with an always-on `Stun` of chance 100 with `openingRounds` 1 that is not resisted, and a monster with a support skill at rate 100 and cooldown 0
- **WHEN** rounds 1 and 2 run
- **THEN** round 1 has no skill event of the monster and one attack event of the monster with `stunned` true, the monster's skill is not on cooldown, and in round 2 the monster casts it

#### Scenario: A stunned combatant is still hit and still poisoned

- **GIVEN** a monster stunned for round 2 that is under a damage over time of 25
- **WHEN** round 2 runs
- **THEN** the monster loses 25 HP at the start of the round and takes the player's hit as usual

#### Scenario: A stunned holder does not reflect

- **GIVEN** a monster with an always-on reflection, stunned for this round
- **WHEN** the player's hit lands on it
- **THEN** no skill event with `triggerKind` `Reflected` is recorded and the player takes no damage

## MODIFIED Requirements

### Requirement: Effects limited to the opening rounds

A `StatChange` effect on either target and a `Stun` effect, in a level without conditions, SHALL accept an optional `openingRounds`, a whole number of at least 1. Such an effect SHALL be in force from the first round of the battle through round `openingRounds`, and SHALL NOT be in force in any later round. Its `rounds` SHALL be 0. A `Stun` with `openingRounds` SHALL be accepted in a level without conditions; it SHALL be applied once, when the battle begins and before anything of round 1, to the opponent the holder faces then — for a monster the player — at its chance × (1 − that opponent's status resistance rate), and when it is applied the opponent SHALL be stunned for rounds 1 through `openingRounds` (requirement "Stun, silence and damage over time are applied once"). It SHALL NOT be rolled again in that battle. A `Stun` in a level without conditions SHALL have `openingRounds`: loading SHALL refuse one without it.

#### Scenario: A change on the opponent ends after the opening rounds

- **GIVEN** a caster with an always-on `StatChange` on the opponent's `HitRating` of −15 percent with `openingRounds` 3, and an opponent with hit rating 1000
- **WHEN** a battle of 4 rounds is fought
- **THEN** the opponent's hit rating is 850 in rounds 1, 2 and 3 and 1000 in round 4

#### Scenario: A change on the caster ends after the opening rounds

- **GIVEN** a caster with physical damage 100 to 100 and an always-on `StatChange` on its own `PhysicalDamage` of +20 percent with `openingRounds` 2
- **WHEN** the caster's normal attack lands in rounds 1, 2 and 3 without a critical
- **THEN** the damage before armor is 120 in rounds 1 and 2 and 100 in round 3

#### Scenario: An opening stun is rolled against the resistance

- **GIVEN** a caster with an always-on `Stun` of chance 100 with `openingRounds` 1

##### Example: the opponent's status resistance rate

| Resistance rate | When the battle begins | Round 1 | Round 2 |
| --- | --- | --- | --- |
| 0% | applied without fail | the opponent casts no support skill and loses its action | no roll, the opponent acts |
| 40% | rolled once at 60 percent | as above when the roll passed, otherwise the opponent acts as usual with no further roll | no roll, the opponent acts |

- **WHEN** the battle is fought against the opponent of a row
- **THEN** the rounds go as the row says

---

### Requirement: Removing harmful effects from the caster

An effect of kind `Cleanse` SHALL have `count`, a whole number from 1 to 10, and `rounds` 0, and SHALL be accepted only in the effect list of a level with conditions. When the skill is activated it SHALL end up to `count` harmful effects that are in force on its caster, or, with `target` `Ally`, on the one ally that the requirement "Restores and cleanses can go to an ally" picks. A harmful effect SHALL be an effect of an opposing combatant's skill that lasts for rounds — it came into force from an activation, an `onHit` or a `when` with `rounds` of 1 or more — and is a `Stun`, a `Silence`, a `DamageOverTime`, or a `StatChange` whose target is the opponent and whose value — its `percent`, its `amount`, or the amount its `scaling` works out to at that moment — is negative. An effect with a chance of its own whose roll failed is not in force and SHALL NOT count. Whether such an effect is in force on the caster or on an ally at that moment SHALL follow the rules of the `pet-combat` capability. An effect of a level without conditions (with or without `openingRounds`) and an effect an opposing combatant has on itself SHALL NOT be ended.

The effects SHALL be ended in this order: every `Stun` before any `Silence`, every `Silence` before any `DamageOverTime`, every `DamageOverTime` before any `StatChange`; within a kind the effect with more rounds left first; then, for equal rounds, the player's before the pet's, the earlier skill slot first, and the earlier effect of its list first. One effect of a skill SHALL count as one, also when the same activation put several effects on the caster. An ended effect SHALL stop at once: an ended `Stun` no longer stuns — the combatant does whatever of the round is still ahead of it, and what it already lost stays lost — an ended `Silence` no longer blocks its skills, an ended `DamageOverTime` deals no further damage, and an ended `StatChange` no longer counts from the next hit on. Ending an effect SHALL NOT change the other effects of that activation and SHALL NOT let the opposing skill be activated sooner than it would have been. When no harmful effect is in force the `Cleanse` SHALL do nothing and the other effects of the level SHALL resolve as usual. A `Cleanse` SHALL NOT add a field to the skill event of the activation.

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

#### Scenario: A silence is ended after a stun

- **GIVEN** an ally of the caster on whom an opponent's skills have put a `Stun` with 1 round left and a `Silence` with 2 rounds left
- **WHEN** a `Cleanse` with target `Ally` and `count` 2 is activated for that ally
- **THEN** both are ended, and that ally's skills are tried again from its next step of the round on
