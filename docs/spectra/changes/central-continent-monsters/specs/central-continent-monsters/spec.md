## Purpose

The redesigned monsters of the four places of the central continent (中央平原, 黑暗沼澤, 王者之路, 水晶之間): which monsters exist, their level 1 values, where and at which levels they are met, their skills, drops and images. It exists so that these places have monsters designed for the level-based rules instead of the values converted from the original game.

## ADDED Requirements

### Requirement: The central continent has 43 redesigned monsters

The official content SHALL hold the 43 monsters `monster-1001` to `monster-1043` with the names and elements of the table below, and none of them SHALL have a `missionId` or be an NPC. Apart from mission monsters and NPCs, the encounter rows of places 1, 3, 7 and 13 SHALL name only these 43 monsters, and no other place SHALL have an encounter row for any of them. The 84 ordinary monsters that these places had before SHALL NOT be in the official content: no monster record, no encounter row, no monster skill row and no other record SHALL refer to them. Mission monsters and NPCs of these places that belong to a mission still in the content SHALL keep their records, encounter rows and skills unchanged.

#### Scenario: Roster

- **WHEN** the official content is loaded
- **THEN** the monsters below exist with these names and elements, and every ordinary monster with an encounter row in place 1, 3, 7 or 13 is one of them

##### Example: the 43 monsters

| Id | Name | Element | Place |
| --- | --- | --- | --- |
| `monster-1001` | 香茅史萊姆 | 0 (none) | 1 中央平原 |
| `monster-1002` | 草帽菇 | 4 (wood) | 1 中央平原 |
| `monster-1003` | 綠風蜂 | 5 (wind) | 1 中央平原 |
| `monster-1004` | 草原飛兔 | 5 (wind) | 1 中央平原 |
| `monster-1005` | 草地哥布林 | 1 (earth) | 1 中央平原 |
| `monster-1006` | 泥蟾 | 2 (water) | 1 中央平原 |
| `monster-1007` | 白沙蟹 | 2 (water) | 1 中央平原 |
| `monster-1008` | 淺灣水妖 | 2 (water) | 1 中央平原 |
| `monster-1009` | 洞穴棕熊 | 1 (earth) | 1 中央平原 |
| `monster-1010` | 眠洞幽影 | 0 (none) | 1 中央平原 |
| `monster-1011` | 謎語貓 | 0 (none) | 1 中央平原 |
| `monster-1012` | 沼地毒蝠 | 6 (poison) | 3 黑暗沼澤 |
| `monster-1013` | 泥沼蛇女 | 2 (water) | 3 黑暗沼澤 |
| `monster-1014` | 腐藤南瓜 | 4 (wood) | 3 黑暗沼澤 |
| `monster-1015` | 沼原餓狼 | 1 (earth) | 3 黑暗沼澤 |
| `monster-1016` | 腐葉甲蟲 | 6 (poison) | 3 黑暗沼澤 |
| `monster-1017` | 祭壇火靈 | 3 (fire) | 3 黑暗沼澤 |
| `monster-1018` | 祭火巫徒 | 3 (fire) | 3 黑暗沼澤 |
| `monster-1019` | 沼霧精 | 5 (wind) | 3 黑暗沼澤 |
| `monster-1020` | 墳場鏡妖 | 0 (none) | 3 黑暗沼澤 |
| `monster-1021` | 鏽釜骷髏兵 | 1 (earth) | 3 黑暗沼澤 |
| `monster-1022` | 盜墓者 | 0 (none) | 3 黑暗沼澤 |
| `monster-1023` | 見習劍士 | 0 (none) | 7 王者之路 |
| `monster-1024` | 石道衛兵 | 1 (earth) | 7 王者之路 |
| `monster-1025` | 幼火蜥 | 3 (fire) | 7 王者之路 |
| `monster-1026` | 棧橋遊魂 | 5 (wind) | 7 王者之路 |
| `monster-1027` | 落魄貴族亡靈 | 6 (poison) | 7 王者之路 |
| `monster-1028` | 塔底石像 | 1 (earth) | 7 王者之路 |
| `monster-1029` | 高塔刺客 | 5 (wind) | 7 王者之路 |
| `monster-1030` | 塔樓鬥士 | 3 (fire) | 7 王者之路 |
| `monster-1031` | 熔岩蟲 | 3 (fire) | 7 王者之路 |
| `monster-1032` | 灰翼墮者 | 5 (wind) | 7 王者之路 |
| `monster-1033` | 熔岩幼龍 | 3 (fire) | 7 王者之路 |
| `monster-1034` | 幻影兵 | 0 (none) | 13 水晶之間 |
| `monster-1035` | 晶霜石人 | 2 (water) | 13 水晶之間 |
| `monster-1036` | 步道幽靈 | 5 (wind) | 13 水晶之間 |
| `monster-1037` | 鏡面妖 | 0 (none) | 13 水晶之間 |
| `monster-1038` | 水池晶精 | 2 (water) | 13 水晶之間 |
| `monster-1039` | 藍晶魔石 | 2 (water) | 13 水晶之間 |
| `monster-1040` | 晶甲騎士 | 1 (earth) | 13 水晶之間 |
| `monster-1041` | 礦脈晶蟲 | 6 (poison) | 13 水晶之間 |
| `monster-1042` | 晶核人偶 | 0 (none) | 13 水晶之間 |
| `monster-1043` | 水晶王 | 1 (earth) | 13 水晶之間 |

