## MODIFIED Requirements

### Requirement: Monster casts happen after the player's

In the support phase of a round, the monster SHALL cast its support skills after the player and before the first attacker is decided. If the player's cast defeats the monster, the monster SHALL NOT cast. If the monster's cast defeats the player, the round SHALL end with the player's defeat. A monster's attack skills SHALL be tried when the monster's turn to act comes, by the same rule as the player's (see `battle-turn-flow`). After-hit skills SHALL be tried by the side that hit. At the end of a round, the player's skills SHALL be tried before the monster's. Damage over time SHALL be settled at the start of the next round, the damage dealt to the monster before the damage dealt to the player.

#### Scenario: A monster's speed change affects the same round

- **GIVEN** a monster casting a speed increase in the support phase
- **WHEN** the first attacker is decided in that round
- **THEN** the decision uses the monster's raised speed

#### Scenario: A monster defeated by the player's cast does not cast

- **GIVEN** a player's `PercentDamage` skill that brings the monster to 0 HP, and a monster skill at rate 100
- **WHEN** the round starts
- **THEN** no skill event with caster `Monster` is recorded and the player wins

### Requirement: Skill effects work in both directions

A monster's skills SHALL use the same casting rules as a player's, with the monster as the caster and the player as the opponent. A monster's effects on itself SHALL change its own attack, defence, speed, hit rate, critical rate, damage, damage taken and elements, and its effects on the opponent SHALL change the player's. Monster skills SHALL be used in adventure fights and mercenary fights. A monster with no skills SHALL fight exactly as before and SHALL consume the same random numbers.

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

#### Scenario: A guarded hit triggers no after-hit skill

- **GIVEN** the same monster and a pet that guards the hit
- **WHEN** the monster's hit is guarded
- **THEN** the monster recovers no HP

#### Scenario: A monster's multi-hit attacks several times

- **GIVEN** a monster with an active `MultiHit` of 3 hits for physical attacks
- **WHEN** it attacks physically
- **THEN** it rolls hit, critical and damage for each of up to 3 hits and stops when the player falls

#### Scenario: A stunned player does not attack

- **GIVEN** a monster with an active `Stun` chance 100
- **WHEN** the player's turn to attack comes
- **THEN** the player does not attack and an attack event with attacker `Player` and stunned true is recorded

#### Scenario: Monster damage over time can defeat the player

- **GIVEN** a monster with an active `DamageOverTime` and a player whose HP is below that damage
- **WHEN** the next round begins
- **THEN** a skill event with caster `Monster` and lasting true is recorded, followed by a defeat event for the player, and the monster wins

#### Scenario: A monster's skill damage skips the pet's guard

- **GIVEN** a carried pet with guard left and a monster skill with `PercentDamage` 10
- **WHEN** the skill activates with the player at 1000 HP
- **THEN** the player has 900 HP and the pet's guard does not change

#### Scenario: Monster skills apply in mercenary fights

- **GIVEN** a mercenary fighting a monster with a skill at rate 100
- **WHEN** the mercenary's fight runs
- **THEN** the monster's skill is cast during that fight

#### Scenario: A monster with no skills consumes the same random numbers

- **GIVEN** a scripted random source and a monster with no skills
- **WHEN** the battles in the existing battle tests run
- **THEN** their expected events and consumed random numbers do not change
