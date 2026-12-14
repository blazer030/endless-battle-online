## Purpose

Pet combat defines how a carried pet fights beside its owner: how its abilities come from its species, level and intimacy, when it enters a fight and when it acts, how it casts, strikes and takes the monster's hits, and how the fight reports it. It exists so that a pet is a real combatant under the same rules as the hero and the monster.

## ADDED Requirements

### Requirement: A pet's abilities come from its species, level and intimacy

A pet SHALL have a species (a monster id), a level from 1 to 200 and an intimacy from 0 to 100, and SHALL NOT store any ability of its own. Its abilities in a fight and in every listing SHALL be computed in two steps: first the species is taken at the pet's level as a monster met at that level is (capability `monster-levels`), then every amount in the table below is multiplied by the intimacy ratio, (50 + intimacy × 0.5) ÷ 100, and rounded half away from zero. The fields not multiplied SHALL be those of the species at that level, unchanged. The pet's damage ranges SHALL be built from the multiplied physical and magic damage with the species' stability, as a monster's are.

| Multiplied by the intimacy ratio | Not multiplied |
| --- | --- |
| HP, SP | element |
| physical damage, magic damage | stability |
| physical armor, magic armor | armor penetration |
| strength, intelligence, agility, spirit | skills and their levels (the levels follow the pet's level as a monster's do) |
| the eight battle ratings the species sets itself (hit, evasion, physical and magic critical, physical and magic critical resistance, magic resistance, status resistance) | critical damage (150% physical, 130% magic, as a monster's) |

A battle rating the species does not set SHALL be computed from the pet's multiplied strength, intelligence, agility and spirit with the default weights, as a monster's is. A pet's maximum HP SHALL NOT be limited by its owner's.

#### Scenario: Level first, then intimacy

- **GIVEN** a species with HP 200 and physical damage 40 at level 1
- **WHEN** a pet of that species has level 11 and intimacy 40
- **THEN** the species at level 11 has HP 326 and physical damage 65, the ratio is 70%, and the pet has maximum HP 228 and physical damage 46

#### Scenario: The ratio by intimacy

##### Example: ratios

| Intimacy | Ratio |
| --- | --- |
| 0 | 50% |
| 30 | 65% |
| 100 | 100% |

#### Scenario: Element and skills are the species'

- **GIVEN** a species with element 3 and one skill set at level 1
- **WHEN** a pet of that species has level 21 and intimacy 0
- **THEN** the pet has element 3 and that skill at level 3, capped at the skill's maximum level

### Requirement: A fight with a carried pet starts with the pet off the field

When the character carries a pet, every adventure fight and every mercenary fight SHALL include it. The pet SHALL start each fight off the field, with full HP and full SP computed from its abilities; nothing of a previous fight SHALL carry over. A fight without a carried pet SHALL run exactly as before and SHALL consume the same random numbers. A pet in the stable SHALL take no part.

#### Scenario: HP is full again in the next fight

- **GIVEN** a carried pet that ended a fight at 10 of 228 HP
- **WHEN** the next fight starts
- **THEN** the pet has 228 of 228 HP and is off the field

#### Scenario: No pet, no extra rolls

- **GIVEN** a scripted random source and a character without a carried pet
- **WHEN** a fight runs
- **THEN** its events and the random numbers it consumes are the same as before this change

### Requirement: The pet's entry is rolled once a round until it enters

In the pet step of each round (capability `battle-turn-flow`), a pet that is off the field and has not fallen SHALL roll its entry chance once. On success it SHALL enter the field, a pet-enter event SHALL be recorded, and the pet SHALL act in that round without a vigor roll. On failure nothing SHALL be recorded and the pet SHALL take no part in that round.

The entry chance in percent SHALL be (20 + 2 × ⌊intimacy ÷ 10⌋) × the strength factor. The strength factor SHALL compare the pet with the hero on six items — the upper end of physical damage, the upper end of magic damage, physical armor, magic armor, agility and spirit — using the pet's computed abilities and the hero's abilities at the start of the fight, with equipment and job bonuses and without skill effects. Each item SHALL be the pet's value ÷ the hero's value; an item whose hero value is 0 or less SHALL be left out; the average of the remaining items SHALL be taken, and SHALL be 0 when none remains. The factor SHALL be 1 when the average is 1 or less, 0 when it is 1.5 or more, and (1.5 − average) ÷ 0.5 in between. A chance of 0 SHALL never succeed and SHALL still consume its roll.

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
- **THEN** a pet-enter event is recorded, the pet casts and strikes in round 3, and no vigor roll is made in round 3

### Requirement: A pet on the field acts only when its vigor roll passes

In the pet step of each round after the round it entered, a pet on the field SHALL roll its vigor: the chance in percent SHALL be its current HP × 100 ÷ its maximum HP. When the roll passes the pet SHALL act in that round. When it fails a pet-idle event SHALL be recorded and the pet SHALL be skipped for the whole round: it SHALL cast no skill, SHALL NOT strike and SHALL NOT be hit by the monster. The effects it cast earlier SHALL keep counting down and keep working while it is skipped.

When the vigor roll passes and the monster has a `Stun` in force on the pet (requirement "The monster's effects on an opponent fall on the one that was hit"), that stun SHALL be rolled once, there and then, at its chance reduced by the pet's status resistance. When it stuns, a pet-idle event with `stunned` true SHALL be recorded and the pet SHALL be skipped for the whole round exactly as after a failed vigor roll: no skill, no strike, and no hit of the monster aimed at it. No stun roll SHALL be made when the vigor roll failed, and none in the round the pet enters. A skipped pet SHALL keep the effects the monster has on it: they keep counting down, and damage over time on it is still taken at the start of each round.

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
- **THEN** a pet-idle event with `stunned` false is recorded, the pet has no skill event and no attack event in that round, and every hit of the monster in that round is resolved against the hero

#### Scenario: A stunned pet sits the round out

- **GIVEN** a pet on the field at full HP, and a monster's `Stun` of chance 100 in force on the pet, whose status resistance reduces nothing
- **WHEN** the pet step of the next round runs
- **THEN** the vigor roll passes, the stun roll stuns, a pet-idle event with `stunned` true is recorded, the pet casts and strikes nothing in that round, and every hit of the monster in that round is resolved against the hero without an aim roll

#### Scenario: No stun roll after a failed vigor roll

- **GIVEN** a pet at half HP under a monster's `Stun` whose vigor roll fails
- **WHEN** the pet step runs
- **THEN** one random number is consumed in the pet step and the pet-idle event has `stunned` false

### Requirement: A pet that acts casts and strikes as a combatant of its own

A pet SHALL be a caster of its own, with its species' skills, its own SP, cooldowns and lasting effects, and the monster as its opponent; the casting rules SHALL be those a monster's skills follow (capability `monster-skills`). In a round in which it acts:

- in the support phase it SHALL cast right after the hero and before the monster;
- it SHALL strike right after the hero's action, whichever side attacks first, unless the monster or the hero has fallen by then: when our side is the first attacker the order is hero, pet, monster, and when the monster is the first attacker the order is monster, hero, pet;
- its strike SHALL follow the rules of the hero's action: an attack skill that activates is used, with its strikes when the level has strikes, otherwise the pet makes a normal attack, choosing between its physical and magic part the way a monster's normal attack does; hit, critical, damage, element, armor and magic resistance SHALL be computed from the pet's own abilities and effects against the monster, by the formulas of `combat-formulas`;
- its skills of timing `AfterHit`, `AfterMagicHit`, `AfterNormalAttackHit` and `RoundEnd` SHALL be tried as a combatant's are, the `RoundEnd` ones after the hero's and before the monster's.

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

#### Scenario: The hero ends the fight before the pet strikes

- **GIVEN** a pet that acts this round
- **WHEN** the hero's action brings the monster to 0 HP
- **THEN** the pet does not strike and the fight is won

### Requirement: The monster's hits are aimed by vigor rolls

In a round in which the pet acts, each hit the monster throws — a hit of its normal attack, of a skill's strikes or of a follow-up — SHALL first roll the pet's vigor with the pet's HP at that moment. On success the hit SHALL be resolved against the pet: hit and evasion, critical and critical resistance, element, armor, magic resistance and the pet's own effects are the pet's, and the damage is taken from the pet's HP. On failure the hit SHALL be resolved against the hero as before. In a round in which the pet does not act, is off the field or has fallen, no such roll SHALL be made and every hit SHALL be resolved against the hero. Once the pet has fallen, the remaining hits of the same action SHALL be resolved against the hero without a roll.

A hit resolved against the pet SHALL be a hit of the monster in every respect: it SHALL be recorded as the monster's attack event with the pet as target, and when it lands it SHALL trigger the monster's `onHit` effects, after-hit skills, layers and extensions as a hit on the hero does.

In such a round the aim of the first hit of the monster's action SHALL be rolled when that action begins, after the monster's own stun check and before any of its attack skills is tried, and SHALL NOT be rolled again when that first hit is thrown. The monster's action SHALL face the combatant of that first aim: conditions of its attack skills that read the opponent's HP SHALL read that combatant's, and what an attack skill does to the opponent when it activates SHALL fall on that combatant (requirement "The monster's effects on an opponent fall on the one that was hit"). When the monster is stunned and loses its action, no aim roll SHALL be made.

#### Scenario: A pet at full HP takes every hit

- **GIVEN** a pet at full HP that acts this round and a monster whose attack has three hits
- **WHEN** the first hit lands on the pet and leaves it at 60% HP
- **THEN** the first hit was aimed at the pet without a chance of failure, and the second hit rolls 60% to be aimed at the pet

#### Scenario: The pet's own armor is used

- **GIVEN** a pet with physical armor 100 and a hero with physical armor 0
- **WHEN** the monster's physical hit of 200 before armor is aimed at the pet and lands
- **THEN** the pet loses 100 HP and the hero's HP does not change

#### Scenario: The first aim is rolled before the skill is tried

- **GIVEN** a pet at full HP that acts this round and a monster with an attack skill of three strikes at rate 100
- **WHEN** the monster's action begins
- **THEN** the aim roll of the first hit is made first, the skill is tried after it, and the first strike is resolved against the pet without another aim roll

#### Scenario: A skipped pet is not hit

- **GIVEN** a pet on the field whose vigor roll failed this round
- **WHEN** the monster attacks
- **THEN** no aim roll is made and the hero takes the hit

### Requirement: A pet at 0 HP leaves the fight

When the pet's HP reaches 0 a pet-defeat event SHALL be recorded at the time of that damage, the pet SHALL leave the field and SHALL NOT enter again in that fight, every lasting effect it cast SHALL stop at once, and every effect the monster has on it SHALL stop at once (the monster's skill keeps its cooldown and what it does to the monster itself). This SHALL hold whatever brought the pet to 0 HP — a hit, a skill's damage or damage over time at the start of a round. The fight SHALL go on. The hero falling SHALL lose the fight whether or not the pet is standing. The monster falling to the pet's damage SHALL win the fight exactly as falling to the hero's does, with the same rewards.

