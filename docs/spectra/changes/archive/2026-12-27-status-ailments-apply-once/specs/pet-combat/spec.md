## MODIFIED Requirements

### Requirement: A pet on the field acts only when its vigor roll passes

In the pet step of each round after the round it entered, a pet on the field SHALL first be checked for a stun: when the pet is stunned for this round (capability `skill-effects`, "A stunned combatant does nothing"), no stun roll and no vigor roll SHALL be made and no random number SHALL be consumed for either, a pet-idle event with `stunned` true SHALL be recorded, and the round SHALL go exactly as after a failed vigor roll: the pet is skipped and the hero is the monster's target. When the pet is not stunned and a `PetAlwaysActs` effect of the hero is in force (capability `skill-effects`), the pet SHALL act in that round without a vigor roll, no random number SHALL be consumed for one, and the pet SHALL be the monster's target for that round. Otherwise the pet SHALL roll its vigor once: the chance in percent SHALL be its current HP × 100 ÷ its maximum HP. No other vigor roll SHALL be made in that round. When the roll passes the pet SHALL act in that round and SHALL be the monster's target for that round (requirement "The monster's target for a round is decided in the pet step"). When it fails a pet-idle event with `stunned` false SHALL be recorded and the pet SHALL be skipped for the whole round: it SHALL cast no skill, SHALL NOT strike and SHALL NOT be hit by the monster. The effects it cast earlier SHALL keep counting down and keep working while it is skipped, and so SHALL the effects the monster has on it: damage over time on it is still taken at the start of each round.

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

- **GIVEN** a scripted random source, a pet on the field at full HP that had already struck in the previous round when a monster's `Stun` for 1 round was applied to it
- **WHEN** the pet step of this round runs
- **THEN** no random number is consumed for a stun or for vigor, a pet-idle event with `stunned` true is recorded, the pet casts and strikes nothing in this round, and the monster's hits of this round are resolved against the hero

#### Scenario: One vigor roll a round

- **GIVEN** a scripted random source, a pet on the field at half HP whose vigor roll passes, and a monster whose attack has three hits
- **WHEN** the round runs
- **THEN** exactly one random number is consumed for vigor in that round, in the pet step, and none before any of the monster's hits

---

#### Scenario: A pet kept active does not roll vigor

- **GIVEN** a scripted random source, a pet on the field at 10% HP that is not stunned, and a hero's `PetAlwaysActs` effect in force
- **WHEN** the pet step runs
- **THEN** no random number is consumed for vigor, no pet-idle event is recorded, the pet casts and strikes in that round, and the monster's hits of that round are resolved against the pet

---

### Requirement: A pet that acts casts and strikes as a combatant of its own

A pet SHALL be a caster of its own, with its species' skills, its own SP, cooldowns and lasting effects, and the monster as its opponent; the casting rules SHALL be those a monster's skills follow (capability `monster-skills`). In a round in which it acts:

- in the support phase it SHALL cast right after the hero and before the monster;
- it SHALL strike right after the hero's action, whichever side attacks first, unless the monster or the hero has fallen by then: when our side is the first attacker the order is hero, pet, monster, and when the monster is the first attacker the order is monster, hero, pet;
- its strike SHALL follow the rules of the hero's action: an attack skill that activates is used, with its strikes when the level has strikes, otherwise the pet makes a normal attack, choosing between its physical and magic part the way a monster's normal attack does; hit, critical, damage, element, armor and magic resistance SHALL be computed from the pet's own abilities and effects against the monster, by the formulas of `combat-formulas`;
- its skills of timing `AfterHit`, `AfterMagicHit`, `AfterNormalAttackHit` and `RoundEnd` SHALL be tried as a combatant's are, the `RoundEnd` ones after the hero's and before the monster's;
- a `Stun` of the monster applied to the pet during this round, before the pet's strike, SHALL take the rest of the pet's round: the pet SHALL cast nothing more and SHALL NOT strike, an attack event with attacker `Pet` and `stunned` true SHALL be recorded where its strike would have been, and the pet SHALL stay the monster's target for that round. No stun roll SHALL be made at that moment: the stun was rolled when it was applied.

