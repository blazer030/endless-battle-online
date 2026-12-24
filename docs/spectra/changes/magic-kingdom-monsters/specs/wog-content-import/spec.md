## MODIFIED Requirements

### Requirement: Official content comes from the WOG 4.5 records

The official content files in `backend/content/` SHALL be the only source of the game's content and SHALL be edited directly; no script SHALL regenerate them from `docs/research/wog45/data/*.json`, from which they were first imported. Records that came from the original data SHALL use ids of the form `<kind>-<original id>` (`monster-1`, `item-660`, `job-6`, `skill-<id of level 1 row>`, `mission-1`, `recipe-1`, `honour-1`, `mercenary-1`). Item variants that share a name SHALL remain separate records. The ordinary monsters of places 1, 3, 7 and 13 are the exception: they SHALL be the redesigned monsters of the `central-continent-monsters` capability instead of the original records, and the original ordinary monsters of those places SHALL NOT be in the official content. The same SHALL hold for places 2, 8, 12 and 15 and the redesigned monsters of the `magic-kingdom-monsters` capability, and the original global monster 192 不死小白 SHALL NOT be in the official content. The drops of an imported monster SHALL be the drops of its original record that are not equipment (capability `equipment-drops`).

#### Scenario: A regular monster keeps its original values

- **WHEN** the official content is loaded
- **THEN** each imported monster still in the content has the hit points, attack, defence and element of its original record and those of its original drops that are not equipment, and can be met at level 1 in the place and sub-places of its original record

##### Example: corrosion dragon

- **GIVEN** the original monster 10 腐蝕龍 with level 32, hp 1647, element 水, place 4, sub-place 密林古城, a drop of item 475 炎之詩集 with topr 621 and four drops of weapons
- **WHEN** the official content is loaded
- **THEN** monster `monster-10` is named 腐蝕龍 with hp 1647, element 2 and the single drop of `item-475` with topr 621, and `encounters.json` has it in place 4, sub-place 2 (密林古城 is sub-place 2 of 迷霧森林) at levels 1 to 1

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

#### Scenario: The magic kingdom's ordinary monsters and the global monster are not original records

- **WHEN** the official content is loaded
- **THEN** the original monsters 7 魔女 and 192 不死小白 are not in it, and place 2 sub-place 1 has `monster-1044` 燈影蝙蝠 instead

### Requirement: Custom content without an original counterpart is kept

Custom content for which the original data has nothing comparable SHALL be kept with its existing id, and every kept record SHALL appear in the "kept custom content" section of `gaps.md` with its reason. This SHALL cover `inn.json`, and the areas, recommended levels and starting place in `world.json`. The 43 monsters `monster-1001` to `monster-1043` and the 11 skills `skill-1001` to `skill-1011` of the `central-continent-monsters` capability SHALL be kept custom content and SHALL appear in that section with their reason, although their ids have the form of imported ids. The same SHALL hold for the 40 monsters `monster-1044` to `monster-1083` and the 19 skills `skill-1012` to `skill-1030` of the `magic-kingdom-monsters` capability. Other custom items, monsters and mercenaries SHALL be kept only when a current feature needs them and no original record fills the same role. All other custom content SHALL be removed. The official content SHALL NOT include a `champion.json`, and the game SHALL load without one.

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

#### Scenario: The magic kingdom monsters are listed as kept custom content

- **WHEN** `gaps.md` is read after the `magic-kingdom-monsters` change
- **THEN** its kept custom content section lists `monster-1044` to `monster-1083` and `skill-1012` to `skill-1030` with the reason that the magic kingdom's monsters were redesigned

### Requirement: Monster and weapon skills are imported

The import SHALL write the original skills of each imported monster that is still in the content to `monster-skills.json` with the imported skill id, level and original rate, and SHALL write each imported weapon's original skill to its `weaponSkill`. The level SHALL follow the rows of the skill's name, so a skill imported with a single level SHALL use level 1. When the skill's `Chance` is not the default `min(100, 30 + 10 × level)`, the written rate SHALL be `max(1, round(rate × Chance / 100))`, and `gaps.md` SHALL record the conversion. When a monster lists the same skill twice, only the row with the higher level SHALL be written and `gaps.md` SHALL list the other row. A monster skill row with no rate SHALL NOT be written and SHALL be listed in `gaps.md`. 假死 SHALL be imported with its default `Chance` and a `Stun` effect with the description's chance and `chanceByStat` intelligence 5.

