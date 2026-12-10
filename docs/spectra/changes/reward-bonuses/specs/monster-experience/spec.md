## MODIFIED Requirements

### Requirement: Multipliers and discounts apply to the base experience

In an adventure fight the experience multiplier of the `reward-bonuses` capability (elixir, lodging, job bonus and equipped skills, added together) SHALL multiply the base experience of a won fight and SHALL NOT apply to partial experience. In a mercenary fight the mercenary's experience percentage SHALL be applied to the base experience of a won fight and to partial experience.

#### Scenario: An experience elixir multiplies the fixed value

- **WHEN** a character with an active experience multiplier of 1.5 defeats a monster with `experience` 1000
- **THEN** the reward event has `experience` 1500

#### Scenario: A mercenary's share

- **WHEN** a mercenary with an experience percentage of 50 defeats a monster with `experience` 1000
- **THEN** that fight gives 500 experience
