## MODIFIED Requirements

### Requirement: The pet's entry is rolled once a round until it enters

In the pet step of each round (capability `battle-turn-flow`), a pet that is off the field and has not fallen SHALL roll its entry chance once. On success it SHALL enter the field, a pet-enter event SHALL be recorded, and the pet SHALL act in that round without a vigor roll and SHALL be the monster's target for that round (requirement "The monster's target for a round is decided in the pet step"). On failure nothing SHALL be recorded and the pet SHALL take no part in that round.

The entry chance in percent SHALL be (20 + 2 × ⌊intimacy ÷ 10⌋) × the strength factor + the entry-rate points, and SHALL be 0 whenever the strength factor is 0. The entry-rate points SHALL be the sum of the `amount` of the hero's `StatChange` effects on the pet's `EntryRate` that are in force at that moment (capability `skill-effects`), 0 when there is none; they are percentage points added after the strength factor, and a pet whose factor is 0 still cannot enter. The strength factor SHALL compare the pet with the hero on six items — the upper end of physical damage, the upper end of magic damage, physical armor, magic armor, agility and spirit — using the pet's computed abilities and the hero's abilities at the start of the fight, with equipment and job bonuses and without skill effects. Each item SHALL be the pet's value ÷ the hero's value; an item whose hero value is 0 or less SHALL be left out; the average of the remaining items SHALL be taken, and SHALL be 0 when none remains. The factor SHALL be 1 when the average is 1 or less, 0 when it is 1.5 or more, and (1.5 − average) ÷ 0.5 in between. A chance of 0 SHALL never succeed and SHALL still consume its roll.

A pet SHALL also enter outside the pet step when a `PetEntry` effect of the hero brings it in (capability `skill-effects`). A pet-enter event SHALL then be recorded right after the event of the cast or of the hit that brought it in, at the same battle time. From that moment the pet SHALL be on the field with full HP, SHALL act for the rest of that round without a vigor roll — it takes every turn of an acting pet that has not passed yet in that round: its cast in the support phase, its strike right after the hero's action, its `RoundEnd` skills — and SHALL be the monster's target for the rest of that round (requirement "The monster's target for a round is decided in the pet step"). A pet on the field SHALL make no entry roll.

#### Scenario: Entry chance by intimacy

##### Example: a pet no stronger than the hero

| Intimacy | Entry chance |
| --- | --- |
| 0 | 20% |
| 35 | 26% |
| 100 | 40% |

#### Scenario: A pet stronger than the hero enters less often

##### Example: intimacy 100

| Average of the six items | Factor | Entry chance |
| --- | --- | --- |
| 0.8 | 1 | 40% |
| 1.25 | 0.5 | 20% |
| 1.5 | 0 | 0% |
| 2.0 | 0 | 0% |

#### Scenario: An item the hero does not have is left out

- **GIVEN** a hero whose magic damage is 0 and a pet whose other five items each equal the hero's
- **WHEN** the strength factor is computed
- **THEN** the average is taken over five items and is 1

#### Scenario: The round of entry

- **GIVEN** a pet off the field whose entry roll succeeds in round 3
- **WHEN** round 3 runs
- **THEN** a pet-enter event is recorded, the pet casts and strikes in round 3, the monster's hits of round 3 are resolved against the pet, and no vigor roll is made in round 3
---

#### Scenario: A skill raises the entry chance

##### Example: intimacy 35 and 10 entry-rate points

| Strength factor | Entry chance |
| --- | --- |
| 1 | 36% |
| 0.5 | 23% |
| 0 | 0% |

#### Scenario: A pet brought in by a skill acts in that round

- **GIVEN** a pet off the field whose entry roll failed in the pet step of round 2, and a hero's support skill with a `PetEntry` effect with `rolled` false that activates in round 2
- **WHEN** round 2 runs
- **THEN** a pet-enter event with the pet's full HP is recorded right after the hero's skill event, the pet casts and strikes in round 2 without a vigor roll, and the monster's hits of round 2 are resolved against the pet

#### Scenario: A pet brought in during the hero's action