#### Scenario: The old ordinary monsters are gone

- **WHEN** the official content is loaded
- **THEN** none of the 84 monsters below exists, and no encounter row, monster skill row, mission, drop or daily pool names any of them

##### Example: removed ordinary monsters

The numbers are the `monster-<n>` ids: 1, 2, 3, 4, 5, 6, 9, 11, 14, 15, 16, 17, 22, 23, 24, 25, 26, 27, 30, 31, 47, 48, 49, 50, 51, 60, 61, 62, 79, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 102, 103, 105, 111, 112, 128, 138, 139, 166, 167, 168, 169, 170, 171, 172, 173, 174, 175, 176, 177, 178, 179, 180, 219, 226, 254, 267, 286, 291, 339, 400, 401, 403, 404, 406, 408.

#### Scenario: Remaining mission monsters are untouched

- **GIVEN** the mission monster `monster-283` of place 1, whose mission is still in the content
- **WHEN** the official content is loaded
- **THEN** `monster-283` has the same record, encounter rows and skills as before this change

### Requirement: Level 1 values of the central continent monsters

Each of the 43 monsters SHALL have the level 1 values of the table below. A column marked "—" SHALL NOT be written in the monster record, so that value is derived from the monster's stats by the default weights. `stability` and `armorPenetration` SHALL NOT be written for any of them. A monster whose physical damage is at least its magic damage attacks physically, and the others attack mostly with magic, by the existing rule; the table relies on that rule and adds no field.

#### Scenario: Level 1 values

- **WHEN** the official content is loaded
- **THEN** every one of the 43 monster records has exactly the values of its row

##### Example: values

HP = `healthPoints`, SP = `manaPoints`, PD = `physicalDamage`, MD = `magicDamage`, PA = `physicalArmor`, MA = `magicArmor`, STR/INT/AGI/SPI = `strength`/`intelligence`/`agility`/`spirit`, EVA = `evasion`, PCRIT = `physicalCritical`, Rate = `encounterRate`, EXP = `experience`.

