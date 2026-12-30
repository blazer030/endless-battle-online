## MODIFIED Requirements

### Requirement: Offline time is capped at 24 hours

The character SHALL keep the moment of its last player request: every request the signed-in player's client makes to the game API SHALL set it to the request time (a stored moment less than 60 seconds old MAY be left as it is), except that a request arriving after the away limit SHALL leave it unchanged until the response that discards the time after the limit, which SHALL set it to that request's time; a settlement the schedule makes SHALL NOT change it. The away limit SHALL be that moment plus 86400 seconds. No settlement SHALL settle idle time after the away limit.

A player request that arrives after the away limit SHALL first settle the idle time up to the away limit, one pass at a time, and SHALL then discard the time from the away limit to the request: the settled time SHALL become the request time, the character SHALL continue as one without a stored wait, and the request SHALL be reported as capped. A character whose row was stored before this rule SHALL take its settled time as its last player request.

#### Scenario: Thirty hours offline

- **GIVEN** a character whose last player request and settled time were 108000 seconds ago, with no settlement since
- **WHEN** it requests `POST /api/adventure/offline` until `caughtUp` is true
- **THEN** only the first 86400 seconds after its last player request are simulated, the last 21600 seconds are discarded, and its settled time is the time of the last request

#### Scenario: The limit does not move while catching up

- **GIVEN** a character whose last player request and settled time were 108000 seconds ago, with no settlement since
- **WHEN** it requests `POST /api/adventure/offline` once and the response has `caughtUp` false
- **THEN** its moment of the last player request is unchanged, so the following requests still stop at 86400 seconds after it

#### Scenario: The schedule stops at the away limit

- **GIVEN** a character whose last player request was 90000 seconds ago and whose idle time has been settled up to the away limit
- **WHEN** the schedule runs
- **THEN** nothing is settled for that character and nothing is written

#### Scenario: A player in town is not away

- **GIVEN** a character whose player has only fed pets and shopped for 30 hours, without opening the adventure screen
- **WHEN** the schedule runs
- **THEN** the character's idle time is still settled, because each of those requests moved the away limit

#### Scenario: A watching player is never capped

- **WHEN** a character requests `POST /api/adventure/advance` every few seconds for 30 hours
- **THEN** no time is discarded, because each request moves the away limit

### Requirement: Entering the adventure settles and reports the time away

`POST /api/adventure/offline` SHALL settle one pass (see "A settlement advances at most four hours at a time") of the time since the character's settled time at the idle pace (see "Time without a watching request is settled at the idle pace"), with the same away limit, the same handling of a removed place and the same conflict response when the character changed meanwhile as `POST /api/adventure/advance`. It SHALL NOT open an encounter at the request time, so its `events` SHALL always be empty and `eventsCoverAll` SHALL be false whenever its summary counts a fight. It SHALL return every field of the advance response plus an `offline` object describing that settlement together with the pending away report (see "Gains settled between reports are kept for the next report"):

| Field | Meaning |
| --- | --- |
| `awaySeconds` | Whole seconds to the request time, rounded down, counted from the start of the pending away report, or from the last settled time when there is no pending report; 0 when that time is not positive. It is not reduced by the away limit. |
| `capped` | True only when the request came after the away limit, so the time after the limit was discarded. |
| `caughtUp` | True when, after this response, nothing is left to settle before the request time. False when another pass is still due; the client then requests again. |
| `levelBefore` | The character's level at the start of the pending away report, or before this settlement when there is no pending report. |
| `items` | The items the pending away report and this settlement put into the bag, from the character's and the mercenary's battles together, one entry per item with `itemId`, `name` and `quantity`, in the order each item first dropped. |
| `discardedItems` | The number of dropped items thrown away because the bag had no room, in the pending away report and this settlement together. |
| `missions` | One entry for each mission whose kill progress grew during the pending away report or this settlement, with `missionId`, `title`, `progress` (the sum of its targets' progress afterwards), `required` (the sum of its targets' required counts) and `targetsMet` (true when every target is full). |

When the settlement simulates nothing (no time elapsed, or the character was moved out of a removed place), and there is no pending away report, `offline` SHALL report `capped` false, `caughtUp` true, `levelBefore` equal to the current level, and empty `items` and `missions` with `discardedItems` 0. When `caughtUp` is false the summary and the `offline` fields SHALL carry the totals gathered so far and the pending away report SHALL be kept; when it is true they SHALL carry the whole pending away report merged with this settlement, and the pending away report SHALL be cleared in the same transaction. The `offline` object SHALL NOT have a `captured` field, and the summary SHALL NOT have a `petsCaptured` field. The server SHALL NOT decide whether the report is shown; the client compares `awaySeconds` with its own threshold. `POST /api/adventure/advance` SHALL keep its response without `offline`.

