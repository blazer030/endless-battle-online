## MODIFIED Requirements

### Requirement: Official content comes from the WOG 4.5 records

The official content files in `backend/content/` SHALL be the only source of the game's content and SHALL be edited directly; no script SHALL regenerate them from `docs/research/wog45/data/*.json`, from which they were first imported. Records that came from the original data SHALL use ids of the form `<kind>-<original id>` (`monster-1`, `item-660`, `job-6`, `skill-<id of level 1 row>`, `mission-1`, `recipe-1`, `honour-1`, `mercenary-1`). Item variants that share a name SHALL remain separate records. The ordinary monsters of places 1, 3, 7 and 13 are the exception: they SHALL be the redesigned monsters of the `central-continent-monsters` capability instead of the original records, and the original ordinary monsters of those places SHALL NOT be in the official content.

#### Scenario: A regular monster keeps its original values

- **WHEN** the official content is loaded
- **THEN** each imported monster still in the content has the hit points, attack, defence, element and drops of its original record, and can be met at level 1 in the place and sub-places of its original record

##### Example: witch

- **GIVEN** the original monster 7 魔女 with level 12, hp 257, element 風, place 2, sub-places 晶礦源地 and 地底空洞, and a drop of item 464 花之詩集 with topr 585
- **WHEN** the official content is loaded
- **THEN** monster `monster-7` is named 魔女 with hp 257, element 5 and a drop of `item-464` with topr 585, and `encounters.json` has it in place 2, sub-places 2 and 4 (晶礦源地 and 地底空洞 are sub-places 2 and 4 of 試鍊洞窟) at levels 1 to 1

#### Scenario: Item variants stay separate

- **WHEN** two original items share the name 木刀 with ids 660 and 928
- **THEN** the official content holds both `item-660` and `item-928`, each with its own original values

#### Scenario: A job keeps its original growth

- **GIVEN** the original job 6 戰士 with strength growth `"1,3"` and no parent job
- **WHEN** the official content is loaded
- **THEN** job `job-6` is a tier 1 job whose strength growth is `[2, 3]`

#### Scenario: A delivery mission keeps its original goal and reward

- **GIVEN** the original mission 1 製作漁網 that needs one 蜘蛛絲 (item 331) and rewards one 白色布料 (item 342)
- **WHEN** the official content is loaded
- **THEN** mission `mission-1` is titled 製作漁網, delivers one `item-331`, and rewards one `item-342`

#### Scenario: No import script

- **WHEN** the repository is checked out
- **THEN** there is no `scripts/import-wog45.py`, and the README files under `docs/research/` do not tell the reader to run it

#### Scenario: The central continent's ordinary monsters are not original records

- **WHEN** the official content is loaded
- **THEN** the original monster 1 史萊姆 is not in it, and place 1 sub-place 1 has `monster-1001` 香茅史萊姆 instead

### Requirement: Custom content without an original counterpart is kept

Custom content for which the original data has nothing comparable SHALL be kept with its existing id, and every kept record SHALL appear in the "kept custom content" section of `gaps.md` with its reason. This SHALL cover `inn.json`, and the areas, recommended levels and starting place in `world.json`. The 43 monsters `monster-1001` to `monster-1043` and the 11 skills `skill-1001` to `skill-1011` of the `central-continent-monsters` capability SHALL be kept custom content and SHALL appear in that section with their reason, although their ids have the form of imported ids. Other custom items, monsters and mercenaries SHALL be kept only when a current feature needs them and no original record fills the same role. All other custom content SHALL be removed. The official content SHALL NOT include a `champion.json`, and the game SHALL load without one.

#### Scenario: Inn stays unchanged

- **WHEN** the import runs
- **THEN** `inn.json` is byte-identical to before the import, and `gaps.md` lists it as kept custom content

#### Scenario: Champion content is gone

- **WHEN** the import runs and `JsonGameContent.Load` reads `backend/content`
- **THEN** no `champion.json` exists in `backend/content`, `gaps.md` does not mention `champion.json`, and loading succeeds without a `GameContentException`

#### Scenario: Custom content with an original counterpart is removed

- **GIVEN** the custom monster `wandering-puff` that is not on the kept list
- **WHEN** the import runs
- **THEN** `wandering-puff` is absent from `monsters.json`

#### Scenario: The redesigned monsters are listed as kept custom content

- **WHEN** `gaps.md` is read after this change
- **THEN** its kept custom content section lists `monster-1001` to `monster-1043` and `skill-1001` to `skill-1011` with the reason that the central continent's monsters were redesigned