| Id | Name | HP | SP | PD | MD | PA | MA | STR | INT | AGI | SPI | EVA | PCRIT | Rate | EXP | Money |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `monster-1001` | 香茅史萊姆 | 26 | 20 | 8 | 4 | 2 | 2 | 8 | 6 | 6 | 8 | — | — | 0 | 14 | 3 |
| `monster-1002` | 草帽菇 | 48 | 20 | 8 | 4 | 4 | 4 | 10 | 8 | 7 | 10 | — | — | 0 | 21 | 5 |
| `monster-1003` | 綠風蜂 | 19 | 20 | 11 | 6 | 2 | 2 | 7 | 7 | 13 | 8 | 22 | — | 0 | 21 | 5 |
| `monster-1004` | 草原飛兔 | 29 | 20 | 11 | 6 | 3 | 3 | 9 | 8 | 17 | 9 | 13 | 10 | 0 | 23 | 5 |
| `monster-1005` | 草地哥布林 | 34 | 20 | 15 | 8 | 4 | 3 | 11 | 7 | 10 | 8 | — | — | 0 | 25 | 6 |
| `monster-1006` | 泥蟾 | 51 | 40 | 6 | 11 | 4 | 5 | 10 | 10 | 6 | 11 | — | — | 0 | 26 | 6 |
| `monster-1007` | 白沙蟹 | 34 | 20 | 12 | 6 | 12 | 2 | 12 | 6 | 8 | 7 | — | — | 0 | 26 | 6 |
| `monster-1008` | 淺灣水妖 | 24 | 20 | 8 | 16 | 3 | 5 | 7 | 13 | 10 | 11 | — | — | 0 | 26 | 6 |
| `monster-1009` | 洞穴棕熊 | 58 | 20 | 17 | 9 | 5 | 3 | 15 | 6 | 6 | 9 | — | — | 0 | 37 | 8 |
| `monster-1010` | 眠洞幽影 | 24 | 20 | 7 | 13 | 12 | 2 | 10 | 12 | 10 | 8 | — | — | 0 | 28 | 6 |
| `monster-1011` | 謎語貓 | 41 | 50 | 4 | 7 | 4 | 4 | 10 | 12 | 15 | 12 | 35 | — | 85 | 92 | 20 |
| `monster-1012` | 沼地毒蝠 | 38 | 50 | 14 | 7 | 4 | 4 | 11 | 10 | 21 | 11 | — | — | 0 | 43 | 11 |
| `monster-1013` | 泥沼蛇女 | 52 | 50 | 10 | 19 | 4 | 6 | 11 | 18 | 14 | 15 | — | — | 0 | 47 | 12 |
| `monster-1014` | 腐藤南瓜 | 93 | 50 | 10 | 5 | 6 | 6 | 15 | 11 | 8 | 20 | — | — | 0 | 47 | 12 |
| `monster-1015` | 沼原餓狼 | 52 | 30 | 16 | 8 | 4 | 4 | 14 | 8 | 20 | 11 | — | 31 | 0 | 49 | 13 |
| `monster-1016` | 腐葉甲蟲 | 58 | 30 | 14 | 7 | 15 | 4 | 18 | 8 | 10 | 13 | — | — | 0 | 47 | 12 |
| `monster-1017` | 祭壇火靈 | 35 | 30 | 12 | 24 | 3 | 6 | 10 | 21 | 15 | 14 | — | — | 0 | 49 | 13 |
| `monster-1018` | 祭火巫徒 | 58 | 50 | 8 | 15 | 5 | 6 | 13 | 17 | 14 | 15 | — | — | 0 | 49 | 13 |
| `monster-1019` | 沼霧精 | 46 | 30 | 8 | 15 | 4 | 6 | 11 | 15 | 18 | 15 | 31 | — | 0 | 49 | 13 |
| `monster-1020` | 墳場鏡妖 | 58 | 30 | 8 | 15 | 2 | 18 | 10 | 17 | 13 | 21 | — | — | 0 | 49 | 13 |
| `monster-1021` | 鏽釜骷髏兵 | 70 | 30 | 16 | 8 | 15 | 4 | 18 | 7 | 8 | 11 | — | — | 0 | 52 | 13 |
| `monster-1022` | 盜墓者 | 93 | 60 | 18 | 9 | 6 | 5 | 15 | 13 | 28 | 14 | 21 | 36 | 85 | 172 | 44 |
| `monster-1023` | 見習劍士 | 65 | 60 | 19 | 10 | 9 | 5 | 16 | 13 | 16 | 14 | — | — | 0 | 64 | 21 |
| `monster-1024` | 石道衛兵 | 72 | 40 | 17 | 9 | 21 | 5 | 21 | 10 | 11 | 14 | — | — | 0 | 67 | 22 |
| `monster-1025` | 幼火蜥 | 59 | 40 | 28 | 14 | 3 | 4 | 16 | 11 | 18 | 13 | — | — | 0 | 67 | 22 |
| `monster-1026` | 棧橋遊魂 | 42 | 40 | 11 | 21 | 6 | 7 | 11 | 18 | 21 | 18 | 35 | — | 0 | 67 | 22 |
| `monster-1027` | 落魄貴族亡靈 | 62 | 60 | 12 | 24 | 7 | 8 | 13 | 21 | 14 | 19 | — | — | 0 | 70 | 23 |
| `monster-1028` | 塔底石像 | 124 | 40 | 12 | 6 | 18 | 12 | 24 | 8 | 8 | 19 | — | — | 0 | 79 | 26 |
| `monster-1029` | 高塔刺客 | 42 | 40 | 22 | 11 | 6 | 5 | 14 | 11 | 24 | 13 | — | 42 | 0 | 70 | 23 |
| `monster-1030` | 塔樓鬥士 | 72 | 40 | 26 | 13 | 9 | 5 | 32 | 10 | 16 | 13 | — | — | 0 | 76 | 25 |
| `monster-1031` | 熔岩蟲 | 104 | 60 | 9 | 17 | 9 | 7 | 19 | 16 | 10 | 18 | — | — | 0 | 73 | 24 |
| `monster-1032` | 灰翼墮者 | 85 | 40 | 12 | 23 | 11 | 9 | 19 | 21 | 19 | 19 | — | — | 0 | 98 | 32 |
| `monster-1033` | 熔岩幼龍 | 150 | 90 | 13 | 26 | 12 | 10 | 22 | 22 | 14 | 21 | — | — | 85 | 305 | 100 |
| `monster-1034` | 幻影兵 | 48 | 50 | 20 | 10 | 5 | 8 | 13 | 13 | 21 | 16 | 35 | — | 0 | 78 | 32 |
| `monster-1035` | 晶霜石人 | 111 | 50 | 17 | 9 | 18 | 10 | 22 | 10 | 10 | 18 | — | — | 0 | 85 | 35 |
| `monster-1036` | 步道幽靈 | 59 | 50 | 11 | 21 | 21 | 3 | 14 | 19 | 18 | 14 | — | — | 0 | 78 | 32 |
| `monster-1037` | 鏡面妖 | 74 | 50 | 10 | 20 | 5 | 24 | 13 | 19 | 16 | 22 | — | — | 0 | 85 | 35 |
| `monster-1038` | 水池晶精 | 74 | 70 | 10 | 19 | 6 | 10 | 14 | 18 | 16 | 19 | — | — | 0 | 81 | 33 |
| `monster-1039` | 藍晶魔石 | 67 | 50 | 15 | 29 | 7 | 11 | 13 | 38 | 6 | 19 | — | — | 0 | 96 | 39 |
| `monster-1040` | 晶甲騎士 | 96 | 50 | 24 | 12 | 13 | 11 | 21 | 11 | 14 | 18 | — | — | 0 | 104 | 42 |
| `monster-1041` | 礦脈晶蟲 | 74 | 70 | 18 | 9 | 18 | 7 | 19 | 10 | 13 | 14 | — | — | 0 | 85 | 35 |
| `monster-1042` | 晶核人偶 | 81 | 50 | 11 | 22 | 7 | 11 | 16 | 19 | 14 | 42 | — | — | 0 | 93 | 38 |
| `monster-1043` | 水晶王 | 192 | 100 | 13 | 25 | 14 | 16 | 24 | 24 | 18 | 26 | — | — | 85 | 444 | 180 |

