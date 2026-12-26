## MODIFIED Requirements

### Requirement: The monster's target for a round is decided in the pet step

Each round SHALL have one target of the monster, decided in the pet step: the pet when the pet acts in that round — its entry roll or its vigor roll passed — and the hero otherwise, that is when the vigor roll failed, the pet is off the field, the pet has fallen or no pet is carried. No roll SHALL be made per hit. Inside a round the target SHALL change in two cases only: the pet falls (below), or the pet is brought onto the field by a `PetEntry` effect of the hero (requirement "The pet's entry is rolled once a round until it enters"), from which moment the pet SHALL be the target for the rest of that round.

Everything the monster does to an opponent in that round SHALL be resolved against the target: each hit it throws — a hit of its normal attack, of a skill's strikes or of a follow-up — and each thing its skills do to the opponent in the support phase, in its action and at the end of the round (requirement "The monster's effects on an opponent fall on its target of that round"). A hit resolved against the pet SHALL use the pet's hit and evasion, critical and critical resistance, element, armor, magic resistance and the pet's own effects, and SHALL take its damage from the pet's HP. Conditions of the monster's skills that read the opponent's HP SHALL read the target's.

A hit resolved against the pet SHALL be a hit of the monster in every respect: it SHALL be recorded as the monster's attack event with the pet as target, and when it lands it SHALL trigger the monster's `onHit` effects, after-hit skills, layers and extensions as a hit on the hero does.

When the pet is brought to 0 HP during a round in which it is the target, the remaining hits of the action in progress SHALL still be resolved against the pet (capability `battle-turn-flow`, requirement "An action is thrown in full at the target it began with"); once that action is over the pet falls and the hero SHALL be the target for the rest of that round: the monster's later actions and its `RoundEnd` skills SHALL be resolved against the hero.

This capability defines no effect that forces the monster's target; a skill effect that makes the pet take the monster's hits whatever the vigor roll is left to a later change.

#### Scenario: A pet that acts takes every hit of the round

- **GIVEN** a pet at 60% HP whose vigor roll passed this round and a monster whose attack has three hits
- **WHEN** the monster attacks and the pet survives all three
- **THEN** all three attack events have `target` `Pet` and the hero's HP does not change

#### Scenario: The pet's own armor is used

- **GIVEN** a pet with physical armor 100 that acts this round and a hero with physical armor 0
- **WHEN** the monster's physical hit of 200 before armor lands
- **THEN** the pet loses 100 HP and the hero's HP does not change

#### Scenario: The rest of the attack stays on the pet when it falls

- **GIVEN** a pet with 30 HP that acts this round and a monster whose attack has three hits of 80 after armor
- **WHEN** the first hit lands on the pet
- **THEN** the second and third hits have `target` `Pet` and `targetHealthPointsAfter` 0, the hero's HP does not change, and the pet-defeat event follows the third hit

#### Scenario: A skipped pet is not hit

- **GIVEN** a pet on the field whose vigor roll failed this round
- **WHEN** the monster attacks
- **THEN** every hit has `target` `Player`

### Requirement: A pet at 0 HP leaves the fight

When the pet's HP reaches 0 a pet-defeat event SHALL be recorded at the time of that damage — when the damage was a hit of an action, after the last hit of that action and at that hit's time, the hits left in the action landing on the pet at 0 HP first (capability `battle-turn-flow`, requirement "An action is thrown in full at the target it began with") — the pet SHALL leave the field and SHALL NOT enter again in that fight — unless a `PetRevive` effect of the hero returns it at once (capability `skill-effects`, requirement "Returning a fallen pet"), which changes only that the pet is on the field again with the HP that effect gives — every lasting effect it cast SHALL stop at once, and every effect the monster has on it SHALL stop at once (the monster's skill keeps its cooldown and what it does to the monster itself). This SHALL hold whatever brought the pet to 0 HP — a hit, a skill's damage or damage over time at the start of a round. The fight SHALL go on. The hero falling SHALL lose the fight whether or not the pet is standing. The monster falling to the pet's damage SHALL win the fight exactly as falling to the hero's does, with the same rewards.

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

#### Scenario: A returned pet has lost its effects

- **GIVEN** a pet under a monster's damage over time with 2 rounds left that falls to a hit while the hero has a `PetRevive` effect with a use left
- **WHEN** the pet returns to the field
- **THEN** a pet-defeat event and then a pet-enter event are recorded, no damage-over-time event of that skill is recorded on the pet in the following rounds, the hits left in the action that felled it have `target` `Pet`, and the monster's later actions of that round have `target` `Player`
