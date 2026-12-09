## ADDED Requirements

### Requirement: Idle waits are one and a half times as long

Every wait of the adventure — the 5 seconds between fights, the 10 seconds of a rest and the 20 seconds of a rest after a defeat — SHALL be measured from the moment it begins. While the player is watching (see `adventure-catch-up` "Advance simulates the elapsed time"), the next encounter can begin once the wait's watched length has passed. In idle time the next encounter SHALL begin when one and a half times that length has passed: 7.5, 15 and 30 seconds. The multiplier SHALL be one constant shared by the three waits. Interval events, rest events, the stored wait and `waitSecondsLeft` SHALL always use the watched length. Changing between watching and idle time during a wait SHALL NOT restart or stretch it, and no encounter SHALL ever begin before the wait's watched length has passed. Mercenary fights SHALL keep their own timing.

#### Scenario: Waits by pace

- **WHEN** a wait begins and no request arrives, and when an advance arrives as soon as it can
- **THEN** the next encounter begins as listed

##### Example: when the next encounter begins after a wait that begins at second 3

| Wait | Watched: earliest advance that opens an encounter | Idle: the server begins the next encounter |
| --- | --- | --- |
| between fights (5) | second 8 | second 10.5 |
| rest (10) | second 13 | second 18 |
| rest after a defeat (20) | second 23 | second 33 |

#### Scenario: Entering during an idle wait

- **WHEN** a character that fell at second 3 enters the adventure at second 11, at second 27 and at second 40
- **THEN** at second 11 the response reports 12 seconds left; at second 27 it reports none and the next advance opens an encounter; at second 40 an idle encounter that began at second 33 has been settled

#### Scenario: Leaving during a watched wait

- **WHEN** a rest of 10 seconds begins at second 3 while the player is watching, and no request arrives after second 8
- **THEN** the next encounter begins at second 18

#### Scenario: Idle time fights less often

- **WHEN** a character who defeats every monster with the first hit and never rests spends 20 minutes idle, and another spends them watching with an advance each time its wait ends
- **THEN** the idle character begins a fight every 9 seconds and the watching one every 6.5 seconds plus the time its requests take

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

- **WHEN** an advance response carries no events and no seconds left because the area pass has expired
- **THEN** no further advance is sent until the next polling interval

## MODIFIED Requirements

### Requirement: Time between fights

During adventure settlement a fight SHALL occupy the time from its encounter to the end of its last action. When the character's state after the fight, with rewards and level-ups applied, meets the automatic rest conditions, the rest SHALL begin at the end of the fight and SHALL be settled together with that fight, including when the fight ends after the time available to the settlement; otherwise a wait of 5 seconds SHALL begin at the end of the fight. An NPC encounter SHALL be followed by the same wait of 5 seconds. The next encounter SHALL NOT begin before that wait has passed; when it begins is given by "Idle waits are one and a half times as long". Reward, level-up, mission and capture events SHALL carry the time of the fight's last battle event.

#### Scenario: The wait after a one-hit fight

- **WHEN** a fight that starts at second 0 ends with the first hit at second 1.0 and the character does not need to rest
- **THEN** the wait begins at second 1.5, and the next encounter can begin from second 6.5 while watching and begins at second 9.0 in idle time

#### Scenario: A stand-off

- **WHEN** a fight reaches 40 rounds with one player attack and one monster attack in every round and no other action, and the character does not need to rest
- **THEN** the timeout event is at second 41 and the next encounter can begin from second 46

#### Scenario: A defeated character rests at once

- **WHEN** the character falls in a fight that ends at second 3.0
- **THEN** the rest event is at second 3.0 with a wait of 20 seconds, and the next encounter can begin from second 23.0

#### Scenario: A rest after a won fight replaces the interval

- **WHEN** the character wins a fight that ends at second 3.0 with HP below the rest threshold
- **THEN** the rest event is at second 3.0 with a wait of 10 seconds, and the next encounter can begin from second 13.0

#### Scenario: A lost fight that runs past the time available

- **WHEN** idle time is settled up to second 10, an idle fight starts at second 8 and the character falls in it at second 12
- **THEN** the same settlement settles the rest that begins at second 12, the stored wait is that rest, and the settled time is second 32

### Requirement: The wait before the next fight is reported

Whenever settlement applies the wait between fights it SHALL produce an interval event carrying the time the wait begins and a wait of 5 seconds: the end of the fight, or the time of the NPC encounter. No interval event SHALL be produced when a rest begins at the end of the fight. An interval event SHALL be kept in or left out of the reported events together with the encounter it follows, and the interval or rest that closes the encounter a request opened SHALL be the last event of that response.

#### Scenario: Interval after a won fight

- **WHEN** an advance opens a fight that ends at second 1.5 and the character does not need to rest
- **THEN** the last event of the response is an interval event at second 1.5 with a wait of 5 seconds

#### Scenario: No interval before a rest

- **WHEN** the character falls in a fight
- **THEN** the events contain the rest event and no interval event for that fight

#### Scenario: Interval after an NPC encounter

- **WHEN** an advance opens an NPC encounter
- **THEN** the events contain the NPC encounter at second 0 and an interval event at second 0 with a wait of 5 seconds

### Requirement: The adventure screen resumes a wait it did not see begin

When a response to the adventure screen's settlement on entry, on returning to the foreground or on polling carries no events and reports seconds left, the screen SHALL show the wait as it does after a move: the plate of the reported wait event, or the 「下一場」 plate when none is reported, counting down from the seconds left and never below 1, with the hero shown as fallen when the reported rest follows a defeat. A summary line or a mercenary report carried by the same response SHALL be written to the log and SHALL NOT keep the wait from being shown. When those seconds run out the screen SHALL request an advance at once. A response that carries events SHALL be played as before, regardless of these fields.

#### Scenario: Returning to the adventure while resting after a defeat

- **WHEN** the hero falls, the player goes back to town and enters the adventure screen again with 12 seconds of the rest left
- **THEN** the stage shows the fallen hero and the rest plate counting down from 12, and an advance is sent when it ends

#### Scenario: Returning while waiting for the next fight

- **WHEN** the adventure screen is entered with 3 seconds of an interval left
- **THEN** the 「下一場」 plate counts down from 3

#### Scenario: A response with events ignores the reported wait

- **WHEN** a response carries an encounter and its fight together with seconds left
- **THEN** the events are played in order and no plate is shown before they call for one

#### Scenario: Entering with only a summary to show

- **WHEN** the adventure screen is entered after 5 minutes away, and the response carries no events, a summary of 30 fights and 4 seconds left of an interval
- **THEN** the log gains the summary line, the 「下一場」 plate counts down from 4, and an advance is sent when it ends

#### Scenario: Entering while an idle battle is under way

- **WHEN** the adventure screen is entered while the last idle battle has 3 seconds to go before its interval of 5 seconds
- **THEN** no part of that battle is played, the 「下一場」 plate counts down from 8, and an advance is sent when it ends

## REMOVED Requirements

### Requirement: Offline settlement uses the same timing

**Reason**: Idle time is now slower than watched time: its waits are one and a half times as long, and the two adventure requests no longer settle alike (one opens an encounter for the watching player, the other settles idle time only). Replaced by "Idle waits are one and a half times as long" and `adventure-catch-up` "Time without a watching request is settled at the idle pace".

**Migration**: No stored data changes. A period away now counts the fights that begin in it at the idle pace, about 72% of the watched number for one-hit fights.

#### Scenario: Offline and watched timing differ

- **WHEN** a character who defeats every monster with the first hit and never rests is away for 65 seconds
- **THEN** the offline report counts 7 fights, not 10
