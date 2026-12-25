## MODIFIED Requirements

### Requirement: Levelling up grows the stats and the maximums

Each level gained SHALL add one roll per base stat within the current job's growth range for that stat, one roll within the job's HP growth range to the base maximum HP, and one roll within the job's SP growth range to the base maximum SP. After the levels gained at one time are applied, current HP and SP SHALL be set to the character's maximum HP and SP as they stand at the new level, with equipment and every other bonus to the maximums counted, whatever gave the experience: an adventure fight, an experience item, a mission reward or a mercenary's hunt. A character that gains no level SHALL keep its current HP and SP. The level-up event SHALL report the four stat rolls and the HP and SP rolls. Changing job SHALL NOT change the base maximums already gained.

#### Scenario: One level as a 戰士

- **GIVEN** a 戰士 with base maximum HP 350 and base maximum SP 60 whose experience exceeds the next level's requirement once
- **WHEN** the level-up is applied
- **THEN** its base maximum HP is between 390 and 410, its base maximum SP is between 62 and 64, its strength grew by 2 or 3, and its current HP and SP equal its new maximum HP and SP

#### Scenario: Maximums stay after a job change

- **WHEN** a 戰士 with base maximum HP 2000 changes job to 騎士
- **THEN** its base maximum HP is still 2000, and its next level adds between 60 and 90

#### Scenario: A level from an experience item refills a wounded character

- **GIVEN** a character with 12 current HP out of a maximum of 400 and 0 current SP, one use of an experience item away from the next level
- **WHEN** it uses the item and gains the level
- **THEN** its current HP and SP equal the maximum HP and SP of the new level

#### Scenario: Experience without a level leaves HP and SP alone

- **GIVEN** a character with 12 current HP whose experience stays below the next level's requirement after a fight's reward
- **WHEN** the reward is applied
- **THEN** its current HP is still 12

