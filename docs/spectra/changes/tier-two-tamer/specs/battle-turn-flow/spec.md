## MODIFIED Requirements

### Requirement: A round runs in a fixed order

Each round of a battle SHALL run these steps in order, and the battle SHALL end at the first step that brings a side to 0 HP:

1. The round event.
2. Damage over time: first the damage the player's effects deal to the monster, then the damage the pet's effects deal to the monster, then the damage the monster's effects deal to the player, then the damage the monster's effects deal to the pet (capability `pet-combat`); the pet falling here does not end the battle. Then restores over rounds (`RestoreOverTime`, capability `skill-effects`): the player's, then the pet's, then the monster's. Then the delayed strikes that are due in this round (`strikeDelayRounds`, capability `skill-strikes`): the player's, then the pet's, then the monster's; the pet falling to a monster's delayed strike does not end the battle either.
3. Lasting effects, silence and cooldowns count down by one round; effects that run out stop.
4. The player drinks a supply potion when the supply rule says so.
5. From round 2 on, the escape check.
6. The pet step (capability `pet-combat`): a pet off the field rolls its entry; a pet on the field first rolls a stun of the monster that is still in force on it and, only when that does not stun, rolls its vigor, once — or acts without that roll while a `PetAlwaysActs` effect of the player is in force (capability `skill-effects`). The result decides whether the pet acts in this round and, with it, the monster's target for this round: the pet when it acts, the player otherwise. Without a carried pet, and after the pet has fallen, this step does nothing and rolls nothing, and the target is the player.
7. The support phase: the player, then the pet when it acts in this round, then the monster, whose effects on the opponent fall on its target of this round. A `PetEntry` effect of a support skill of the player (capability `skill-effects`) brings the pet onto the field here: from that moment the pet acts in this round and is the monster's target for the rest of this round.
8. The first attacker is decided between the player and the monster — a side that alone has `ActsFirst` in force (capability `skill-effects`) is the first attacker without a roll — then the first attacker's side acts, then the other side acts if it is still standing. On the player's side the player acts first and the pet, when it acts in this round, strikes right after, unless a stun of the monster on it takes that strike. When the player's attack skill has a `PetAssist` effect (capability `skill-effects`), the pet on the field throws its extra hit after the skill's strikes, inside the player's action and before its own strike; a pet brought onto the field by a `PetEntry` effect during the player's action strikes right after that action. The monster's hits are resolved against its target of this round, and against the player once the pet has fallen.
9. Skills whose timing is `RoundEnd`: the player's, then the pet's when it acts in this round, then the monster's.

In round 1 there is no damage over time, no restore over rounds and no delayed strike that is due, so steps 2 and 3 change nothing.

#### Scenario: Damage over time is settled when the next round begins

- **GIVEN** a player's `DamageOverTime` effect that lasts 3 rounds, cast in round 1
- **WHEN** the battle runs through round 4
- **THEN** the damage-over-time skill events are recorded right after the round events of rounds 2, 3 and 4, before any potion, and nowhere else

#### Scenario: The monster's poison falls first

- **GIVEN** the player and the monster both under damage over time that would bring each of them to 0 HP
- **WHEN** the next round begins
- **THEN** the monster's defeat is recorded, the player takes no damage that round, and the player wins

#### Scenario: The pet's poison is settled after the player's

- **GIVEN** a monster's damage over time in force on the player and another in force on the pet, neither lethal
- **WHEN** the next round begins
- **THEN** the skill event with `opponent` `Player` is recorded before the one with `opponent` `Pet`, and both before any restore

#### Scenario: A battle without skills is unchanged

- **GIVEN** a scripted random source and both sides without skills
- **WHEN** the battle runs
- **THEN** its events and the random numbers it consumes are the same as before this change

#### Scenario: A restore over rounds comes after the damage over time

- **GIVEN** a player under a monster's damage over time of 25 with a restore over rounds of 30 in force, at 500 of 1000 HP
- **WHEN** the next round begins
- **THEN** the damage-over-time skill event is recorded first and the restore's skill event second, both before any potion, and the player is at 505 HP

#### Scenario: The pet step comes after the escape check

- **GIVEN** a carried pet off the field and a player who escapes in round 2
- **WHEN** round 2 runs
- **THEN** the escape is recorded and no entry roll is made in round 2

