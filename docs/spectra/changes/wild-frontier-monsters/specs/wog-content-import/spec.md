## MODIFIED Requirements

### Requirement: Official content comes from the WOG 4.5 records

The official content files in `backend/content/` SHALL be the only source of the game's content and SHALL be edited directly; no script SHALL regenerate them from `docs/research/wog45/data/*.json`, from which they were first imported. Records that came from the original data SHALL use ids of the form `<kind>-<original id>` (`monster-1`, `item-660`, `job-6`, `skill-<id of level 1 row>`, `recipe-1`, `honour-1`, `mercenary-1`). Item variants that share a name SHALL remain separate records. The ordinary monsters of places 1, 3, 7 and 13 are the exception: they SHALL be the redesigned monsters of the `central-continent-monsters` capability instead of the original records, and the original ordinary monsters of those places SHALL NOT be in the official content. The same SHALL hold for places 2, 8, 12 and 15 and the redesigned monsters of the `magic-kingdom-monsters` capability, and the original global monster 192 不死小白 SHALL NOT be in the official content. The same SHALL hold for places 4, 11, 16 and 9 and the redesigned monsters of the `wild-frontier-monsters` capability. The original missions, regular and daily, the monsters that belong to a mission, the NPCs and the recipes with a mission prerequisite SHALL NOT be in the official content either (capability `magic-kingdom-monsters`, 「The official content has no mission」). The drops of an imported monster SHALL be the drops of its original record that are not equipment (capability `equipment-drops`).

#### Scenario: A regular monster keeps its original values

- **WHEN** the official content is loaded
- **THEN** each imported monster still in the content has the hit points, attack, defence and element of its original record and those of its original drops that are not equipment, and can be met at level 1 in the place and sub-places of its original record

##### Example: angel

- **GIVEN** the original monster 32 天使 with level 53, hp 5526, element 水, place 6, sub-place 古老戰地, a drop of item 315 天使之息 with topr 810 and four drops of equipment
- **WHEN** the official content is loaded
- **THEN** monster `monster-32` is named 天使 with hp 5526, element 2 and the single drop of `item-315` with topr 810, and `encounters.json` has it in place 6, sub-place 1 (古老戰地 is sub-place 1 of 久遠戰場) at levels 1 to 1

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

### Requirement: Custom content without an original counterpart is kept

Custom content for which the original data has nothing comparable SHALL be kept with its existing id, and every kept record SHALL appear in the "kept custom content" section of `gaps.md` with its reason. This SHALL cover `inn.json`, and the areas, recommended levels and starting place in `world.json`. The 43 monsters `monster-1001` to `monster-1043` and the 11 skills `skill-1001` to `skill-1011` of the `central-continent-monsters` capability SHALL be kept custom content and SHALL appear in that section with their reason, although their ids have the form of imported ids. The same SHALL hold for the 40 monsters `monster-1044` to `monster-1083` and the 19 skills `skill-1012` to `skill-1030` of the `magic-kingdom-monsters` capability, and for the 40 monsters `monster-1084` to `monster-1123` and the 15 skills `skill-1031` to `skill-1045` of the `wild-frontier-monsters` capability. Other custom items, monsters and mercenaries SHALL be kept only when a current feature needs them and no original record fills the same role. All other custom content SHALL be removed. The official content SHALL NOT include a `champion.json`, and the game SHALL load without one.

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

### Requirement: Monster and weapon skills are imported

The import SHALL write the original skills of each imported monster that is still in the content to `monster-skills.json` with the imported skill id, level and original rate, and SHALL write each imported weapon's original skill to its `weaponSkill`. The level SHALL follow the rows of the skill's name, so a skill imported with a single level SHALL use level 1. When the skill's `Chance` is not the default `min(100, 30 + 10 × level)`, the written rate SHALL be `max(1, round(rate × Chance / 100))`, and `gaps.md` SHALL record the conversion. When a monster lists the same skill twice, only the row with the higher level SHALL be written and `gaps.md` SHALL list the other row. A monster skill row with no rate SHALL NOT be written and SHALL be listed in `gaps.md`. 假死 SHALL be imported with its default `Chance` and a `Stun` effect with the description's chance and `chanceByStat` intelligence 5.

#### Scenario: A monster's skill is imported

- **GIVEN** the original monster 32 天使 with the skill 破滅一擊 Lv1 at rate 7
- **WHEN** the import runs
- **THEN** `monster-skills.json` has the row `monster-32`, `skill-71`, level 1, rate 7, and `gaps.md` does not list that skill

#### Scenario: A series skill uses level 1

- **GIVEN** the original monster 202 水妖精 with the skill 魔盾-水 Lv2 at rate 6, where 魔盾-水 is imported with one level
- **WHEN** the import runs
- **THEN** `monster-skills.json` has the row `monster-202`, `skill-198`, level 1, rate 6

#### Scenario: A repeated skill keeps the higher level

- **GIVEN** the original monster 190 怒神像 with 爆氣 Lv3 at rate 17 and 爆氣 Lv1 at rate 12
- **WHEN** the import runs
- **THEN** `monster-skills.json` has 爆氣 once for `monster-190`, at level 3 with rate 17, and `gaps.md` lists 爆氣 Lv1 rate 12 under monster 190

#### Scenario: A monster skill with no rate is listed, not written

- **GIVEN** an original monster 32 天使 whose skill 破滅一擊 Lv1 has no rate
- **WHEN** the import runs
- **THEN** `monster-skills.json` has no row for `monster-32`, and `gaps.md` lists 破滅一擊 Lv1 under monster 32 with the reason that it has no rate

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
