## MODIFIED Requirements

### Requirement: Missions, monsters and recipes use the extended rules

The import SHALL write several kill targets, pet objectives, skill conditions, NPCs, monsters without sub-places and recipe prerequisites from the original data. Every regular mission SHALL be imported except `mission-130`, whose target is a global mission monster, and except the missions the `missions` capability keeps out of the content for now (「The official missions grant no skill for now」). Every monster SHALL be imported except 261 (the monster of mission 130), 287 (a place that is not on the map) and 324 (an NPC that is not a kill target), and except `monster-473`, `monster-475` and `monster-476`, the mission monsters of three of those missions. The original values of content already imported SHALL NOT change, apart from conditions and rewards restored by these rules.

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

---

### Requirement: Monster and weapon skills are imported

The import SHALL write each imported monster's original skills to `monster-skills.json` with the imported skill id, level and original rate, and SHALL write each imported weapon's original skill to its `weaponSkill`. The level SHALL follow the rows of the skill's name, so a skill imported with a single level SHALL use level 1. When the skill's `Chance` is not the default `min(100, 30 + 10 × level)`, the written rate SHALL be `max(1, round(rate × Chance / 100))`, and `gaps.md` SHALL record the conversion. When a monster lists the same skill twice, only the row with the higher level SHALL be written and `gaps.md` SHALL list the other row. A monster skill row with no rate SHALL NOT be written and SHALL be listed in `gaps.md`. 假死 SHALL be imported with its default `Chance` and a `Stun` effect with the description's chance and `chanceByStat` intelligence 5.

#### Scenario: A monster's skill is imported

- **GIVEN** the original monster 1 史萊姆 with the skill 爆氣 Lv2 at rate 10
- **WHEN** the import runs
- **THEN** `monster-skills.json` has the row `monster-1`, `skill-1`, level 2, rate 10, and `gaps.md` does not list that skill

#### Scenario: A series skill uses level 1

- **GIVEN** the original monster 88 with the skill 魔盾-水 Lv2 at rate 10, where 魔盾-水 is imported with one level
- **WHEN** the import runs
- **THEN** `monster-skills.json` has that skill at level 1 with rate 10

#### Scenario: A repeated skill keeps the higher level

- **GIVEN** the original monster 139 盜墓者 with 急影 Lv2 at rate 16 and 急影 Lv1 at rate 19
- **WHEN** the import runs
- **THEN** `monster-skills.json` has 急影 once for `monster-139`, at level 2 with rate 16, and `gaps.md` lists 急影 Lv1 rate 19 under monster 139

#### Scenario: A monster skill with no rate is listed, not written

- **GIVEN** the original monster 1 史萊姆 whose skill 爆氣 Lv2 has no rate
- **WHEN** the import runs
- **THEN** `monster-skills.json` has no row for `monster-1`, and `gaps.md` lists 爆氣 Lv2 under monster 1 with the reason that it has no rate

#### Scenario: A weapon's skill is imported

- **GIVEN** the original item 1823 爆氣火斧 with skill 2, which is 爆氣 Lv2, at rate 12
- **WHEN** the import runs
- **THEN** `item-1823` has weapon skill `skill-1`, level 2, rate 12, and `gaps.md` does not list that item's skill

#### Scenario: A description chance is multiplied into the rate

- **GIVEN** the original item 1828 神經系毒氣 with 鋒針陷阱 level 2, whose `Chance` is 18, at rate 12
- **WHEN** the import runs
- **THEN** `item-1828` has rate 2, and `gaps.md` records the conversion from rate 12 and `Chance` 18

#### Scenario: 假死 is imported

- **WHEN** the import runs
- **THEN** `skills.json` has 假死 with 7 levels, level 1 has `Chance` 40, 9 SP cost and a `Stun` effect with chance 2, `chanceByStat` intelligence 5 and 1 round, no job teaches it while the monsters that list it keep it, and `gaps.md` no longer lists 假死 as not imported

#### Scenario: Every imported monster's skills are written

- **WHEN** `JsonGameContent.Load` reads `backend/content` after the import
- **THEN** `monster-skills.json` has 568 rows, one for each of the 576 original rows on imported monsters except the 8 repeated ones
