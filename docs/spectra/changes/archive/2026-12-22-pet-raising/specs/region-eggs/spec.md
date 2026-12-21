## MODIFIED Requirements

### Requirement: A full stable refuses hatching

Using a region egg while the character already has the maximum number of pets SHALL be refused with HTTP 400 and `PETS_FULL`, SHALL consume no egg and SHALL use no random roll.

#### Scenario: A full stable

- **WHEN** a character with 10 pets uses a region egg
- **THEN** the response is 400 with `PETS_FULL`, the egg count is unchanged and the character still has 10 pets
