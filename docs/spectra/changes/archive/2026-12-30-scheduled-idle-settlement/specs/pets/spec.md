## MODIFIED Requirements

### Requirement: Hunger lowers satiety only

A carried pet whose last feeding or hunger was more than 900 seconds ago SHALL get hungry once, however long the time was: its satiety SHALL drop by a random 8–12, not below 0, and the 900 seconds SHALL start again. Hunger SHALL NOT lower intimacy, and nothing else SHALL lower intimacy either. A pet in the stable SHALL NOT get hungry. Hunger SHALL be settled only by a settlement made for a player request, at most once for the request however many passes it runs; a settlement the schedule makes (see the `scheduled-settlement` capability) SHALL NOT settle hunger.

#### Scenario: Hungry after a long absence

- **GIVEN** a carried pet with satiety 50 and intimacy 40, last fed two hours ago
- **WHEN** the pet's hunger is settled
- **THEN** its satiety is between 38 and 42 and its intimacy is still 40

#### Scenario: The schedule does not make the pet hungry

- **GIVEN** a carried pet last fed 3600 seconds ago and a character away since then
- **WHEN** the schedule settles the character's idle time several times
- **THEN** the pet's satiety is unchanged, and the character's next request lowers it once
