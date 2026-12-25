# wog-content-import Specification

## Purpose

Generate the official game content from the recovered WOG 4.5 data, list the original data the current rules cannot use, and keep custom content only where the original has nothing comparable.

## Requirements

### Requirement: Official content comes from the WOG 4.5 records

The official content files in `backend/content/` SHALL be the only source of the game's content and SHALL be edited directly; no script SHALL regenerate them from `docs/research/wog45/data/*.json`, from which they were first imported. Records that came from the original data SHALL use ids of the form `<kind>-<original id>` (`monster-1`, `item-660`, `job-6`, `skill-<id of level 1 row>`, `recipe-1`, `honour-1`, `mercenary-1`). Item variants that share a name SHALL remain separate records. The ordinary monsters of places 1, 3, 7 and 13 are the exception: they SHALL be the redesigned monsters of the `central-continent-monsters` capability instead of the original records, and the original ordinary monsters of those places SHALL NOT be in the official content. The same SHALL hold for places 2, 8, 12 and 15 and the redesigned monsters of the `magic-kingdom-monsters` capability, and the original global monster 192 不死小白 SHALL NOT be in the official content. The same SHALL hold for places 4, 11, 16 and 9 and the redesigned monsters of the `wild-frontier-monsters` capability, and for places 10, 5, 6, 14 and 21 and the redesigned monsters of the `doom-kingdom-monsters` capability. The original missions, regular and daily, the monsters that belong to a mission, the NPCs and the recipes with a mission prerequisite SHALL NOT be in the official content either (capability `magic-kingdom-monsters`, 「The official content has no mission」). The drops of an imported monster SHALL be the drops of its original record that are not equipment (capability `equipment-drops`).

#### Scenario: A regular monster keeps its original values

- **WHEN** the official content is loaded
- **THEN** each imported monster still in the content has the hit points, attack, defence and element of its original record and those of its original drops that are not equipment, and can be met at level 1 in the place and sub-places of its original record

##### Example: giant snail

- **GIVEN** the original monster 349 蝸牛巨獸 with level 62, hp 4410, element 風, place 17, sub-place 濕漉岩壁, a drop of item 645 能源魔石LV1 with topr 200 and four drops of equipment
- **WHEN** the official content is loaded
- **THEN** monster `monster-349` is named 蝸牛巨獸 with hp 4410, element 5 and the single drop of `item-645` with topr 200, and `encounters.json` has it in place 17, sub-place 2 (濕漉岩壁 is sub-place 2 of 廢棄洞窟) at levels 1 to 1

#### Scenario: Item variants stay separate

- **WHEN** two original items share the name 木刀 with ids 660 and 928
- **THEN** the official content holds both `item-660` and `item-928`, each with its own original values

#### Scenario: A job keeps its original growth

- **GIVEN** the original job 6 戰士 with strength growth `"1,3"` and no parent job
- **WHEN** the official content is loaded
- **THEN** job `job-6` is a tier 1 job whose strength growth is `[2, 3]`

#### Scenario: No original mission is in the content

- **GIVEN** the original mission 1 製作漁網 and the original daily mission 222
- **WHEN** the official content is loaded
- **THEN** it has no `mission-1` and no `mission-222`, and `missions.json` holds no mission

#### Scenario: No import script

- **WHEN** the repository is checked out
- **THEN** there is no `scripts/import-wog45.py`, and the README files under `docs/research/` do not tell the reader to run it

#### Scenario: The central continent's ordinary monsters are not original records

- **WHEN** the official content is loaded
- **THEN** the original monster 1 史萊姆 is not in it, and place 1 sub-place 1 has `monster-1001` 香茅史萊姆 instead

#### Scenario: The magic kingdom's ordinary monsters and the global monster are not original records

- **WHEN** the official content is loaded
- **THEN** the original monsters 7 魔女 and 192 不死小白 are not in it, and place 2 sub-place 1 has `monster-1044` 燈影蝙蝠 instead

#### Scenario: The wild frontier's ordinary monsters are not original records

- **WHEN** the official content is loaded
- **THEN** the original monsters 10 腐蝕龍 and 137 生化魔物 are not in it, and place 4 sub-place 1 has only monsters from `monster-1084` to `monster-1093`

#### Scenario: The doom kingdom's ordinary monsters are not original records

- **WHEN** the official content is loaded
- **THEN** the original monsters 32 天使 and 141 仙人掌 are not in it, and place 10 sub-place 1 has only monsters from `monster-1124` to `monster-1133`

---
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

- **GIVEN** the original monster 398 黑曜勇者 with a drop of the item 2277 that was not imported
- **WHEN** the import runs
- **THEN** `monster-398` is imported without that drop, and `gaps.md` lists the drop under monster 398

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

