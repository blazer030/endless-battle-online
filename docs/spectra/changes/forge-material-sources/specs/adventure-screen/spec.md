## ADDED Requirements

### Requirement: Map opened from another screen

When another screen opens the map for a place and an optional sub place, the map SHALL be shown as a full page by itself: it SHALL request `GET /api/world`, SHALL open on the continent of that place with that place's panel open, and SHALL select the given sub place (or, when none is given, the sub place the panel selects by its own rule). No adventure request other than the world list, a star change, a liberation and the move SHALL be made, and no battle SHALL be started by opening the map. Closing the map without moving SHALL return to the screen that opened it. After a successful `前往` the adventure screen SHALL be shown at the new place as when entered from the town, and SHALL NOT return to the screen that opened the map. The map's loading and load failure SHALL behave as in "Map and moving", with `關閉` returning to the screen that opened it.

#### Scenario: Opened on a place and a sub place

- **WHEN** the map is opened for place 2 and sub place 3
- **THEN** the map shows the continent of place 2 with place 2's panel open and sub place 3 selected

#### Scenario: Opened on the place the character is in

- **WHEN** the map is opened for the character's own place without a sub place
- **THEN** the panel selects the character's own sub place and `前往` is disabled with `目前在這裡`

#### Scenario: Closing does not start a battle

- **WHEN** the player closes the map without pressing `前往`
- **THEN** no adventure request other than the world list was made
