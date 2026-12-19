## MODIFIED Requirements

### Requirement: Battle events report the pet

The encounter event of a fight with a carried pet SHALL carry `petName`, `petMonsterId`, `petLevel`, `petMaxHealthPoints` and `petOnField` (false, as the pet starts off the field); without a carried pet all five SHALL be null. The encounter event SHALL NOT carry `petGuard`.

Attack events SHALL carry `attacker` and `target`, each one of `Player`, `Monster` and `Pet`; `targetHealthPointsAfter` SHALL be the HP of the target, and `targetManaPointsLoss` SHALL be the SP that hit took from the target instead of HP (capability `skill-effects`, 「Taking a share of damage from SP」), 0 when none; the `damage` of such an event SHALL be the share taken from HP. An attack the pet loses to a stun SHALL be an attack event with attacker `Pet` and `stunned` true, as for the player and the monster. Skill events SHALL carry `caster` with the same three values, and a skill event of a cast that did anything to an opponent — damage, SP removal, a silence or a lasting effect on the opponent, a tick of damage over time included — SHALL carry `opponent`, naming the afflicted combatant, whose HP `opponentHealthPointsAfter` is; otherwise `opponent` SHALL be null. A skill event SHALL carry `silenceRounds`, the rounds of silence that cast put on `opponent`, 0 when none. `manaPointsAfter` and `heal` SHALL be the caster's. Three event kinds SHALL be added:

| Kind | Fields | When |
| --- | --- | --- |
| `petEnter` | `petName`, `healthPoints`, `maxHealthPoints` | the entry roll succeeds |
| `petIdle` | `petName`, `stunned` | the vigor roll of the pet step fails (`stunned` false), or a stun carried into the round stuns the pet in the pet step and no vigor roll is made (`stunned` true) |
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