#### Scenario: The pet falls and the fight goes on

- **GIVEN** a pet with 30 HP that acts this round
- **WHEN** the monster's hit of 80 after armor is aimed at it and lands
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

### Requirement: Effects stay with the combatant they belong to

Each of the three combatants SHALL keep its own effects. An effect a caster has on itself SHALL change that caster only: the hero's effects SHALL NOT change the pet and the pet's SHALL NOT change the hero. Everything the hero and the pet put on the opponent SHALL fall on the monster: their stat changes on the opponent SHALL both apply to the monster, for hits of either of them. Every other part of a caster's skills — strike adjustments, damage multipliers, layers, extensions, guaranteed strikes, executions, reflections, damage caps, endurance — SHALL act on that caster's own hits and on hits that caster takes.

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

### Requirement: The monster's effects on an opponent fall on the one that was hit

Whatever a monster's skill does to the opponent — a stat change whose target is the opponent, `DamageOverTime`, `Stun`, `Silence`, damage to current HP (`PercentDamage`), SP removal (`ReduceSkillPoints`) and any other effect on the opponent — SHALL fall on exactly one of the hero and the pet, the afflicted combatant, decided when the effect starts and never moved afterwards:

| How the effect starts | Afflicted combatant |
| --- | --- |
| the `onHit` of a strike entry | the target of the hit that triggered it |
| a skill of timing `AfterHit`, `AfterMagicHit` or `AfterNormalAttackHit`, its activation effects | the target of the hit that triggered it |
| an attack skill, its activation effects | the combatant the first hit of that action is aimed at (requirement "The monster's hits are aimed by vigor rolls") |
| a skill of the support phase or of timing `RoundEnd`, and anything else not started by a hit | the hero |

