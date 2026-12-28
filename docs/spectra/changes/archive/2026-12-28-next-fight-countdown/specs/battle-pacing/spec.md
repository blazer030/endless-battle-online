## ADDED Requirements

### Requirement: The adventure screen counts down to the next fight

While an interval is being played the adventure screen SHALL show a plate reading 「下一場」 with the seconds left, starting from the event's wait, decreasing by one each second and never below 1, while the hero marches as the `adventure-screen` capability's "Marching between fights" says. The plate SHALL stand where the rest plate stands and SHALL look like it, with an hourglass in place of the moon, the title 「下一場」 and no note line. The count SHALL run from the moment the interval is played, but the plate SHALL be shown only while the hero's march speed is greater than 0 (see "Marching between fights") and no NPC stands on the stage: after a defeated monster it appears 1300 milliseconds after the defeat event, after a timeout 1400 milliseconds after it, after an escape 2600 milliseconds after the escape event, when the hero starts marching again (not while the view runs back, when the speed is negative), and on a stage where nothing has been played yet at once. While an NPC stands on the stage the plate SHALL NOT be shown, the 500 milliseconds in which the hero slows down included. The plate SHALL be removed when the next encounter, NPC encounter or rest is played, and SHALL NOT be shown while a rest plate is shown. When no wait is known — nothing has been played and no seconds left were reported — no plate SHALL be shown.

Whenever everything received has been played, the wait that closes it has run out and nothing further is queued, the screen SHALL request an advance at once instead of waiting for the next polling interval, so that the next encounter follows the wait; the polling interval remains as the fallback.

#### Scenario: The plate counts down after a monster is defeated

##### Example: a defeat event with `loser` `Monster` at time 0 and an interval of 5 seconds

| The interval is played at (ms) | The plate appears at (ms) | It reads at first | It reads 4 from (ms) | It reads 3 from (ms) |
| --- | --- | --- | --- | --- |
| 0 | 1300 | 4 | 1300 | 2000 |
| 500 (after the last action of the fight has been shown, as in a real fight) | 1300 | 5 | 1500 | 2500 |

- **WHEN** the events are played at those times
- **THEN** no plate is shown before 1300 milliseconds, the plate then reads 「下一場」 with the numbers of the table, and it is gone when the next encounter is played

#### Scenario: The next encounter is late

- **WHEN** an interval of 5 seconds is played and the next encounter is not played until 9 seconds after it
- **THEN** the plate shows 1 from the fourth second until the encounter is played, and never 0

#### Scenario: The wait is played in full across two responses

- **WHEN** one advance response ends with an interval event with a wait of 5 seconds and the next response, already received, begins with an encounter
- **THEN** that encounter is played 5 seconds after the interval event, not sooner

#### Scenario: The next fight is fetched when the wait ends

- **WHEN** the last event received is an interval with a wait of 5 seconds, nothing else is queued, and the next polling interval is 4 seconds after that wait ends
- **THEN** an advance is sent when the wait ends and the encounter from that response is played without waiting for the polling interval

#### Scenario: A defeated hero sees only the rest plate

- **WHEN** the hero falls and the rest event is played
- **THEN** the rest plate counts down from 20 and no 「下一場」 plate is shown

#### Scenario: An NPC is on the stage

- **WHEN** an NPC encounter is played and its interval of 5 seconds follows at once
- **THEN** no 「下一場」 plate is shown while the NPC stands on the stage

#### Scenario: Nothing known yet

- **WHEN** the adventure screen is entered, no event has been played and no seconds left were reported
- **THEN** no plate is shown

## MODIFIED Requirements

### Requirement: A move keeps the wait in view

The response of a successful move (`PUT /api/world/location`) SHALL report the wait the character is still in: the seconds left until the next encounter can begin (0 when there is none), and, when the settlement done by the move itself ended in an interval or a rest, that event. Moving SHALL NOT shorten or restart the wait. Every rest event SHALL say whether the character was defeated when the rest began, and the adventure screen SHALL take the defeat wording of the rest plate from that value, not from an earlier event.