#### Scenario: A monster's skill is imported

- **GIVEN** the original monster 10 腐蝕龍 with the skill 要害狙擊 Lv2 at rate 8
- **WHEN** the import runs
- **THEN** `monster-skills.json` has the row `monster-10`, `skill-88`, level 2, rate 8, and `gaps.md` does not list that skill

#### Scenario: A series skill uses level 1

- **GIVEN** the original monster 137 生化魔物 with the skill 魔盾-水 Lv2 at rate 11, where 魔盾-水 is imported with one level
- **WHEN** the import runs
- **THEN** `monster-skills.json` has the row `monster-137`, `skill-198`, level 1, rate 11

#### Scenario: A repeated skill keeps the higher level

- **GIVEN** the original monster 190 怒神像 with 爆氣 Lv3 at rate 17 and 爆氣 Lv1 at rate 12
- **WHEN** the import runs
- **THEN** `monster-skills.json` has 爆氣 once for `monster-190`, at level 3 with rate 17, and `gaps.md` lists 爆氣 Lv1 rate 12 under monster 190

#### Scenario: A monster skill with no rate is listed, not written

- **GIVEN** an original monster 10 腐蝕龍 whose skill 要害狙擊 Lv2 has no rate
- **WHEN** the import runs
- **THEN** `monster-skills.json` has no row for `monster-10`, and `gaps.md` lists 要害狙擊 Lv2 under monster 10 with the reason that it has no rate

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

The import SHALL write several kill targets, pet objectives, skill conditions, NPCs, monsters without sub-places and recipe prerequisites from the original data. Every regular mission SHALL be imported except `mission-130`, whose target is a global mission monster, and except the missions the `missions` capability keeps out of the content for now (「The official missions grant no skill for now」). Every monster SHALL be imported except 261 (the monster of mission 130), 287 (a place that is not on the map) and 324 (an NPC that is not a kill target), and except `monster-473`, `monster-475`, `monster-476`, `monster-479`, `monster-480`, `monster-481`, `monster-483`, `monster-485` and `monster-490`, the mission monsters of eight of those missions, and except the missions, ordinary monsters and mission monsters that the `central-continent-monsters` and `magic-kingdom-monsters` capabilities remove. Every recipe SHALL be imported except `recipe-174` to `recipe-196`, the 23 recipes with a mission prerequisite, which the `magic-kingdom-monsters` capability removes with the missions they require. A skill condition SHALL be kept for an imported mission whose original data has one that can be used; while the `missions` capability keeps every such mission out of the content, the official content SHALL have no mission with `requiredSkill`. The original values of content already imported SHALL NOT change, apart from conditions and rewards restored by these rules, the kill targets of `mission-104`, `mission-105`, `mission-108` and `mission-340` and the daily pools, which the `central-continent-monsters` capability sets, the kill targets of `mission-106`, `mission-107`, `mission-292` and `mission-293`, the pet that `mission-292` asks for and the daily pools, which the `magic-kingdom-monsters` capability sets, and the equipment drops that the `equipment-drops` capability removes. A pet reward's `level` SHALL be a pet level from 1 to 200 rather than the original ability multiplier: a mission that gives a pet SHALL keep the original species and SHALL have `rewards.pet.level` 1, and `gaps.md` SHALL list the original multipliers as not imported. The official content has no mission with a pet reward and no recipe with a mission prerequisite while the missions removed by the `magic-kingdom-monsters` capability, among them `mission-73` and `mission-312`, stay out of it.

#### Scenario: Several kill targets are imported

- **GIVEN** the original mission 202 with the targets 299 ×7 and 304 ×8
- **WHEN** the import runs
- **THEN** `mission-202` has the two in `kills`, in the original order

#### Scenario: A pet objective is imported

- **GIVEN** the original mission 85 asking for the pet 206
- **WHEN** the import runs
- **THEN** `mission-85` has `deliverPet` set to `monster-206`

#### Scenario: No official mission has a skill condition for now

- **GIVEN** the four original missions with a usable skill condition, `mission-328`, `mission-331`, `mission-334` and `mission-337`, are all kept out of the content by the `missions` capability
- **WHEN** `JsonGameContent.Load` reads `backend/content`
- **THEN** no mission has `requiredSkill`

