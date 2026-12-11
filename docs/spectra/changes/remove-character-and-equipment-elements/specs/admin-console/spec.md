## ADDED Requirements

### Requirement: Items have no element field

The item form SHALL NOT have an element field for any category, the item record of the admin API SHALL NOT have `element`, and saving a draft item SHALL write no `element` key. A request that sends `element` in an item record SHALL be refused as any unknown field is.

#### Scenario: A weapon form has no element field

- **WHEN** the developer opens the form of a weapon
- **THEN** the form has a weapon skill field and no element field

#### Scenario: A saved weapon has no element

- **WHEN** the developer saves a weapon
- **THEN** the draft item has no `element` key
