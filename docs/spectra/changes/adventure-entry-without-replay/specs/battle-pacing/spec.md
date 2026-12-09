## ADDED Requirements

### Requirement: The adventure screen plays events at the server's time

The adventure screen SHALL place the events of a response on the server's timeline instead of appending them after what it has already played: the wait that closes the events ends `waitSecondsLeft` seconds after the response arrived, and every other event is played as many seconds before that end as its `atSeconds` lies before the end of that wait. An event whose time has already passed when the response arrives SHALL be played at once. An event SHALL NOT be played before an event received earlier, and the events of one response SHALL keep their order. The time a response takes to arrive SHALL NOT add up from one battle to the next.

#### Scenario: A response that arrives a little late

- **WHEN** a response arrives carrying an encounter at second 0, a hit at second 1, a defeat at second 1.5 and an interval at second 1.5 with a wait of 5 seconds, with `waitSecondsLeft` 6.2
- **THEN** the encounter is played at once, the hit 0.7 seconds after the response arrived, and the next advance is sent 6.2 seconds after it arrived

#### Scenario: Delays do not add up

- **WHEN** twenty battles in a row are each fetched by a response that takes 0.3 seconds to arrive
- **THEN** the twentieth encounter is played no later than 0.3 seconds after the response carrying it arrived, and the request for the twenty-first is sent when the server's wait ends

#### Scenario: Order is kept when events are still queued

- **WHEN** a response arrives while an event received earlier is due 0.4 seconds later, and the first event of the new response is already past its time
- **THEN** that first event is played 0.4 seconds later, after the earlier event

## MODIFIED Requirements

### Requirement: The adventure screen resumes a wait it did not see begin

When a response to the adventure screen's settlement on entry, on returning to the foreground or on polling carries no events and reports seconds left, the screen SHALL show the wait as it does after a move: the plate of the reported wait event, or the 「下一場」 plate when none is reported, counting down from the seconds left and never below 1, with the hero shown as fallen when the reported rest follows a defeat. A summary line or a mercenary report carried by the same response SHALL be written to the log and SHALL NOT keep the wait from being shown. When those seconds run out the screen SHALL request an advance at once. A response that carries events SHALL be played at the times "The adventure screen plays events at the server's time" gives them, and no plate SHALL be shown before its events call for one.

#### Scenario: Returning to the adventure while resting after a defeat

- **WHEN** the hero falls, the player goes back to town and enters the adventure screen again with 12 seconds of the rest left
- **THEN** the stage shows the fallen hero and the rest plate counting down from 12, and an advance is sent when it ends

#### Scenario: Returning while waiting for the next fight

- **WHEN** the adventure screen is entered with 3 seconds of an interval left
- **THEN** the 「下一場」 plate counts down from 3

#### Scenario: A response with events shows no plate of its own

- **WHEN** a response carries an encounter and its fight together with seconds left
- **THEN** the events are played in order and no plate is shown before they call for one

#### Scenario: Entering with only a summary to show

- **WHEN** the adventure screen is entered after 5 minutes away, and the response carries no events, a summary of 30 fights and 4 seconds left of an interval
- **THEN** the log gains the summary line, the 「下一場」 plate counts down from 4, and an advance is sent when it ends

#### Scenario: Entering while a battle is under way

- **WHEN** the adventure screen is entered while the settled battle has 3 seconds to go before its 5 seconds between fights
- **THEN** no part of that battle is played, the 「下一場」 plate counts down from 8, and the next encounter is played when it ends