#### Scenario: A skill condition that cannot be used is listed

- **GIVEN** the original mission 325 requiring 戰意驅使, which was not imported
- **WHEN** the import runs
- **THEN** `gaps.md` lists that field under mission 325, and no mission of the content has `requiredSkill`; `mission-325` itself is out of the content with the missions the `magic-kingdom-monsters` capability removes

#### Scenario: An NPC is imported with a cleaned message

- **GIVEN** the original monster 268 瑪琳 with level 0, and a message containing the literal text `rn` where line breaks were
- **WHEN** the import runs
- **THEN** `monster-268` has `npc` true and `missionId` `mission-135`, and `npcMessage` has a single space in place of each run of `rn`

#### Scenario: Monsters without sub-places are imported

- **GIVEN** the original monster 399 in place 6 with no sub-places
- **WHEN** the import runs
- **THEN** `monster-399` is in `monsters.json` and `encounters.json` has a row for it in each of the four sub-places of place 6

#### Scenario: A mission monster that is not a target is imported

- **GIVEN** the original monster 434 belonging to mission 267, which targets monster 438
- **WHEN** the import runs
- **THEN** the import writes `monster-434` with `missionId` `mission-267`; the official content has neither, because `mission-267` is out of the content with the missions the `magic-kingdom-monsters` capability removes

#### Scenario: No official recipe has a mission prerequisite for now

- **GIVEN** the 23 original recipes with a mission prerequisite, 174 to 196, which require mission 313 or mission 317
- **WHEN** `JsonGameContent.Load` reads `backend/content`
- **THEN** the content has none of `recipe-174` to `recipe-196` and no recipe has `requiredMissionId`

#### Scenario: No official mission gives a pet for now

- **GIVEN** the original missions 73 and 312, the last two with a pet reward, are removed by the `magic-kingdom-monsters` capability
- **WHEN** `JsonGameContent.Load` reads `backend/content`
- **THEN** no mission has `rewards.pet`, loading succeeds, and `gaps.md` still lists the multiplier 530 under mission 312

#### Scenario: A pet reward level above 200 is refused

- **WHEN** content is loaded with a mission whose `rewards.pet.level` is 530
- **THEN** loading fails with a `GameContentException` naming that mission

#### Scenario: The 忙碌的一天 missions and their monster are left out

- **WHEN** `JsonGameContent.Load` reads `backend/content` after the import
- **THEN** the content has no `mission-331`, `mission-332` or `mission-333` and no `monster-483`; `monster-482`, the kill target of the removed `mission-332`, was an ordinary monster of place 12 and left the content with the `magic-kingdom-monsters` capability

#### Scenario: The 希望之歌．狂氣之舞 missions and their monster are left out

- **WHEN** `JsonGameContent.Load` reads `backend/content` after the import
- **THEN** the content has no `mission-334`, `mission-335` or `mission-336` and no `monster-485`; `monster-183` and `monster-484`, ordinary monsters of place 12, left the content with the `magic-kingdom-monsters` capability

#### Scenario: The 時光之流，真理之鑰 missions and their monsters are left out

- **WHEN** `JsonGameContent.Load` reads `backend/content` after the import
- **THEN** the content has no `mission-328`, `mission-329` or `mission-330` and no `monster-479`, `monster-480` or `monster-481`, `encounters.json` and `monster-skills.json` have no row for those three monsters, and `monster-163`, the kill target of the removed `mission-328` and an ordinary monster of place 12, left the content with the `magic-kingdom-monsters` capability

#### Scenario: The 輝煌都市傳說 missions and their monster are left out

- **WHEN** `JsonGameContent.Load` reads `backend/content` after the import
- **THEN** the content has no `mission-337`, `mission-338` or `mission-339` and no `monster-490`, `encounters.json` and `monster-skills.json` have no row for that monster, and `monster-194` and `monster-484`, the kill targets of the removed `mission-337` and `mission-338` and ordinary monsters of place 12, left the content with the `magic-kingdom-monsters` capability

### Requirement: Data the rules cannot use is listed

Original data that the current rules cannot use SHALL be left out of the content files and listed in `docs/research/wog45/gaps.md` with its original id, name and reason. This SHALL cover:

- unsupported fields;
- records the current content validation would reject;
- skills the effect catalogue cannot express;
- references removed because their target was left out.

