## REMOVED Requirements

### Requirement: Monsters without sub-places appear everywhere in their place

**Reason**: Monsters no longer carry `placeId` or `subPlaces`; where a monster is met is decided by the rows of `encounters.json`.

**Migration**: See the `monster-levels` capability, requirements "Encounters are listed in their own content file" and "An encounter picks a monster and then its level". A monster that listed no sub-places gets one row per sub-place of its place.

#### Scenario: Eligibility comes from the encounter rows

- **WHEN** a monster has a row only in sub-place 2 of place 7
- **THEN** it is eligible in sub-place 2 and not in the other sub-places of place 7

## MODIFIED Requirements

### Requirement: The world lists the monsters of each place and sub place

`GET /api/world` SHALL include a `monsters` list on every place and on every sub place. A sub place's list SHALL contain the monsters a character standing in that sub place can meet in ordinary encounters: the monsters with an encounter row in that sub place, plus the monsters with a global row (place 0). A place's list SHALL contain every monster with a row in any sub place of that place plus the monsters with a global row, each once, which is what a character with no sub place can meet. NPCs and monsters that belong to a mission SHALL NOT be listed. Each entry SHALL have `monsterId`, `name`, `minimumLevel`, `maximumLevel` and `frequency`, where the levels are those of the row (for a place's list, the lowest minimum and the highest maximum of the monster's rows in that place) and `frequency` is `Common` when the monster's encounter rate is 0 and `Rare` otherwise. Each list SHALL be ordered with `Common` monsters first, then by `minimumLevel` ascending, then by the order of the monsters content file. The rule that classifies and orders the monsters SHALL live in the Domain layer.

#### Scenario: Sub place and place lists

- **WHEN** the player requests `GET /api/world` with the content of the example
- **THEN** the lists of place 1 and its two sub places match the example

##### Example: one place with two sub places

- **GIVEN** place 1 with sub places 0 and 1, these monsters in content order and these encounter rows:

| Monster | Encounter rate | Other |
| --- | --- | --- |
| A | 0 | |
| B | 20 | |
| C | 0 | |
| D | 0 | NPC |
| E | 0 | belongs to mission m1 |
| G | 0 | |

| Row | Place | Sub place | Levels |
| --- | --- | --- | --- |
| A | 1 | 0 | 3 to 4 |
| B | 1 | 0 | 1 to 1 |
| B | 1 | 1 | 2 to 6 |
| C | 1 | 1 | 2 to 2 |
| D | 1 | 0 | 1 to 1 |
| E | 1 | 0 | 5 to 5 |
| G | 0 | (none) | 9 to 9 |

- **WHEN** the player requests `GET /api/world`
- **THEN** sub place 0 lists A (3–4, `Common`), G (9–9, `Common`), B (1–1, `Rare`); sub place 1 lists C (2–2, `Common`), G (9–9, `Common`), B (2–6, `Rare`); and place 1 lists C (2–2, `Common`), A (3–4, `Common`), G (9–9, `Common`), B (1–6, `Rare`)

#### Scenario: A place without sub places

- **WHEN** a place has no sub places and two ordinary monsters
- **THEN** the place's `monsters` lists both and its `subPlaces` is empty

#### Scenario: Encounter rate decides the frequency

- **WHEN** a place has one monster with encounter rate 0 and one with encounter rate 1
- **THEN** the first is `Common` and the second is `Rare`

### Requirement: Encounter events carry the monster level

Every encounter event returned by `POST /api/adventure/advance` and `POST /api/adventure/offline` SHALL include `monsterLevel`, the level the monster was met at in that fight.

#### Scenario: A monster met at level 3

- **WHEN** a character meets a monster whose encounter row has levels 3 to 3
- **THEN** the encounter event has `monsterLevel` 3

### Requirement: NPC content is validated

A monster with `npc` true SHALL have a `missionId`, SHALL be a kill target of that mission, and SHALL have no drops and no skills. It SHALL be exempt from the minimum HP and agility. Every other monster SHALL still meet those minimums. `npcMessage` SHALL be optional.

#### Scenario: Invalid NPCs are rejected

- **WHEN** content has an NPC without `missionId`, an NPC that is not a kill target of its mission, or an NPC with drops
- **THEN** loading the content throws a `GameContentException`

#### Scenario: Zero stats are only allowed for NPCs

- **WHEN** content has a monster with hp 0 without `npc` true
- **THEN** loading the content throws a `GameContentException`
