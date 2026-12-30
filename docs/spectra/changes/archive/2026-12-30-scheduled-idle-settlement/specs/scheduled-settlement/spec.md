## Purpose

The server settles the time characters spend in the field without a watching player on its own schedule, so a returning player does not wait for a long catch-up. This capability defines which characters the schedule settles, how often, what happens when a character fails or is already being settled, and the record each settlement pass leaves.

## ADDED Requirements

### Requirement: The server settles idle time on a schedule

While the setting `Adventure:IdleSettlement:Enabled` is true, the server SHALL, every `Adventure:IdleSettlement:IntervalSeconds` seconds (300 when not set), settle one pass of idle time (see the `adventure-catch-up` capability, "A settlement advances at most four hours at a time") for every character that has begun its adventure, whose settled time is before its away limit, and whose settled time is at least 60 seconds before the current time. A character settled more recently than that SHALL be left for a later round, so the schedule does not compete with the requests of a player who is watching. A scheduled settlement SHALL open no encounter, SHALL NOT change the moment of the character's last player request, and SHALL add its results to the character's pending away report. A character that has not made its first adventure request SHALL NOT be settled. While the setting is false the server SHALL settle nothing on its own.

#### Scenario: A character left in the field

- **GIVEN** a character whose last player request was 1800 seconds ago and whose settled time is 600 seconds ago
- **WHEN** the schedule runs
- **THEN** the idle encounters that begin in those 600 seconds are settled, the character's last player request is unchanged, and the gains are in its pending away report

#### Scenario: A watching player is left alone

- **GIVEN** a character whose settled time is 5 seconds ago because its player is requesting advances
- **WHEN** the schedule runs
- **THEN** nothing is settled and nothing is written for it

#### Scenario: A character that never entered the adventure

- **WHEN** the schedule runs for a character that has not made its first adventure request
- **THEN** nothing is settled and nothing is written for it

#### Scenario: The schedule is turned off

- **WHEN** `Adventure:IdleSettlement:Enabled` is false and 600 seconds pass
- **THEN** no character is settled until a player request arrives

### Requirement: One character's failure does not stop the round

When settling a character fails in a scheduled round — an error, or a conflict because the character changed meanwhile — the server SHALL record a warning naming the character's id, SHALL leave that character for the next round, and SHALL go on to the remaining characters.

#### Scenario: A conflict in the middle of a round

- **GIVEN** three characters due for settlement, the second of which changes while its pass is simulated
- **WHEN** the schedule runs
- **THEN** the first and the third are settled, the second is not, and a warning names the second character's id

### Requirement: Every settlement pass is recorded

Each settlement pass that simulates idle time, whoever asked for it, SHALL write one record at information level, visible with the production log settings, with: the character's id, whether the schedule or a player request asked for it, the seconds of idle time it settled, the milliseconds it took from reading the character to storing the pass, and whether anything is left to settle. The record SHALL NOT contain the account's name, the character's name or any token. A settlement that settles nothing SHALL write no record.

#### Scenario: A scheduled pass

- **WHEN** the schedule settles 600 seconds of idle time for character 7
- **THEN** one record says character 7, the schedule, 600 seconds, the milliseconds taken, and that nothing is left

#### Scenario: Nothing to settle

- **WHEN** a player request finds no idle time to settle
- **THEN** no settlement record is written
