## ADDED Requirements

### Requirement: Time without a watching request is settled at the idle pace

Every settlement of the adventure (the two adventure requests, and the settlements made before a move, a settings change, the use of an item that settles first and a skill slot change) SHALL first settle the idle time: the time from the character's settled time to the current time, or to the expiry of the area pass when the character is in a restricted place and that is earlier. Idle encounters SHALL be placed by the server's clock at the idle pace of `battle-pacing` "Idle waits are one and a half times as long": the first begins when the idle length of the wait the character is in has passed, and each following one begins when the idle length of the wait before it has passed. An idle encounter that begins before the end of the idle time SHALL be settled in full, with the rest or interval that follows it, even when it ends later; one that would begin at or after that end SHALL NOT be settled. Idle encounters SHALL be settled without events.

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

#### Scenario: Idle time ends with the area pass

- **WHEN** a character in a restricted place whose pass expired 2 hours ago is settled, and idle encounters began before the expiry
- **THEN** only encounters that began before the expiry are settled, and no events are reported

#### Scenario: Time after the pass expired is discarded

- **WHEN** a character in a restricted place whose pass expired before the current time is settled or requests an advance
- **THEN** the character's settled time becomes the current time, even when no encounter was settled, so the time spent without a pass is never settled later

##### Example: Entering the restricted place again

- **GIVEN** a character whose pass expired 3 hours ago and who has not been settled since
- **WHEN** the character uses a key to enter the same place again and requests an advance 10 seconds later
- **THEN** no encounter from the 3 hours without a pass is settled

#### Scenario: A character without a stored wait

- **WHEN** a character with no stored wait is settled 10 seconds after its settled time
- **THEN** the first idle encounter begins at the settled time itself

### Requirement: Only the encounter a request opens is reported as events

The response of `POST /api/adventure/advance` SHALL contain events only for the encounter that request opened, from its first event to the interval or rest that closes it, with event times counted from the request time (the encounter is at second 0). Every idle encounter SHALL be settled without events. The summary SHALL cover every encounter of the settlement, idle ones and the opened one together (fights, wins, losses, timeouts, escapes, experience, money, proficiency, levels gained, skills cast, drops, potions used, mission kills, pets captured). The summary's `proficiency` SHALL be the proficiency points the settlement added to the current job through level-ups after the limit, including level-ups caused by mercenary fights, and `eventsCoverAll` SHALL be true only when no fight of the settlement was left out of the events.

#### Scenario: Watching reports every battle

- **WHEN** an advance settles no idle encounter and opens a fight
- **THEN** the events are that whole fight with its closing interval or rest, the summary counts 1 fight, and `eventsCoverAll` is true

#### Scenario: Idle battles are reported only in the summary

- **WHEN** an advance settles three idle fights and then opens a fight
- **THEN** the events are the opened fight only, starting at second 0, the summary counts 4 fights, and `eventsCoverAll` is false

#### Scenario: Summary proficiency counts level-ups outside the events

- **WHEN** a settlement of 3600 seconds of idle time gives the character two levels, with no active bonus and the current job far below its total
- **THEN** the summary's `proficiency` is 800 and its `levelsGained` is 2

## MODIFIED Requirements

### Requirement: Advance simulates the elapsed time

`POST /api/adventure/advance` is the request of a player who is watching the adventure. It SHALL first settle the idle time (see "Time without a watching request is settled at the idle pace"). Then, when the current time is at or after the character's settled time and the character is allowed to fight where it is (in a restricted place, only with an area pass that has not expired), it SHALL open exactly one encounter at the request time and settle it in full: a rest alone when the character meets the automatic rest conditions before fighting; otherwise an NPC encounter with the interval after it, or one fight with the rest or interval that follows it. It SHALL save the resulting character, and the settled time SHALL become the request time plus the length of that encounter plus the watched length of the wait that closes it. One request SHALL NOT open more than one encounter. When the settled time is still in the future it SHALL open nothing; when it then also settled no idle encounter, it SHALL change nothing and return no events.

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

#### Scenario: An expired area pass

- **WHEN** a character in a restricted place whose pass has expired requests an advance
- **THEN** no encounter is opened and the response has no events and `waitSecondsLeft` 0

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

### Requirement: Entering the adventure settles and reports the time away

`POST /api/adventure/offline` SHALL settle the time since the character's settled time at the idle pace (see "Time without a watching request is settled at the idle pace"), with the same 24-hour cap, the same handling of a removed place and the same conflict response when the character changed meanwhile as `POST /api/adventure/advance`. It SHALL NOT open an encounter at the request time, so its `events` SHALL always be empty and `eventsCoverAll` SHALL be false whenever its summary counts a fight. It SHALL return every field of the advance response plus an `offline` object describing that settlement:

| Field | Meaning |
| --- | --- |
| `awaySeconds` | Whole seconds from the last settled time to the request time, rounded down; 0 when that time is not positive. It is not reduced by the 24-hour cap. |
| `capped` | True only when more than 86400 seconds had elapsed, so the oldest time was discarded. |
| `levelBefore` | The character's level before this settlement. |
| `items` | The items this settlement put into the bag, from the character's and the mercenary's battles together, one entry per item with `itemId`, `name` and `quantity`, in the order each item first dropped. |
| `discardedItems` | The number of dropped items thrown away because the bag had no room. |
| `missions` | One entry for each mission whose kill progress grew during this settlement, with `missionId`, `title`, `progress` (the sum of its targets' progress afterwards), `required` (the sum of its targets' required counts) and `targetsMet` (true when every target is full). |
| `captured` | The pets captured during this settlement, one entry per monster with `monsterId`, `name` and `quantity`, in capture order. |

