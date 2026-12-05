## ADDED Requirements

### Requirement: The wait in progress is remembered and reported on every settlement

Whenever a settlement advances the character's settled time, the game SHALL store with the character the wait that closes that settlement: the last interval or rest of the whole settled period, including one that is not among the reported events, with what is needed to show it again (for a rest, whether the character was defeated and the other values the rest plate shows). A settlement in which no time has passed SHALL leave the stored wait unchanged.

The responses of `POST /api/adventure/advance` and `POST /api/adventure/offline` SHALL report `waitSecondsLeft`, the seconds until the next encounter can begin (0 when there is none), and `waitEvent`: the interval or rest that closes the events of this response, or, when this response has none, the stored wait. The response of `PUT /api/world/location` SHALL report the stored wait in the same way when the move itself settled no interval or rest. `waitEvent` SHALL be null when no seconds are left, and when no wait is stored or the stored wait cannot be read; that SHALL NOT be an error.

#### Scenario: Entering during a rest after a defeat

- **WHEN** a settlement ends with the character defeated and resting for 20 seconds, and 8 seconds later `POST /api/adventure/offline` is called
- **THEN** the response has no events, `waitSecondsLeft` is 12 and `waitEvent` is that rest event marked as defeated

#### Scenario: Advancing during the wait between fights

- **WHEN** a settlement ends with an interval of 5 seconds and 2 seconds later `POST /api/adventure/advance` is called
- **THEN** the response has no events, `waitSecondsLeft` is 3 and `waitEvent` is that interval event

#### Scenario: The closing wait is outside the reported events

- **WHEN** a settlement of 2 hours ends with a rest whose event is not among the reported events
- **THEN** the stored wait is that rest

#### Scenario: Moving during a wait with nothing new to settle

- **WHEN** the character is 12 seconds from the end of a rest after a defeat and moves, and the move settles no new event
- **THEN** the move response reports 12 seconds left and that rest event

#### Scenario: No wait left

- **WHEN** `POST /api/adventure/advance` is called after the stored wait has ended and the response carries no events
- **THEN** `waitSecondsLeft` is 0 and `waitEvent` is null

#### Scenario: A character from before this change

- **WHEN** a character with no stored wait is 3 seconds from its settled time and `POST /api/adventure/advance` is called
- **THEN** `waitSecondsLeft` is 3 and `waitEvent` is null

### Requirement: The adventure screen resumes a wait it did not see begin

When a response to the adventure screen's settlement on entry, on returning to the foreground or on polling carries no events and reports seconds left, the screen SHALL show the wait as it does after a move: the plate of the reported wait event, or the 「下一場」 plate when none is reported, counting down from the seconds left and never below 1, with the hero shown as fallen when the reported rest follows a defeat. When those seconds run out the screen SHALL request an advance at once. A response that carries events SHALL be played as before, regardless of these fields.

#### Scenario: Returning to the adventure while resting after a defeat

- **WHEN** the hero falls, the player goes back to town and enters the adventure screen again with 12 seconds of the rest left
- **THEN** the stage shows the fallen hero and the rest plate counting down from 12, and an advance is sent when it ends

#### Scenario: Returning while waiting for the next fight

- **WHEN** the adventure screen is entered with 3 seconds of an interval left
- **THEN** the 「下一場」 plate counts down from 3

#### Scenario: A response with events ignores the reported wait

- **WHEN** a response carries an encounter and its fight together with seconds left
- **THEN** the events are played in order and no plate is shown before they call for one
