## ADDED Requirements

### Requirement: Hatching reports the pet

The response of a successful `POST /api/inventory/use` SHALL carry `hatchedPet`: null unless the item used was a region egg, and otherwise the pet that hatched, with `monsterId`, `name`, `level` and `personality` exactly as the pet was stored, and `rarity`, the rarity of its species. The response SHALL NOT carry `petName`; `hatchedPet.name` replaces it. The fields SHALL be read from the pet the use created, in the Application layer; the endpoint SHALL only map them.

#### Scenario: An egg reports what hatched

- **GIVEN** a region egg whose place has only the Uncommon monster 草原狼 (`monster-3`) at levels 4 to 4
- **WHEN** the player uses the egg
- **THEN** the response's `hatchedPet` has `monsterId` `monster-3`, `name` 草原狼, `level` 4, `rarity` `Uncommon` and the personality stored for the new pet, and the response has no `petName`

#### Scenario: Other items report no pet

- **WHEN** the player uses an experience capsule
- **THEN** the response's `hatchedPet` is null