#### Scenario: Returning after an hour

- **WHEN** a character last settled 3600 seconds ago requests `POST /api/adventure/offline`
- **THEN** the response has no events, a summary of the battles that began in that hour at the idle pace, `eventsCoverAll` false, the settled character, and `offline.awaySeconds` is 3600 with `offline.capped` false and `offline.caughtUp` true

#### Scenario: Away longer than the cap

- **WHEN** a character whose last player request and settled time were 108000 seconds ago, with no settlement since, requests `POST /api/adventure/offline` until `caughtUp` is true
- **THEN** after the responses with `caughtUp` false, the one with `caughtUp` true reports the first 86400 seconds after the last player request as settled, `offline.awaySeconds` 108000 and `offline.capped` true

#### Scenario: Nothing to settle

- **WHEN** a character requests `POST /api/adventure/offline` twice at the same moment
- **THEN** the second response has no events, an empty summary, `offline.awaySeconds` 0, `offline.capped` false, `offline.caughtUp` true, `offline.levelBefore` equal to the character's level, and empty `items` and `missions`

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

#### Scenario: Nothing is captured while away

- **WHEN** an offline request settles 200 won battles for a character who has a chosen potion in the bag and who carries no pet
- **THEN** the response has no `offline.captured` field and no `summary.petsCaptured` field, and the character's pet count is unchanged

#### Scenario: Entering opens no encounter

- **WHEN** a character whose wait ended 1 second ago requests `POST /api/adventure/offline`
- **THEN** the response has no events, an empty summary and `waitSecondsLeft` 0, and nothing but the moment of the last player request is written

#### Scenario: Advance has no offline report

- **WHEN** a character last settled 3600 seconds ago requests `POST /api/adventure/advance`
- **THEN** the response has no `offline` field

#### Scenario: Ten hours away take three requests

- **GIVEN** a character whose last player request and settled time were 36000 seconds ago, with no settlement since
- **WHEN** the client requests `POST /api/adventure/offline` three times in a row
- **THEN** the first two responses have `offline.caughtUp` false and the third has `offline.caughtUp` true, `offline.awaySeconds` at least 36000, and a summary that counts the battles of all three passes

#### Scenario: What the schedule settled is reported on return

- **GIVEN** a character away for 3600 seconds whose idle time the schedule has already settled, winning fights that dropped two of one item
- **WHEN** it requests `POST /api/adventure/offline`
- **THEN** `offline.awaySeconds` is at least 3600, the summary counts those fights, `offline.items` lists that item with quantity 2, and a second request at once reports an empty summary

### Requirement: Time without a watching request is settled at the idle pace

Every settlement of the adventure (the two adventure requests, and the settlements made before a move, a settings change, the use of an item that settles first and a skill slot change) and every settlement the schedule makes (see the `scheduled-settlement` capability) SHALL first settle the idle time: the time from the character's settled time to the current time, in every place alike, bounded by the away limit (see "Offline time is capped at 24 hours") and settled one pass at a time (see "A settlement advances at most four hours at a time"). Idle encounters SHALL be placed by the server's clock at the idle pace of `battle-pacing` "Idle waits are one and a half times as long": the first begins when the idle length of the wait the character is in has passed, and each following one begins when the idle length of the wait before it has passed. An idle encounter that begins before the end of the idle time SHALL be settled in full, with the rest or interval that follows it, even when it ends later; one that would begin at or after that end SHALL NOT be settled. Idle encounters SHALL be settled without events.

After a settlement that settled at least one idle encounter, the character's settled time SHALL be the moment the last wait began plus that wait's watched length (5, 10 or 20 seconds), and the stored wait SHALL be that wait with its watched length. A settlement that finds no idle encounter to settle and opens none SHALL write nothing, except that one made for a player request SHALL still store the moment of the last player request; storing that moment alone SHALL NOT count as a change of the character for the conflict response.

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
- **THEN** no encounter is settled and nothing but the moment of the last player request is written

#### Scenario: An idle battle under way is settled in full

- **WHEN** an idle encounter begins 1 second before the settlement and its fight lasts 4 seconds
- **THEN** the whole fight and the wait after it are settled, the summary counts it, and the settled time is in the future

#### Scenario: A character without a stored wait

- **WHEN** a character with no stored wait is settled 10 seconds after its settled time
- **THEN** the first idle encounter begins at the settled time itself

### Requirement: Advance simulates the elapsed time