A monster's special attack name SHALL be left out of the content files and SHALL NOT be listed per monster, because it was decided not to be used rather than waiting for a rule; `gaps.md` SHALL state this decision once in the monster mapping notes.

The official content SHALL load without errors after every import.

#### Scenario: An NPC that is not a kill target is listed, not imported

- **GIVEN** the original monster 324 錫得里克, an NPC that no mission targets
- **WHEN** the import runs
- **THEN** that monster is absent from `monsters.json`, and `gaps.md` lists its id and name with the reason that an NPC must be a kill target of its mission

#### Scenario: Unsupported monster fields are listed

- **GIVEN** the original monster 426 魔王史萊姆 with a drop of the item 2277 that was not imported
- **WHEN** the import runs
- **THEN** `monster-426` is imported without that drop, and `gaps.md` lists the drop under monster 426

#### Scenario: A weapon with a skill that was not imported is listed

- **GIVEN** the original item 1834 翼龍獸矛 with the pet skill 戰意驅使 at rate 10
- **WHEN** the import runs
- **THEN** `item-1834` has no weapon skill, and `gaps.md` lists that field under item 1834

#### Scenario: A monster with only a special attack is not listed

- **GIVEN** the original monster 13 白蛇龍 with the special attack 白龍巨浪 and no skills
- **WHEN** the import runs
- **THEN** `gaps.md` has no row for monster 13 in its list of fields that were not moved

#### Scenario: A reference to an excluded record is removed and listed

- **WHEN** a mission rewards an item that was excluded from the import
- **THEN** that reward is absent from the mission, and `gaps.md` records the removal and names the excluded item

#### Scenario: The prerequisite of mission 131 is removed and listed

- **GIVEN** the original mission 131 requiring mission 130, which is not imported
- **WHEN** the import runs
- **THEN** `gaps.md` lists that field under mission 131, and no mission of the content has `mission-130` as its `prerequisiteId`; `mission-131` itself is out of the content with the missions the `magic-kingdom-monsters` capability removes

#### Scenario: A skill reward above level 1 is listed

- **GIVEN** the original mission 240 rewarding level 6 of 無我
- **WHEN** the import runs
- **THEN** `gaps.md` lists that field under mission 240; `mission-240` itself is out of the content with the missions the `magic-kingdom-monsters` capability removes

#### Scenario: Official content loads

- **WHEN** `JsonGameContent.Load` reads `backend/content` after the import
- **THEN** loading succeeds without a `GameContentException`

### Requirement: Capture content is left out and region eggs are kept custom content

The official content SHALL NOT hold the original capture items `item-258` 捕捉器, `item-1837` 強力捕捉器 and `item-2236` 魔法捕捉器, the exchange `honour-135`, the mission `mission-341` 新人入門2, or the mission `mission-268` 捕捉行動 with its mission monster `monster-435` 龍人逃犯 and that monster's encounter rows, because the game has no capture; `mission-269` 破局的契機, whose prerequisite became `mission-267` when `mission-268` was left out, is itself out of the official content with the missions the `magic-kingdom-monsters` capability removes; `gaps.md` SHALL list them as original records that are not imported, with that reason. The custom item `pet-egg` and the custom exchange `honour-pet-egg` SHALL be removed from the official content and from the "kept custom content" section of `gaps.md`. The 21 region eggs `region-egg-1` to `region-egg-21` SHALL be kept custom content and SHALL appear in that section with their reason. The mission `mission-223` SHALL be titled `[每日]寵物徵集任務`; every other mission SHALL keep its original title and description.

#### Scenario: Capture records are absent

- **WHEN** the official content is loaded
- **THEN** it has no item `item-258`, `item-1837`, `item-2236` or `pet-egg`, no exchange `honour-135` or `honour-pet-egg`, no mission `mission-341` or `mission-268`, and no monster `monster-435`, and no remaining record refers to any of them

#### Scenario: The first tutorial mission stays

- **WHEN** the official content is loaded
- **THEN** `mission-340` 新人入門1 is present and no mission has `mission-341` as its prerequisite, and the content has no `mission-267` and no `mission-269`

#### Scenario: gaps.md records the change

- **WHEN** `docs/research/wog45/gaps.md` is read
- **THEN** its kept custom content section lists the region eggs and does not list `pet-egg` or `honour-pet-egg`, and the capture items, `honour-135`, `mission-341`, `mission-268` and `monster-435` are listed as not imported
