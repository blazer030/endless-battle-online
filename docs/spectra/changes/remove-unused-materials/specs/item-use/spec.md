## MODIFIED Requirements

### Requirement: No item gives proficiency or skill points

The game SHALL NOT have the consumable kind `ProficiencyBook`: proficiency comes only from level-ups (see the `job-proficiency-levels` capability). Loading item content, in the game or in the admin draft, with an item whose `consumable` is `ProficiencyBook` SHALL fail and name the file and the item. None of the 24 former proficiency books (`item-1853` to `item-1860`, `item-2239` to `item-2254`) SHALL be in the content or be dropped by any monster or place: 21 were removed with the kind, and the three that missions asked for at the time — `item-1855`, `item-1859` and `item-1860` — were removed with the unused materials (capability `unused-materials`) after the missions themselves were removed. The response of `POST /api/inventory/use` SHALL NOT carry `skillPoints`.

#### Scenario: Content with the removed kind

- **WHEN** the content is loaded with an item whose `consumable` is `ProficiencyBook`
- **THEN** loading fails with a message that names `items.json` and the item id

#### Scenario: No monster drops a removed book

- **WHEN** the released content is loaded
- **THEN** no item has the consumable kind `ProficiencyBook`, the 24 removed ids are not items, and no monster's or place's drops name one of them

#### Scenario: A save that holds a removed book

- **GIVEN** a character whose stored bag has a row for `item-1853`
- **WHEN** the player loads the inventory
- **THEN** the response does not list that row and every other item is listed as before

#### Scenario: The use response

- **WHEN** a player uses any usable item
- **THEN** the response has no `skillPoints`