- **GIVEN** the monster as first attacker, a pet off the field, and a hero's attack skill whose `PetEntry` effect with `rolled` true succeeds after its strike lands
- **WHEN** the round runs
- **THEN** the monster's hits of that round were resolved against the hero, the pet-enter event follows the hero's attack event, the pet strikes right after the hero's action, and a `RoundEnd` skill of the monster in that round falls on the pet

### Requirement: A pet on the field acts only when its vigor roll passes

In the pet step of each round after the round it entered, a pet on the field SHALL first be checked for a stun carried into the round: when a `Stun` of the monster is in force on the pet at the pet step, that stun SHALL be rolled once, there and then, at its chance reduced by the pet's status resistance. When it stuns, no vigor roll SHALL be made and no random number SHALL be consumed for one, a pet-idle event with `stunned` true SHALL be recorded, and the round SHALL go exactly as after a failed vigor roll: the pet is skipped and the hero is the monster's target. When it does not stun, or no stun is in force on the pet, and a `PetAlwaysActs` effect of the hero is in force (capability `skill-effects`), the pet SHALL act in that round without a vigor roll, no random number SHALL be consumed for one, and the pet SHALL be the monster's target for that round. Otherwise the pet SHALL roll its vigor once: the chance in percent SHALL be its current HP × 100 ÷ its maximum HP. No other vigor roll SHALL be made in that round. When the roll passes the pet SHALL act in that round and SHALL be the monster's target for that round (requirement "The monster's target for a round is decided in the pet step"). When it fails a pet-idle event with `stunned` false SHALL be recorded and the pet SHALL be skipped for the whole round: it SHALL cast no skill, SHALL NOT strike and SHALL NOT be hit by the monster. The effects it cast earlier SHALL keep counting down and keep working while it is skipped, and so SHALL the effects the monster has on it: damage over time on it is still taken at the start of each round.

#### Scenario: Vigor follows the remaining HP

##### Example: chance to act

| HP | Chance |
| --- | --- |
| 228 of 228 | 100% |
| 114 of 228 | 50% |
| 1 of 228 | about 0.44% |

#### Scenario: A skipped round

- **GIVEN** a pet on the field at half HP whose vigor roll fails
- **WHEN** the round runs
- **THEN** a pet-idle event with `stunned` false is recorded, the pet has no skill event and no attack event in that round, and everything the monster does to an opponent in that round is resolved against the hero

#### Scenario: A pet already stunned when the round begins does not roll vigor

- **GIVEN** a scripted random source, a pet on the field at full HP, and a monster's `Stun` of chance 100 that came into force on the pet in the previous round and is still in force, with a status resistance that reduces nothing
- **WHEN** the pet step of this round runs
- **THEN** the stun roll stuns, no random number is consumed for vigor, a pet-idle event with `stunned` true is recorded, the pet casts and strikes nothing in this round, and the monster's hits of this round are resolved against the hero

#### Scenario: One vigor roll a round

- **GIVEN** a scripted random source, a pet on the field at half HP whose vigor roll passes, and a monster whose attack has three hits
- **WHEN** the round runs
- **THEN** exactly one random number is consumed for vigor in that round, in the pet step, and none before any of the monster's hits
---

#### Scenario: A pet kept active does not roll vigor

- **GIVEN** a scripted random source, a pet on the field at 10% HP that is not stunned, and a hero's `PetAlwaysActs` effect in force
- **WHEN** the pet step runs
- **THEN** no random number is consumed for vigor, no pet-idle event is recorded, the pet casts and strikes in that round, and the monster's hits of that round are resolved against the pet

### Requirement: The monster's target for a round is decided in the pet step

Each round SHALL have one target of the monster, decided in the pet step: the pet when the pet acts in that round — its entry roll or its vigor roll passed — and the hero otherwise, that is when the vigor roll failed, the pet is off the field, the pet has fallen or no pet is carried. No roll SHALL be made per hit. Inside a round the target SHALL change in two cases only: the pet falls (below), or the pet is brought onto the field by a `PetEntry` effect of the hero (requirement "The pet's entry is rolled once a round until it enters"), from which moment the pet SHALL be the target for the rest of that round.