#### Scenario: The target is decided before the support phase

- **GIVEN** a pet on the field whose vigor roll passes in the pet step and a monster support skill that weakens the opponent
- **WHEN** the support phase runs
- **THEN** the weakening falls on the pet and no further vigor roll is made in that round

#### Scenario: The pet strikes inside the player's turn

- **GIVEN** a pet that acts in this round and a monster that is the first attacker
- **WHEN** nobody falls
- **THEN** the order of actions in step 8 is the monster, the player, the pet

#### Scenario: Delayed strikes land after the restores

- **GIVEN** a player's damage over time and restore over rounds in force and the player's delayed strikes due in this round, none of them lethal
- **WHEN** the round begins
- **THEN** the damage-over-time skill event, the restore's skill event and the skill event with `triggerKind` `Delayed` with its attack event are recorded in that order, all before any potion

#### Scenario: The player's delayed strikes fall before the monster's

- **GIVEN** delayed strikes of the player and of the monster due in the same round, each of which would bring the other side to 0 HP
- **WHEN** the round begins
- **THEN** the monster's defeat is recorded, the monster's delayed strikes are not thrown, and the player wins
---

#### Scenario: The extra hit of the pet comes inside the player's action

- **GIVEN** a pet that acts in this round, the player as first attacker, and a player's attack skill with one strike and a `PetAssist` effect that activates
- **WHEN** nobody falls
- **THEN** the attack events of step 8 are the player's strike, the pet's extra hit, the pet's own strike and then the monster's

#### Scenario: A pet called in the support phase acts in that round

- **GIVEN** a pet off the field whose entry roll failed in the pet step, and a player's support skill with a `PetEntry` effect with `rolled` false that activates
- **WHEN** the round runs
- **THEN** a pet-enter event is recorded in the support phase, the pet casts after the player and strikes after the player's action, and the monster's hits of this round are resolved against the pet

### Requirement: Existing skills carry a provisional role and cooldown

The released skills content SHALL give every skill other than `skill-601` to `skill-607`, `skill-701` to `skill-708`, `skill-711` to `skill-713`, `skill-721` to `skill-723`, `skill-731` to `skill-733`, `skill-741` to `skill-743`, `skill-751` to `skill-753`, `skill-761` to `skill-763`, `skill-771` to `skill-773`, `skill-781` to `skill-783`, `skill-791` to `skill-793` and `skill-801` to `skill-803` a role and cooldown by these rules; those skills SHALL carry the roles and cooldowns of the capabilities that define them (`tier-one-job-skills`, `tier-two-swordsman-skills`, `tier-two-knight-skills`, `tier-two-assassin-skills`, `tier-two-mage-skills`, `tier-two-bard-skills`, `tier-two-priest-skills`, `tier-two-fighter-skills`, `tier-two-elemental-swordsman`, `tier-two-hexer-skills` and `tier-two-tamer-skills`). A skill of the active slot type with timing `BeforeAttack`, with conditions, whose effects include `MultiHit`, `BonusDamage` or `PercentDamage` SHALL be `Attack`; every other skill SHALL be `Support`. Every level of a skill SHALL carry the same cooldown, taken from the table. Caster effects of an `Attack` skill that lasted more than 1 round SHALL last 1 round.

| Skill | Cooldown |
| --- | --- |
| `Attack` | 4 |
| `Attack` with a `Stun` or `PercentDamage` effect | 6 |
| `Support` with conditions, longest effect 1 round or less | 3 |
| `Support` with conditions, longest effect N rounds, N at least 2 | N + 3 |
| timing `AfterHit` | unchanged |
| no conditions | 0 |

#### Scenario: Released skills

- **WHEN** the released content is loaded
- **THEN** it loads without error and the skills below carry the listed values

##### Example: converted skills

| Skill | Effects | Role | Cooldown |
| --- | --- | --- | --- |
| 爆氣 (`skill-1`) | `StatChange` on the caster, 3 rounds | `Support` | 6 |
| 連擊 (`skill-21`) | `MultiHit`, `StatChange` | `Attack` | 4 |
| 瘟疫的微笑 | `BonusDamage`, `Stun` | `Attack` | 6 |
| 華爾滋 (`skill-492`) | always on | `Support` | 0 |
