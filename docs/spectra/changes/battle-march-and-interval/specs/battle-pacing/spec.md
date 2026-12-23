## ADDED Requirements

### Requirement: The next fight is requested when the wait ends, without a countdown plate

While an interval is being played the adventure screen SHALL NOT show a plate counting down to the next fight; the hero marches, as the `adventure-screen` capability's "Marching between fights" says. The only countdown on the stage is the rest plate's. Whenever everything received has been played, the wait that closes it has run out and nothing further is queued, the screen SHALL request an advance at once instead of waiting for the next polling interval, so that the next encounter follows the wait; the polling interval remains as the fallback.

#### Scenario: No plate after a monster is defeated

- **WHEN** an interval event with a wait of 5 seconds is played after a monster is defeated
- **THEN** no countdown plate is shown at any moment until the next encounter is played

#### Scenario: The wait is played in full across two responses

- **WHEN** one advance response ends with an interval event with a wait of 5 seconds and the next response, already received, begins with an encounter
- **THEN** that encounter is played 5 seconds after the interval event, not sooner

#### Scenario: The next fight is fetched when the wait ends

- **WHEN** the last event received is an interval with a wait of 5 seconds, nothing else is queued, and the next polling interval is 4 seconds after that wait ends
- **THEN** an advance is sent when the wait ends and the encounter from that response is played without waiting for the polling interval

#### Scenario: A defeated hero sees only the rest plate

- **WHEN** the hero falls and the rest event is played
- **THEN** the rest plate counts down from 20 and no other countdown is shown

## MODIFIED Requirements

### Requirement: A move keeps the wait in view

The response of a successful move (`PUT /api/world/location`) SHALL report the wait the character is still in: the seconds left until the next encounter can begin (0 when there is none), and, when the settlement done by the move itself ended in an interval or a rest, that event. Moving SHALL NOT shorten or restart the wait. Every rest event SHALL say whether the character was defeated when the rest began, and the adventure screen SHALL take the defeat wording of the rest plate from that value, not from an earlier event.

After a successful move the adventure screen SHALL keep the wait while seconds are left, taking the wait event reported by the move, or, when the move reports none, the last interval or rest event the screen had received before the move (whether already played or still queued). When that event is a rest, the screen SHALL show its rest plate counting down from the seconds left reported by the move, with the bed in the hero's place whether or not the rest follows a defeat (see the `adventure-screen` capability's "A resting hero is shown as a bed"). When it is an interval, or when neither is known, the stage SHALL show no plate and the hero marches. When no seconds are left the stage SHALL show no plate. When the seconds left after a move run out, the screen SHALL request an advance at once instead of waiting for the next polling interval, and a rest plate SHALL NOT count below 1.

#### Scenario: Moving while resting after a defeat

- **WHEN** the hero falls, the rest plate has counted down from 20 to 12, and the player moves to another place successfully
- **THEN** the move response reports 12 seconds left, the stage shows the new location with no monster, the bed is shown in the hero's place, and the rest plate continues from 12

#### Scenario: Moving while waiting for the next fight

- **WHEN** 3 seconds of an interval are left and the player moves to another place successfully
- **THEN** the new location shows no plate, the hero marches, and an advance is sent when those 3 seconds end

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

When a response to the adventure screen's settlement on entry, on returning to the foreground or on polling carries no events and reports seconds left, the screen SHALL show the wait as it does after a move: when the reported wait event is a rest, its rest plate counting down from the seconds left and never below 1, with the bed in the hero's place; when it is an interval or none is reported, no plate, with the hero marching. A summary line or a mercenary report carried by the same response SHALL be written to the log and SHALL NOT keep the wait from being shown. When those seconds run out the screen SHALL request an advance at once. A response that carries events SHALL be played as before, regardless of these fields.

#### Scenario: Returning to the adventure while resting after a defeat

- **WHEN** the hero falls, the player goes back to town and enters the adventure screen again with 12 seconds of the rest left
- **THEN** the stage shows the bed and the rest plate "倒下了" counting down from 12, and an advance is sent when it ends

#### Scenario: Returning while waiting for the next fight

- **WHEN** the adventure screen is entered with 3 seconds of an interval left
- **THEN** no plate is shown, the hero marches, and an advance is sent when those 3 seconds end

#### Scenario: A response with events ignores the reported wait

- **WHEN** a response carries an encounter and its fight together with seconds left
- **THEN** the events are played in order and no plate is shown before they call for one

#### Scenario: Entering with only a summary to show

- **WHEN** the adventure screen is entered after 5 minutes away, and the response carries no events, a summary of 30 fights and 4 seconds left of an interval
- **THEN** the log gains the summary line, no plate is shown, and an advance is sent when those 4 seconds end

#### Scenario: Entering while an idle battle is under way

- **WHEN** the adventure screen is entered while the last idle battle has 3 seconds to go before its interval of 5 seconds
- **THEN** no part of that battle is played, no plate is shown, and an advance is sent when those 8 seconds end

## REMOVED Requirements

### Requirement: The adventure screen counts down to the next fight

**Reason**: The user decided on 2026-12-13 that the wait between fights is shown as the hero marching, with no countdown plate.

**Migration**: The rule that an advance is requested as soon as the wait ends moves to "The next fight is requested when the wait ends, without a countdown plate"; the 「下一場」 plate, its countdown and its fade-in are removed from the adventure stage, and waits that are not rests show no plate.
