## MODIFIED Requirements

### Requirement: The adventure screen asks for one encounter at a time

The adventure screen SHALL play the events of a response from the moment the response arrives, or from the end of what it is still playing when that is later, each at its `atSeconds`. It SHALL send the next `POST /api/adventure/advance` only when those events and the wait that closes them have been played in full, so that every battle fought while the player is watching is played and none is settled ahead of the screen. The time a request takes SHALL add to the time between fights; the screen SHALL NOT send a request early to make up for it. When the response to the settlement on entry or on returning to the foreground carries no events and no seconds left, the screen SHALL send an advance at once. When an advance response carries no events and no seconds left, the screen SHALL NOT repeat it before the next polling interval.

#### Scenario: One request, one fight

- **WHEN** an advance response arrives at time T with an encounter at second 0, a hit at second 1, a defeat at second 1.5 and an interval at second 1.5 with a wait of 5 seconds
- **THEN** the encounter is played at T, the hit at T + 1 second, no request is sent before T + 6.5 seconds, and one advance is sent at T + 6.5 seconds

#### Scenario: A setting changed during a fight applies to the next one

- **WHEN** the player changes a skill slot while a fight is being played
- **THEN** that fight is played to its end as received, and the next fight is one the server opens after the change

#### Scenario: Entering with the wait already over

- **WHEN** the adventure screen is entered and the response carries no events and no seconds left
- **THEN** an advance is sent at once and its fight is played when it arrives

#### Scenario: Nothing to fight

- **WHEN** an advance response carries no events and no seconds left
- **THEN** no further advance is sent until the next polling interval
