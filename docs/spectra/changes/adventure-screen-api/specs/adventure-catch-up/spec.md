## ADDED Requirements

### Requirement: Entering the adventure settles and reports the time away

`POST /api/adventure/offline` SHALL settle the character exactly as `POST /api/adventure/advance` does (the same simulation, the same 24-hour cap, the same 30-second event window, the same handling of a removed place, and the same conflict response when the character changed meanwhile) and SHALL return every field of the advance response plus an `offline` object describing that settlement:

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

### Requirement: The summary counts automatic rests

The summary returned by `POST /api/adventure/advance` and `POST /api/adventure/offline` SHALL include `rests` (the number of automatic rests in the simulated time), `restCost` (the money those rests charged in total) and `restPenalties` (the number of those rests the character could not pay for and paid with experience instead). These numbers SHALL cover every simulated rest, including rests before the 30-second event window.

#### Scenario: Rests outside the event window are counted

- **WHEN** a settlement of 3600 seconds contains four automatic rests that each charge 1200 money, all before the last 30 seconds
- **THEN** the summary has `rests` 4, `restCost` 4800 and `restPenalties` 0, and the events contain no rest event

#### Scenario: A rest paid with experience

- **WHEN** a settlement contains one automatic rest that the character cannot pay for
- **THEN** the summary has `rests` 1, `restCost` 0 and `restPenalties` 1

#### Scenario: Free rests below the charging level

- **WHEN** a level 50 character rests twice during a settlement
- **THEN** the summary has `rests` 2, `restCost` 0 and `restPenalties` 0
