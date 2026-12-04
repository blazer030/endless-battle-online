## ADDED Requirements

### Requirement: The world lists the monsters of each place and sub place

`GET /api/world` SHALL include a `monsters` list on every place and on every sub place. A sub place's list SHALL contain the monsters a character standing in that sub place can meet in ordinary encounters: the monsters of that place that have no sub places or that name that sub place's index, plus the monsters of the global place (place 0). A place's list SHALL contain every monster of that place plus the monsters of the global place, which is what a character with no sub place can meet. NPCs and monsters that belong to a mission SHALL NOT be listed. Each entry SHALL have `monsterId`, `name`, `level` and `frequency`, where `frequency` is `Common` when the monster's encounter rate is 0 and `Rare` otherwise. Each list SHALL be ordered with `Common` monsters first, then by level ascending, then by the order of the content file. The rule that classifies and orders the monsters SHALL live in the Domain layer.

#### Scenario: Sub place and place lists

- **WHEN** the player requests `GET /api/world` with the content of the example
- **THEN** the lists of place 1 and its two sub places match the example

##### Example: one place with two sub places

- **GIVEN** place 1 with sub places 0 and 1, and these monsters in content order:

| Monster | Place | Sub places | Level | Encounter rate | Other |
| --- | --- | --- | --- | --- | --- |
| A | 1 | 0 | 3 | 0 | |
| B | 1 | (none) | 1 | 20 | |
| C | 1 | 1 | 2 | 0 | |
| D | 1 | (none) | 0 | 0 | NPC |
| E | 1 | 0 | 5 | 0 | belongs to mission m1 |
| G | 0 | (none) | 9 | 0 | |

- **WHEN** the player requests `GET /api/world`
- **THEN** sub place 0 lists A (3, `Common`), G (9, `Common`), B (1, `Rare`); sub place 1 lists C (2, `Common`), G (9, `Common`), B (1, `Rare`); and place 1 lists C (2, `Common`), A (3, `Common`), G (9, `Common`), B (1, `Rare`)

#### Scenario: A place without sub places

- **WHEN** a place has no sub places and two ordinary monsters
- **THEN** the place's `monsters` lists both and its `subPlaces` is empty

#### Scenario: Encounter rate decides the frequency

- **WHEN** a place has one monster with encounter rate 0 and one with encounter rate 1
- **THEN** the first is `Common` and the second is `Rare`

### Requirement: Encounter events carry the monster level

Every encounter event returned by `POST /api/adventure/advance` and `POST /api/adventure/offline` SHALL include `monsterLevel`, the level of the monster in the content.

#### Scenario: A level 3 monster

- **WHEN** a character meets a monster whose content level is 3
- **THEN** the encounter event has `monsterLevel` 3
