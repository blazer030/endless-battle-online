## ADDED Requirements

### Requirement: A proficiency book adds proficiency to the current job

Using a proficiency book SHALL add its amount to the proficiency points of the character's current job, limited by the job's total (see the `job-proficiency-levels` capability) and without any `JobExperience` multiplier. When the current job's proficiency is already at its total the use SHALL be refused with `400` and `PROFICIENCY_FULL`, and the book SHALL NOT be consumed. A proficiency book SHALL NOT change any other job.

#### Scenario: A book adds its amount

- **GIVEN** a 戰士 with 1,000 戰士 proficiency points and one proficiency book of amount 175
- **WHEN** the player uses the book
- **THEN** the 戰士 proficiency is 1,175 and the book is consumed

#### Scenario: A book that passes the total

- **GIVEN** a 戰士 with 49,900 戰士 proficiency points, where the costs add up to 50,000, and a book of amount 175
- **WHEN** the player uses the book
- **THEN** the 戰士 proficiency is 50,000 and the book is consumed

#### Scenario: A book at the total is refused

- **GIVEN** a 戰士 with 50,000 戰士 proficiency points and a book of amount 175
- **WHEN** the player uses the book
- **THEN** the API responds 400 with `PROFICIENCY_FULL` and the book is still in the bag

#### Scenario: A bonus does not multiply a book

- **WHEN** a player uses a book of amount 175 while a JobExperience elixir ×1.5 is active
- **THEN** the current job gains 175 proficiency

### Requirement: Using an item reports the proficiency it added

The response of `POST /api/inventory/use` SHALL carry `proficiency`: the proficiency points this use added to the current job after the limit — the amount of a proficiency book, or the points of the levels an experience capsule gained — and 0 for any other use. The response SHALL NOT carry `skillPoints`.

#### Scenario: A proficiency book

- **WHEN** a player whose current job is 100 points below its total uses a book of amount 175
- **THEN** `proficiency` is 100

#### Scenario: A capsule that gains two levels

- **WHEN** a player with no active bonus uses an experience capsule that gains two levels, with the current job far below its total
- **THEN** `proficiency` is 800 and `levelsGained` is 2

#### Scenario: A stat potion

- **WHEN** a player uses a stat potion
- **THEN** `proficiency` is 0

## MODIFIED Requirements

### Requirement: Character-changing items settle the adventure first

Using an experience capsule, a stat potion or a proficiency book SHALL first settle the elapsed adventure time with the character as it was before the use, and SHALL then apply the item to the settled character, the same as an elixir. Battles that started before the use SHALL NOT be settled with the experience, level, stats or proficiency the item gives.

#### Scenario: Capsule after unsettled battles

- **WHEN** a level 10 character with 60 seconds of unsettled battles uses an experience capsule that levels it up to 11
- **THEN** those 60 seconds are settled as level 10, and the capsule's experience is added after them

#### Scenario: Stat potion after unsettled battles

- **WHEN** a character with unsettled battles uses a strength potion
- **THEN** the unsettled battles are settled with the strength before the potion

#### Scenario: Proficiency book after unsettled battles

- **WHEN** a character with unsettled battles that contain a level-up uses a proficiency book
- **THEN** the level-up's proficiency is added first and the book's amount is added after it, both limited by the job's total
