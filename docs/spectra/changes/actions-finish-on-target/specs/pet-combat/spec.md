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
