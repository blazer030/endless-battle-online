## MODIFIED Requirements

### Requirement: Every place is entered without a key or a pass

Every place SHALL be entered, left and fought in under the same rules: no place SHALL need a key or an area pass, no stay SHALL have a time limit, and moving SHALL never fail with `RESTRICTED` nor consume an item. A place in `world.json` SHALL NOT have `restricted` and an item in `items.json` SHALL NOT have `key`; loading SHALL fail with a `GameContentException` naming the place or the item when either field is present. The four places 17 to 20 SHALL stay the places of the area `restricted` (禁區), which is an area like the others. `GET /api/world` SHALL NOT give a place `restricted`, `keys` or `passExpiresAt`, and SHALL give every place a recommendation label by the rule of "The recommended levels of a place follow the selected stars". The responses of `POST /api/adventure/advance` and `POST /api/adventure/offline` SHALL NOT have `areaPassExpiresAt`. Items of the category `Key` SHALL stay in the content with their names and pictures, and the official honour shop SHALL have no exchange that gives one (see the capability `restricted-zone-keys` for how they are made); they SHALL have no use from the bag and SHALL only serve as delivery items (see "A star after the first defines its liberation mission"). The table `character_area_passes` SHALL be dropped by a Flyway migration and nothing SHALL read or write area passes; the balance report SHALL NOT mark any place as restricted; a pass a character held SHALL simply stop existing, and a character standing in one of the four places SHALL keep fighting there.

#### Scenario: Moving into a place that used to be restricted

- **GIVEN** a character with no key in the bag
- **WHEN** the player moves to 廢棄洞窟 (place 17)
- **THEN** the move succeeds, no item is consumed, and the following settlements fight there for as long as the character stays

#### Scenario: A long stay is settled in full

- **GIVEN** a character who moved to place 17 and closed the game for 30 hours
- **WHEN** the adventure is settled
- **THEN** the first 86400 seconds after the character's last request are settled with fights, as in any other place

#### Scenario: The world list treats the four places like the others

- **WHEN** a level 40 character requests `GET /api/world` with place 17 recommended for levels 35 to 45 at one star
- **THEN** place 17 has no `restricted`, `keys` or `passExpiresAt` field and its `recommendation` is `Recommended`

#### Scenario: The old fields are refused

##### Example: rejected content

| Content | Named in the error |
| --- | --- |
| a place with `"restricted": true` | the place |
| a place with `"restricted": false` | the place |
| an item with `"key": { "placeId": 17, "seconds": 86400 }` | the item |

- **WHEN** the content has the line of the table
- **THEN** loading throws a `GameContentException` naming it

#### Scenario: Keys stay as plain items

- **WHEN** the official content is loaded
- **THEN** 洞窟鑰匙, 日末鑰匙, 靜止鑰匙 and 黑曜鑰匙 are items of the category `Key` without a `key` field, and no exchange of the official honour shop gives any of them