The first attacker SHALL be decided between the hero and the monster only: the pet's agility SHALL NOT enter the roll, and an `ActsFirst` effect of the pet SHALL be ignored, while an `ActsFirst` effect of the hero moves the pet with the hero. Damage the pet deals SHALL count toward the damage dealt in the fight.

#### Scenario: Order when our side attacks first

- **GIVEN** a pet that acts this round and the hero as first attacker
- **WHEN** nobody falls
- **THEN** the attack events are the hero's, then the pet's, then the monster's

#### Scenario: Order when the monster attacks first

- **GIVEN** a pet that acts this round and the monster as first attacker
- **WHEN** nobody falls
- **THEN** the attack events are the monster's, then the hero's, then the pet's

#### Scenario: The pet uses its species' attack skill

- **GIVEN** a pet whose species has an attack skill with three strikes that activates this round
- **WHEN** the pet strikes
- **THEN** a skill event of the pet is recorded, followed by three attack events of the pet, each resolved with the pet's own hit and critical rolls

#### Scenario: The pet's hit uses its own numbers

- **GIVEN** a pet with physical damage 100 to 100 and no skills, and a monster with physical armor 100 that cannot evade or resist a critical
- **WHEN** the pet's normal attack lands without a critical
- **THEN** the monster loses 50 HP, as it would to a hero's hit of 100 before armor

#### Scenario: A pet stunned in the round it is the target loses its strike and stays the target

- **GIVEN** a pet at full HP that acts this round, the monster as first attacker, and a monster's strike entry whose `onHit` is a `Stun` of chance 100 for 1 round, against a status resistance that reduces nothing
- **WHEN** the monster's first hit lands on the pet
- **THEN** the later hits of that action are still resolved against the pet, an attack event with attacker `Pet` and `stunned` true is recorded after the hero's action, and no pet-idle event is recorded in that round

#### Scenario: The hero ends the fight before the pet strikes

- **GIVEN** a pet that acts this round
- **WHEN** the hero's action brings the monster to 0 HP
- **THEN** the pet does not strike and the fight is won

---

### Requirement: Effects stay with the combatant they belong to

Each of the three combatants SHALL keep its own effects. An effect whose target is the caster SHALL change that caster only: a self effect cast by the hero SHALL NOT change the pet and one cast by the pet SHALL NOT change the hero. The one exception SHALL be a `StatChange` whose target is `OwnSide` (see `skill-effects`): while it is in force on its caster it SHALL also change the caster's companion, the pet on the field for the hero and the hero for the pet; beyond that, an effect of the hero SHALL reach the pet only when the effect names the pet — a `StatChange` with target `Pet` and the pet parts of capability `skill-effects` (`PetAssist`, `PetEntry`, `PetRestore`, `PetAlwaysActs`, `PetRevive`) — and no other effect of the pet SHALL reach the hero. Everything the hero and the pet put on the opponent SHALL fall on the monster: their stat changes on the opponent SHALL both apply to the monster, for hits of either of them. Every other part of a caster's skills — strike adjustments, damage multipliers, layers, extensions, guaranteed strikes, executions, reflections, damage caps, endurance — SHALL act on that caster's own hits and on hits that caster takes.

A stun the hero or the pet applies SHALL stun the monster; while the monster is stunned a further stun of either SHALL only lengthen it (capability `skill-effects`, "Stun, silence and damage over time are applied once"). A silence cast by the pet SHALL silence the monster. Damage over time cast by the pet SHALL be settled after the hero's and before the monster's, and its restores over rounds likewise.

#### Scenario: The hero's buff does not reach the pet