#### Scenario: Values grow with the level

- **GIVEN** `monster-1009` 洞穴棕熊 with 58 HP and 37 experience at level 1
- **WHEN** it is met at level 5
- **THEN** its HP and experience are the level 1 values multiplied by 1.05 to the power of 4 by the existing level rule, with no rule specific to these monsters

### Requirement: Encounter rows and recommended levels of the central continent

Sub-place k (1 to 4) of a central continent place SHALL use the level range from r + k − 1 to r + k, where r is 1 for place 1, 6 for place 3, 11 for place 7 and 16 for place 13. `encounters.json` SHALL hold exactly the 62 rows of the table below for the 43 monsters, each with the range of its sub-place. The `recommended` levels in `world.json` SHALL be 1 to 5 for place 1, 6 to 10 for place 3, 11 to 15 for place 7 and 16 to 20 for place 13. The names and order of the sub-places and every other place SHALL stay as they are.

#### Scenario: Rows by sub-place

- **WHEN** the official content is loaded
- **THEN** the encounter rows of the 43 monsters are exactly the rows below

##### Example: the 62 rows

| Place | Sub-place | Levels | Monsters |
| --- | --- | --- | --- |
| 1 中央平原 | 1 香茅綠地 | 1–2 | `monster-1001` 香茅史萊姆, `monster-1002` 草帽菇, `monster-1003` 綠風蜂, `monster-1004` 草原飛兔 |
| 1 中央平原 | 2 綠風草地 | 2–3 | `monster-1002` 草帽菇, `monster-1003` 綠風蜂, `monster-1005` 草地哥布林, `monster-1006` 泥蟾 |
| 1 中央平原 | 3 白沙海灣 | 3–4 | `monster-1005` 草地哥布林, `monster-1007` 白沙蟹, `monster-1008` 淺灣水妖, `monster-1011` 謎語貓 |
| 1 中央平原 | 4 眠獸洞穴 | 4–5 | `monster-1004` 草原飛兔, `monster-1006` 泥蟾, `monster-1009` 洞穴棕熊, `monster-1010` 眠洞幽影, `monster-1011` 謎語貓 |
| 3 黑暗沼澤 | 1 巨大沼澤 | 6–7 | `monster-1012` 沼地毒蝠, `monster-1013` 泥沼蛇女, `monster-1014` 腐藤南瓜 |
| 3 黑暗沼澤 | 2 腐植草原 | 7–8 | `monster-1013` 泥沼蛇女, `monster-1014` 腐藤南瓜, `monster-1015` 沼原餓狼, `monster-1016` 腐葉甲蟲, `monster-1022` 盜墓者 |
| 3 黑暗沼澤 | 3 狂火祭壇 | 8–9 | `monster-1017` 祭壇火靈, `monster-1018` 祭火巫徒, `monster-1019` 沼霧精 |
| 3 黑暗沼澤 | 4 狩者墳場 | 9–10 | `monster-1015` 沼原餓狼, `monster-1019` 沼霧精, `monster-1020` 墳場鏡妖, `monster-1021` 鏽釜骷髏兵, `monster-1022` 盜墓者 |
| 7 王者之路 | 1 試煉之道 | 11–12 | `monster-1023` 見習劍士, `monster-1024` 石道衛兵, `monster-1025` 幼火蜥 |
| 7 王者之路 | 2 邪靈棧橋 | 12–13 | `monster-1023` 見習劍士, `monster-1026` 棧橋遊魂, `monster-1027` 落魄貴族亡靈 |
| 7 王者之路 | 3 中央高塔 | 13–14 | `monster-1028` 塔底石像, `monster-1029` 高塔刺客, `monster-1030` 塔樓鬥士 |
| 7 王者之路 | 4 熔岩斷層 | 14–15 | `monster-1025` 幼火蜥, `monster-1031` 熔岩蟲, `monster-1032` 灰翼墮者, `monster-1033` 熔岩幼龍 |
| 13 水晶之間 | 1 幻像步道 | 16–17 | `monster-1034` 幻影兵, `monster-1035` 晶霜石人, `monster-1036` 步道幽靈, `monster-1037` 鏡面妖 |
| 13 水晶之間 | 2 晶花水池 | 17–18 | `monster-1035` 晶霜石人, `monster-1038` 水池晶精, `monster-1039` 藍晶魔石, `monster-1040` 晶甲騎士 |
| 13 水晶之間 | 3 結晶礦脈 | 18–19 | `monster-1034` 幻影兵, `monster-1038` 水池晶精, `monster-1040` 晶甲騎士, `monster-1041` 礦脈晶蟲 |
| 13 水晶之間 | 4 水晶王座 | 19–20 | `monster-1037` 鏡面妖, `monster-1039` 藍晶魔石, `monster-1042` 晶核人偶, `monster-1043` 水晶王 |

