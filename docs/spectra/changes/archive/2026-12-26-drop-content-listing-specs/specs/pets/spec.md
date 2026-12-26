## ADDED Requirements

### Requirement: Pets of a species that is no longer in the content stay listed

A saved pet whose species is no longer in the content SHALL stay in the database. The pet overview SHALL list it without stats and with an entry chance of 0 and SHALL NOT fail, and an adventure SHALL treat a carried pet of such a species as no pet, as it already does.

#### Scenario: The pet overview with a removed species

- **GIVEN** a character with a carried pet whose species id is not in the content
- **WHEN** the pet overview is requested
- **THEN** the request succeeds and that pet is listed with null stats
