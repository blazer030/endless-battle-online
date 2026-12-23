## MODIFIED Requirements

### Requirement: A mission can have several kill targets

A regular mission SHALL list its kill targets in `kills`, and each target SHALL count separately. A win SHALL add 1 to the matching target of every open mission, and a target that is already full SHALL NOT count further. A mission's kill objective SHALL be met only when every target is full. A daily mission SHALL resolve to a single kill target as before.

Content validation SHALL reject a mission whose targets repeat a monster, whose target is outside the mission's place, or whose target is the mission monster of another mission.

#### Scenario: Targets count separately

- **WHEN** the player wins against one target of a mission with two targets
- **THEN** only that target's progress increases

##### Example: Mission 293

- **GIVEN** `mission-293` needs 10 `monster-124`, 10 `monster-125` and 10 `monster-120`, with progress 10, 8 and 10
- **WHEN** the player beats `monster-124` and then `monster-125`
- **THEN** the progress is 10, 9 and 10, and the mission cannot be completed yet

#### Scenario: The objective is met when every target is full

- **GIVEN** `mission-293` with progress 10, 9 and 10
- **WHEN** the player beats `monster-125`
- **THEN** the progress is 10, 10 and 10, and the mission progress event has `Completed` true

#### Scenario: Progress saved before this change is kept

- **GIVEN** a mission record with the single progress value 2 from before the migration
- **WHEN** the migration runs and the mission is read
- **THEN** the first target's progress is 2, and any target beyond the saved values has progress 0

#### Scenario: Invalid targets are rejected

- **WHEN** content lists the same monster twice in `kills`, or a target outside the mission's place
- **THEN** loading the content throws a `GameContentException`

### Requirement: A regular mission can ask for a pet

A regular mission SHALL be able to name a pet in `deliverPet`. Completing it SHALL require a carried pet of that species, and that pet SHALL be removed on completion, the same as a daily pet mission. Without such a carried pet, completion SHALL fail with `PET_MISSING` and nothing SHALL change.

A regular mission SHALL have at least one of `kills`, `deliver` or `deliverPet`. A pet species SHALL NOT be an NPC, and a mission monster SHALL only be named by its own mission.

#### Scenario: Handing in the carried pet

- **GIVEN** `mission-73` asks for `monster-114`, and the player carries a pet of that species
- **WHEN** the player completes the mission
- **THEN** the carried pet is removed and the reward is given

#### Scenario: A pet in the stable does not count

- **GIVEN** `mission-73` asks for `monster-114`, and the player's only pet of that species is not carried
- **WHEN** the player completes the mission
- **THEN** the request fails with `PET_MISSING`, and the pet and the mission record are unchanged

#### Scenario: Another mission's monster is rejected

- **WHEN** content names a pet whose `missionId` points to a different mission
- **THEN** loading the content throws a `GameContentException`
