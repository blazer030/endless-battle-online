## MODIFIED Requirements

### Requirement: True damage ignores armor

Damage over time and damage that removes a percent of the opponent's current HP SHALL be true damage: armor and damage-reduction effects SHALL NOT change it. Skill events that deal such damage SHALL be marked as true damage.

#### Scenario: Damage over time against high armor

- **GIVEN** a target with magic armor 100000 and spirit equal to the caster's, under a damage-over-time effect of 100
- **WHEN** the next round begins
- **THEN** the target loses 70 HP and the skill event is marked as true damage