Everything the monster does to an opponent in that round SHALL be resolved against the target: each hit it throws — a hit of its normal attack, of a skill's strikes or of a follow-up — and each thing its skills do to the opponent in the support phase, in its action and at the end of the round (requirement "The monster's effects on an opponent fall on its target of that round"). A hit resolved against the pet SHALL use the pet's hit and evasion, critical and critical resistance, element, armor, magic resistance and the pet's own effects, and SHALL take its damage from the pet's HP. Conditions of the monster's skills that read the opponent's HP SHALL read the target's.

A hit resolved against the pet SHALL be a hit of the monster in every respect: it SHALL be recorded as the monster's attack event with the pet as target, and when it lands it SHALL trigger the monster's `onHit` effects, after-hit skills, layers and extensions as a hit on the hero does.

When the pet falls during a round in which it is the target, the hero SHALL be the target for the rest of that round: the remaining hits of the same action, the monster's later actions and its `RoundEnd` skills SHALL be resolved against the hero.

This capability defines no effect that forces the monster's target; a skill effect that makes the pet take the monster's hits whatever the vigor roll is left to a later change.

#### Scenario: A pet that acts takes every hit of the round

- **GIVEN** a pet at 60% HP whose vigor roll passed this round and a monster whose attack has three hits
- **WHEN** the monster attacks and the pet survives all three
- **THEN** all three attack events have `target` `Pet` and the hero's HP does not change

#### Scenario: The pet's own armor is used

- **GIVEN** a pet with physical armor 100 that acts this round and a hero with physical armor 0
- **WHEN** the monster's physical hit of 200 before armor lands
- **THEN** the pet loses 100 HP and the hero's HP does not change

#### Scenario: The rest of the attack goes to the hero when the pet falls

- **GIVEN** a pet with 30 HP that acts this round and a monster whose attack has three hits of 80 after armor
- **WHEN** the first hit lands on the pet
- **THEN** the pet falls, and the second and third hits have `target` `Player`

#### Scenario: A skipped pet is not hit

- **GIVEN** a pet on the field whose vigor roll failed this round
- **WHEN** the monster attacks
- **THEN** every hit has `target` `Player`
---

#### Scenario: A pet brought in by a skill becomes the target

- **GIVEN** a pet off the field whose entry roll failed in the pet step, and a hero's support skill whose `PetEntry` effect brings the pet in during the support phase
- **WHEN** the monster attacks in that round
- **THEN** every hit has `target` `Pet`

### Requirement: A pet at 0 HP leaves the fight

When the pet's HP reaches 0 a pet-defeat event SHALL be recorded at the time of that damage, the pet SHALL leave the field and SHALL NOT enter again in that fight — unless a `PetRevive` effect of the hero returns it at once (capability `skill-effects`, requirement "Returning a fallen pet"), which changes only that the pet is on the field again with the HP that effect gives — every lasting effect it cast SHALL stop at once, and every effect the monster has on it SHALL stop at once (the monster's skill keeps its cooldown and what it does to the monster itself). This SHALL hold whatever brought the pet to 0 HP — a hit, a skill's damage or damage over time at the start of a round. The fight SHALL go on. The hero falling SHALL lose the fight whether or not the pet is standing. The monster falling to the pet's damage SHALL win the fight exactly as falling to the hero's does, with the same rewards.

#### Scenario: The pet falls and the fight goes on

- **GIVEN** a pet with 30 HP that acts this round
- **WHEN** the monster's hit of 80 after armor lands on it
- **THEN** the pet is at 0 HP, a pet-defeat event is recorded, and from the next round on no entry roll and no vigor roll is made

#### Scenario: Poison brings the pet down at the start of a round

- **GIVEN** a pet on the field with 20 HP under a monster's damage over time of 25
- **WHEN** the next round begins
- **THEN** a skill event of the monster with `lasting` true and `opponent` `Pet` is recorded, then a pet-defeat event, the fight goes on, and no entry roll and no vigor roll is made in that round

#### Scenario: The pet wins the fight

- **GIVEN** a monster with 20 HP left
- **WHEN** the pet's hit of 50 after armor lands
- **THEN** the monster's defeat is recorded, the player wins, and the reward is the same as for a win by the hero

