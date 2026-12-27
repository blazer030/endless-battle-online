## ADDED Requirements

### Requirement: An extension also lengthens the stun its effect has applied

When an effect that carries an `extension` is extended (see "Lasting effects can be extended by attack skill hits"), a stun that the same activation of that effect has applied to the opponent and that has not ended SHALL end as many rounds later as the rounds the extension added. A stun that has already ended, or that the roll on application did not apply, SHALL NOT be affected.

#### Scenario: A stun extended by an attack skill hit

- **GIVEN** a skill whose stun effect lasts 2 rounds with an extension of 1 round and a maximum of 1, applied to the opponent from round 1
- **WHEN** an attack skill of the caster lands a hit in round 2
- **THEN** the opponent is stunned in rounds 1, 2 and 3 and acts in round 4

#### Scenario: Without a hit the stun ends as written

- **GIVEN** the skill of the previous scenario applied from round 1
- **WHEN** no attack skill of the caster lands in rounds 1 and 2
- **THEN** the opponent is stunned in rounds 1 and 2 and acts in round 3

### Requirement: An extension also lengthens the silence its effect has applied

When an effect that carries an `extension` is extended, a silence that the same activation of that effect has applied to the opponent and that has not ended SHALL end as many rounds later as the rounds the extension added, exactly as for a stun (see "An extension also lengthens the stun its effect has applied"). A silence that has already ended, or that the roll on application did not apply, SHALL NOT be affected.

#### Scenario: A silence extended by an attack skill hit

- **GIVEN** a skill whose silence effect lasts 2 rounds with an extension of 1 round and a maximum of 1, applied to the opponent from round 1
- **WHEN** an attack skill of the caster lands a hit in round 2
- **THEN** the opponent cannot activate active skills in rounds 1, 2 and 3 and can in round 4

