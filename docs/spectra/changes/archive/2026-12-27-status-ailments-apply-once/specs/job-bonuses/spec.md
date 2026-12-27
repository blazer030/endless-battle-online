## MODIFIED Requirements

### Requirement: Damage over time bonuses strengthen the character's own damage over time

The sum of the `Percent` values of the `DamageOverTime` entries among a character's current job bonuses and reached level bonuses SHALL be added to the percent sum of the character's `DamageOverTimeBoost` skill effects in force (see "Strengthening damage over time" in the `skill-effects` capability), and SHALL be applied wherever that sum is applied: every tick of damage over time dealt by the character's own skills is multiplied by 1 + (the combined sum ÷ 100) before rounding. The bonus SHALL NOT change the damage over time dealt by the skills of the character's pet or mercenary, and SHALL NOT appear in the stat breakdown.

#### Scenario: A level bonus alone

- **GIVEN** a character whose reached level bonuses are `DamageOverTime` `Percent` 2 and `DamageOverTime` `Percent` 4, with no `DamageOverTimeBoost` in force, whose skill deals a damage over time tick of 100
- **WHEN** the tick is dealt
- **THEN** the opponent loses 106 HP

#### Scenario: Together with a skill boost

- **GIVEN** the same character with a `DamageOverTimeBoost` of `percent` 15 in force
- **WHEN** the tick is dealt
- **THEN** the opponent loses 121 HP

#### Scenario: The pet's damage over time is not changed

- **GIVEN** a character with reached level bonuses `DamageOverTime` `Percent` 6 whose pet's skill deals a damage over time tick of 100
- **WHEN** the pet's tick is dealt
- **THEN** the opponent loses 100 HP