#### Scenario: The hero falls while the pet stands

- **GIVEN** a pet on the field at full HP
- **WHEN** the hero's HP reaches 0
- **THEN** the fight is lost
---

#### Scenario: A returned pet has lost its effects

- **GIVEN** a pet under a monster's damage over time with 2 rounds left that falls to a hit while the hero has a `PetRevive` effect with a use left
- **WHEN** the pet returns to the field
- **THEN** a pet-defeat event and then a pet-enter event are recorded, no damage-over-time event of that skill is recorded on the pet in the following rounds, and the rest of the monster's hits of that round have `target` `Player`

### Requirement: Effects stay with the combatant they belong to

Each of the three combatants SHALL keep its own effects. An effect whose target is the caster SHALL change that caster only: a self effect cast by the hero SHALL NOT change the pet and one cast by the pet SHALL NOT change the hero. The one exception SHALL be a `StatChange` whose target is `OwnSide` (see `skill-effects`): while it is in force on its caster it SHALL also change the caster's companion, the pet on the field for the hero and the hero for the pet; beyond that, an effect of the hero SHALL reach the pet only when the effect names the pet — a `StatChange` with target `Pet` and the pet parts of capability `skill-effects` (`PetAssist`, `PetEntry`, `PetRestore`, `PetAlwaysActs`, `PetRevive`) — and no other effect of the pet SHALL reach the hero. Everything the hero and the pet put on the opponent SHALL fall on the monster: their stat changes on the opponent SHALL both apply to the monster, for hits of either of them. Every other part of a caster's skills — strike adjustments, damage multipliers, layers, extensions, guaranteed strikes, executions, reflections, damage caps, endurance — SHALL act on that caster's own hits and on hits that caster takes.

A stun chance the hero or the pet has in force SHALL be rolled against the monster's action, the hero's first and the pet's only when the hero's did not stun. A silence cast by the pet SHALL silence the monster. Damage over time cast by the pet SHALL be settled after the hero's and before the monster's, and its restores over rounds likewise.

#### Scenario: The hero's buff does not reach the pet

- **GIVEN** a hero with a skill raising the caster's physical damage by 50% in force and a pet with physical damage 100 to 100
- **WHEN** the pet's normal attack lands on a monster with physical armor 0
- **THEN** the monster loses 100 HP

#### Scenario: Armor broken by the pet helps the hero

- **GIVEN** a pet's skill lowering the opponent's physical armor by 50% in force on a monster with physical armor 100
- **WHEN** the hero's physical hit of 200 before armor lands
- **THEN** the hit is resolved against physical armor 50

#### Scenario: The pet's stun is rolled only when the hero's did not stun

- **GIVEN** a hero and a pet that each have a `Stun` of chance 100 in force on a monster whose status resistance reduces nothing
- **WHEN** the monster's turn to act comes
- **THEN** the hero's stun roll stuns the monster and no roll is made for the pet's

#### Scenario: The hero's effect on its own side reaches the pet

- **GIVEN** a hero with a skill raising the physical damage of `OwnSide` by 50% in force and a pet with physical damage 100 to 100
- **WHEN** the pet's normal attack lands on a monster with physical armor 0
- **THEN** the monster loses 150 HP
---

#### Scenario: A change that names the pet reaches the pet only

- **GIVEN** a hero with an always-on `StatChange` with target `Pet` raising `PhysicalDamage` by 20%, a hero with physical damage 100 to 100 and a pet on the field with physical damage 100 to 100
- **WHEN** each of them lands a normal attack without a critical on a monster with physical armor 0
- **THEN** the monster loses 100 HP to the hero's hit and 120 HP to the pet's

### Requirement: Battle events report the pet

The encounter event of a fight with a carried pet SHALL carry `petName`, `petMonsterId`, `petLevel`, `petMaxHealthPoints` and `petOnField` (false, as the pet starts off the field); without a carried pet all five SHALL be null. The encounter event SHALL NOT carry `petGuard`.

