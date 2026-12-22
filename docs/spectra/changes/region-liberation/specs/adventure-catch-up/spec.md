## MODIFIED Requirements

### Requirement: Advance simulates the elapsed time

`POST /api/adventure/advance` is the request of a player who is watching the adventure. It SHALL first settle the idle time (see "Time without a watching request is settled at the idle pace"). Then, when the current time is at or after the character's settled time, it SHALL open exactly one encounter at the request time and settle it in full: a rest alone when the character meets the automatic rest conditions before fighting; otherwise an NPC encounter with the interval after it, or one fight with the rest or interval that follows it. It SHALL save the resulting character, and the settled time SHALL become the request time plus the length of that encounter plus the watched length of the wait that closes it. One request SHALL NOT open more than one encounter. When the settled time is still in the future it SHALL open nothing; when it then also settled no idle encounter, it SHALL change nothing and return no events.

#### Scenario: One request, one battle

- **WHEN** a character whose settled time has just been reached requests an advance, and the fight it opens lasts 1.5 seconds without a rest
- **THEN** the response carries that one fight with its interval, the settled time is 6.5 seconds after the request, and `waitSecondsLeft` is 6.5

#### Scenario: A request before the wait is over

- **WHEN** an advance is requested 2.5 seconds before the settled time
- **THEN** the response has no events and an empty summary, `waitSecondsLeft` is 2.5 and nothing is written

#### Scenario: No time elapsed

- **WHEN** two advance requests arrive at the same moment
- **THEN** the second returns no events, an empty summary and writes nothing

#### Scenario: A request that comes a little late

- **WHEN** an advance is requested 1.5 seconds after a settled time whose stored wait is an interval of 5 seconds
- **THEN** no idle encounter is settled and one fight is opened at the request time

#### Scenario: A request that comes after the idle wait

##### Example: one-hit fights, settled time at second 6.5 after an interval of 5 seconds

| Advance requested at second | Idle fights settled | Encounter opened | `waitSecondsLeft` |
| --- | --- | --- | --- |
| 4 | 0 | none | 2.5 |
| 6.6 | 0 | at 6.6 | 6.5 |
| 8 | 0 | at 8 | 6.5 |
| 12 | 1 (at 9.0) | none | 3.5 |
| 16 | 1 (at 9.0) | at 16 | 6.5 |

- **WHEN** an advance is requested at each of the listed moments, with no other request in between
- **THEN** the idle fights, the opened encounter and `waitSecondsLeft` are as listed

#### Scenario: A character who must rest first

- **WHEN** a defeated character whose settled time has passed requests an advance
- **THEN** the response carries a rest event at second 0 with a wait of 20 seconds and no fight, and the next advance that opens an encounter is one requested at least 20 seconds later

#### Scenario: Switching between requests cannot fight more

- **WHEN** a character sends `POST /api/adventure/offline` and `POST /api/adventure/advance` alternately as fast as it can for 60 seconds
- **THEN** it has fought no more fights than a character that sent an advance each time its wait ended

#### Scenario: Two windows cannot fight more

- **WHEN** two clients for the same character each send `POST /api/adventure/advance` as soon as their own playback ends, and extra advances as fast as they can, for 60 seconds
- **THEN** the character has fought no more fights than a character with one client that sent an advance each time its wait ended, and every fight's rewards are granted once

##### Example: Two advances for the same wait

- **GIVEN** a character whose wait ends at second 6.5 and who defeats every monster in one action
- **WHEN** one advance arrives at second 6.6 and a second advance arrives at second 6.7
- **THEN** the first response carries the events of one encounter, the second response has no events and a `waitSecondsLeft` of about 6.4, and the character has gained the rewards of one fight

### Requirement: Offline time is capped at 24 hours

When more than 86400 seconds have elapsed since the last settled time, the advance SHALL simulate only the last 86400 seconds and SHALL discard the time before them.

#### Scenario: Thirty hours offline

