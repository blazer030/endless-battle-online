## ADDED Requirements

### Requirement: A mission can liberate a star of an area

A regular mission MAY have `liberation` with `areaId` and `stars`. Loading SHALL fail with a `GameContentException` naming the mission when a daily mission has `liberation`, when the area does not exist, when `stars` is below 2 or above the number of stars of the area, or when two missions have the same `areaId` and `stars`. Accepting a liberation mission SHALL also require that the character's liberated stars for that area equal `stars` − 1 and SHALL fail with `LIBERATION_OUT_OF_ORDER` otherwise; like every accept condition other than `TOO_MANY`, a mission failing it SHALL NOT be listed as available. Completing the mission SHALL, together with its other rewards and only when the completion succeeds, set the character's liberated stars for that area to `stars` when they are lower, and SHALL NOT change the selected stars. Missions of different areas SHALL NOT depend on each other. Every mission of the board and the response of `POST /api/missions/complete` SHALL carry `liberation` with `areaId`, `areaName` (the area's name from the content) and `stars`, or null for a mission without one.

#### Scenario: Completing a liberation mission opens the next star

- **GIVEN** a character with 1 liberated star in 中央大陸 (`central`) and an active mission whose `liberation` is `central`, 2 stars, with its kill target full
- **WHEN** the player completes the mission
- **THEN** the completion response has `liberation` with `areaId` `central`, `areaName` 中央大陸 and `stars` 2, and `GET /api/world` reports `unlocked` 2 and `selected` 1 for `central`

#### Scenario: Stars of one area are liberated in order

##### Example: missions for `central` 2 stars and `central` 3 stars, and for `magic` 2 stars

| Liberated stars in `central` | `central` 2 stars | `central` 3 stars | `magic` 2 stars |
| --- | --- | --- | --- |
| 1 | available | not listed, accept fails with `LIBERATION_OUT_OF_ORDER` | available |
| 2 (after completing the first) | completed | available | available |

- **WHEN** the board is read and each mission is accepted with the liberated stars of a row and 1 liberated star in `magic`
- **THEN** the missions are listed and accepted as in the row

#### Scenario: A failed completion liberates nothing

- **GIVEN** an active liberation mission whose kill target is not full
- **WHEN** the player completes it
- **THEN** the request fails with `OBJECTIVE_INCOMPLETE` and the liberated stars of the area are unchanged

#### Scenario: Broken liberation missions are rejected

##### Example: rejected missions

| Mission | Why |
| --- | --- |
| a daily mission with `liberation` | only a regular mission can liberate |
| `areaId` `nowhere` | the area does not exist |
| `stars` 1 | the first star needs no mission |
| `stars` 4 for an area with three stars | above the stars of the area |
| a second mission for `central`, 2 stars | the star already has a mission |

- **WHEN** the content has the mission of a line of the table
- **THEN** loading throws a `GameContentException` that names the mission

#### Scenario: A mission without liberation

- **WHEN** the board lists a mission that has no `liberation` in the content
- **THEN** its `liberation` is null