`POST /api/adventure/advance` is the request of a player who is watching the adventure. It SHALL first settle the idle time (see "Time without a watching request is settled at the idle pace"). Then, when the current time is at or after the character's settled time, it SHALL open exactly one encounter at the request time and settle it in full: a rest alone when the character meets the automatic rest conditions before fighting; otherwise an NPC encounter with the interval after it, or one fight with the rest or interval that follows it. It SHALL save the resulting character, and the settled time SHALL become the request time plus the length of that encounter plus the watched length of the wait that closes it. One request SHALL NOT open more than one encounter. When the settled time is still in the future it SHALL open nothing; when it then also settled no idle encounter, it SHALL change nothing and return no events.

#### Scenario: One request, one battle

- **WHEN** a character whose settled time has just been reached requests an advance, and the fight it opens lasts 1.5 seconds without a rest
- **THEN** the response carries that one fight with its interval, the settled time is 6.5 seconds after the request, and `waitSecondsLeft` is 6.5

#### Scenario: A request before the wait is over

- **WHEN** an advance is requested 2.5 seconds before the settled time
- **THEN** the response has no events and an empty summary, `waitSecondsLeft` is 2.5 and nothing but the moment of the last player request is written

#### Scenario: No time elapsed

- **WHEN** two advance requests arrive at the same moment
- **THEN** the second returns no events, an empty summary and writes nothing but the moment of the last player request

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

## ADDED Requirements

### Requirement: A settlement advances at most four hours at a time

One pass of a settlement SHALL settle the idle time from the character's settled time up to the earliest of: 14400 seconds after that settled time, the away limit, and the current time. An idle encounter that begins before that end SHALL be settled in full as before. Each pass SHALL be stored in its own transaction, with the mercenary's timeline settled to the same end.

`POST /api/adventure/offline`, `POST /api/adventure/catch-up` and a settlement the schedule makes SHALL run one pass. `POST /api/adventure/advance` and every request that settles first (changing equipment does not settle) SHALL run passes one after another until nothing is left to settle before the request time, and only then open the encounter or apply the change.

#### Scenario: A pass stops after four hours

- **GIVEN** a character whose settled time and last player request were 36000 seconds ago
- **WHEN** one pass is settled
- **THEN** only idle encounters that begin in the first 14400 seconds are settled and the settled time is stored about 14400 seconds later than before

#### Scenario: A move after ten hours settles everything first

- **GIVEN** a character whose settled time and last player request were 36000 seconds ago, with no settlement since
- **WHEN** it moves to another place
- **THEN** three passes are stored, each in its own transaction, and the move is applied only after the third

#### Scenario: A short absence is one pass

- **WHEN** a character last settled 3600 seconds ago requests `POST /api/adventure/offline`
- **THEN** one pass settles the whole hour and `offline.caughtUp` is true

### Requirement: Gains settled between reports are kept for the next report

The server SHALL keep at most one pending away report for each character. Every settlement pass SHALL add its results to the pending away report in the transaction that stores the pass: the summary counts added together, the items put into the bag in the order each first dropped with their quantities added, the discarded items counted, the missions whose kill progress grew, the levels gained with their growth, the proficiency gained, and the mercenary's battle report (fights, wins, experience, money and levels added together; battles left and whether the mercenary was dismissed taken from the latest pass; the latest five fights). The pending away report SHALL remember the settled time and the level the character had when the report began. The pending away report SHALL also remember whether any of its passes discarded the time after the away limit, and the delivered `capped` SHALL be true when any of them did. A pass that settles nothing and discards nothing SHALL NOT create a pending away report; a pass that only discards the time after the away limit SHALL create or update the report so that the mark is kept.

A response that delivers the report SHALL report the whole pending away report — in its summary, its level-up report, its mercenary report and, where the response has one, its `offline` object — and SHALL clear it in the transaction that applies the request's own change: the report SHALL be taken out and cleared inside that transaction and the response built from what was taken, so that two requests answered at the same moment never both report the same gains — the one that finds the report already taken SHALL report nothing for it. A pending away report that the server cannot read SHALL be dropped with a warning in the server's log and SHALL NOT fail the request; the gains it described are already stored on the character. These responses deliver: `POST /api/adventure/offline` and `POST /api/adventure/catch-up` with `caughtUp` true, `POST /api/adventure/advance` (which keeps its response without `offline`), and the responses of using an item, a move, a star change, a liberation and a rebirth. Every other settlement — one the schedule makes, a `POST /api/adventure/offline` or `POST /api/adventure/catch-up` response with `caughtUp` false, a request that settles first without reporting the settlement, and a request refused after it had settled — SHALL leave the pending away report in place for the next delivery.

When the character changed job while the report was pending, the levels and growth SHALL be reported in full and the proficiency SHALL be reported for the later job only. When the mercenary under contract changed while the report was pending, only the later mercenary's battle report SHALL be kept. An item that has since been removed from the content SHALL be reported by its id in place of its name.