---
### Requirement: Custom content without an original counterpart is kept

Custom content for which the original data has nothing comparable SHALL be kept with its existing id, and every kept record SHALL appear in the "kept custom content" section of `gaps.md` with its reason. This SHALL cover `inn.json`, and the areas, recommended levels and starting place in `world.json`. The 43 monsters `monster-1001` to `monster-1043` and the 11 skills `skill-1001` to `skill-1011` of the `central-continent-monsters` capability SHALL be kept custom content and SHALL appear in that section with their reason, although their ids have the form of imported ids. The same SHALL hold for the 40 monsters `monster-1044` to `monster-1083` and the 19 skills `skill-1012` to `skill-1030` of the `magic-kingdom-monsters` capability, and for the 40 monsters `monster-1084` to `monster-1123` and the 15 skills `skill-1031` to `skill-1045` of the `wild-frontier-monsters` capability, and for the 50 monsters `monster-1124` to `monster-1173` and the 19 skills `skill-1046` to `skill-1064` of the `doom-kingdom-monsters` capability. Other custom items, monsters and mercenaries SHALL be kept only when a current feature needs them and no original record fills the same role. All other custom content SHALL be removed. The official content SHALL NOT include a `champion.json`, and the game SHALL load without one.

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

#### Scenario: The wild frontier monsters are listed as kept custom content

- **WHEN** `gaps.md` is read after the `wild-frontier-monsters` change
- **THEN** its kept custom content section lists `monster-1084` to `monster-1123` and `skill-1031` to `skill-1045` with the reason that the wild frontier's monsters were redesigned

#### Scenario: The doom kingdom monsters are listed as kept custom content

- **WHEN** `gaps.md` is read after the `doom-kingdom-monsters` change
- **THEN** its kept custom content section lists `monster-1124` to `monster-1173` and `skill-1046` to `skill-1064` with the reason that the doom kingdom's monsters were redesigned

---
### Requirement: Monster and weapon skills are imported

The import SHALL write the original skills of each imported monster that is still in the content to `monster-skills.json` with the imported skill id, level and original rate, and SHALL write each imported weapon's original skill to its `weaponSkill`. The level SHALL follow the rows of the skill's name, so a skill imported with a single level SHALL use level 1. When the skill's `Chance` is not the default `min(100, 30 + 10 × level)`, the written rate SHALL be `max(1, round(rate × Chance / 100))`, and `gaps.md` SHALL record the conversion. When a monster lists the same skill twice, only the row with the higher level SHALL be written and `gaps.md` SHALL list the other row. A monster skill row with no rate SHALL NOT be written and SHALL be listed in `gaps.md`. 假死 SHALL be imported with its default `Chance` and a `Stun` effect with the description's chance and `chanceByStat` intelligence 5.

#### Scenario: A monster's skill is imported

- **GIVEN** the original monster 349 蝸牛巨獸 with the skill 魔甲之樂 Lv2 at rate 10
- **WHEN** the import runs
- **THEN** `monster-skills.json` has the row `monster-349`, `skill-51`, level 2, rate 10, and `gaps.md` does not list that skill

#### Scenario: A series skill uses level 1

- **GIVEN** the original monster 364 智慧之腦 with the skill 魔劍-水 Lv2 at rate 8, where 魔劍-水 is imported with one level
- **WHEN** the import runs
- **THEN** `monster-skills.json` has the row `monster-364`, `skill-192`, level 1, rate 8

#### Scenario: A repeated skill keeps the higher level

- **GIVEN** the original monster 351 涅克羅曼薩 with 祝福之曲 Lv3 at rate 12 and 祝福之曲 Lv1 at rate 12
- **WHEN** the import runs
- **THEN** `monster-skills.json` has 祝福之曲 once for `monster-351`, at level 3 with rate 12, and `gaps.md` lists 祝福之曲 Lv1 rate 12 under monster 351

#### Scenario: A monster skill with no rate is listed, not written

- **GIVEN** an original monster 349 蝸牛巨獸 whose skill 魔甲之樂 Lv2 has no rate
- **WHEN** the import runs
- **THEN** `monster-skills.json` has no row for `monster-349`, and `gaps.md` lists 魔甲之樂 Lv2 under monster 349 with the reason that it has no rate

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

---
### Requirement: Missions, monsters and recipes use the extended rules