#### Scenario: Recommended levels

- **WHEN** the world is requested with the official content
- **THEN** 中央平原 is recommended for levels 1 to 5, 黑暗沼澤 for 6 to 10, 王者之路 for 11 to 15 and 水晶之間 for 16 to 20

#### Scenario: A monster in two sub-places is stronger in the later one

- **GIVEN** `monster-1002` 草帽菇 with rows in sub-places 1 and 2 of place 1
- **WHEN** the encounter rows are read
- **THEN** its row in sub-place 1 has levels 1 to 2 and its row in sub-place 2 has levels 2 to 3

### Requirement: Monster-only skills of the central continent

The official content SHALL hold the 11 skills `skill-1001` to `skill-1011` of the tables below. Each SHALL be an active skill with timing `BeforeAttack`, 3 levels, 0 money at every level, a `Chance` 100 condition and a `SkillPoints` cost, and no job SHALL teach any of them. The attack skills SHALL have role `Attack` and one strike entry; the others SHALL have role `Support` and no strike entry. They SHALL be built only from effect, condition and strike kinds that exist before this change. Each SHALL have the description of the table, and they SHALL count as kept custom content, not as imported skills.

#### Scenario: Attack skills

- **WHEN** the official content is loaded
- **THEN** the attack skills have the strikes, costs and cooldowns below

##### Example: attack skills by level

"DoT" is a `DamageOverTime` effect applied on hit for 3 rounds, scaled by the caster's stat named in the row at the ratio of the level.

| Skill | Name | Strike source and type | Hits | Percent Lv1/2/3 | On hit | SP cost | Cooldown |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `skill-1001` | 毒牙 | `PhysicalDamage`, Physical | 1 | 100 / 100 / 100 | DoT by `PhysicalDamage`, ratio 0.20 / 0.25 / 0.30 | 6 | 4 |
| `skill-1002` | 毒沫 | `MagicDamage`, Magic | 1 | 100 / 100 / 100 | DoT by `MagicDamage`, ratio 0.20 / 0.25 / 0.30 | 6 | 4 |
| `skill-1006` | 雙連斬 | `PhysicalDamage`, Physical | 2 | 65 / 70 / 75 | — | 8 | 4 |
| `skill-1008` | 灼熱黏液 | `MagicDamage`, Magic | 1 | 100 / 100 / 100 | DoT by `MagicDamage`, ratio 0.20 / 0.25 / 0.30 | 8 | 4 |
| `skill-1009` | 熔岩吐息 | `MagicDamage`, Magic | 1 | 160 / 175 / 190 | — | 15 | 5 |
| `skill-1011` | 晶刺 | `MagicDamage`, Magic | 2 | 80 / 85 / 90 | — | 15 | 4 |

#### Scenario: Support skills

- **WHEN** the official content is loaded
- **THEN** the support skills have the conditions, effects, costs and cooldowns below

##### Example: support skills by level

| Skill | Name | Extra condition | Effect Lv1/2/3 | SP cost | Cooldown |
| --- | --- | --- | --- | --- | --- |
| `skill-1003` | 迷霧低語 | — | `StatChange` on the opponent: `HitRating` −20 / −25 / −30 percent for 3 rounds | 8 | 6 |
| `skill-1004` | 腐藤再生 | `HitPointsBelow` 80 | `RestoreOverTime` of `HitPoints` scaled by `Spirit` at ratio 0.4 / 0.5 / 0.6 for 3 rounds | 5 | 5 |
| `skill-1005` | 祭火之舞 | — | `StatChange` on the caster: `MagicDamage` +20 / +25 / +30 percent for 3 rounds | 10 | 6 |
| `skill-1007` | 怨嘆 | — | `StatChange` on the opponent: `PhysicalDamage` and `MagicDamage` each −15 / −20 / −25 percent for 3 rounds | 10 | 6 |
| `skill-1010` | 晶泉癒合 | `HitPointsBelow` 60 | `Restore` of `HitPoints` by 15 / 18 / 21 percent of the maximum | 12 | 5 |

#### Scenario: Descriptions

- **WHEN** the official content is loaded
- **THEN** each skill has the description below

##### Example: descriptions

| Skill | Description |
| --- | --- |
| `skill-1001` | 帶毒的一咬，毒會在體內留上一陣子。 |
| `skill-1002` | 吐出一口毒沫，沾上的地方隱隱作痛。 |
| `skill-1003` | 霧裡傳來低語，讓人分不清方向。 |
| `skill-1004` | 斷掉的藤蔓又慢慢長了回來。 |
| `skill-1005` | 繞著祭火起舞，火勢越燒越旺。 |
| `skill-1006` | 照著教本揮出的連續兩劍。 |
| `skill-1007` | 一聲長嘆，讓人提不起勁。 |
| `skill-1008` | 滾燙的黏液黏在身上，持續灼燒。 |
| `skill-1009` | 深吸一口氣，吐出熔岩般的火焰。 |
| `skill-1010` | 泉水流過裂痕，晶體重新癒合。 |
| `skill-1011` | 地面竄出兩道尖銳的晶柱。 |

#### Scenario: No job teaches them