#### Scenario: Two scheduled passes then a return

- **GIVEN** a character at level 10 for whom the schedule settled two passes, gaining a level in the first and 3 of one item across the two
- **WHEN** it requests `POST /api/adventure/offline` and the response has `caughtUp` true
- **THEN** `offline.levelBefore` is 10, `offline.items` lists that item with quantity 3, the level-up report covers the level gained, and the pending away report is gone

#### Scenario: Using an item delivers the pending report

- **GIVEN** a character with a pending away report from the schedule
- **WHEN** it uses an item that settles first
- **THEN** the `offline` object of that response includes the pending report's gains and the pending away report is gone

#### Scenario: An advance that settles a missed fight leaves nothing pending

- **GIVEN** a watching character whose request came late, so one idle encounter is settled before the encounter the request opens
- **WHEN** it requests `POST /api/adventure/advance` and later `POST /api/adventure/offline`
- **THEN** the advance summary counts both fights, and the later offline response reports neither of them

#### Scenario: The mercenary's fights from several passes

- **GIVEN** a character whose mercenary won 4 fights in one scheduled pass and 3 in the next
- **WHEN** the character requests `POST /api/adventure/offline` and the response has `caughtUp` true
- **THEN** the mercenary report counts 7 fights and lists the latest five

#### Scenario: A rebirth delivers the pending report

- **GIVEN** a character with a pending away report from the schedule
- **WHEN** it is reborn
- **THEN** the `offline` object of the rebirth response includes the pending report's gains, with `caughtUp` true, and the pending away report is gone

#### Scenario: Changing a skill slot keeps the gains for later

- **GIVEN** a character away for 3600 seconds with no settlement since
- **WHEN** it changes a skill slot and then requests `POST /api/adventure/offline`
- **THEN** the `offline` object reports the gains of the hour the skill slot change settled

### Requirement: A finished pass is stored even when its request was cancelled

When the request that started a settlement is cancelled after a pass has begun to simulate, that pass SHALL be finished and stored, and no further pass SHALL be started for that request. A request cancelled before any pass began to simulate SHALL store nothing.

#### Scenario: The client gives up while the pass is simulated

- **GIVEN** a character with 7200 seconds of idle time to settle
- **WHEN** it requests `POST /api/adventure/offline` and the request is cancelled while the pass is being simulated
- **THEN** the pass is stored, and the next `POST /api/adventure/offline` finds nothing of those 7200 seconds left to settle

### Requirement: One settlement at a time for a character

Within one server process, at most one settlement SHALL be simulated for a character at a time. A player request that finds another settlement of the same character under way SHALL wait for it, then read the character again and settle only what is left. A settlement the schedule would make for a character whose settlement is under way SHALL be skipped for that round. Settlements of different characters SHALL NOT wait for each other.

#### Scenario: A retry does not simulate the same time twice

- **GIVEN** a character with 7200 seconds of idle time to settle
- **WHEN** two `POST /api/adventure/offline` requests arrive while the first is still being simulated
- **THEN** the idle encounters of those 7200 seconds are simulated once, the second request answers after the first with nothing left to settle, and neither answers with a conflict

#### Scenario: The schedule skips a character being settled

- **WHEN** the schedule runs while a player request is settling a character
- **THEN** the schedule settles nothing for that character in that round and settles the other characters

### Requirement: Returning to the game settles the time away

`POST /api/adventure/catch-up` SHALL settle one pass of the character's idle time and SHALL answer with the same fields as `POST /api/adventure/offline`, including the `offline` object and its `caughtUp`, under the same rules for the away limit and for the pending away report. Unlike `POST /api/adventure/offline` it SHALL NOT begin the adventure: for a character that has not made its first adventure request it SHALL settle nothing, write nothing but the moment of the last player request, and answer with an empty summary and `offline.caughtUp` true. The endpoint SHALL require authorization and SHALL appear in the game OpenAPI document `v1`.

#### Scenario: Ten hours away are settled on returning

- **GIVEN** a character whose last player request and settled time were 36000 seconds ago, with no settlement since
- **WHEN** the client requests `POST /api/adventure/catch-up` three times in a row
- **THEN** the first two responses have `offline.caughtUp` false and the third has it true with `offline.awaySeconds` at least 36000 and a summary that counts the battles of all three passes

#### Scenario: A character that never departed

- **WHEN** a character that has not made its first adventure request requests `POST /api/adventure/catch-up`
- **THEN** the response has an empty summary and `offline.caughtUp` true, and a later first `POST /api/adventure/offline` begins the adventure as before