The official content SHALL hold none of the original missions, regular or daily, none of the original monsters that belong to a mission, none of the original NPCs and none of `recipe-174` to `recipe-196`, the 23 recipes with a mission prerequisite (capability `magic-kingdom-monsters`, 「The official content has no mission」). What the import wrote for those records from the original data (several kill targets, pet objectives, skill conditions, NPCs with a cleaned message, mission monsters that are not a kill target, recipe prerequisites, pet rewards) is therefore not in the official content; the rules for such records stay with the `missions`, `mission-objectives`, `monster-encounters` and `recipe-prerequisites` capabilities, and `gaps.md` SHALL keep what it lists about the original missions, monsters and recipes. The official content SHALL have no mission with `requiredSkill`, no mission with a pet reward and no recipe with `requiredMissionId`.

Every other original monster SHALL be imported except 287 (a place that is not on the map) and except the ordinary monsters that the `central-continent-monsters`, `magic-kingdom-monsters`, `wild-frontier-monsters` and `doom-kingdom-monsters` capabilities remove; a monster whose original record has no sub-places SHALL have an encounter row in each sub-place of its place, or one row without a sub-place when its place has none. Every other original recipe SHALL be imported. The original values of content already imported SHALL NOT change, apart from the equipment drops that the `equipment-drops` capability removes. A pet reward's `level` SHALL be a pet level from 1 to 200 rather than the original ability multiplier, and `gaps.md` SHALL list the original multipliers as not imported.

#### Scenario: Monsters without sub-places are imported

- **GIVEN** the original monster 384 黑曜神靈 in place 20, a place without sub-places
- **WHEN** the import runs
- **THEN** `monster-384` is in `monsters.json` and `encounters.json` has one row for it, in place 20 and without a sub-place

#### Scenario: The records of the original missions are not in the official content

- **GIVEN** the original mission 202 with two kill targets, the original mission 85 asking for the pet 206, the original NPC 268 瑪琳 of mission 135, the original monster 434 of mission 267 and the original recipe 174 requiring mission 317
- **WHEN** `JsonGameContent.Load` reads `backend/content`
- **THEN** loading succeeds, the content has no `mission-202`, `mission-85`, `mission-135`, `mission-267` or `mission-317`, no `monster-268` or `monster-434`, and none of `recipe-174` to `recipe-196`

#### Scenario: No official mission has a skill condition, a pet reward or a locked recipe

- **WHEN** `JsonGameContent.Load` reads `backend/content`
- **THEN** no mission has `requiredSkill`, no mission has `rewards.pet`, and no recipe has `requiredMissionId`

#### Scenario: gaps.md keeps its notes on the original missions

- **WHEN** `docs/research/wog45/gaps.md` is read
- **THEN** it still lists the skill condition under mission 325 and the multiplier 530 under mission 312, as before the missions left the content

#### Scenario: A pet reward level above 200 is refused

- **WHEN** content is loaded with a mission whose `rewards.pet.level` is 530
- **THEN** loading fails with a `GameContentException` naming that mission

---
### Requirement: Capture content is left out and region eggs are kept custom content

The official content SHALL NOT hold the original capture items `item-258` 捕捉器, `item-1837` 強力捕捉器 and `item-2236` 魔法捕捉器, the exchange `honour-135`, the mission `mission-341` 新人入門2, or the mission `mission-268` 捕捉行動 with its mission monster `monster-435` 龍人逃犯 and that monster's encounter rows, because the game has no capture; `mission-269` 破局的契機, whose prerequisite became `mission-267` when `mission-268` was left out, is itself out of the official content with the missions the `magic-kingdom-monsters` capability removes; `gaps.md` SHALL list them as original records that are not imported, with that reason. The custom item `pet-egg` and the custom exchange `honour-pet-egg` SHALL be removed from the official content and from the "kept custom content" section of `gaps.md`. The 21 region eggs `region-egg-1` to `region-egg-21` SHALL be kept custom content and SHALL appear in that section with their reason. `mission-223`, which this capability retitled `[每日]寵物徵集任務`, left the official content with every other mission.

#### Scenario: Capture records are absent

- **WHEN** the official content is loaded
- **THEN** it has no item `item-258`, `item-1837`, `item-2236` or `pet-egg`, no exchange `honour-135` or `honour-pet-egg`, no mission `mission-341` or `mission-268`, and no monster `monster-435`, and no remaining record refers to any of them

#### Scenario: No tutorial mission is left

- **WHEN** the official content is loaded
- **THEN** it has no `mission-340` 新人入門1, which left with every other mission, and no `mission-341`, `mission-267` or `mission-269`

#### Scenario: gaps.md records the change

- **WHEN** `docs/research/wog45/gaps.md` is read
- **THEN** its kept custom content section lists the region eggs and does not list `pet-egg` or `honour-pet-egg`, and the capture items, `honour-135`, `mission-341`, `mission-268` and `monster-435` are listed as not imported