- **WHEN** the job list is requested with the official content
- **THEN** no job lists any of `skill-1001` to `skill-1011`

### Requirement: Skills of the central continent monsters

`monster-skills.json` SHALL hold exactly the 12 rows of the table below for the 43 monsters, each at level 1, and the other 31 monsters SHALL have no skill. The level a monster uses SHALL follow the existing rule (the row's level plus one for every 10 monster levels above 1, capped at the skill's levels), and the row's rate SHALL replace the skill's `Chance` condition as before.

#### Scenario: Skill rows

- **WHEN** the official content is loaded
- **THEN** the monster skill rows of the 43 monsters are exactly the rows below

##### Example: the 12 rows

| Monster | Skill | Level | Rate |
| --- | --- | --- | --- |
| `monster-1006` 泥蟾 | `skill-1002` 毒沫 | 1 | 15 |
| `monster-1012` 沼地毒蝠 | `skill-1001` 毒牙 | 1 | 35 |
| `monster-1013` 泥沼蛇女 | `skill-1003` 迷霧低語 | 1 | 35 |
| `monster-1014` 腐藤南瓜 | `skill-1004` 腐藤再生 | 1 | 50 |
| `monster-1018` 祭火巫徒 | `skill-1005` 祭火之舞 | 1 | 40 |
| `monster-1023` 見習劍士 | `skill-1006` 雙連斬 | 1 | 35 |
| `monster-1027` 落魄貴族亡靈 | `skill-1007` 怨嘆 | 1 | 40 |
| `monster-1031` 熔岩蟲 | `skill-1008` 灼熱黏液 | 1 | 30 |
| `monster-1033` 熔岩幼龍 | `skill-1009` 熔岩吐息 | 1 | 30 |
| `monster-1038` 水池晶精 | `skill-1010` 晶泉癒合 | 1 | 60 |
| `monster-1041` 礦脈晶蟲 | `skill-1001` 毒牙 | 1 | 30 |
| `monster-1043` 水晶王 | `skill-1011` 晶刺 | 1 | 35 |

#### Scenario: The level follows the monster level

##### Example: levels used

| Monster | Met at level | Skill level used |
| --- | --- | --- |
| `monster-1012` 沼地毒蝠 | 7 | 1 |
| `monster-1023` 見習劍士 | 11 | 2 |
| `monster-1043` 水晶王 | 20 | 2 |

### Requirement: Rare monsters of the central continent

`monster-1011` 謎語貓, `monster-1022` 盜墓者, `monster-1033` 熔岩幼龍 and `monster-1043` 水晶王 SHALL have `encounterRate` 85 and `rarity` `Rare`, and SHALL NOT write `hatchable`, so they can hatch from their place's egg. Each SHALL carry the drops of the table below, in that order. The other 39 monsters SHALL have `encounterRate` 0, SHALL NOT write `rarity` or `hatchable`, and SHALL have no drops of their own.

#### Scenario: Rarity and hatching

- **WHEN** the monster overview is read with the official content
- **THEN** the four rare monsters are `Rare` and hatchable, and the other 39 are `Common` and hatchable

#### Scenario: Rare monsters carry drops

- **WHEN** the official content is loaded
- **THEN** each rare monster has exactly the drops below and every other monster of the 43 has none

##### Example: drops of the rare monsters

| Monster | Drops (`item id` name: `dropRarity`) |
| --- | --- |
| `monster-1011` 謎語貓 | `item-289` 魅力之水: 917, `item-799` 鐵靴: 140, `item-1067` 鐵靴: 330, `item-780` 騎士護手: 140, `item-1048` 騎士護手: 330, `item-700` 艾魯夫之弓: 140, `item-968` 艾魯夫之弓: 330, `item-745` 擬態服: 140, `item-1013` 擬態服: 330 |
| `monster-1022` 盜墓者 | `item-284` 速度之水: 1078, `item-894` 魅力面罩: 320, `item-1162` 魅力面罩: 700, `item-675` 陶瓷劍: 320, `item-943` 陶瓷劍: 700, `item-688` 妖精之杖: 320, `item-956` 妖精之杖: 700, `item-789` 賢者手套: 320, `item-1057` 賢者手套: 700, `item-708` 虎牙: 320, `item-976` 虎牙: 700, `item-707` 蝶形刀: 320, `item-975` 蝶形刀: 700 |
| `monster-1033` 熔岩幼龍 | `item-231` 噬血頭巾: 1101, `item-864` 二極衣: 240, `item-1132` 二極衣: 500, `item-862` 魔神之鎧: 240, `item-1130` 魔神之鎧: 600, `item-1211` 飄影魔石LV1: 150, `item-1215` 再生魔石LV1: 150, `item-1261` 黑翼弓: 100 |
| `monster-1043` 水晶王 | `item-305` 水晶王盾: 945, `item-488` 解毒草: 580, `item-406` 聖潔之花: 620, `item-676` 亞克鐵鎚: 80, `item-944` 亞克鐵鎚: 240, `item-288` 信仰之水: 250 |

### Requirement: Place drop tables carry the old drops

