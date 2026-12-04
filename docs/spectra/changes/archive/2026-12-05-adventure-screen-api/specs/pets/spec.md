## ADDED Requirements

### Requirement: Encounter events carry the pet's guard for the fight

When the character carries a pet, every encounter event SHALL include `petGuard`, the amount of damage the pet can take for the character in that fight before any guard happens. The first pet guard event of that fight SHALL therefore have `guardAfter` equal to `petGuard` minus its `damage`, or 0 when the pet retires. When the character carries no pet, `petGuard` SHALL be null.

#### Scenario: A carried pet starts the fight with its guard

- **WHEN** a character carrying a pet whose guard for the fight is 42 meets a monster, and the monster's first blow of 12 is taken by the pet
- **THEN** the encounter event has `petGuard` 42 and the pet guard event has `guardAfter` 30

#### Scenario: No pet carried

- **WHEN** a character without a carried pet meets a monster
- **THEN** the encounter event has `petGuard` null
