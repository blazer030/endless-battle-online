## MODIFIED Requirements

### Requirement: A defeated monster gives its fixed experience

Every monster in the content SHALL have an `experience` value, a non-negative integer. Defeating a monster SHALL give, as the base experience of the fight, that value × the multiplier of the level the monster was met at × the experience multiplier of the area of the place, rounded half away from zero once (see the `monster-levels` capability); for a monster met at level 1 in an area with no multiplier this is exactly the content value. The base experience SHALL NOT depend on the character's level, on the difference between the character's level and the monster's level, or on any random roll other than the one that drew the monster's level. A defeat or an escape SHALL give no experience.

#### Scenario: Characters of different levels get the same experience

- **WHEN** a level 1 character and a level 300 character each defeat the same monster, met at the same level in the same place, with no experience multiplier active
- **THEN** both reward events have the same `experience`

##### Example: fixed experience

- **GIVEN** a monster with `experience` 13 whose encounter row has levels 1 to 1, in an area with no experience multiplier
- **WHEN** a level 1 character defeats it three times and a level 300 character defeats it once, with no multiplier active
- **THEN** every one of the four reward events has `experience` 13

#### Scenario: Losing gives nothing

- **WHEN** the character is defeated by the monster or escapes
- **THEN** the fight gives no experience