Each of places 1, 3, 7 and 13 SHALL keep its region egg entry first in its `drops` and SHALL add one entry for every item that the removed ordinary monsters of that place dropped (the four monsters whose drops went to the rare monsters excepted), so that no item loses its only source. The entries SHALL follow the order of those monsters in `monsters.json` before this change and of each monster's own drops, an item appearing once at its first position. An entry's `dropRarity` SHALL be N divided by the sum of 1 ÷ `dropRarity` over every drop of that item among those monsters, rounded half away from zero, where N is the number of those monsters, so that the average chance per fight stays what it was.

#### Scenario: Entries per place

- **WHEN** the official content is loaded
- **THEN** each place has the number of entries below after its egg, starting and ending with the entries shown

##### Example: place drop tables

| Place | Monsters merged (N) | Entries after the egg | First entry | Second entry | Last entry | Sum of 1 ÷ dropRarity over the entries |
| --- | --- | --- | --- | --- | --- | --- |
| 1 中央平原 | 16 | 75 | `item-204` 錢包: 1440 | `item-660` 木刀: 2240 | `item-1883` 藍精鍊石LV1: 6720 | 0.02359 |
| 3 黑暗沼澤 | 17 | 107 | `item-478` 嵐之詩集: 10625 | `item-671` 雷鳴劍: 5440 | `item-942` 魔法劍: 11900 | 0.01570 |
| 7 王者之路 | 26 | 100 | `item-562` 火焰龍蛋: 12740 | `item-827` 神秘之刀: 11700 | `item-1298` 人蔘: 5980 | 0.00970 |
| 13 水晶之間 | 21 | 68 | `item-332` 水晶碎片: 9513 | `item-964` 冰雪術: 5250 | `item-1855` 魔導心得書LV1: 17850 | 0.00812 |

#### Scenario: Every old drop still has a source in its place

- **WHEN** the items the 84 removed monsters dropped are compared with the place tables and the rare monsters' drops
- **THEN** each of those 348 items is in the drop table of every place where one of those monsters dropped it, or in the drops of that place's rare monster

#### Scenario: The ordinary monsters drop nothing themselves

- **GIVEN** the player wins against `monster-1001` 香茅史萊姆 in place 1
- **WHEN** the drops are rolled
- **THEN** only the entries of place 1's drop table are rolled

### Requirement: Missions that depended on the removed monsters leave the content

The 16 regular missions that had a removed ordinary monster as a kill target, as the pet to hand in or as the pet reward, other than the four retargeted missions of the next requirement, SHALL be removed from the official content, together with the 23 missions that require one of them, directly or through other removed missions, as a prerequisite, together with the 3 missions (`mission-35`, `mission-98`, `mission-182`) that ask for an item only a removed mission gave, and together with the 8 mission monsters that belong only to those missions, with their encounter rows and skill rows. No remaining mission SHALL have a removed mission as a prerequisite or in `conflictsWith`, and no remaining mission SHALL ask for an item whose only source before this change was a removed mission. Every other remaining mission SHALL be unchanged apart from the retargeted kill targets and the daily pools. The items that only the removed missions gave SHALL stay in `items.json`. Saved mission records of removed missions SHALL stay in the database and SHALL be skipped as records of missions that are not in the content already are; no migration SHALL be added.

#### Scenario: Removed missions and mission monsters

- **WHEN** the official content is loaded
- **THEN** none of the missions and monsters below exists, loading succeeds, the 8 daily missions are all still there, and the content has 42 fewer missions and 8 fewer mission monsters than before this change (275 missions and 88 mission monsters when counted from the content of 2026-12-22)

##### Example: removed records

Missions (`mission-<n>`): 16, 29, 35, 39, 53, 94, 98, 102, 168, 182, 183, 192, 219, 227, 228, 230, 231, 233, 234, 235, 236, 237, 261, 262, 263, 264, 265, 275, 276, 277, 278, 279, 280, 281, 282, 283, 284, 285, 342, 343, 344, 345.

Mission monsters (`monster-<n>`): 410, 429, 430, 431, 432, 439, 440, 441.

#### Scenario: Missions that could no longer be completed are removed too

- **GIVEN** `mission-35` asks for `item-418`, which only the removed `mission-53` gave, `mission-98` asks for `item-505`, which only the removed `mission-102` gave, and `mission-182` asks for `item-419`, which only `mission-35` gave
- **WHEN** the official content is loaded
- **THEN** `mission-35`, `mission-98` and `mission-182` are not in it, and no remaining mission asks for `item-418`, `item-505` or `item-419`

#### Scenario: The main quest chain stays

- **WHEN** the official content is loaded
- **THEN** `mission-104` to `mission-110` and `mission-201` exist with the prerequisites they had before

#### Scenario: Missions with a pet reward

- **WHEN** the official content is loaded
- **THEN** the missions that give a pet are exactly `mission-73` and `mission-312`

### Requirement: Four missions fight the redesigned monsters

The missions `mission-104` 末日的尾端(1), `mission-105` 末日的尾端(2), `mission-108` 末日的尾端(5) and `mission-340` 新人入門1 SHALL stay in the official content with the kill targets of the table below, each an ordinary monster of the mission's place with `encounterRate` 0. Their counts, titles, descriptions, levels, prerequisites and rewards SHALL NOT change.

