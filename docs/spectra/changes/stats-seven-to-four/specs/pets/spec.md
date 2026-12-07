## MODIFIED Requirements

### Requirement: Pet listing

`GET /api/pets` SHALL return the character's pets with id, monster id, species name, name, personality, attack, magic, defense, spirit, satiety, intimacy, whether carried, age, the time from which the pet can be fed again, and the estimated activation percent against a monster whose spirit equals the owner's spirit (at most 35); it SHALL also return the maximum of 3 pets and the fruit menu. A pet's age SHALL be the time since it was born divided by 864,000 seconds (ten days per year), rounded like PHP.

#### Scenario: Listing a pet

- **WHEN** a character with one pet born 20 days ago requests its pets
- **THEN** the response lists that pet with age 2, the maximum 3 and eight fruits
