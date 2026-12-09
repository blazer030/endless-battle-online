## MODIFIED Requirements

### Requirement: Only the last 30 seconds are reported as events

The advance response SHALL contain battle events only for battles that start within the last 30 seconds of the simulated time. The summary SHALL cover every simulated battle (fights, wins, losses, timeouts, escapes, experience, money, proficiency, levels gained, skills cast, drops, potions used, mission kills, pets captured), The summary's `proficiency` SHALL be the proficiency points the simulated time added to the current job through level-ups after the limit, including level-ups caused by mercenary fights, and `eventsCoverAll` SHALL be true only when no battle was left out of the events (a skipped rest does not count).

#### Scenario: Long absence reports a summary

- **WHEN** an advance simulates 3600 seconds containing many battles
- **THEN** the events cover only battles starting in the last 30 seconds, the summary counts all battles, and `eventsCoverAll` is false

#### Scenario: Only an opening rest is skipped

- **WHEN** a defeated character advances after 40 seconds, resting first and then fighting from second 20
- **THEN** all battles are in the events and `eventsCoverAll` is true

#### Scenario: Summary proficiency counts level-ups outside the events

- **WHEN** an advance simulates 3600 seconds in which the character gains two levels before the last 30 seconds, with no active bonus and the current job far below its total
- **THEN** the summary's `proficiency` is 800 and its `levelsGained` is 2
