## MODIFIED Requirements

### Requirement: The monster form edits experience

The monster form SHALL have a number input labelled 經驗 that accepts numbers of 0 or more with at most one decimal place, shows the monster's current `experience` when editing, and is required when creating a monster. Saving SHALL send the value as the record's `experience`.

#### Scenario: Changing a monster's experience

- **WHEN** the admin opens a monster whose `experience` is 13, changes 經驗 to 20 and saves
- **THEN** the saved record has `experience` 20

#### Scenario: Experience is required for a new monster

- **WHEN** the admin creates a monster and leaves 經驗 empty
- **THEN** the form shows that the field is required and nothing is saved

