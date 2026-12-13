## MODIFIED Requirements

### Requirement: Missions, monsters and recipes use the extended rules

The import SHALL write several kill targets, pet objectives, skill conditions, NPCs, monsters without sub-places and recipe prerequisites from the original data. Every regular mission SHALL be imported except `mission-130`, whose target is a global mission monster, and except the missions the `missions` capability keeps out of the content for now (「The official missions grant no skill for now」). Every monster SHALL be imported except 261 (the monster of mission 130), 287 (a place that is not on the map) and 324 (an NPC that is not a kill target), and except `monster-473` and `monster-475`, the mission monsters of two of those missions. The original values of content already imported SHALL NOT change, apart from conditions and rewards restored by these rules.

#### Scenario: Several kill targets are imported

- **GIVEN** the original mission 29 with the targets 111 ×3 and 112 ×3
- **WHEN** the import runs
- **THEN** `mission-29` has both in `kills`, in the original order

#### Scenario: A pet objective is imported

- **GIVEN** the original mission 16 asking for the pet 1
- **WHEN** the import runs
- **THEN** `mission-16` has `deliverPet` set to `monster-1`

#### Scenario: A skill condition is imported

- **GIVEN** the original mission 334 requiring the skill row that is level 2 of 葬心
- **WHEN** the import runs
- **THEN** `mission-334` has `requiredSkill` with `skill-384` and level 2

#### Scenario: A skill condition that cannot be used is listed

- **GIVEN** the original mission 325 requiring 戰意驅使, which was not imported
- **WHEN** the import runs
- **THEN** `mission-325` has no `requiredSkill`, and `gaps.md` lists that field under mission 325

#### Scenario: An NPC is imported with a cleaned message

- **GIVEN** the original monster 265 倫魯 with level 0, and a message containing the literal text `rn` where line breaks were
- **WHEN** the import runs
- **THEN** `monster-265` has `npc` true and `missionId` `mission-133`, and `npcMessage` has a single space in place of each run of `rn`

#### Scenario: Monsters without sub-places are imported

- **GIVEN** the original monster 399 in place 6 with no sub-places
- **WHEN** the import runs
- **THEN** `monster-399` is in `monsters.json` with empty `subPlaces`

#### Scenario: A mission monster that is not a target is imported

- **GIVEN** the original monster 434 belonging to mission 267, which targets monster 438
- **WHEN** the import runs
- **THEN** `monster-434` is in `monsters.json` with `missionId` `mission-267`

#### Scenario: A recipe prerequisite is imported

- **GIVEN** the original recipe 174 requiring mission 317
- **WHEN** the import runs
- **THEN** `recipe-174` has `requiredMissionId` set to `mission-317`, and `gaps.md` has no row for recipe 174

#### Scenario: A pet reward above the old limit is imported

- **GIVEN** the original mission 312 with the pet reward 417 at level 530
- **WHEN** the import runs and the content loads
- **THEN** `mission-312` has that pet reward, and loading succeeds
