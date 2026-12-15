## MODIFIED Requirements

### Requirement: A round runs in a fixed order

Each round of a battle SHALL run these steps in order, and the battle SHALL end at the first step that brings a side to 0 HP:

1. The round event.
2. Damage over time: first the damage the player's effects deal to the monster, then the damage the pet's effects deal to the monster, then the damage the monster's effects deal to the player, then the damage the monster's effects deal to the pet (capability `pet-combat`); the pet falling here does not end the battle. Then restores over rounds (`RestoreOverTime`, capability `skill-effects`): the player's, then the pet's, then the monster's. Then the delayed strikes that are due in this round (`strikeDelayRounds`, capability `skill-strikes`): the player's, then the pet's, then the monster's; the pet falling to a monster's delayed strike does not end the battle either.
3. Lasting effects, silence and cooldowns count down by one round; effects that run out stop.
4. The player drinks a supply potion when the supply rule says so.
5. From round 2 on, the escape check.
6. The pet step (capability `pet-combat`): a pet off the field rolls its entry; a pet on the field first rolls a stun of the monster that is still in force on it and, only when that does not stun, rolls its vigor, once. The result decides whether the pet acts in this round and, with it, the monster's target for this round: the pet when it acts, the player otherwise. Without a carried pet, and after the pet has fallen, this step does nothing and rolls nothing, and the target is the player.
7. The support phase: the player, then the pet when it acts in this round, then the monster, whose effects on the opponent fall on its target of this round.
8. The first attacker is decided between the player and the monster — a side that alone has `ActsFirst` in force (capability `skill-effects`) is the first attacker without a roll — then the first attacker's side acts, then the other side acts if it is still standing. On the player's side the player acts first and the pet, when it acts in this round, strikes right after, unless a stun of the monster on it takes that strike. The monster's hits are resolved against its target of this round, and against the player once the pet has fallen.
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
