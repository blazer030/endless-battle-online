## MODIFIED Requirements

### Requirement: Absorbing a pet is refused in four cases

`POST /api/pets/absorb` SHALL take the absorbing pet's id and `absorbedPetIds`, the ids of the pets fed to it; an id repeated in the list SHALL count once, and a request without any absorbed id SHALL be an invalid request. The server SHALL check four cases in order (ownership, self-feeding, protected materials, maximum level) and report only the first failure: `PET_UNKNOWN` when the absorbing id or any absorbed id is not a pet of the character, `SAME_PET` when the absorbing pet is among the absorbed ones, `PET_CARRIED` when any absorbed pet is the carried one, otherwise `PET_LOCKED` when any absorbed pet is locked, and `MAX_LEVEL` when the absorbing pet is already level 150. A rejected request SHALL change nothing: no pet is removed and no experience is gained. A carried or locked pet SHALL be allowed to absorb eligible pets. On success every absorbed pet is removed, the absorbing pet gains the sum of their worths (what is left over at level 150 is discarded), and the response SHALL be the updated pet listing.

#### Scenario: A carried pet cannot be fed away

- **WHEN** a character asks its stored pet to absorb its carried pet
- **THEN** the request is rejected with `PET_CARRIED` and both pets are unchanged

#### Scenario: A level 150 pet absorbs nothing

- **WHEN** a level 150 pet is asked to absorb a level 1 pet
- **THEN** the request is rejected with `MAX_LEVEL` and the level 1 pet is still in the stable

#### Scenario: One bad pet refuses the whole feeding

- **WHEN** a character asks stored pet A to absorb stored pet B and the carried pet in one request
- **THEN** the request is rejected with `PET_CARRIED`, B is still in the stable and A has gained no experience

#### Scenario: A repeated id counts once

- **WHEN** a level 1 pet with 0 experience is asked to absorb the same level 1 Common pet listed twice
- **THEN** the absorbed pet is gone and the absorbing pet is level 2 with 0 experience

##### Example: refusals

| Absorbing pet | Absorbed pets | Reason |
| --- | --- | --- |
| not the character's | stored pet | PET_UNKNOWN |
| stored pet A | stored pet B and one that is not the character's | PET_UNKNOWN |
| stored pet A | the same pet A | SAME_PET |
| stored pet A | stored pet B and the carried pet | PET_CARRIED |
| stored pet A | locked pet B and the carried pet | PET_CARRIED |
| level 150 pet | locked stored pet B | PET_LOCKED |
| level 150 pet | unlocked stored pet B | MAX_LEVEL |

#### Scenario: A locked material prevents the entire feeding

- **WHEN** the player submits an unlocked pet B and a locked stored pet C for absorption by A
- **THEN** the response is HTTP 400 with `PET_LOCKED`, B and C remain, and A gains no experience

#### Scenario: A locked recipient can gain experience

- **WHEN** a locked level 1 pet with 0 experience absorbs one unlocked stored level 1 Common pet
- **THEN** the recipient reaches level 2 with its lock intact and the material disappears
