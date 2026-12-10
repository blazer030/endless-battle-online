## ADDED Requirements

### Requirement: Monster records carry experience

A monster record SHALL carry a required `experience` field, a non-negative integer, read from and written to the content file under that name. Saving a monster record without `experience` or with a negative value SHALL be rejected with an error whose `field` is `experience`.

#### Scenario: Reading and saving a monster keeps its experience

- **WHEN** the admin reads a monster record whose content has `"experience": 13` and saves it unchanged
- **THEN** the draft file still has `"experience": 13` for that monster and no other field changes

#### Scenario: A negative experience is rejected

- **WHEN** the admin saves a monster record with `experience` −1
- **THEN** the save is rejected with an error whose `field` is `experience`, and the draft is unchanged
