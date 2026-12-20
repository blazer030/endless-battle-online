## MODIFIED Requirements

### Requirement: Missions, monsters and recipes use the extended rules

The import SHALL write several kill targets, pet objectives, skill conditions, NPCs, monsters without sub-places and recipe prerequisites from the original data. Every regular mission SHALL be imported except `mission-130`, whose target is a global mission monster, and except the missions the `missions` capability keeps out of the content for now (「The official missions grant no skill for now」). Every monster SHALL be imported except 261 (the monster of mission 130), 287 (a place that is not on the map) and 324 (an NPC that is not a kill target), and except `monster-473`, `monster-475`, `monster-476`, `monster-479`, `monster-480`, `monster-481`, `monster-483`, `monster-485` and `monster-490`, the mission monsters of eight of those missions. A skill condition SHALL be kept for an imported mission whose original data has one that can be used; while the `missions` capability keeps every such mission out of the content, the official content SHALL have no mission with `requiredSkill`. The original values of content already imported SHALL NOT change, apart from conditions and rewards restored by these rules. A pet reward's `level` SHALL be a pet level from 1 to 200 rather than the original ability multiplier: the four missions that give a pet (`mission-73`, `mission-168`, `mission-265`, `mission-312`) SHALL keep the original species and SHALL have `rewards.pet.level` 1, and `gaps.md` SHALL list the original multipliers as not imported.

#### Scenario: Several kill targets are imported

- **GIVEN** the original mission 29 with the targets 111 ×3 and 112 ×3
- **WHEN** the import runs
- **THEN** `mission-29` has both in `kills`, in the original order

#### Scenario: A pet objective is imported

- **GIVEN** the original mission 16 asking for the pet 1
- **WHEN** the import runs
- **THEN** `mission-16` has `deliverPet` set to `monster-1`

#### Scenario: No official mission has a skill condition for now

- **GIVEN** the four original missions with a usable skill condition, `mission-328`, `mission-331`, `mission-334` and `mission-337`, are all kept out of the content by the `missions` capability
- **WHEN** `JsonGameContent.Load` reads `backend/content`
- **THEN** no mission has `requiredSkill`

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

#### Scenario: A pet reward keeps its species and takes a pet level

- **GIVEN** the original mission 312 with the pet reward 417 at the multiplier 530
- **WHEN** the import runs and the content loads
- **THEN** `mission-312` has the pet reward `monster-417` with `level` 1, loading succeeds, and `gaps.md` lists the multiplier 530 under mission 312

#### Scenario: A pet reward level above 200 is refused

- **WHEN** content is loaded with a mission whose `rewards.pet.level` is 530
- **THEN** loading fails with a `GameContentException` naming that mission

#### Scenario: The 忙碌的一天 missions and their monster are left out

- **WHEN** `JsonGameContent.Load` reads `backend/content` after the import
- **THEN** the content has no `mission-331`, `mission-332` or `mission-333` and no `monster-483`, and it still has `monster-482`, the kill target of the removed `mission-332`, which belongs to no mission

#### Scenario: The 希望之歌．狂氣之舞 missions and their monster are left out

- **WHEN** `JsonGameContent.Load` reads `backend/content` after the import
- **THEN** the content has no `mission-334`, `mission-335` or `mission-336` and no `monster-485`, and it still has `monster-183` and `monster-484`, which belong to no mission

#### Scenario: The 時光之流，真理之鑰 missions and their monsters are left out

- **WHEN** `JsonGameContent.Load` reads `backend/content` after the import
- **THEN** the content has no `mission-328`, `mission-329` or `mission-330` and no `monster-479`, `monster-480` or `monster-481`, `encounters.json` and `monster-skills.json` have no row for those three monsters, and the content still has `monster-163`, the kill target of the removed `mission-328`, which belongs to no mission

#### Scenario: The 輝煌都市傳說 missions and their monster are left out

- **WHEN** `JsonGameContent.Load` reads `backend/content` after the import
- **THEN** the content has no `mission-337`, `mission-338` or `mission-339` and no `monster-490`, `encounters.json` and `monster-skills.json` have no row for that monster, and the content still has `monster-194` and `monster-484`, the kill targets of the removed `mission-337` and `mission-338`, which belong to no mission