- **WHEN** a character last settled 108000 seconds ago requests an advance
- **THEN** only the last 86400 seconds are simulated

### Requirement: A character in a removed place returns to the starting place

When the character's place is no longer in the game content, loading the character (`GET /api/characters/me`) and advancing (`POST /api/adventure/advance`, including the advance a move performs first) SHALL move the character to the content's starting place and starting sub place, SHALL set its settled time to the current time without simulating the time spent in the removed place, and SHALL save the character. Neither request SHALL fail because the place is missing. A character whose place still exists SHALL NOT be moved.

#### Scenario: Loading a character in a removed place

- **WHEN** a character last settled 600 seconds ago in a place that the content no longer has, and the player requests `GET /api/characters/me`
- **THEN** the response is 200 with the starting place, and the saved character's settled time is the current time

#### Scenario: Advancing in a removed place

- **WHEN** a character last settled 600 seconds ago in a removed place requests an advance
- **THEN** the response is 200 with no battle events and an empty summary, and the character is in the starting place with its experience and money unchanged

#### Scenario: Moving out of a removed place

- **WHEN** a character in a removed place moves to an existing place
- **THEN** the move succeeds and the character is in the target place

### Requirement: Time without a watching request is settled at the idle pace

Every settlement of the adventure (the two adventure requests, and the settlements made before a move, a settings change, the use of an item that settles first and a skill slot change) SHALL first settle the idle time: the time from the character's settled time to the current time, in every place alike. Idle encounters SHALL be placed by the server's clock at the idle pace of `battle-pacing` "Idle waits are one and a half times as long": the first begins when the idle length of the wait the character is in has passed, and each following one begins when the idle length of the wait before it has passed. An idle encounter that begins before the end of the idle time SHALL be settled in full, with the rest or interval that follows it, even when it ends later; one that would begin at or after that end SHALL NOT be settled. Idle encounters SHALL be settled without events.

After a settlement that settled at least one idle encounter, the character's settled time SHALL be the moment the last wait began plus that wait's watched length (5, 10 or 20 seconds), and the stored wait SHALL be that wait with its watched length. A settlement that finds no idle encounter to settle and opens none SHALL write nothing.

A character's adventure time SHALL begin with its first adventure request (`POST /api/adventure/offline` or `POST /api/adventure/advance`): that request SHALL treat its own moment as the settled time, with no stored wait, and SHALL settle no idle encounter. Until that request, every other caller that settles first SHALL settle nothing for the character.

#### Scenario: A new character's first entry settles nothing

- **GIVEN** a character created 60 seconds ago that has never sent an adventure request
- **WHEN** it enters the adventure for the first time
- **THEN** the response has no summary line and no offline report, no encounter was settled for the 60 seconds, and the advance that follows opens the character's first encounter with its events

#### Scenario: Time before the first entry is never made up

- **GIVEN** a character created an hour ago that has never sent an adventure request
- **WHEN** it changes a setting or moves, and then enters the adventure
- **THEN** no encounter is settled by any of the three requests

#### Scenario: Idle encounters in a period away

- **WHEN** a character who defeats every monster with the first hit and never rests, whose settled time is second 0 with a stored interval of 5 seconds, is settled at second 65 without having sent any request
- **THEN** the idle encounters are at seconds 2.5, 11.5, 20.5, 29.5, 38.5, 47.5 and 56.5, the summary counts 7 fights, and the settled time becomes second 63

#### Scenario: A little late is not idle time

- **WHEN** that character is settled at second 2 instead
- **THEN** no encounter is settled and nothing is written

#### Scenario: An idle battle under way is settled in full

- **WHEN** an idle encounter begins 1 second before the settlement and its fight lasts 4 seconds
- **THEN** the whole fight and the wait after it are settled, the summary counts it, and the settled time is in the future

#### Scenario: A character without a stored wait

- **WHEN** a character with no stored wait is settled 10 seconds after its settled time
- **THEN** the first idle encounter begins at the settled time itself