- **GIVEN** a hero with a skill raising the caster's physical damage by 50% in force and a pet with physical damage 100 to 100
- **WHEN** the pet's normal attack lands on a monster with physical armor 0
- **THEN** the monster loses 100 HP

#### Scenario: Armor broken by the pet helps the hero

- **GIVEN** a pet's skill lowering the opponent's physical armor by 50% in force on a monster with physical armor 100
- **WHEN** the hero's physical hit of 200 before armor lands
- **THEN** the hit is resolved against physical armor 50

#### Scenario: A stun of the pet lengthens the hero's stun

- **GIVEN** a monster stunned for this round by the hero, and a pet whose strike has an `onHit` `Stun` of chance 100 for 2 rounds, against a status resistance that reduces nothing
- **WHEN** the pet's hit lands in this round, before the monster's action
- **THEN** the monster is stunned for this round and the next, and loses its action in both

#### Scenario: The hero's effect on its own side reaches the pet

- **GIVEN** a hero with a skill raising the physical damage of `OwnSide` by 50% in force and a pet with physical damage 100 to 100
- **WHEN** the pet's normal attack lands on a monster with physical armor 0
- **THEN** the monster loses 150 HP

---

#### Scenario: A change that names the pet reaches the pet only

- **GIVEN** a hero with an always-on `StatChange` with target `Pet` raising `PhysicalDamage` by 20%, a hero with physical damage 100 to 100 and a pet on the field with physical damage 100 to 100
- **WHEN** each of them lands a normal attack without a critical on a monster with physical armor 0
- **THEN** the monster loses 100 HP to the hero's hit and 120 HP to the pet's

---

### Requirement: The monster's effects on an opponent fall on its target of that round

Whatever a monster's skill does to the opponent — a stat change whose target is the opponent, `DamageOverTime`, `Stun`, `Silence`, damage to current HP (`PercentDamage`), SP removal (`ReduceSkillPoints`) and any other effect on the opponent — SHALL fall on exactly one of the hero and the pet, the afflicted combatant. The afflicted combatant SHALL be the monster's target of the round at the moment the effect starts (requirement "The monster's target for a round is decided in the pet step"), whatever starts it: a skill of the support phase, an attack skill's activation, the `onHit` of a strike entry, a skill of timing `AfterHit`, `AfterMagicHit` or `AfterNormalAttackHit`, or a skill of timing `RoundEnd`. An effect that starts after the pet fell in that round SHALL fall on the hero. Once started, an effect SHALL stay on its afflicted combatant until it ends and SHALL NOT move when the target of a later round is the other one.

While it is in force such an effect SHALL act on the afflicted combatant only:

- a stat change SHALL change the afflicted combatant's abilities, for the hits it takes and the hits it throws, and SHALL NOT change the other's;
- damage over time SHALL be applied with the afflicted combatant's status resistance and then taken in full from that combatant's HP at the start of each round, whether or not that combatant acts in that round;
- a `Stun` SHALL be rolled once, with the afflicted combatant's status resistance, when it is applied, and SHALL stun that combatant only: a stunned hero does not stop the pet and a stunned pet does not stop the hero;
- a `Silence` SHALL be rolled with the afflicted combatant's status resistance and SHALL silence that combatant's skills only;
- damage to current HP SHALL be computed from and taken from the afflicted combatant's HP, limited by a `DamageCap` and held by an `Endure` that combatant itself has; SP removal SHALL be taken from that combatant's SP.

A skill of the monster SHALL keep one duration and one cooldown whoever it afflicts: while it is in force on one combatant it SHALL NOT activate again for the other. A layered damage over time (capability `skill-effects`, "Damage over time can build up in layers") is the one exception to the single duration: it does not keep the monster's skill in force, so the skill SHALL be able to activate again as its cooldown and its other effects allow, each application SHALL fall on the monster's target of the round at that moment, and the hero and the pet SHALL each carry their own layers and rounds left of that skill. The skill SHALL still have one cooldown. The effects the monster has on itself SHALL be the same against both. A fight without a carried pet SHALL resolve every such effect against the hero, as before.