### Requirement: Monster and weapon skills are imported

The import SHALL write the original skills of each imported monster that is still in the content to `monster-skills.json` with the imported skill id, level and original rate, and SHALL write each imported weapon's original skill to its `weaponSkill`. The level SHALL follow the rows of the skill's name, so a skill imported with a single level SHALL use level 1. When the skill's `Chance` is not the default `min(100, 30 + 10 × level)`, the written rate SHALL be `max(1, round(rate × Chance / 100))`, and `gaps.md` SHALL record the conversion. When a monster lists the same skill twice, only the row with the higher level SHALL be written and `gaps.md` SHALL list the other row. A monster skill row with no rate SHALL NOT be written and SHALL be listed in `gaps.md`. 假死 SHALL be imported with its default `Chance` and a `Stun` effect with the description's chance and `chanceByStat` intelligence 5.

#### Scenario: A monster's skill is imported

- **GIVEN** the original monster 7 魔女 with the skill 暗月之曲 Lv3 at rate 11
- **WHEN** the import runs
- **THEN** `monster-skills.json` has the row `monster-7`, `skill-107`, level 3, rate 11, and `gaps.md` does not list that skill

#### Scenario: A series skill uses level 1

- **GIVEN** the original monster 137 生化魔物 with the skill 魔盾-水 Lv2 at rate 11, where 魔盾-水 is imported with one level
- **WHEN** the import runs
- **THEN** `monster-skills.json` has the row `monster-137`, `skill-198`, level 1, rate 11

#### Scenario: A repeated skill keeps the higher level

- **GIVEN** the original monster 190 怒神像 with 爆氣 Lv3 at rate 17 and 爆氣 Lv1 at rate 12
- **WHEN** the import runs
- **THEN** `monster-skills.json` has 爆氣 once for `monster-190`, at level 3 with rate 17, and `gaps.md` lists 爆氣 Lv1 rate 12 under monster 190

#### Scenario: A monster skill with no rate is listed, not written

- **GIVEN** an original monster 7 魔女 whose skill 暗月之曲 Lv3 has no rate
- **WHEN** the import runs
- **THEN** `monster-skills.json` has no row for `monster-7`, and `gaps.md` lists 暗月之曲 Lv3 under monster 7 with the reason that it has no rate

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
- **THEN** every row of `monster-skills.json` for a monster with an original id comes from that monster's original rows, one row for each original row with a rate except the repeated ones, and the monsters removed from the content have no row

### Requirement: Missions, monsters and recipes use the extended rules

The import SHALL write several kill targets, pet objectives, skill conditions, NPCs, monsters without sub-places and recipe prerequisites from the original data. Every regular mission SHALL be imported except `mission-130`, whose target is a global mission monster, and except the missions the `missions` capability keeps out of the content for now (「The official missions grant no skill for now」). Every monster SHALL be imported except 261 (the monster of mission 130), 287 (a place that is not on the map) and 324 (an NPC that is not a kill target), and except `monster-473`, `monster-475`, `monster-476`, `monster-479`, `monster-480`, `monster-481`, `monster-483`, `monster-485` and `monster-490`, the mission monsters of eight of those missions, and except the missions, ordinary monsters and mission monsters that the `central-continent-monsters` capability removes. A skill condition SHALL be kept for an imported mission whose original data has one that can be used; while the `missions` capability keeps every such mission out of the content, the official content SHALL have no mission with `requiredSkill`. The original values of content already imported SHALL NOT change, apart from conditions and rewards restored by these rules, the kill targets of `mission-104`, `mission-105`, `mission-108` and `mission-340` and the daily pools, which the `central-continent-monsters` capability sets. A pet reward's `level` SHALL be a pet level from 1 to 200 rather than the original ability multiplier: the two missions that give a pet (`mission-73`, `mission-312`) SHALL keep the original species and SHALL have `rewards.pet.level` 1, and `gaps.md` SHALL list the original multipliers as not imported.

#### Scenario: Several kill targets are imported

- **GIVEN** the original mission 293 with the targets 124 ×10, 125 ×10 and 120 ×10
- **WHEN** the import runs
- **THEN** `mission-293` has the three in `kills`, in the original order

#### Scenario: A pet objective is imported

- **GIVEN** the original mission 73 asking for the pet 114
- **WHEN** the import runs
- **THEN** `mission-73` has `deliverPet` set to `monster-114`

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
- **THEN** `monster-399` is in `monsters.json` and `encounters.json` has a row for it in each of the four sub-places of place 6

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
