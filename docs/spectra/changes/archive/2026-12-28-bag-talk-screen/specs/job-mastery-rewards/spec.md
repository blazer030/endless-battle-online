## MODIFIED Requirements

### Requirement: Inventory reports the reached level bonuses

`GET /api/inventory` SHALL return `proficiencyLevelBonuses`: the level bonuses the character has reached in every job (each with `target`, `kind` and `value`), next to the current job's `jobBonuses`. Every value, requirement check and inactive-equipment warning the game client computes from the inventory response (the stats block of the bag's equipment page, the `換上之後` and `拿下來之後` values of the bag's item card, the requirement rows of an item, the shop's requirement checks, and the warnings before equipping, unequipping or changing job) SHALL count these bonuses with the same rule as the server: flat amounts of the current job and of the reached level bonuses are added first, then their percents are summed and applied once. A job change preview SHALL replace only the job's bonuses and keep the reached level bonuses.

#### Scenario: The bag shows the same strength as the character page

- **GIVEN** a warrior (strength +10%) with base strength 22 who has reached five level bonuses of strength +10 each
- **WHEN** the bag's equipment page is shown with no equipment bonus to strength
- **THEN** the stats block shows strength 79, the same value the character response reports

#### Scenario: A requirement met only through a level bonus

- **GIVEN** an item that requires strength 60 and a character whose strength is 40 without level bonuses and 70 with them
- **WHEN** the inventory is loaded with that item equipped
- **THEN** the response marks the item as active
- **AND** the client shows the requirement as met
