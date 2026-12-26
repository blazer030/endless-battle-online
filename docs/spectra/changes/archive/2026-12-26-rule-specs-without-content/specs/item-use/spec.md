## MODIFIED Requirements

### Requirement: No item gives proficiency or skill points

The game SHALL NOT have the consumable kind `ProficiencyBook`: proficiency comes only from level-ups (see the `job-proficiency-levels` capability). Loading item content, in the game or in the admin draft, with an item whose `consumable` is `ProficiencyBook` SHALL fail and name the file and the item. The response of `POST /api/inventory/use` SHALL NOT carry `skillPoints`.

#### Scenario: Content with the removed kind

- **WHEN** the content is loaded with an item whose `consumable` is `ProficiencyBook`
- **THEN** loading fails with a message that names `items.json` and the item id

#### Scenario: A save that holds a removed book

- **GIVEN** a character whose stored bag has a row for `item-1853`
- **WHEN** the player loads the inventory
- **THEN** the response does not list that row and every other item is listed as before

#### Scenario: The use response

- **WHEN** a player uses any usable item
- **THEN** the response has no `skillPoints`