#### Scenario: Poison lands on the pet that took the bite

- **GIVEN** a pet that acts this round, a monster's strike entry whose `onHit` is a `DamageOverTime` of 25 for 3 rounds and whose hit lands, and a pet and a hero whose status resistance reduces nothing
- **WHEN** the next round begins
- **THEN** the pet loses 25 HP, the skill event has `lasting` true and `opponent` `Pet`, and the hero's HP does not change

#### Scenario: Armor broken on the pet leaves the hero's armor alone

- **GIVEN** a monster's `onHit` lowering the opponent's physical armor by 50% for 3 rounds that was triggered in a round in which the pet was the target, a pet with physical armor 100 and a hero with physical armor 100
- **WHEN** the pet's vigor roll fails in the next round and the monster's hit is resolved against the hero
- **THEN** that hit is resolved against physical armor 100

#### Scenario: A silenced pet casts nothing and the hero still casts

- **GIVEN** a monster's `onHit` `Silence` for 2 rounds triggered by a hit on the pet and not resisted
- **WHEN** the pet acts in the next round
- **THEN** the pet casts no support skill and no attack skill and makes a normal attack, and the hero's skills activate as usual

#### Scenario: An attack skill's direct damage falls on the target

- **GIVEN** a pet at 1000 of 1000 HP that acts this round, a hero at 1000 HP, and a monster attack skill with `PercentDamage` 10
- **WHEN** the skill activates
- **THEN** the pet has 900 HP, the hero has 1000 HP, and the skill event has `opponent` `Pet`

#### Scenario: A support-phase weakening falls on the pet that acts

- **GIVEN** a pet that acts this round and a monster support skill lowering the opponent's physical damage by 50% for 3 rounds
- **WHEN** the skill activates in the support phase
- **THEN** the pet's physical damage is halved, the hero's is unchanged, and the skill event has `opponent` `Pet`

#### Scenario: A support-phase weakening falls on the hero when the pet is skipped

- **GIVEN** a pet on the field whose vigor roll failed this round and the same monster support skill
- **WHEN** the skill activates in the support phase
- **THEN** the hero's physical damage is halved and the pet's is unchanged

#### Scenario: A round-end effect falls on the hero after the pet fell

- **GIVEN** a pet that acted this round and fell to the monster's attack, and a monster skill of timing `RoundEnd` with `PercentDamage` 10
- **WHEN** the skill activates at the end of that round with the hero at 1000 HP
- **THEN** the hero has 900 HP and the skill event has `opponent` `Player`

#### Scenario: A stun triggered on the hero does not stop the pet

- **GIVEN** a monster's `Stun` of chance 100 triggered in a round in which the hero was the target, and a pet that acts in the next round
- **WHEN** the next round runs
- **THEN** the hero is stunned or not by the roll made when the stun was applied, no stun roll is made in the next round, and the pet strikes

#### Scenario: The effects on a fallen pet stop

- **GIVEN** a monster's damage over time in force on the pet with 2 rounds left
- **WHEN** the pet falls
- **THEN** no damage-over-time event of that skill is recorded in the following rounds

#### Scenario: A layered poison is applied to the hero and then to the pet

- **GIVEN** a monster's attack skill with cooldown 1 whose strike entry has an `onHit` layered `DamageOverTime` of 25 per layer with `rounds` 4 and 1 layer per application, a hero who is the target in round 1 and a pet that is the target in round 3, both applications passing and neither combatant's status resistance reducing anything
- **WHEN** round 4 begins
- **THEN** the hero loses 25 HP with a skill event that has `opponent` `Player` and `layers` 1, the pet loses 25 HP with a skill event that has `opponent` `Pet` and `layers` 1, and the hero's layers end with the tick of round 5 while the pet's go on to round 7

---