While it is in force such an effect SHALL act on the afflicted combatant only:

- a stat change SHALL change the afflicted combatant's abilities, for the hits it takes and the hits it throws, and SHALL NOT change the other's;
- damage over time SHALL be taken from the afflicted combatant's HP at the start of each round, reduced by that combatant's status resistance;
- a `Stun` on the hero SHALL be rolled against the hero's action with the hero's status resistance, and a `Stun` on the pet SHALL be rolled in the pet step (requirement "A pet on the field acts only when its vigor roll passes");
- a `Silence` SHALL be rolled with the afflicted combatant's status resistance and SHALL silence that combatant's skills only;
- damage to current HP SHALL be computed from and taken from the afflicted combatant's HP, limited by a `DamageCap` and held by an `Endure` that combatant itself has; SP removal SHALL be taken from that combatant's SP.

A skill of the monster SHALL keep one duration and one cooldown whoever it afflicts: while it is in force on one combatant it SHALL NOT activate again for the other. The effects the monster has on itself SHALL be the same against both. A fight without a carried pet SHALL resolve every such effect against the hero, as before.

#### Scenario: Poison lands on the pet that took the bite

- **GIVEN** a monster's strike entry whose `onHit` is a `DamageOverTime` of 25 for 3 rounds, a hit of that entry aimed at the pet that lands, and a pet and a hero whose status resistance reduces nothing
- **WHEN** the next round begins
- **THEN** the pet loses 25 HP, the skill event has `lasting` true and `opponent` `Pet`, and the hero's HP does not change

