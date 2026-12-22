## MODIFIED Requirements

### Requirement: The world lists the monsters of each place and sub place

`GET /api/world` SHALL include a `monsters` list on every place and on every sub place, worked out for the stars the character selected for the area of that place (see the `region-liberation` capability): a row whose `minimumStars` is above those stars SHALL be left out of everything below. A sub place's list SHALL contain the monsters a character standing in that sub place can meet in ordinary encounters: the monsters with an encounter row in that sub place, plus the monsters with a global row (place 0). A place's list SHALL contain every monster with a row in any sub place of that place plus the monsters with a global row, each once, which is what a character with no sub place can meet. NPCs and monsters that belong to a mission SHALL NOT be listed. Each entry SHALL have `monsterId`, `name`, `minimumLevel`, `maximumLevel` and `frequency`, where the levels are those of the row plus the `levelBonus` of the selected star (for a place's list, the lowest minimum and the highest maximum of the monster's rows in that place) and `frequency` is `Common` when the monster's encounter rate is 0 and `Rare` otherwise. Each list SHALL be ordered with `Common` monsters first, then by `minimumLevel` ascending, then by the order of the monsters content file. The rule that classifies and orders the monsters SHALL live in the Domain layer.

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

#### Scenario: The lists follow the selected stars

- **GIVEN** place 1 has no sub places, monster A with a row at levels 3 to 4 and monster B with a row at level 9 and `minimumStars` 2, both with encounter rate 0, and the area of place 1 has a second star with `levelBonus` 12
- **WHEN** the player requests `GET /api/world` at one star and again after selecting two stars for that area
- **THEN** at one star place 1 lists A (3–4, `Common`) only, and at two stars it lists A (15–16, `Common`) then B (21–21, `Common`)