Attack events SHALL carry `attacker` and `target`, each one of `Player`, `Monster` and `Pet`; `targetHealthPointsAfter` SHALL be the HP of the target, and `targetManaPointsLoss` SHALL be the SP that hit took from the target instead of HP (capability `skill-effects`, 「Taking a share of damage from SP」), 0 when none; the `damage` of such an event SHALL be the share taken from HP. An attack the pet loses to a stun SHALL be an attack event with attacker `Pet` and `stunned` true, as for the player and the monster. Skill events SHALL carry `caster` with the same three values, and a skill event of a cast that did anything to an opponent — damage, SP removal, a silence or a lasting effect on the opponent, a tick of damage over time included — SHALL carry `opponent`, naming the afflicted combatant, whose HP `opponentHealthPointsAfter` is; otherwise `opponent` SHALL be null. A skill event SHALL carry `silenceRounds`, the rounds of silence that cast put on `opponent`, 0 when none. `manaPointsAfter` and `heal` SHALL be the caster's. Three event kinds SHALL be added:

| Kind | Fields | When |
| --- | --- | --- |
| `petEnter` | `petName`, `healthPoints`, `maxHealthPoints` | the pet comes onto the field: its entry roll succeeds, a `PetEntry` effect of the hero brings it in, or a `PetRevive` effect of the hero returns it (`healthPoints` is then the HP it returns with) |
| `petIdle` | `petName`, `stunned` | the vigor roll of the pet step fails (`stunned` false), or a stun carried into the round stuns the pet in the pet step and no vigor roll is made (`stunned` true) |
| `petDefeat` | `petName` | the pet's HP reaches 0 |

A restore of the pet by a `PetRestore` effect of the hero (capability `skill-effects`) SHALL be reported by a skill event with `caster` `Pet`, the id, name and level of the hero's skill, `triggered` true, `triggerKind` null and `heal` the HP the pet regained. The return of a fallen pet SHALL be reported by a skill event of the hero with `triggered` true and `triggerKind` `PetRevived`, recorded between the pet-defeat event and the pet-enter event. The event kinds `petGuard` and `petAttack` SHALL NOT exist. The defeat event SHALL keep naming only the player or the monster as loser.

#### Scenario: Encounter with a pet

- **WHEN** a character carrying a level 11 pet named 小白 of species `monster-3` with maximum HP 228 meets a monster
- **THEN** the encounter event has `petName` 小白, `petMonsterId` `monster-3`, `petLevel` 11, `petMaxHealthPoints` 228 and `petOnField` false

#### Scenario: Encounter without a pet

- **WHEN** a character without a carried pet meets a monster
- **THEN** the five pet fields of the encounter event are null

#### Scenario: A hit on the pet

- **WHEN** the monster's hit of 40 lands on a pet at 228 HP
- **THEN** the attack event has `attacker` `Monster`, `target` `Pet` and `targetHealthPointsAfter` 188

#### Scenario: A tick of poison on the pet

- **WHEN** a monster's damage over time of 25 is taken from a pet at 188 HP
- **THEN** the skill event has `caster` `Monster`, `lasting` true, `opponent` `Pet`, `damage` 25 and `opponentHealthPointsAfter` 163

#### Scenario: A silence on the pet

- **WHEN** a monster's triggered effect silences the pet for 2 rounds
- **THEN** the skill event has `opponent` `Pet` and `silenceRounds` 2

#### Scenario: The pet's hit

- **WHEN** the pet's hit of 50 lands on a monster at 300 HP
- **THEN** the attack event has `attacker` `Pet`, `target` `Monster` and `targetHealthPointsAfter` 250

#### Scenario: The pet restored by the hero's skill

- **WHEN** the hero's skill 呼喚 restores 150 HP to the pet
- **THEN** the hero's skill event of the cast is followed by a skill event with `caster` `Pet`, the skill id of 呼喚, `triggered` true and `heal` 150

#### Scenario: The pet returned to the field

- **WHEN** a pet with maximum HP 1000 falls and the hero's `PetRevive` effect of 30 returns it
- **THEN** the events are, in order, a `petDefeat` event, a skill event with `caster` `Player` and `triggerKind` `PetRevived`, and a `petEnter` event with `healthPoints` 300 and `maxHealthPoints` 1000
