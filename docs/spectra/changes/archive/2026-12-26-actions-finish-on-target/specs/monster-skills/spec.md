## MODIFIED Requirements

### Requirement: Skill effects work in both directions

A monster's skills SHALL use the same casting rules as a player's, with the monster as the caster and the player as the opponent. A monster's effects on itself SHALL change its own attack, defence, speed, hit rate, critical rate, damage, damage taken and elements, and its effects on the opponent SHALL change the player's; in a fight with a carried pet, each thing a monster's skill does to the opponent SHALL fall on the monster's target of that round — the pet when the pet acts in that round, the player otherwise — by the rules of capability `pet-combat`. Monster skills SHALL be used in adventure fights and mercenary fights. A monster with no skills SHALL fight exactly as before and SHALL consume the same random numbers.

#### Scenario: A monster's buff raises its damage

- **GIVEN** a monster with a skill raising its attack by 100% for 3 rounds at rate 100
- **WHEN** the skill is active and the monster hits
- **THEN** the damage is computed from the doubled attack

#### Scenario: A monster's debuff lowers the player's stat

- **GIVEN** a monster with a skill lowering the opponent's attack by 50% for 3 rounds at rate 100
- **WHEN** the skill is active and the player hits
- **THEN** the damage is computed from the player's halved attack

#### Scenario: Both sides' changes combine

- **GIVEN** a player with base attack 100 and a skill raising their own attack by 100%, and a monster with a skill lowering the opponent's attack by 50%, both active
- **WHEN** the player hits
- **THEN** the damage is computed from an attack of 100

#### Scenario: A monster's damage reduction applies to player and pet attacks

- **GIVEN** a monster with an active `DamageReduction` of 50% for physical attacks
- **WHEN** the player's physical hit or the pet's physical hit deals 100 before reduction
- **THEN** the monster loses 50 HP

#### Scenario: A monster heals itself

- **GIVEN** a monster at 100 of 500 HP with a skill restoring 50 HP
- **WHEN** the skill activates
- **THEN** the monster has 150 HP and the event has caster `Monster` and heal 50

#### Scenario: A monster's after-hit skill uses its damage

- **GIVEN** a monster with an `AfterHit` skill restoring HP from 50% of its damage at rate 100
- **WHEN** its physical hit deals 40 to the player
- **THEN** the monster recovers 20 HP

#### Scenario: A hit on the pet triggers the after-hit skill

- **GIVEN** the same monster and a carried pet that acts in that round
- **WHEN** the monster's physical hit deals 40 to the pet
- **THEN** the monster recovers 20 HP

#### Scenario: A monster's multi-hit attacks several times

- **GIVEN** a monster with an active `MultiHit` of 3 hits for physical attacks
- **WHEN** it attacks physically
- **THEN** it rolls hit, critical and damage for each of its 3 hits, whether or not the player has fallen before the last

#### Scenario: A stunned player does not attack

- **GIVEN** a monster with an active `Stun` chance 100
- **WHEN** the player's turn to attack comes
- **THEN** the player does not attack and an attack event with attacker `Player` and stunned true is recorded

#### Scenario: Monster damage over time can defeat the player

- **GIVEN** a monster with an active `DamageOverTime` and a player whose HP is below that damage
- **WHEN** the next round begins
- **THEN** a skill event with caster `Monster` and lasting true is recorded, followed by a defeat event for the player, and the monster wins

#### Scenario: A monster's attack skill damage falls on its target of the round

- **GIVEN** a carried pet at 1000 of 1000 HP that acts this round and a monster attack skill with `PercentDamage` 10
- **WHEN** the skill activates with the player at 1000 HP
- **THEN** the pet has 900 HP and the player's HP does not change

#### Scenario: Monster damage over time on the pet does not end the fight

- **GIVEN** a monster's `DamageOverTime` in force on a carried pet whose HP is below that damage
- **WHEN** the next round begins
- **THEN** a skill event with caster `Monster`, lasting true and opponent `Pet` is recorded, followed by a pet-defeat event, and the fight goes on

#### Scenario: A monster's support debuff falls on the pet that acts

- **GIVEN** a monster with a skill lowering the opponent's attack by 50% for 3 rounds at rate 100, and a carried pet that acts in the round the skill activates
- **WHEN** the pet and the player hit in that round
- **THEN** the pet's damage is computed from its halved attack and the player's from the player's full attack

#### Scenario: A debuff from a hit on the pet does not lower the player's stat

- **GIVEN** a monster's after-hit skill lowering the opponent's attack by 50% that was triggered by a hit on the pet
- **WHEN** the player hits
- **THEN** the damage is computed from the player's full attack

#### Scenario: Monster skills apply in mercenary fights

- **GIVEN** a mercenary fighting a monster with a skill at rate 100
- **WHEN** the mercenary's fight runs
- **THEN** the monster's skill is cast during that fight

#### Scenario: A monster with no skills consumes the same random numbers

- **GIVEN** a scripted random source and a monster with no skills
- **WHEN** the battles in the existing battle tests run
- **THEN** their expected events and consumed random numbers do not change