When the settlement simulates nothing (no time elapsed, or the character was moved out of a removed place), `offline` SHALL report `capped` false, `levelBefore` equal to the current level, and empty `items`, `missions` and `captured` with `discardedItems` 0. The server SHALL NOT decide whether the report is shown; the client compares `awaySeconds` with its own threshold. `POST /api/adventure/advance` SHALL keep its response without `offline`.

#### Scenario: Returning after an hour

- **WHEN** a character last settled 3600 seconds ago requests `POST /api/adventure/offline`
- **THEN** the response has no events, a summary of the battles that began in that hour at the idle pace, `eventsCoverAll` false, the settled character, and `offline.awaySeconds` is 3600 with `offline.capped` false

#### Scenario: Away longer than the cap

- **WHEN** a character last settled 108000 seconds ago requests `POST /api/adventure/offline`
- **THEN** only the last 86400 seconds are simulated, `offline.awaySeconds` is 108000 and `offline.capped` is true

#### Scenario: Nothing to settle

- **WHEN** a character requests `POST /api/adventure/offline` twice at the same moment
- **THEN** the second response has no events, an empty summary, `offline.awaySeconds` 0, `offline.capped` false, `offline.levelBefore` equal to the character's level, and empty `items`, `missions` and `captured`

#### Scenario: Level before the settlement

- **WHEN** a level 9 character gains three levels during the settlement of an offline request
- **THEN** `offline.levelBefore` is 9 and the returned character is level 12

#### Scenario: Items are grouped and discards are counted

- **WHEN** an offline request settles battles that drop the items listed in the example into a bag with room for the first three drops only
- **THEN** `offline.items` and `offline.discardedItems` match the example

##### Example: five drops, three fit

- **GIVEN** the settlement drops, in order, 鐵礦石, 香菇, 鐵礦石, 香菇, 毒蜂的針, and the bag accepts the first three and discards the last two
- **WHEN** the player requests `POST /api/adventure/offline`
- **THEN** `offline.items` is 鐵礦石 ×2 then 香菇 ×1, and `offline.discardedItems` is 2

#### Scenario: Missions that advanced are listed

- **WHEN** an offline request settles kills that raise one active mission from 15 to 17 of 30 and another from 8 to 10 of 10, while a third active mission gains nothing
- **THEN** `offline.missions` has two entries: the first mission with `progress` 17, `required` 30 and `targetsMet` false, and the second with `progress` 10, `required` 10 and `targetsMet` true

#### Scenario: Captured pets are grouped by monster

- **WHEN** an offline request settles battles in which the character captures 飛兔, 史萊姆 and 飛兔 in that order
- **THEN** `offline.captured` is 飛兔 with `quantity` 2 then 史萊姆 with `quantity` 1

#### Scenario: Entering opens no encounter

- **WHEN** a character whose wait ended 1 second ago requests `POST /api/adventure/offline`
- **THEN** the response has no events, an empty summary and `waitSecondsLeft` 0, and nothing is written

#### Scenario: Advance has no offline report

- **WHEN** a character last settled 3600 seconds ago requests `POST /api/adventure/advance`
- **THEN** the response has no `offline` field

---

### Requirement: The summary counts automatic rests

The summary returned by `POST /api/adventure/advance` and `POST /api/adventure/offline` SHALL include `rests` (the number of automatic rests in the simulated time), `restCost` (the money those rests charged in total) and `restPenalties` (the number of those rests the character could not pay for and paid with experience instead). These numbers SHALL cover every simulated rest, including rests that are not among the reported events.

#### Scenario: Rests outside the reported events are counted

- **WHEN** a settlement of 3600 seconds contains four automatic rests that each charge 1200 money, all during idle time
- **THEN** the summary has `rests` 4, `restCost` 4800 and `restPenalties` 0, and the events contain no rest event

#### Scenario: A rest paid with experience

- **WHEN** a settlement contains one automatic rest that the character cannot pay for
- **THEN** the summary has `rests` 1, `restCost` 0 and `restPenalties` 1

#### Scenario: Free rests below the charging level

- **WHEN** a level 50 character rests twice during a settlement
- **THEN** the summary has `rests` 2, `restCost` 0 and `restPenalties` 0

## REMOVED Requirements

### Requirement: Only the last 30 seconds are reported as events

**Reason**: Battles used to begin by the server's clock, and every battle of the last 30 seconds was reported, so the adventure screen replayed the past and stayed about 30 seconds behind. A watched battle now begins when a request asks for it, and only that battle is reported. Replaced by "Only the encounter a request opens is reported as events".

**Migration**: No stored data changes and the response keeps its fields. Clients read idle battles from `summary` (and from `offline` on entry), show the wait reported by `waitSecondsLeft` and `waitEvent`, and request an advance for each battle they want to play.

#### Scenario: The 30-second window is gone

- **WHEN** a settlement covers 3600 seconds of idle time
- **THEN** the response has no events for the battles of the last 30 seconds
