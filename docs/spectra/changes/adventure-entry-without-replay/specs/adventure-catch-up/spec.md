## ADDED Requirements

### Requirement: Only a battle that has just begun is reported as events

The advance response SHALL contain battle events only for a battle that starts no more than 1 second before the request time, that is, a battle none of whose actions has happened yet (the first action of a battle comes 1 second after its encounter). Every earlier battle SHALL be settled without events, including a battle that is still under way at the request time and a battle fought before an area pass expired earlier than that. The rest or interval that follows a battle SHALL be reported or left out together with that battle. The summary SHALL cover every simulated battle (fights, wins, losses, timeouts, escapes, experience, money, proficiency, levels gained, skills cast, drops, potions used, mission kills, pets captured), The summary's `proficiency` SHALL be the proficiency points the simulated time added to the current job through level-ups after the limit, including level-ups caused by mercenary fights, and `eventsCoverAll` SHALL be true only when no battle was left out of the events (a skipped rest does not count).

#### Scenario: Long absence reports a summary

- **WHEN** an advance simulates 3600 seconds containing many battles, the last of which started 4 seconds before the request
- **THEN** the response has no events, the summary counts all battles, and `eventsCoverAll` is false

#### Scenario: Only an opening rest is skipped

- **WHEN** a defeated character advances after 20.5 seconds, resting first and then fighting from second 20
- **THEN** that battle is in the events and `eventsCoverAll` is true

#### Scenario: A battle that has just begun is reported

- **WHEN** an advance is requested 0.3 seconds after the settled time and a battle starts at that settled time
- **THEN** the events hold that battle from its encounter to the interval or rest that follows it, and `eventsCoverAll` is true

#### Scenario: A battle already under way is not reported

- **WHEN** an advance is requested 3 seconds after the settled time, and the battle that starts at that settled time lasts 4 seconds and is followed by the 5 seconds between fights
- **THEN** the response has no events, the summary counts 1 fight, `eventsCoverAll` is false, `waitSecondsLeft` is 6 and `waitEvent` is that interval

#### Scenario: Battles before an expired area pass are not reported

- **WHEN** a character in a restricted area whose pass expired 2 hours ago requests an advance, and battles were fought up to the expiry
- **THEN** the response has no events and the summary counts those battles

#### Scenario: Summary proficiency counts level-ups outside the events

- **WHEN** an advance simulates 3600 seconds in which the character gains two levels before the last 30 seconds, with no active bonus and the current job far below its total
- **THEN** the summary's `proficiency` is 800 and its `levelsGained` is 2

## MODIFIED Requirements

### Requirement: Entering the adventure settles and reports the time away

`POST /api/adventure/offline` SHALL settle the character exactly as `POST /api/adventure/advance` does (the same simulation, the same 24-hour cap, the same rule for which battle is reported as events, the same handling of a removed place, and the same conflict response when the character changed meanwhile) and SHALL return every field of the advance response plus an `offline` object describing that settlement:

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
- **THEN** the response has the events, summary, `eventsCoverAll`, character, mercenary and `areaPassExpiresAt` that an advance at the same moment would return, and `offline.awaySeconds` is 3600 with `offline.capped` false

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

#### Scenario: Advance has no offline report

- **WHEN** a character last settled 3600 seconds ago requests `POST /api/adventure/advance`
- **THEN** the response has no `offline` field

## REMOVED Requirements

### Requirement: Only the last 30 seconds are reported as events

**Reason**: Reporting every battle of the last 30 seconds made the adventure screen replay the past and stay about 30 seconds behind the server. It is replaced by "Only a battle that has just begun is reported as events", which keeps the same summary and `eventsCoverAll` rules and narrows the events to a battle that started no more than 1 second before the request.

**Migration**: No stored data changes and the response keeps its fields. Clients read the battles that are no longer in `events` from `summary` (and from `offline` on entry), and show the wait reported by `waitSecondsLeft` and `waitEvent`.

#### Scenario: The 30-second window is gone

- **WHEN** an advance simulates 3600 seconds containing many battles, the last of which started 4 seconds before the request
- **THEN** the response has no events for the battles of the last 30 seconds