#### Scenario: Retargeted missions

- **WHEN** the official content is loaded
- **THEN** each mission below has exactly the new kill target and is otherwise as before

##### Example: kill targets

| Mission | Place | Target before | Target after |
| --- | --- | --- | --- |
| `mission-340` 新人入門1 | 1 | `monster-1` 史萊姆 ×5 | `monster-1001` 香茅史萊姆 ×5 |
| `mission-104` 末日的尾端(1) | 1 | `monster-50` 邪法師 ×10 | `monster-1006` 泥蟾 ×10 |
| `mission-105` 末日的尾端(2) | 1 | `monster-14` 魔蝕精 ×10 | `monster-1008` 淺灣水妖 ×10 |
| `mission-108` 末日的尾端(5) | 3 | `monster-23` 昆蟲怪獸 ×10 | `monster-1016` 腐葉甲蟲 ×10 |

#### Scenario: A win counts for the retargeted mission

- **GIVEN** a player with `mission-104` open and progress 9
- **WHEN** the player beats `monster-1006` 泥蟾 in place 1
- **THEN** the progress is 10 and the mission can be completed

#### Scenario: The first tutorial mission asks for the new slime

- **WHEN** the official content is loaded
- **THEN** `mission-340` is titled 新人入門1, has level 1, no prerequisite, the reward of 1500 money and the single kill target `monster-1001` ×5

### Requirement: Daily pools use the redesigned monsters

The pools of the daily missions SHALL follow the same rule as before with the new roster: the pet pools of `mission-223` (places 1 to 4) and `mission-225` (places 5 to 8) SHALL list, in the order of `monsters.json`, every monster of those places that has `encounterRate` 0, no `missionId` and is not an NPC; the kill pools of `mission-271` (places 3 and 4) and `mission-273` (places 7 and 13) SHALL list the same kind of monsters of their places, each with the counts 5, 6 and 7 in turn. The kill pool of `mission-222` SHALL keep its 8 entries, order and counts, with `monster-1` replaced by `monster-1001`, `monster-49` by `monster-1003`, `monster-22` by `monster-1021` and `monster-26` by `monster-1015`. The titles, levels and rewards of the daily missions SHALL NOT change.

#### Scenario: Pools after the change

- **WHEN** the official content is loaded
- **THEN** no daily pool names a removed monster, and the pools hold the central continent monsters below

##### Example: central continent monsters in the pools

| Mission | Central continent entries |
| --- | --- |
| `mission-223` | the 20 monsters `monster-1001` to `monster-1010` and `monster-1012` to `monster-1021`, after the monsters of places 2 and 4 |
| `mission-225` | the 10 monsters `monster-1023` to `monster-1032`, after the monsters of places 5, 6 and 8 |
| `mission-271` | `monster-1012` to `monster-1021`, each ×5, ×6 and ×7 (30 entries), after the entries of place 4 |
| `mission-273` | `monster-1023` to `monster-1032` and `monster-1034` to `monster-1042`, each ×5, ×6 and ×7 (57 entries) |
| `mission-222` | `monster-1001` ×6, `monster-1003` ×6, `monster-19` ×6, `monster-104` ×6, `monster-1021` ×5, `monster-1015` ×5, `monster-36` ×4, `monster-57` ×4 |

#### Scenario: Rare monsters are not in the pools

- **WHEN** the daily pools are read
- **THEN** none of them names `monster-1011`, `monster-1022`, `monster-1033` or `monster-1043`

### Requirement: Pets of a removed species stay listed

A saved pet whose species is no longer in the content SHALL stay in the database. The pet overview SHALL list it without stats and with an entry chance of 0 and SHALL NOT fail, and an adventure SHALL treat a carried pet of such a species as no pet, as it already does. No migration SHALL be added by this change.

#### Scenario: The pet overview with a removed species

- **GIVEN** a character with a carried pet whose species id is not in the content
- **WHEN** the pet overview is requested
- **THEN** the request succeeds and that pet is listed with null stats

### Requirement: Central continent monsters have images

Each of the 43 monsters SHALL have an image in the content image manifest under the `monsters` category with the monster's id as the key, imported with the `tools/assets` import command to the existing monster image specification. The content image lookup SHALL return the monster placeholder image for a monster whose image is not in the manifest, as it does for any monster without an image. This change does not put the images on any screen: the adventure stage keeps the one shared monster picture of the `adventure-screen` spec, and the map's monster list shows no pictures.

#### Scenario: Images are in the manifest

- **WHEN** `pnpm cli missing monsters` is run in `tools/assets` after the images are imported
- **THEN** none of `monster-1001` to `monster-1043` is listed as missing

#### Scenario: A monster without an image

- **GIVEN** the manifest has no image for a monster id
- **WHEN** the content image lookup is asked for that monster's image
- **THEN** it returns the monster placeholder image

#### Scenario: The adventure stage still shows the shared picture

- **GIVEN** the images of `monster-1001` to `monster-1043` are in the manifest
- **WHEN** the player meets 香茅史萊姆 on the adventure stage
- **THEN** the stage shows the one shared monster picture, as the `adventure-screen` spec requires
