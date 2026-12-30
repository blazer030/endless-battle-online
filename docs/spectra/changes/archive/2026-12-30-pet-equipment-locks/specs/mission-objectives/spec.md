## MODIFIED Requirements

### Requirement: A regular mission can ask for a pet

A regular mission SHALL be able to name a pet in `deliverPet`. Completing it SHALL require an unlocked carried pet of that species, and that pet SHALL be removed on completion, the same as a daily pet mission. If no matching pet is carried, completion SHALL fail with `PET_MISSING`. A matching locked carried pet SHALL instead cause `PET_LOCKED`. Both failures SHALL change nothing.

A regular mission SHALL have at least one of `kills`, `deliver` or `deliverPet`. A pet species SHALL NOT be an NPC, and a mission monster SHALL only be named by its own mission.

#### Scenario: Handing in the carried pet

- **GIVEN** `mission-73` asks for `monster-114`, and the player carries an unlocked pet of that species
- **WHEN** the player completes the mission
- **THEN** the carried pet is removed and the reward is given

#### Scenario: A pet in the stable does not count

- **GIVEN** `mission-73` asks for `monster-114`, and the player's only pet of that species is not carried
- **WHEN** the player completes the mission
- **THEN** the request fails with `PET_MISSING`, and the pet and the mission record are unchanged

#### Scenario: Another mission's monster is rejected

- **WHEN** content names a pet whose `missionId` points to a different mission
- **THEN** loading the content throws a `GameContentException`

#### Scenario: A stored sibling is not a substitute

- **WHEN** a character attempts delivery with a locked matching carried pet and a matching unlocked stored pet
- **THEN** completion fails with `PET_LOCKED` and neither pet is removed
