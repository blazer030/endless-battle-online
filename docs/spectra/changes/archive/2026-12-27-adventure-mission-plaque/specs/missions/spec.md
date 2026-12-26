## ADDED Requirements

### Requirement: Adventure settlements carry the active missions

Every response that carries an adventure settlement — `POST /api/adventure/advance`, `POST /api/adventure/offline`, and the responses that embed the offline settlement — SHALL carry `activeMissions`: the character's active missions as they stand when the request has finished, in the order the mission board lists its active missions. Expired daily missions and liberation missions SHALL NOT be listed, and the list SHALL be empty when the character has no active mission. Each entry SHALL carry, with the same values the mission board reports at that moment:

| Field | Value |
| --- | --- |
| `id`, `title`, `daily` | the mission's id, its title as the board gives it, and whether it is a daily mission |
| `kills` | for each kill target: `monsterId`, `monsterName`, `count`, `progress` (a daily mission's targets are the ones rolled for the period) |
| `deliver` | for each delivery item: `itemId`, `name`, `quantity`, and `owned`, the number in the bag after the settlement |
| `deliverPet` | null, or `monsterId`, `name` and `carried` |
| `requiredSkill` | null, or `skillId`, `name`, `level` and `met` |
| `ready` | whether the mission can be completed now |
| `expiresAt` | null, or for a daily mission the UTC time it stops counting |

Reading the active missions SHALL NOT change any mission record.

#### Scenario: Progress made in the same request is included

- **WHEN** a character with an active mission asking for 5 of a monster at progress 3 advances and wins one fight against that monster
- **THEN** the response's `activeMissions` lists that mission with `progress` 4, `count` 5 and `ready` false

#### Scenario: A mission no event mentions

- **WHEN** a character whose only active mission asks for 3 of a delivery item, with 3 in the bag, advances and fights a monster no mission asks for
- **THEN** `activeMissions` lists that mission with `owned` 3, `quantity` 3 and `ready` true, and the events hold no mission progress event

#### Scenario: A drop fills a delivery

- **WHEN** a character with an active mission asking for 1 of an item, owning none, wins a fight that drops that item
- **THEN** `activeMissions` reports `owned` 1 and `ready` true

#### Scenario: No active mission

- **WHEN** a character with no active mission enters the adventure
- **THEN** the offline response's `activeMissions` is an empty list

#### Scenario: An expired daily mission is left out

- **WHEN** a character holds a daily mission accepted in an earlier period and advances after the reset
- **THEN** `activeMissions` does not list it
