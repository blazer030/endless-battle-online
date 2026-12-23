## MODIFIED Requirements

### Requirement: No item gives proficiency or skill points

The game SHALL NOT have the consumable kind `ProficiencyBook`: proficiency comes only from level-ups (see the `job-proficiency-levels` capability). Loading item content, in the game or in the admin draft, with an item whose `consumable` is `ProficiencyBook` SHALL fail and name the file and the item. The three items that missions asked for when the books were removed — 魔導心得書LV1 (`item-1855`), 舞者心得書LV1 (`item-1859`) and 獸師心得書LV1 (`item-1860`) — SHALL stay in the content as Material items with their ids, names and prices, SHALL each keep a drop source — `item-1855` in the place drops of 水晶之間 (place 13, where the `central-continent-monsters` capability moved it), `item-1859` and `item-1860` in monster drops — and SHALL NOT be usable. The other 21 former proficiency books (`item-1853`, `item-1854`, `item-1856` to `item-1858`, `item-2239` to `item-2254`) SHALL NOT be in the content and SHALL NOT be dropped by any monster or place. The response of `POST /api/inventory/use` SHALL NOT carry `skillPoints`.

#### Scenario: Content with the removed kind

- **WHEN** the content is loaded with an item whose `consumable` is `ProficiencyBook`
- **THEN** loading fails with a message that names `items.json` and the item id

#### Scenario: A kept book cannot be used

- **GIVEN** a character with one 舞者心得書LV1 in the bag
- **WHEN** the player sends `POST /api/inventory/use` for it
- **THEN** the API responds 400 with `NOT_USABLE`, the item is still in the bag and no job's proficiency changes

#### Scenario: The delivery missions still work

- **GIVEN** a 馴獸師 (`job-17`) with 2 獸師心得書LV1 (`item-1860`) and the mission `mission-259` active
- **WHEN** the player completes the mission
- **THEN** the 2 items are removed and the mission's rewards are given

#### Scenario: No monster drops a removed book

- **WHEN** the released content is loaded
- **THEN** no item has the consumable kind `ProficiencyBook`, the 21 removed ids are not items, and no monster's or place's drops name one of them

#### Scenario: A save that holds a removed book

- **GIVEN** a character whose stored bag has a row for `item-1853`
- **WHEN** the player loads the inventory
- **THEN** the response does not list that row and every other item is listed as before

#### Scenario: The use response

- **WHEN** a player uses any usable item
- **THEN** the response has no `skillPoints`
