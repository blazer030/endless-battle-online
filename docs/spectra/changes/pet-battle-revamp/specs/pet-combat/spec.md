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
- **THEN** a pet-idle event is recorded, the pet has no skill event and no attack event in that round, and every hit of the monster in that round is resolved against the hero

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

A hit resolved against the pet SHALL be a hit of the monster in every respect: it SHALL be recorded as the monster's attack event with the pet as target, and when it lands it SHALL trigger the monster's `onHit` effects, after-hit skills, layers and extensions as a hit on the hero does. Damage of the monster that is not a hit — damage over time, a skill's damage to current HP, SP removal — and a silence cast by the monster SHALL fall on the hero only.

#### Scenario: A pet at full HP takes every hit

- **GIVEN** a pet at full HP that acts this round and a monster whose attack has three hits
- **WHEN** the first hit lands on the pet and leaves it at 60% HP
- **THEN** the first hit was aimed at the pet without a chance of failure, and the second hit rolls 60% to be aimed at the pet

#### Scenario: The pet's own armor is used

- **GIVEN** a pet with physical armor 100 and a hero with physical armor 0
- **WHEN** the monster's physical hit of 200 before armor is aimed at the pet and lands
- **THEN** the pet loses 100 HP and the hero's HP does not change

#### Scenario: A skill's direct damage skips the pet

- **GIVEN** a pet that acts this round and a monster skill with `PercentDamage` 10
- **WHEN** the skill activates with the hero at 1000 HP
- **THEN** the hero has 900 HP, the pet's HP does not change and no vigor roll is made for it

#### Scenario: A skipped pet is not hit

- **GIVEN** a pet on the field whose vigor roll failed this round
- **WHEN** the monster attacks
- **THEN** no aim roll is made and the hero takes the hit

### Requirement: A pet at 0 HP leaves the fight

When the pet's HP reaches 0 a pet-defeat event SHALL be recorded at the time of that damage, the pet SHALL leave the field and SHALL NOT enter again in that fight, and every lasting effect it cast SHALL stop at once. The fight SHALL go on. The hero falling SHALL lose the fight whether or not the pet is standing. The monster falling to the pet's damage SHALL win the fight exactly as falling to the hero's does, with the same rewards.

#### Scenario: The pet falls and the fight goes on

- **GIVEN** a pet with 30 HP that acts this round
- **WHEN** the monster's hit of 80 after armor is aimed at it and lands
- **THEN** the pet is at 0 HP, a pet-defeat event is recorded, and from the next round on no entry roll and no vigor roll is made

#### Scenario: The pet wins the fight

- **GIVEN** a monster with 20 HP left
- **WHEN** the pet's hit of 50 after armor lands
- **THEN** the monster's defeat is recorded, the player wins, and the reward is the same as for a win by the hero

#### Scenario: The hero falls while the pet stands

- **GIVEN** a pet on the field at full HP
- **WHEN** the hero's HP reaches 0
- **THEN** the fight is lost

### Requirement: Effects stay with the combatant they belong to

Each of the three combatants SHALL keep its own effects. An effect a caster has on itself SHALL change that caster only: the hero's effects SHALL NOT change the pet and the pet's SHALL NOT change the hero. Stat changes the hero and the pet put on the opponent SHALL both apply to the monster, for hits of either of them. Stat changes the monster puts on the opponent SHALL apply to the hero and to the pet alike. Every other part of a caster's skills — strike adjustments, damage multipliers, layers, extensions, guaranteed strikes, executions, reflections, damage caps, endurance — SHALL act on that caster's own hits and on hits that caster takes.

A stun chance the monster has in force SHALL be rolled against the hero's action with the hero's status resistance and, separately, against the pet's strike with the pet's status resistance; a stunned pet SHALL lose that strike, recorded as the pet's attack event with `stunned` true, and SHALL still be aimed at by the monster in that round. A stun chance the hero or the pet has in force SHALL be rolled against the monster's action, the hero's first and the pet's only when the hero's did not stun. A silence cast by the pet SHALL silence the monster. Damage over time cast by the pet SHALL be settled after the hero's and before the monster's, and its restores over rounds likewise.

#### Scenario: The hero's buff does not reach the pet

- **GIVEN** a hero with a skill raising the caster's physical damage by 50% in force and a pet with physical damage 100 to 100
- **WHEN** the pet's normal attack lands on a monster with physical armor 0
- **THEN** the monster loses 100 HP

#### Scenario: Armor broken by the pet helps the hero

- **GIVEN** a pet's skill lowering the opponent's physical armor by 50% in force on a monster with physical armor 100
- **WHEN** the hero's physical hit of 200 before armor lands
- **THEN** the hit is resolved against physical armor 50

#### Scenario: The monster's weakening reaches both

- **GIVEN** a monster's skill lowering the opponent's physical armor by 50% in force
- **WHEN** the monster's hits are resolved, one against the hero and one against the pet
- **THEN** each is resolved against half of that target's physical armor

#### Scenario: A stunned pet

- **GIVEN** a monster with a stun chance of 100 in force and a pet with status resistance that reduces nothing
- **WHEN** the pet's turn to strike comes
- **THEN** an attack event of the pet with `stunned` true and no parts is recorded, and the monster's hits in that round still roll to be aimed at the pet

### Requirement: Battle events report the pet

The encounter event of a fight with a carried pet SHALL carry `petName`, `petMonsterId`, `petLevel`, `petMaxHealthPoints` and `petOnField` (false, as the pet starts off the field); without a carried pet all five SHALL be null. The encounter event SHALL NOT carry `petGuard`.

Attack events SHALL carry `attacker` and `target`, each one of `Player`, `Monster` and `Pet`; `targetHealthPointsAfter` SHALL be the HP of the target. Skill events SHALL carry `caster` with the same three values, and a skill event that reports damage SHALL carry `opponent`, naming whose HP `opponentHealthPointsAfter` is; `manaPointsAfter` and `heal` SHALL be the caster's. Three event kinds SHALL be added:

| Kind | Fields | When |
| --- | --- | --- |
| `petEnter` | `petName`, `healthPoints`, `maxHealthPoints` | the entry roll succeeds |
| `petIdle` | `petName` | the vigor roll of the pet step fails |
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

#### Scenario: The pet's hit

- **WHEN** the pet's hit of 50 lands on a monster at 300 HP
- **THEN** the attack event has `attacker` `Pet`, `target` `Monster` and `targetHealthPointsAfter` 250