#### Scenario: Armor broken on the pet leaves the hero's armor alone

- **GIVEN** a monster's `onHit` lowering the opponent's physical armor by 50% that was triggered by a hit on the pet, a pet with physical armor 100 and a hero with physical armor 100
- **WHEN** the monster's later hits are resolved, one against the pet and one against the hero
- **THEN** the hit on the pet is resolved against physical armor 50 and the hit on the hero against physical armor 100

#### Scenario: A silenced pet casts nothing and the hero still casts

- **GIVEN** a monster's `onHit` `Silence` for 2 rounds triggered by a hit on the pet and not resisted
- **WHEN** the pet acts in the next round
- **THEN** the pet casts no support skill and no attack skill and makes a normal attack, and the hero's skills activate as usual

#### Scenario: An attack skill's direct damage follows the first aim

- **GIVEN** a pet at 1000 of 1000 HP that acts this round, a hero at 1000 HP, and a monster attack skill with `PercentDamage` 10
- **WHEN** the monster's action begins and the skill activates
- **THEN** the first aim is the pet, the pet has 900 HP, the hero has 1000 HP, and the skill event has `opponent` `Pet`

#### Scenario: A support-phase weakening falls on the hero

- **GIVEN** a pet that acts this round and a monster support skill lowering the opponent's physical damage by 50% for 3 rounds
- **WHEN** the skill activates in the support phase
- **THEN** the hero's physical damage is halved, the pet's is unchanged, and no aim roll is made for it

#### Scenario: A stun triggered on the hero does not stop the pet

- **GIVEN** a monster's `Stun` of chance 100 triggered by a hit on the hero, and a pet on the field
- **WHEN** the next round runs
- **THEN** no stun roll is made in the pet step, and the stun is rolled against the hero's action

#### Scenario: The effects on a fallen pet stop

- **GIVEN** a monster's damage over time in force on the pet with 2 rounds left
- **WHEN** the pet falls
- **THEN** no damage-over-time event of that skill is recorded in the following rounds

### Requirement: Battle events report the pet

The encounter event of a fight with a carried pet SHALL carry `petName`, `petMonsterId`, `petLevel`, `petMaxHealthPoints` and `petOnField` (false, as the pet starts off the field); without a carried pet all five SHALL be null. The encounter event SHALL NOT carry `petGuard`.

Attack events SHALL carry `attacker` and `target`, each one of `Player`, `Monster` and `Pet`; `targetHealthPointsAfter` SHALL be the HP of the target. Skill events SHALL carry `caster` with the same three values, and a skill event of a cast that did anything to an opponent — damage, SP removal, a silence or a lasting effect on the opponent, a tick of damage over time included — SHALL carry `opponent`, naming the afflicted combatant, whose HP `opponentHealthPointsAfter` is; otherwise `opponent` SHALL be null. A skill event SHALL carry `silenceRounds`, the rounds of silence that cast put on `opponent`, 0 when none. `manaPointsAfter` and `heal` SHALL be the caster's. Three event kinds SHALL be added:

| Kind | Fields | When |
| --- | --- | --- |
| `petEnter` | `petName`, `healthPoints`, `maxHealthPoints` | the entry roll succeeds |
| `petIdle` | `petName`, `stunned` | the vigor roll of the pet step fails (`stunned` false), or it passes and the monster's stun on the pet stuns (`stunned` true) |
| `petDefeat` | `petName` | the pet's HP reaches 0 |

The event kinds `petGuard` and `petAttack` SHALL NOT exist. The defeat event SHALL keep naming only the player or the monster as loser.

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