After a successful move the adventure screen SHALL keep the wait while seconds are left, taking the wait event reported by the move, or, when the move reports none, the last interval or rest event the screen had received before the move (whether already played or still queued). When that event is a rest, the screen SHALL show its rest plate counting down from the seconds left reported by the move, with the bed in the hero's place whether or not the rest follows a defeat (see the `adventure-screen` capability's "A resting hero is shown as a bed"). When it is an interval, or when neither is known, the stage SHALL show the 「下一場」 plate counting down from the seconds left reported by the move, and the hero marches. When no seconds are left the stage SHALL show no plate. When the seconds left after a move run out, the screen SHALL request an advance at once instead of waiting for the next polling interval, and neither plate SHALL count below 1.

#### Scenario: Moving while resting after a defeat

- **WHEN** the hero falls, the rest plate has counted down from 20 to 12, and the player moves to another place successfully
- **THEN** the move response reports 12 seconds left, the stage shows the new location with no monster, the bed is shown in the hero's place, and the rest plate continues from 12

#### Scenario: Moving while waiting for the next fight

- **WHEN** 3 seconds of an interval are left and the player moves to another place successfully
- **THEN** the new location shows the 「下一場」 plate counting down from 3, the hero marches, and an advance is sent when those 3 seconds end

#### Scenario: The move itself settles a lost fight

- **WHEN** the move settles a fight the screen never received, the character falls in it, and that fight and its rest end 22 seconds after the move
- **THEN** the move response reports 22 seconds left together with that rest event, and the stage shows the bed and the rest plate "倒下了" counting down from 22

#### Scenario: The next fight follows the countdown after a move

- **WHEN** the player moves with 12 seconds of a rest left and the next polling interval is 9 seconds after those 12 seconds end
- **THEN** an advance is sent when the 12 seconds end, the next encounter is played from that response, and the rest plate never shows 0

#### Scenario: A rest event says whether it follows a defeat

- **WHEN** one rest begins with the character at 0 HP and another begins after a won fight with HP below the rest threshold
- **THEN** the first rest event is marked as defeated and the second is not

#### Scenario: Moving with no wait left

- **WHEN** the player moves and the move response reports 0 seconds left
- **THEN** the stage shows no plate until the next encounter

### Requirement: The adventure screen resumes a wait it did not see begin

When a response to the adventure screen's settlement on entry, on returning to the foreground or on polling carries no events and reports seconds left, the screen SHALL show the wait as it does after a move: when the reported wait event is a rest, its rest plate counting down from the seconds left and never below 1, with the bed in the hero's place; when it is an interval or none is reported, the 「下一場」 plate counting down from the seconds left and never below 1, with the hero marching. A summary line or a mercenary report carried by the same response SHALL be written to the log and SHALL NOT keep the wait from being shown. When those seconds run out the screen SHALL request an advance at once. A response that carries events SHALL be played as before, regardless of these fields.

#### Scenario: Returning to the adventure while resting after a defeat

- **WHEN** the hero falls, the player goes back to town and enters the adventure screen again with 12 seconds of the rest left
- **THEN** the stage shows the bed and the rest plate "倒下了" counting down from 12, and an advance is sent when it ends

#### Scenario: Returning while waiting for the next fight

- **WHEN** the adventure screen is entered with 3 seconds of an interval left
- **THEN** the 「下一場」 plate counts down from 3, the hero marches, and an advance is sent when those 3 seconds end

#### Scenario: A response with events ignores the reported wait

- **WHEN** a response carries an encounter and its fight together with seconds left
- **THEN** the events are played in order and no plate is shown before they call for one

#### Scenario: Entering with only a summary to show

- **WHEN** the adventure screen is entered after 5 minutes away, and the response carries no events, a summary of 30 fights and 4 seconds left of an interval
- **THEN** the log gains the summary line, the 「下一場」 plate counts down from 4, and an advance is sent when those 4 seconds end

#### Scenario: Entering while an idle battle is under way

- **WHEN** the adventure screen is entered while the last idle battle has 3 seconds to go before its interval of 5 seconds
- **THEN** no part of that battle is played, the 「下一場」 plate counts down from 8, and an advance is sent when those 8 seconds end

## REMOVED Requirements

### Requirement: The next fight is requested when the wait ends, without a countdown plate

**Reason**: The 「下一場」 countdown plate is back.

**Migration**: Replaced by "The adventure screen counts down to the next fight", which keeps the rule that the next fight is requested as soon as the wait ends.
