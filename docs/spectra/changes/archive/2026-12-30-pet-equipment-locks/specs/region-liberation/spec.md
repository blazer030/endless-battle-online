## MODIFIED Requirements

### Requirement: The world reports the stars of each area

Every area returned by `GET /api/world` SHALL have `stars` with `selected` and `unlocked` (the character's selected and liberated stars for the area as read against the content) and `levels`, one entry per star of the area in order with `stars` (1 for the first), `levelBonus` and `experienceMultiplier`. Every area SHALL also have `liberation`: null when every star of the area is liberated, and otherwise the liberation mission of the next star with `stars` (the star it liberates), `title`, `kills` (one entry per kill target in content order with `monsterId`, `monsterName`, `count`, `minimumMonsterLevel` or null, `placeName`, and `progress` limited to `count`), `deliver` (one entry per delivery with `itemId`, `itemName`, `quantity` and `owned`, the number of unlocked copies in the bag, excluding equipped and stored items) and `ready` (true when every kill target is full and every delivery is covered by those eligible copies). The progress SHALL be the one stored by the last settlement; reading the world SHALL NOT settle.

`placeName` SHALL tell the player where to fight for the target: the name of the first place, in the order of the area's `placeIds`, that has an encounter row of that monster whose `minimumStars` is not above the character's liberated stars in the area and, when the target has `minimumMonsterLevel`, whose `maximumLevel` plus the `levelBonus` of the liberated star reaches that level. It SHALL be the place's name alone, without a sub place, and SHALL NOT depend on the selected stars.

#### Scenario: An area with five stars and two liberated

- **GIVEN** an area whose `stars` are (0, 1), (12, 1.2), (26, 1.4), (43, 1.7), (63, 2) and a character with 2 liberated stars and 1 selected star there
- **WHEN** the player requests `GET /api/world`
- **THEN** the area's `stars` has `selected` 1, `unlocked` 2 and five `levels`, the second being `stars` 2, `levelBonus` 12, `experienceMultiplier` 1.2, and its `liberation` has `stars` 3

#### Scenario: An area with one star

- **WHEN** the player requests `GET /api/world` with an area that has no `stars` in the content
- **THEN** that area's `stars` has `selected` 1, `unlocked` 1 and one `levels` entry with `levelBonus` 0 and `experienceMultiplier` 1, and its `liberation` is null

#### Scenario: The liberation mission of the next star with its progress

##### Example: the second star of `central` asks for 30 `monster-1` (飛兔) with no minimum level, and 5 `item-10`

| Stored kill progress | `item-10` in the bag | `kills[0].progress` | `deliver[0].owned` | `ready` |
| --- | --- | --- | --- | --- |
| nothing stored | 0 | 0 | 0 | false |
| 12 | 7 | 12 | 7 | false |
| 30 | 4 | 30 | 4 | false |
| 30 | 5 | 30 | 5 | true |

- **WHEN** a character with 1 liberated star in `central` requests `GET /api/world` in the state of a row
- **THEN** the `liberation` of `central` has `stars` 2, its title, `kills[0]` with `monsterName` 飛兔, `count` 30, `minimumMonsterLevel` null and the `placeName` of the first place of `central` where 飛兔 is met at one star, and the values of the row

#### Scenario: Every star is liberated

- **WHEN** a character with 5 liberated stars in a five-star area requests `GET /api/world`
- **THEN** that area's `liberation` is null

#### Scenario: The place of a kill target

##### Example: `central` has the places 1 (中央平原) and 2 (黑暗沼澤) in that order and star bonuses 0, 12, 26; the character has 2 liberated stars there and the liberation of the third star asks for `monster-1`

| Encounter rows of `monster-1` (place, levels, `minimumStars`) | `minimumMonsterLevel` | `placeName` |
| --- | --- | --- |
| place 1, 1 to 5, 1; place 2, 3 to 9, 1 | none | 中央平原 |
| place 1, 1 to 2, 1; place 2, 3 to 9, 1 | 15 | 黑暗沼澤 |
| place 1, 1 to 5, 1; place 2, 3 to 9, 1 | 15 | 中央平原 |
| place 1, 1 to 5, 3; place 2, 3 to 9, 1 | none | 黑暗沼澤 |

- **WHEN** the character requests `GET /api/world` with the content of a row
- **THEN** `kills[0].placeName` of the `liberation` of `central` is as in the row

#### Scenario: One protected copy is missing for liberation

- **WHEN** the map loads a liberation requiring two swords with one locked and one unlocked in the bag
- **THEN** `owned` is 1 and `ready` is false

### Requirement: A liberation mission is completed on the map

`POST /api/world/areas/{areaId}/liberation` SHALL complete the liberation mission in progress for that area. It SHALL fail with HTTP 400 and change nothing, with `AREA_UNKNOWN` when the content has no such area and otherwise with `STARS_ALL_LIBERATED` when every star of the area is liberated. Otherwise it SHALL first settle the time up to the request exactly as changing the selected stars does, and then, in one unit with the character's version check, check in this order and fail with HTTP 400 and the first failing reason, leaving the stars, the progress and the bag as the settlement left them: `OBJECTIVE_INCOMPLETE` (a kill target is not full), `ITEMS_MISSING` (the bag lacks sufficient unlocked copies). On success only eligible unlocked delivery items SHALL be removed from the bag with the rule missions use for deliveries (see the `missions` capability, "Completing a mission"), the liberated stars of the area SHALL rise by 1, the stored kill progress of the area SHALL be cleared, and the selected stars SHALL NOT change. Delivery items SHALL be removed only by this request, never when they are picked up or when the kill targets become full. Completing SHALL give no experience, money, item, skill or pet. A concurrent change of the character SHALL give HTTP 409 with `CONCURRENT_UPDATE`; so SHALL a request that finds, at the version check, that the liberated stars of the area are no longer the number it saw when it arrived (another request liberated a star in between), and that request SHALL remove no item and liberate no star. The response SHALL have the fields of the response of changing the selected stars. The request SHALL be accepted whether or not the character is in that area. Areas SHALL NOT depend on each other.

#### Scenario: Completing opens the next star and starts the mission after it

- **GIVEN** a character with 1 liberated and 1 selected star in `central`, 30 of 30 kills counted for its second star's mission, which also asks for 5 `item-10`, and 7 `item-10` in the bag
- **WHEN** the player sends `POST /api/world/areas/central/liberation`
- **THEN** the response is 200, the bag has 2 `item-10`, and `GET /api/world` reports for `central` `unlocked` 2, `selected` 1 and a `liberation` with `stars` 3 whose kill progress is 0

#### Scenario: Kills since the last settlement count

- **GIVEN** a liberation mission with 29 of 30 kills stored and time not yet settled in which the character wins against the target
- **WHEN** the player sends the completion request
- **THEN** the request succeeds

#### Scenario: Requests that are refused

##### Example: `central` has five stars; its second star's mission asks for 30 kills and 5 `item-10`

| Liberated stars in `central` | Kills counted after settling | `item-10` in the bag | Request | Result |
| --- | --- | --- | --- | --- |
| 1 | 30 | 5 | area id `nowhere` | 400 `AREA_UNKNOWN` |
| 5 | — | — | `central` | 400 `STARS_ALL_LIBERATED` |
| 1 | 29 | 5 | `central` | 400 `OBJECTIVE_INCOMPLETE` |
| 1 | 29 | 0 | `central` | 400 `OBJECTIVE_INCOMPLETE` |
| 1 | 30 | 4 | `central` | 400 `ITEMS_MISSING` |

- **WHEN** the player sends the request of a row
- **THEN** the response is as in the row, and the liberated stars, the kill progress and the bag are unchanged

#### Scenario: Areas are independent

- **GIVEN** a character with 1 liberated star in `central` and the second star's mission of `magic` ready
- **WHEN** the player completes the mission of `magic`
- **THEN** `magic` reports `unlocked` 2 and `central` still reports `unlocked` 1 with its own mission and progress unchanged

#### Scenario: Protection is rechecked after settlement

- **WHEN** the owner submits liberation after locking the only required sword
- **THEN** the server returns `ITEMS_MISSING` and neither takes the sword nor changes the stars or progress left by settlement

### Requirement: Settlement and move responses report the stars of the current area

The responses of `POST /api/adventure/advance`, `POST /api/adventure/offline`, `PUT /api/world/location`, `PUT /api/world/areas/{areaId}/stars` and `POST /api/world/areas/{areaId}/liberation` SHALL have `areaStars` for the area of the place the character is in after the request: `selected` (the selected stars), `total` (the number of stars of the area) and `liberationReady` (true when the area has a liberation mission in progress whose kill targets are all full and whose deliveries are all covered by unlocked bag entries after the request, false otherwise). A place that belongs to no area SHALL report `selected` 1, `total` 1 and `liberationReady` false.

#### Scenario: The current area's stars after a settlement

- **GIVEN** a character in a place of `central`, a five-star area, with 2 selected stars there and 3 selected stars in `magic`
- **WHEN** `POST /api/adventure/advance` answers
- **THEN** its `areaStars` has `selected` 2 and `total` 5

#### Scenario: Moving to another area

- **WHEN** that character moves to a place of `magic`
- **THEN** the move response's `areaStars` has `selected` 3

#### Scenario: The current area can be liberated

##### Example: the mission in progress of the current area asks for 30 kills and 5 `item-10`

| Kills counted | `item-10` in the bag | `liberationReady` |
| --- | --- | --- |
| 29 | 5 | false |
| 30 | 4 | false |
| 30 | 5 | true |

- **WHEN** a settlement answers in the state of a row
- **THEN** `areaStars.liberationReady` is as in the row

#### Scenario: No stale liberation indicator

- **WHEN** a move response reports the current area where the only remaining objective requires a locked bag item
- **THEN** `liberationReady` is false
