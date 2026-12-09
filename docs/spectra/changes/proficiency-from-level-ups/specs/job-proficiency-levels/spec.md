## ADDED Requirements

### Requirement: Every level-up adds proficiency to the current job

Each level a character gains SHALL add proficiency points to the job the character has at that moment: 400 multiplied by the `JobExperience` multiplier in effect at the level-up (see the `elixir-buffs` capability) and rounded like PHP `round`, limited by the job's total (see "Proficiency points stop at the total of the five costs"). A gain of several levels at once SHALL add the points once for each level. This SHALL apply to every source of a level-up: an adventure battle, a mercenary fight, a mission reward and an experience capsule. Winning a battle SHALL NOT add proficiency by itself, and nothing SHALL be added to any other job. The number 400 SHALL be defined in one place in the Domain.

#### Scenario: One level in a battle

- **GIVEN** a 戰士 with 1,000 戰士 proficiency points and no active bonus
- **WHEN** a settlement contains a battle after which the character gains one level
- **THEN** the 戰士 proficiency is 1,400

#### Scenario: A battle without a level-up

- **GIVEN** a 戰士 with 1,000 戰士 proficiency points
- **WHEN** a settlement contains 20 won battles and no level-up
- **THEN** the 戰士 proficiency is still 1,000

#### Scenario: Several levels at once

- **GIVEN** a 戰士 with 0 戰士 proficiency points and no active bonus
- **WHEN** an experience capsule raises the character by three levels
- **THEN** the 戰士 proficiency is 1,200

#### Scenario: Only the current job gains

- **GIVEN** a character who was a 戰士 with 5,000 戰士 proficiency points and is now a 術士 with 0 術士 proficiency points
- **WHEN** the character gains one level
- **THEN** the 術士 proficiency is 400 and the 戰士 proficiency is still 5,000

##### Example: sources of a level-up

| Source of the level | Proficiency added to the current job (no bonus, below the total) |
| --- | --- |
| an adventure battle | 400 |
| a mercenary fight | 400 |
| a completed mission's experience | 400 |
| an experience capsule | 400 |

## MODIFIED Requirements

### Requirement: Proficiency points stop at the total of the five costs

A job's accumulated proficiency points SHALL NOT rise above the sum of its `proficiencyLevelCosts`. A gain that would pass that sum SHALL add only the part that reaches it, and SHALL add nothing once it is reached; the part that does not fit SHALL be lost and SHALL NOT go to another job. When several levels are gained at once the limit SHALL be applied level by level. Stored points above the sum SHALL be read as the sum.

#### Scenario: A level-up that passes the total

- **GIVEN** a 戰士 with 49,900 戰士 proficiency points, where the costs add up to 50,000
- **WHEN** the character gains one level
- **THEN** the 戰士 proficiency is 50,000

#### Scenario: Nothing is added at the total

- **GIVEN** a 戰士 with 50,000 戰士 proficiency points
- **WHEN** the character gains two levels
- **THEN** the 戰士 proficiency is still 50,000 and no other job's proficiency changes

#### Scenario: Older saves above the total

- **WHEN** a stored row has 62,000 proficiency points for a job whose costs add up to 50,000
- **THEN** the job is reported with 50,000 points at level 5
