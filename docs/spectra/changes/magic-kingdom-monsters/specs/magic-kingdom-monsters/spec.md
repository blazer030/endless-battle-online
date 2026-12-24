## Purpose

The redesigned monsters of the four places of the magic kingdom (試鍊洞窟, 幻獸森林, 天空之城, 最果之島): which monsters exist, their level 1 values, where and at which levels they are met, their skills and drops, and what leaves the official content with the monsters they replace. It exists so that a character who finished the central continent has places with monsters designed for levels 21 to 40 instead of the values converted from the original game.

## ADDED Requirements

### Requirement: The magic kingdom has 40 redesigned monsters

The official content SHALL hold the 40 monsters `monster-1044` to `monster-1083` with the names and elements of the table below, and none of them SHALL have a `missionId` or be an NPC. Apart from mission monsters and NPCs, the encounter rows of places 2, 8, 12 and 15 SHALL name only these 40 monsters, and no other place SHALL have an encounter row for any of them. The 66 ordinary monsters that these places had before SHALL NOT be in the official content: no monster record, no encounter row, no monster skill row and no other record SHALL refer to them. Mission monsters and NPCs of these places that belong to a mission still in the content SHALL keep their records, encounter rows and skills unchanged.

#### Scenario: Roster

- **WHEN** the official content is loaded
- **THEN** the monsters `monster-1044` to `monster-1083` exist with the names, elements and places below, and the ordinary monsters met in places 2, 8, 12 and 15 are exactly these 40

##### Example: the 40 monsters

| Id | Name | Element | Place |
| --- | --- | --- | --- |
| `monster-1044` | 燈影蝙蝠 | 5 (wind) | 2 試鍊洞窟 |
| `monster-1045` | 提燈侏儒 | 3 (fire) | 2 試鍊洞窟 |
| `monster-1046` | 書頁怪 | 0 (none) | 2 試鍊洞窟 |
| `monster-1047` | 晶礦石人 | 1 (earth) | 2 試鍊洞窟 |
| `monster-1048` | 礦坑蜥蜴 | 1 (earth) | 2 試鍊洞窟 |
| `monster-1049` | 擬態寶箱 | 0 (none) | 2 試鍊洞窟 |
| `monster-1050` | 地道腐屍 | 6 (poison) | 2 試鍊洞窟 |
| `monster-1051` | 空洞魔女 | 3 (fire) | 2 試鍊洞窟 |
| `monster-1052` | 試鍊石牛 | 1 (earth) | 2 試鍊洞窟 |
| `monster-1053` | 喚獸師 | 0 (none) | 2 試鍊洞窟 |
| `monster-1054` | 迷途幼獸 | 0 (none) | 8 幻獸森林 |
| `monster-1055` | 長腿走鳥 | 5 (wind) | 8 幻獸森林 |
| `monster-1056` | 苔背土獸 | 1 (earth) | 8 幻獸森林 |
| `monster-1057` | 焰鬃獸 | 3 (fire) | 8 幻獸森林 |
| `monster-1058` | 霜角鹿 | 2 (water) | 8 幻獸森林 |
| `monster-1059` | 雷羽鳥 | 5 (wind) | 8 幻獸森林 |
| `monster-1060` | 草原白虎 | 5 (wind) | 8 幻獸森林 |
| `monster-1061` | 花冠精靈 | 4 (wood) | 8 幻獸森林 |
| `monster-1062` | 食夢獸 | 0 (none) | 8 幻獸森林 |
| `monster-1063` | 月光獨角獸 | 0 (none) | 8 幻獸森林 |
| `monster-1064` | 雲端哨鳥 | 5 (wind) | 12 天空之城 |
| `monster-1065` | 城門衛士 | 1 (earth) | 12 天空之城 |
| `monster-1066` | 浮雲精 | 2 (water) | 12 天空之城 |
| `monster-1067` | 巡城武者 | 3 (fire) | 12 天空之城 |
| `monster-1068` | 鐘樓石像 | 1 (earth) | 12 天空之城 |
| `monster-1069` | 見習天使 | 0 (none) | 12 天空之城 |
| `monster-1070` | 持槍天使 | 5 (wind) | 12 天空之城 |
| `monster-1071` | 聖堂怨靈 | 6 (poison) | 12 天空之城 |
| `monster-1072` | 殿堂審判者 | 3 (fire) | 12 天空之城 |
| `monster-1073` | 六翼使者 | 0 (none) | 12 天空之城 |
| `monster-1074` | 沙灘毛蟹 | 2 (water) | 15 最果之島 |
| `monster-1075` | 淺灘鱷 | 2 (water) | 15 最果之島 |
| `monster-1076` | 椰影妖精 | 4 (wood) | 15 最果之島 |
| `monster-1077` | 巡林人馬 | 1 (earth) | 15 最果之島 |
| `monster-1078` | 人馬戰士 | 3 (fire) | 15 最果之島 |
| `monster-1079` | 火樹 | 3 (fire) | 15 最果之島 |
| `monster-1080` | 湖泊電鰻 | 2 (water) | 15 最果之島 |
| `monster-1081` | 深水元素 | 2 (water) | 15 最果之島 |
| `monster-1082` | 山峰長嘴鷹 | 5 (wind) | 15 最果之島 |
| `monster-1083` | 島龜王 | 1 (earth) | 15 最果之島 |

#### Scenario: The old ordinary monsters are gone

- **WHEN** the official content is loaded
- **THEN** none of the 66 monsters below exists, and no encounter row, monster skill row, mission, drop, liberation mission or daily pool names any of them

##### Example: removed ordinary monsters

The numbers are the `monster-<n>` ids.

- Place 2: 7, 8, 12, 18, 19, 20, 21, 63, 64, 101, 104, 140.
- Place 8: 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 124, 125, 126, 127, 193, 255, 292, 332.
- Place 12: 160, 161, 162, 163, 164, 181, 182, 183, 194, 195, 470, 471, 472, 474, 482, 484.
- Place 15: 237, 238, 239, 240, 241, 242, 243, 244, 245, 246, 247, 248, 249, 250, 251, 269, 294, 333, 407, 409.

#### Scenario: Remaining mission monsters are untouched

- **GIVEN** the mission monster `monster-253` 命運火炬 of place 2, whose mission `mission-97` is still in the content
- **WHEN** the official content is loaded
- **THEN** `monster-253` has the same record, encounter rows and skills as before this change

### Requirement: Level 1 values of the magic kingdom monsters

Each of the 40 monsters SHALL have the level 1 values of the table below. A column marked "—" SHALL NOT be written in the monster record, so that value is derived from the monster's stats by the default weights. `stability` and `armorPenetration` SHALL NOT be written for any of them. A monster whose physical damage is at least its magic damage attacks physically, and the others attack mostly with magic, by the existing rule; the table relies on that rule and adds no field.

#### Scenario: Level 1 values

- **WHEN** the official content is loaded
- **THEN** every one of the 40 monster records has exactly the values of its row

##### Example: values

HP = `healthPoints`, SP = `manaPoints`, PD = `physicalDamage`, MD = `magicDamage`, PA = `physicalArmor`, MA = `magicArmor`, STR/INT/AGI/SPI = `strength`/`intelligence`/`agility`/`spirit`, HIT = `hit`, EVA = `evasion`, PCRIT = `physicalCritical`, Rate = `encounterRate`, EXP = `experience`.

| Id | Name | HP | SP | PD | MD | PA | MA | STR | INT | AGI | SPI | HIT | EVA | PCRIT | Rate | EXP | Money |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `monster-1044` | 燈影蝙蝠 | 49 | 80 | 20 | 10 | 11 | 11 | 16 | 16 | 20 | 16 | — | — | — | 0 | 65 | 39 |
| `monster-1045` | 提燈侏儒 | 76 | 80 | 20 | 10 | 11 | 11 | 16 | 16 | 16 | 16 | — | — | — | 0 | 89 | 39 |
| `monster-1046` | 書頁怪 | 49 | 80 | 11 | 23 | 11 | 11 | 16 | 16 | 16 | 16 | — | — | — | 0 | 77 | 39 |
| `monster-1047` | 晶礦石人 | 121 | 60 | 20 | 10 | 31 | 11 | 16 | 16 | 16 | 16 | — | — | — | 0 | 116 | 39 |
| `monster-1048` | 礦坑蜥蜴 | 75 | 60 | 26 | 13 | 5 | 5 | 16 | 16 | 16 | 16 | — | — | — | 0 | 106 | 39 |
| `monster-1049` | 擬態寶箱 | 75 | 80 | 20 | 10 | 11 | 11 | 15 | 15 | 7 | 15 | — | — | 31 | 0 | 94 | 39 |
| `monster-1050` | 地道腐屍 | 119 | 80 | 16 | 8 | 11 | 11 | 15 | 15 | 15 | 15 | — | — | — | 0 | 110 | 39 |
| `monster-1051` | 空洞魔女 | 74 | 80 | 13 | 25 | 11 | 11 | 15 | 15 | 15 | 15 | — | — | — | 0 | 110 | 38 |
| `monster-1052` | 試鍊石牛 | 85 | 60 | 23 | 11 | 12 | 12 | 18 | 18 | 18 | 18 | — | — | — | 0 | 114 | 38 |
| `monster-1053` | 喚獸師 | 164 | 110 | 10 | 20 | 11 | 11 | 15 | 15 | 15 | 25 | — | — | — | 85 | 522 | 135 |
| `monster-1054` | 迷途幼獸 | 58 | 70 | 15 | 8 | 8 | 8 | 12 | 12 | 12 | 12 | — | — | — | 0 | 67 | 38 |
| `monster-1055` | 長腿走鳥 | 72 | 70 | 19 | 9 | 10 | 10 | 15 | 15 | 19 | 15 | — | — | — | 0 | 85 | 38 |
| `monster-1056` | 苔背土獸 | 115 | 70 | 19 | 9 | 30 | 10 | 15 | 15 | 15 | 15 | — | — | — | 0 | 112 | 38 |
| `monster-1057` | 焰鬃獸 | 71 | 90 | 24 | 12 | 10 | 10 | 15 | 15 | 15 | 15 | — | — | — | 0 | 102 | 37 |
| `monster-1058` | 霜角鹿 | 71 | 90 | 9 | 19 | 10 | 10 | 14 | 14 | 14 | 14 | — | — | — | 0 | 91 | 37 |
| `monster-1059` | 雷羽鳥 | 46 | 70 | 9 | 18 | 10 | 10 | 14 | 23 | 14 | 14 | — | — | — | 0 | 74 | 37 |
| `monster-1060` | 草原白虎 | 70 | 90 | 18 | 9 | 10 | 10 | 14 | 14 | 14 | 14 | — | — | 28 | 0 | 93 | 37 |
| `monster-1061` | 花冠精靈 | 69 | 90 | 9 | 18 | 10 | 29 | 14 | 14 | 14 | 14 | — | — | — | 0 | 94 | 36 |
| `monster-1062` | 食夢獸 | 69 | 90 | 9 | 18 | 10 | 10 | 14 | 14 | 14 | 23 | — | — | — | 0 | 97 | 36 |
| `monster-1063` | 月光獨角獸 | 200 | 120 | 12 | 24 | 13 | 13 | 18 | 18 | 18 | 18 | — | — | — | 85 | 648 | 128 |
| `monster-1064` | 雲端哨鳥 | 43 | 80 | 17 | 9 | 10 | 10 | 14 | 14 | 14 | 14 | — | 30 | — | 0 | 63 | 35 |
| `monster-1065` | 城門衛士 | 66 | 100 | 17 | 9 | 27 | 10 | 13 | 13 | 13 | 13 | — | — | — | 0 | 80 | 35 |
| `monster-1066` | 浮雲精 | 43 | 80 | 10 | 19 | 10 | 10 | 13 | 13 | 13 | 13 | — | — | — | 0 | 71 | 35 |
| `monster-1067` | 巡城武者 | 66 | 100 | 19 | 10 | 9 | 9 | 13 | 13 | 13 | 13 | — | — | — | 0 | 90 | 35 |
| `monster-1068` | 鐘樓石像 | 104 | 80 | 17 | 8 | 22 | 22 | 13 | 13 | 6 | 13 | — | — | — | 0 | 109 | 34 |
| `monster-1069` | 見習天使 | 64 | 100 | 8 | 17 | 9 | 9 | 13 | 13 | 13 | 13 | — | — | — | 0 | 87 | 34 |
| `monster-1070` | 持槍天使 | 64 | 100 | 16 | 8 | 9 | 9 | 13 | 13 | 13 | 13 | 21 | — | 26 | 0 | 88 | 34 |
| `monster-1071` | 聖堂怨靈 | 64 | 100 | 8 | 17 | 27 | 4 | 13 | 13 | 13 | 13 | — | — | — | 0 | 93 | 34 |
| `monster-1072` | 殿堂審判者 | 72 | 80 | 9 | 19 | 10 | 10 | 15 | 15 | 15 | 15 | — | — | — | 0 | 106 | 33 |
| `monster-1073` | 六翼使者 | 270 | 130 | 11 | 21 | 12 | 12 | 17 | 17 | 17 | 17 | — | — | — | 85 | 732 | 117 |
| `monster-1074` | 沙灘毛蟹 | 60 | 90 | 16 | 8 | 25 | 3 | 12 | 12 | 12 | 12 | — | — | — | 0 | 73 | 32 |
| `monster-1075` | 淺灘鱷 | 94 | 90 | 20 | 10 | 9 | 9 | 12 | 12 | 8 | 12 | — | — | — | 0 | 104 | 31 |
| `monster-1076` | 椰影妖精 | 60 | 90 | 8 | 15 | 9 | 9 | 12 | 12 | 12 | 12 | — | 26 | — | 0 | 77 | 32 |
| `monster-1077` | 巡林人馬 | 59 | 110 | 15 | 8 | 9 | 9 | 12 | 12 | 12 | 12 | 19 | — | — | 0 | 78 | 31 |
| `monster-1078` | 人馬戰士 | 58 | 90 | 19 | 10 | 8 | 8 | 12 | 12 | 12 | 12 | — | — | 23 | 0 | 88 | 31 |
| `monster-1079` | 火樹 | 94 | 110 | 8 | 15 | 9 | 9 | 12 | 12 | 5 | 12 | — | — | — | 0 | 107 | 31 |
| `monster-1080` | 湖泊電鰻 | 58 | 110 | 7 | 15 | 8 | 8 | 12 | 12 | 15 | 12 | — | — | — | 0 | 83 | 31 |
| `monster-1081` | 深水元素 | 58 | 90 | 7 | 15 | 3 | 24 | 12 | 12 | 12 | 12 | — | — | — | 0 | 86 | 31 |
| `monster-1082` | 山峰長嘴鷹 | 37 | 90 | 14 | 7 | 8 | 8 | 11 | 11 | 16 | 11 | — | — | — | 0 | 68 | 30 |
| `monster-1083` | 島龜王 | 326 | 140 | 12 | 6 | 32 | 32 | 11 | 11 | 11 | 11 | — | — | — | 85 | 637 | 106 |

#### Scenario: Values grow with the level met

- **GIVEN** `monster-1047` 晶礦石人 with 121 HP and 116 experience at level 1
- **WHEN** it is met at level 22
- **THEN** its HP and experience are the level 1 values multiplied by 1.05 to the power of 21 by the existing level rule, with no rule specific to these monsters

### Requirement: Encounter rows and recommended levels of the magic kingdom

Sub-place k (1 to 4) of a magic kingdom place SHALL use the level range from r + k − 1 to r + k, where r is 21 for place 2, 26 for place 8, 31 for place 12 and 36 for place 15. `encounters.json` SHALL hold exactly the 58 rows of the table below for the 40 monsters, each with the range of its sub-place. The `recommended` levels in `world.json` SHALL be 21 to 25 for place 2, 26 to 30 for place 8, 31 to 35 for place 12 and 36 to 40 for place 15. The names and order of the sub-places and every other place SHALL stay as they are.

#### Scenario: Rows by sub-place

- **WHEN** the official content is loaded
- **THEN** the encounter rows of the 40 monsters are exactly the rows below: 15 for place 2, 15 for place 8, 14 for place 12 and 14 for place 15

##### Example: the 58 rows

| Place | Sub-place | Levels | Monsters |
| --- | --- | --- | --- |
| 2 試鍊洞窟 | 1 燈影隧道 | 21 to 22 | `monster-1044` 燈影蝙蝠, `monster-1045` 提燈侏儒, `monster-1046` 書頁怪 |
| 2 試鍊洞窟 | 2 晶礦源地 | 22 to 23 | `monster-1046` 書頁怪, `monster-1047` 晶礦石人, `monster-1048` 礦坑蜥蜴, `monster-1053` 喚獸師 |
| 2 試鍊洞窟 | 3 狹窄地道 | 23 to 24 | `monster-1044` 燈影蝙蝠, `monster-1048` 礦坑蜥蜴, `monster-1049` 擬態寶箱, `monster-1050` 地道腐屍 |
| 2 試鍊洞窟 | 4 地底空洞 | 24 to 25 | `monster-1050` 地道腐屍, `monster-1051` 空洞魔女, `monster-1052` 試鍊石牛, `monster-1053` 喚獸師 |
| 8 幻獸森林 | 1 沉靜叢林 | 26 to 27 | `monster-1054` 迷途幼獸, `monster-1055` 長腿走鳥, `monster-1056` 苔背土獸 |
| 8 幻獸森林 | 2 秘密獸道 | 27 to 28 | `monster-1055` 長腿走鳥, `monster-1056` 苔背土獸, `monster-1057` 焰鬃獸, `monster-1058` 霜角鹿 |
| 8 幻獸森林 | 3 光輝草原 | 28 to 29 | `monster-1058` 霜角鹿, `monster-1059` 雷羽鳥, `monster-1060` 草原白虎, `monster-1063` 月光獨角獸 |
| 8 幻獸森林 | 4 精靈幻境 | 29 to 30 | `monster-1060` 草原白虎, `monster-1061` 花冠精靈, `monster-1062` 食夢獸, `monster-1063` 月光獨角獸 |
| 12 天空之城 | 1 雲端城堡 | 31 to 32 | `monster-1064` 雲端哨鳥, `monster-1065` 城門衛士, `monster-1066` 浮雲精 |
| 12 天空之城 | 2 輝煌都市 | 32 to 33 | `monster-1065` 城門衛士, `monster-1066` 浮雲精, `monster-1067` 巡城武者, `monster-1068` 鐘樓石像 |
| 12 天空之城 | 3 天使之廳 | 33 to 34 | `monster-1068` 鐘樓石像, `monster-1069` 見習天使, `monster-1070` 持槍天使, `monster-1071` 聖堂怨靈 |
| 12 天空之城 | 4 封神殿堂 | 34 to 35 | `monster-1070` 持槍天使, `monster-1072` 殿堂審判者, `monster-1073` 六翼使者 |
| 15 最果之島 | 1 黃金沙灘 | 36 to 37 | `monster-1074` 沙灘毛蟹, `monster-1075` 淺灘鱷, `monster-1076` 椰影妖精 |
| 15 最果之島 | 2 猛獸森林 | 37 to 38 | `monster-1076` 椰影妖精, `monster-1077` 巡林人馬, `monster-1078` 人馬戰士, `monster-1079` 火樹 |
| 15 最果之島 | 3 密林湖泊 | 38 to 39 | `monster-1075` 淺灘鱷, `monster-1080` 湖泊電鰻, `monster-1081` 深水元素, `monster-1083` 島龜王 |
| 15 最果之島 | 4 荒者山峰 | 39 to 40 | `monster-1078` 人馬戰士, `monster-1082` 山峰長嘴鷹, `monster-1083` 島龜王 |

#### Scenario: A monster in two sub-places is stronger in the later one

- **GIVEN** `monster-1044` 燈影蝙蝠 with rows in sub-places 1 and 3 of place 2
- **WHEN** the encounter rows are read
- **THEN** its row in sub-place 1 has levels 21 to 22 and its row in sub-place 3 has levels 23 to 24

#### Scenario: Recommended levels

- **WHEN** `GET /api/world` is requested with the official content
- **THEN** places 2, 8, 12 and 15 report the recommended levels 21 to 25, 26 to 30, 31 to 35 and 36 to 40

### Requirement: Monster-only skills of the magic kingdom

The official content SHALL hold the 19 skills `skill-1012` to `skill-1030` of the tables below. Each SHALL be an active skill with timing `BeforeAttack`, 5 levels, 0 money at every level, a `Chance` 100 condition and a `SkillPoints` cost that is the same at every level, the same cooldown at every level, and no job SHALL teach any of them. The attack skills SHALL have role `Attack` and one strike entry; the others SHALL have role `Support` and no strike entry. They SHALL be built only from effect, condition, strike and modifier kinds that exist before this change, and no code of the game SHALL change for them. Each SHALL have the description of the table, and they SHALL count as kept custom content, not as imported skills.

#### Scenario: Skills by level

- **WHEN** the official content is loaded
- **THEN** each of the 19 skills has the role, cooldown, cost and per-level value below

##### Example: the 19 skills

V is the value that changes with the level; everything else is the same at every level.

| Skill | Name | Role | Cooldown | SP cost | What a level does | Value at levels 1 to 5 |
| --- | --- | --- | --- | --- | --- | --- |
| `skill-1012` | 連咬 | `Attack` | 4 | 8 | two physical hits, each at V% of physical damage | 60, 65, 70, 75, 80 |
| `skill-1013` | 舉燈 | `Support` | 6 | 8 | raises the caster's `HitRating` by V% for 3 rounds | 20, 25, 30, 35, 40 |
| `skill-1014` | 蝕頁 | `Support` | 6 | 10 | lowers the opponent's `MagicArmor` by V% for 3 rounds | 20, 25, 30, 35, 40 |
| `skill-1015` | 蓄力重咬 | `Attack` | 6 | 12 | one physical hit at V% of physical damage that lands 1 round after the activation (`strikeDelayRounds` 1) | 220, 235, 250, 265, 280 |
| `skill-1016` | 腐毒 | `Attack` | 2 | 6 | one physical hit at 80% of physical damage; on hit a `DamageOverTime` of V × physical damage for 4 rounds, 1 layer per application, at most 5 layers | 0.1, 0.12, 0.14, 0.16, 0.18 |
| `skill-1017` | 火球 | `Attack` | 4 | 12 | one magic hit at V% of magic damage | 150, 160, 170, 180, 190 |
| `skill-1018` | 喚獸咒 | `Support` | 6 | 10 | raises the caster's `MagicDamage` by V% for 3 rounds | 25, 30, 35, 40, 45 |
| `skill-1019` | 灼咬 | `Attack` | 4 | 8 | one physical hit at 100% of physical damage; on hit a `DamageOverTime` of V × physical damage for 3 rounds | 0.2, 0.25, 0.3, 0.35, 0.4 |
| `skill-1020` | 霜息 | `Support` | 6 | 10 | lowers the opponent's `EvasionRating` by V% for 3 rounds | 20, 25, 30, 35, 40 |
| `skill-1021` | 連撲 | `Attack` | 4 | 10 | two physical hits, each at V% of physical damage | 70, 75, 80, 85, 90 |
| `skill-1022` | 治癒微光 | `Support` | 5 | 12 | when the caster's HP is below 60%, restores V% of the caster's maximum HP | 15, 18, 21, 24, 27 |
| `skill-1023` | 食夢 | `Support` | 5 | 6 | takes V SP from the opponent | 15, 20, 25, 30, 35 |
| `skill-1024` | 月華 | `Support` | 5 | 12 | when the caster's HP is below 80%, restores V × spirit HP each round for 3 rounds | 0.5, 0.6, 0.7, 0.8, 0.9 |
| `skill-1025` | 堅守 | `Support` | 6 | 10 | raises the caster's `PhysicalArmor` by V% for 3 rounds | 25, 30, 35, 40, 45 |
| `skill-1026` | 破甲槍 | `Attack` | 4 | 12 | one physical hit at 120% of physical damage that ignores V% of the defender's physical armor | 30, 35, 40, 45, 50 |
| `skill-1027` | 光羽 | `Attack` | 5 | 18 | three magic hits, each at V% of magic damage | 60, 65, 70, 75, 80 |
| `skill-1028` | 連射 | `Attack` | 4 | 10 | two physical hits, each at V% of physical damage | 65, 70, 75, 80, 85 |
| `skill-1029` | 落火 | `Attack` | 4 | 10 | one magic hit at 100% of magic damage; on hit a `DamageOverTime` of V × magic damage for 3 rounds | 0.2, 0.25, 0.3, 0.35, 0.4 |
| `skill-1030` | 放電 | `Attack` | 5 | 12 | one magic hit at 110% of magic damage; on hit a V% chance to stun the target for 1 round | 25, 30, 35, 40, 45 |

#### Scenario: How each skill is written

- **WHEN** a level of one of the 19 skills is read from `skills.json`
- **THEN** its strike entry (attack skills) or its effect and extra condition (support skills) is the one below with V replaced by the value of that level, an attack skill has an empty `effects` list, and a support skill has no `strikes`

##### Example: parts of each skill

| Skill | Written as (V is the value of the level) |
| --- | --- |
| `skill-1012` 連咬 | `{"source": "PhysicalDamage", "percent": V, "hits": 2, "damageType": "Physical"}` |
| `skill-1013` 舉燈 | `effect {"kind": "StatChange", "target": "Caster", "stat": "HitRating", "percent": V, "rounds": 3}` |
| `skill-1014` 蝕頁 | `effect {"kind": "StatChange", "target": "Opponent", "stat": "MagicArmor", "percent": -V, "rounds": 3}` |
| `skill-1015` 蓄力重咬 | `{"source": "PhysicalDamage", "percent": V, "damageType": "Physical"} with level field "strikeDelayRounds": 1` |
| `skill-1016` 腐毒 | `{"source": "PhysicalDamage", "percent": 80, "damageType": "Physical", "onHit": [{"kind": "DamageOverTime", "scaling": [{"basis": "PhysicalDamage", "ratio": V}], "rounds": 4, "layers": {"perApplication": 1, "maximum": 5}}]}` |
| `skill-1017` 火球 | `{"source": "MagicDamage", "percent": V, "damageType": "Magic"}` |
| `skill-1018` 喚獸咒 | `effect {"kind": "StatChange", "target": "Caster", "stat": "MagicDamage", "percent": V, "rounds": 3}` |
| `skill-1019` 灼咬 | `{"source": "PhysicalDamage", "percent": 100, "damageType": "Physical", "onHit": [{"kind": "DamageOverTime", "scaling": [{"basis": "PhysicalDamage", "ratio": V}], "rounds": 3}]}` |
| `skill-1020` 霜息 | `effect {"kind": "StatChange", "target": "Opponent", "stat": "EvasionRating", "percent": -V, "rounds": 3}` |
| `skill-1021` 連撲 | `{"source": "PhysicalDamage", "percent": V, "hits": 2, "damageType": "Physical"}` |
| `skill-1022` 治癒微光 | `conditions [{"kind": "HitPointsBelow", "percent": 60}, {"kind": "Chance", "percent": 100}], effect {"kind": "Restore", "resource": "HitPoints", "percentOfMaximum": V, "rounds": 1}` |
| `skill-1023` 食夢 | `effect {"kind": "ReduceSkillPoints", "amount": V, "rounds": 0}` |
| `skill-1024` 月華 | `conditions [{"kind": "HitPointsBelow", "percent": 80}, {"kind": "Chance", "percent": 100}], effect {"kind": "RestoreOverTime", "resource": "HitPoints", "scaling": [{"basis": "Spirit", "ratio": V}], "rounds": 3}` |
| `skill-1025` 堅守 | `effect {"kind": "StatChange", "target": "Caster", "stat": "PhysicalArmor", "percent": V, "rounds": 3}` |
| `skill-1026` 破甲槍 | `{"source": "PhysicalDamage", "percent": 120, "damageType": "Physical", "modifiers": [{"kind": "IgnoreArmor", "percent": V}]}` |
| `skill-1027` 光羽 | `{"source": "MagicDamage", "percent": V, "hits": 3, "damageType": "Magic"}` |
| `skill-1028` 連射 | `{"source": "PhysicalDamage", "percent": V, "hits": 2, "damageType": "Physical"}` |
| `skill-1029` 落火 | `{"source": "MagicDamage", "percent": 100, "damageType": "Magic", "onHit": [{"kind": "DamageOverTime", "scaling": [{"basis": "MagicDamage", "ratio": V}], "rounds": 3}]}` |
| `skill-1030` 放電 | `{"source": "MagicDamage", "percent": 110, "damageType": "Magic", "onHit": [{"kind": "Stun", "chance": V, "rounds": 1}]}` |

#### Scenario: Descriptions

- **WHEN** the official content is loaded
- **THEN** each skill has the description below

##### Example: descriptions

| Skill | Description |
| --- | --- |
| `skill-1012` 連咬 | 撲上來連咬兩口，不給人喘息。 |
| `skill-1013` 舉燈 | 把提燈舉高，看清對手的一舉一動。 |
| `skill-1014` 蝕頁 | 書頁翻飛，字跡爬上對手的護具。 |
| `skill-1015` 蓄力重咬 | 蓋子慢慢張到最大，下一回合狠狠咬下。 |
| `skill-1016` 腐毒 | 抓痕滲進腐毒，越積越深。 |
| `skill-1017` 火球 | 掌心凝出一顆火球，筆直砸過來。 |
| `skill-1018` 喚獸咒 | 低聲念咒，召來的幻影讓魔力高漲。 |
| `skill-1019` 灼咬 | 帶著火星的一咬，傷口持續發燙。 |
| `skill-1020` 霜息 | 呼出一口寒氣，凍得人手腳發僵。 |
| `skill-1021` 連撲 | 壓低身子，接連撲上來兩次。 |
| `skill-1022` 治癒微光 | 一點柔和的光落在傷口上。 |
| `skill-1023` 食夢 | 張口一吸，連精神都被吃掉一塊。 |
| `skill-1024` 月華 | 月光灑下，傷口一點一點闔上。 |
| `skill-1025` 堅守 | 架起盾牌，一步也不退。 |
| `skill-1026` 破甲槍 | 槍尖專挑護甲的縫隙刺進去。 |
| `skill-1027` 光羽 | 六片羽翼同時展開，光羽接連落下。 |
| `skill-1028` 連射 | 搭箭、放弦，第二支箭緊跟著第一支。 |
| `skill-1029` 落火 | 枝頭的火星落下，沾上就燒個不停。 |
| `skill-1030` 放電 | 水面一亮，電流竄過全身。 |

#### Scenario: No job teaches them

- **WHEN** the job list is requested with the official content
- **THEN** no job lists any of `skill-1012` to `skill-1030`

#### Scenario: A delayed strike lands a round later

- **GIVEN** `monster-1049` 擬態寶箱 activates `skill-1015` 蓄力重咬 in round 3 of a battle
- **WHEN** the battle goes on
- **THEN** the strike of the skill is resolved 1 round after the activation by the existing rule for `strikeDelayRounds`, and not in round 3

### Requirement: Skills of the magic kingdom monsters

`monster-skills.json` SHALL hold exactly the 24 rows of the table below for the 40 monsters, each at level 1, and the other 18 monsters SHALL have no skill. The level a monster uses SHALL follow the existing rule (the row's level plus one for every 10 monster levels above 1, capped at the skill's levels), and the row's rate SHALL replace the skill's `Chance` condition as before. `skill-1006` 雙連斬 and `skill-1007` 怨嘆 of the `central-continent-monsters` capability SHALL be reused as they are, with their 3 levels.

#### Scenario: Skill rows

- **WHEN** the official content is loaded
- **THEN** the monster skill rows of the 40 monsters are exactly the rows below: 8 for place 2, 6 for place 8, 6 for place 12 and 4 for place 15

##### Example: the 24 rows

| Monster | Skill | Level | Rate |
| --- | --- | --- | --- |
| `monster-1044` 燈影蝙蝠 | `skill-1012` 連咬 | 1 | 35 |
| `monster-1045` 提燈侏儒 | `skill-1013` 舉燈 | 1 | 35 |
| `monster-1046` 書頁怪 | `skill-1014` 蝕頁 | 1 | 35 |
| `monster-1049` 擬態寶箱 | `skill-1015` 蓄力重咬 | 1 | 30 |
| `monster-1050` 地道腐屍 | `skill-1016` 腐毒 | 1 | 40 |
| `monster-1051` 空洞魔女 | `skill-1017` 火球 | 1 | 35 |
| `monster-1053` 喚獸師 | `skill-1018` 喚獸咒 | 1 | 30 |
| `monster-1053` 喚獸師 | `skill-1007` 怨嘆 | 1 | 30 |
| `monster-1057` 焰鬃獸 | `skill-1019` 灼咬 | 1 | 35 |
| `monster-1058` 霜角鹿 | `skill-1020` 霜息 | 1 | 35 |
| `monster-1060` 草原白虎 | `skill-1021` 連撲 | 1 | 35 |
| `monster-1061` 花冠精靈 | `skill-1022` 治癒微光 | 1 | 50 |
| `monster-1062` 食夢獸 | `skill-1023` 食夢 | 1 | 35 |
| `monster-1063` 月光獨角獸 | `skill-1024` 月華 | 1 | 50 |
| `monster-1065` 城門衛士 | `skill-1025` 堅守 | 1 | 35 |
| `monster-1067` 巡城武者 | `skill-1006` 雙連斬 | 1 | 35 |
| `monster-1069` 見習天使 | `skill-1022` 治癒微光 | 1 | 50 |
| `monster-1070` 持槍天使 | `skill-1026` 破甲槍 | 1 | 35 |
| `monster-1071` 聖堂怨靈 | `skill-1007` 怨嘆 | 1 | 40 |
| `monster-1073` 六翼使者 | `skill-1027` 光羽 | 1 | 35 |
| `monster-1077` 巡林人馬 | `skill-1028` 連射 | 1 | 35 |
| `monster-1079` 火樹 | `skill-1029` 落火 | 1 | 35 |
| `monster-1080` 湖泊電鰻 | `skill-1030` 放電 | 1 | 30 |
| `monster-1083` 島龜王 | `skill-1025` 堅守 | 1 | 30 |

#### Scenario: The skill level follows the monster level

- **WHEN** a monster of the table below is met at the level shown
- **THEN** it uses the skill at the level shown

##### Example: levels used

| Monster | Skill | Met at level | Skill level used |
| --- | --- | --- | --- |
| `monster-1044` 燈影蝙蝠 | `skill-1012` 連咬 | 21 | 3 |
| `monster-1060` 草原白虎 | `skill-1021` 連撲 | 30 | 3 |
| `monster-1073` 六翼使者 | `skill-1027` 光羽 | 35 | 4 |
| `monster-1067` 巡城武者 | `skill-1006` 雙連斬 | 32 | 3 (the skill has 3 levels) |

### Requirement: Rare monsters of the magic kingdom

`monster-1053` 喚獸師, `monster-1063` 月光獨角獸, `monster-1073` 六翼使者 and `monster-1083` 島龜王 SHALL have `encounterRate` 85 and `rarity` `Rare`, and SHALL NOT write `hatchable`, so they can hatch from their place's egg. Each SHALL carry the drops of the table below, in that order: the drops that are not equipment of the removed monsters named in the table, with their `dropRarity` unchanged. The other 36 monsters SHALL have `encounterRate` 0, SHALL NOT write `rarity` or `hatchable`, and SHALL have no drops of their own.

#### Scenario: Rarity and hatching

- **WHEN** the monster overview is read with the official content
- **THEN** the four rare monsters are `Rare` and hatchable, and the other 36 are `Common` and hatchable

#### Scenario: Rare monsters carry drops

- **WHEN** the official content is loaded
- **THEN** each rare monster has exactly the drops below and every other monster of the 40 has none

##### Example: drops of the rare monsters

| Monster | Drops taken from | Drops (`item id` name: `dropRarity`) |
| --- | --- | --- |
| `monster-1053` 喚獸師 | `monster-140` 邪惡侏儒 | `item-287` 體質之水: 1008 |
| `monster-1063` 月光獨角獸 | `monster-193` 五大精靈 | `item-285` 智力之水: 878, `item-1247` 萬物之源: 150, `item-1254` 無懼之心: 320, `item-358` 火藥: 140, `item-406` 聖潔之花: 140 |
| `monster-1073` 六翼使者 | `monster-472` 戰龍 安卡薩力斯 and `monster-474` 幻獸 天狼 | `item-3307` 上古武器碎片: 900, `item-3308` 上古防具碎片: 900 |
| `monster-1083` 島龜王 | `monster-247` 人馬首領 | `item-1254` 無懼之心: 205, `item-1255` 聖輝粉末: 250, `item-285` 智力之水: 430, `item-333` 硬殼: 190, `item-376` 巫女髮簪: 500, `item-1923` 紫精鍊石LV1: 420 |

### Requirement: Place drop tables of the magic kingdom carry the old drops that are not equipment

Each of places 2, 8, 12 and 15 SHALL keep its region egg entry first in its `drops` and SHALL add one entry for every item that is not equipment (capability `equipment-drops`) that the removed ordinary monsters of that place dropped (the five monsters whose drops went to the rare monsters excepted), so that no such item loses its only drop source. The entries SHALL follow the order of those monsters in `monsters.json` before this change and of each monster's own drops, an item appearing once at its first position. An entry's `dropRarity` SHALL be N divided by the sum of 1 ÷ `dropRarity` over every drop of that item among those monsters, rounded half away from zero, where N is the number of those monsters, so that the average chance per fight stays what it was.

#### Scenario: Entries per place

- **WHEN** the official content is loaded
- **THEN** each place has the entries below after its egg

##### Example: place drop tables

| Place | Monsters merged (N) | Entries after the egg | First entry | Second entry | Last entry | Sum of 1 ÷ dropRarity over the entries |
| --- | --- | --- | --- | --- | --- | --- |
| 2 試鍊洞窟 | 11 | 12 | `item-464` 花之詩集: 6435 | `item-1913` 黃精鍊石LV1: 4620 | `item-184` 黃金: 891 | 0.00411 |
| 8 幻獸森林 | 17 | 18 | `item-1223` 聖音魔石LV1: 3230 | `item-1195` 熱血魔石LV1: 3230 | `item-1913` 黃精鍊石LV1: 7140 | 0.00434 |
| 12 天空之城 | 14 | 11 | `item-1903` 紅精鍊石LV1: 5880 | `item-1913` 黃精鍊石LV1: 5880 | `item-3306` 證明勳章: 420 | 0.00418 |
| 15 最果之島 | 19 | 31 | `item-1254` 無懼之心: 24700 | `item-475` 炎之詩集: 3040 | `bag-expansion-ticket` 背包擴充券: 7030 | 0.00581 |

##### Example: every entry

- Place 2 試鍊洞窟: `item-464` 花之詩集: 6435, `item-1913` 黃精鍊石LV1: 4620, `item-581` 力量魔石LV1: 1760, `item-589` 生命魔石LV1: 1980, `item-467` 奇之詩集: 6633, `item-469` 異之詩集: 6633, `item-471` 春之詩集: 6831, `item-404` 止血草: 4455, `item-1893` 綠精鍊石LV1: 4620, `item-613` 奮起魔石LV1: 3080, `item-617` 冥想魔石LV1: 3080, `item-184` 黃金: 891.
- Place 8 幻獸森林: `item-1223` 聖音魔石LV1: 3230, `item-1195` 熱血魔石LV1: 3230, `item-1211` 飄影魔石LV1: 3230, `item-1247` 萬物之源: 10200, `item-1239` 堅盾魔石LV1: 3230, `item-1923` 紫精鍊石LV1: 7140, `item-1243` 霧瀧魔石LV1: 3230, `item-1873` 黑精鍊石LV1: 3570, `item-1219` 絕色魔石LV1: 3400, `item-1235` 咒力魔石LV1: 3400, `item-1231` 魂殺魔石LV1: 3400, `item-1254` 無懼之心: 11390, `item-376` 巫女髮簪: 28900, `item-438` 160000HP回復劑: 1700, `item-393` 珍珠: 7140, `item-1285` 龍紋捲軸: 4250, `item-1337` 迷幻毒藥: 6120, `item-1913` 黃精鍊石LV1: 7140.
- Place 12 天空之城: `item-1903` 紅精鍊石LV1: 5880, `item-1913` 黃精鍊石LV1: 5880, `item-3303` 戰神之矛: 4032, `item-1863` 白精鍊石LV1: 5880, `item-337` 瑪那樹葉: 13608, `item-3302` 光毛鱗: 4620, `item-338` 天堂羽毛: 15876, `item-3304` 天堂鳥肉: 4060, `item-3300` 黃昏之鑰: 4480, `item-3305` 聖物: 4550, `item-3306` 證明勳章: 420.
- Place 15 最果之島: `item-1254` 無懼之心: 24700, `item-475` 炎之詩集: 3040, `item-621` 迅風魔石LV1: 2090, `item-561` 青綠果實: 8170, `item-1256` 龍之淚: 16340, `item-306` 鋼鐵: 22800, `item-1923` 紫精鍊石LV1: 3990, `item-343` 魔法染料: 13300, `item-1883` 藍精鍊石LV1: 2660, `item-633` 祝福魔石LV1: 3420, `item-527` 活性布料: 11970, `item-1257` 淵紅液體: 9500, `item-480` 新式火藥劑量表: 5320, `item-1913` 黃精鍊石LV1: 3990, `item-407` 暗之刃印記: 4750, `item-1258` 抓不住的光: 7790, `item-434` 空白書．絢雲: 8721, `item-565` 火樹精華: 8550, `item-373` 黏稠液體: 4370, `item-525` 密銀金屬礦石: 14706, `item-400` 月光花: 3800, `item-1873` 黑精鍊石LV1: 3990, `item-452` 五線譜: 24700, `item-358` 火藥: 7030, `item-537` 世界之水: 3800, `item-395` 黑暗盒: 32300, `item-1299` 世界樹之枝: 2850, `item-1287` 最果水源: 3800, `item-1300` 水之碎片: 3990, `item-1863` 白精鍊石LV1: 3990, `bag-expansion-ticket` 背包擴充券: 7030.

#### Scenario: Every old drop that is not equipment still has a source in its place

- **WHEN** the items that are not equipment among the drops of the 66 removed monsters are compared with the place tables and the rare monsters' drops
- **THEN** each of those 72 items is in the drop table of every place where one of those monsters dropped it, or in the drops of that place's rare monster

#### Scenario: The ordinary monsters drop nothing themselves

- **GIVEN** the player wins against `monster-1044` 燈影蝙蝠 in place 2
- **WHEN** the drops are rolled
- **THEN** only the entries of place 2's drop table are rolled

### Requirement: Missions that depended on the removed magic kingdom monsters or cannot be completed leave the content

The 10 regular missions that had a removed ordinary monster of places 2, 8, 12 and 15 as a kill target, as the pet to hand in or as the pet reward, other than the four retargeted missions of the next requirement, SHALL be removed from the official content. Every regular mission that cannot be completed SHALL be removed too. The 33 regular missions that ask for equipment (capability `equipment-drops`) without a source SHALL be removed. An item has a source when the shop sells it, a remaining recipe whose materials all have a source makes it, a remaining mission rewards it or the honour shop exchanges it; an item that is not equipment also has a source when a remaining monster or a place drops it. They SHALL be removed together with the 52 missions that require a removed mission, directly or through other removed missions, as a prerequisite, together with the 25 missions that ask for an item that is not equipment and has no source: 8 of them (`mission-45`, `mission-103`, `mission-112`, `mission-126`, `mission-129`, `mission-181`, `mission-207`, `mission-208`) ask for an item that only a removed mission gave, and 17 of them (`mission-240` to `mission-253`, `mission-256`, `mission-257` and `mission-290`) ask for an item that had no source before this change. They SHALL be removed together with the 31 mission monsters that belong only to those missions, with their encounter rows and skill rows, and together with the 23 recipes `recipe-174` to `recipe-196`, whose `requiredMissionId` names a removed mission. No remaining mission SHALL have a removed mission as a prerequisite or in `conflictsWith`, no remaining recipe SHALL require a removed mission, and no remaining regular mission SHALL ask for an item without a source. Every other remaining mission SHALL be unchanged apart from the retargeted missions and the daily pools. The items that only the removed missions or recipes gave SHALL stay in `items.json`. Saved mission records of removed missions SHALL stay in the database and SHALL be skipped as records of missions that are not in the content already are; no migration SHALL be added.

#### Scenario: Removed missions, mission monsters and recipes

- **WHEN** the official content is loaded
- **THEN** none of the missions, monsters and recipes below exists, loading succeeds, the 8 daily missions are all still there, and the content has 120 fewer missions, 31 fewer mission monsters and 23 fewer recipes than before this change (155 missions, 57 mission monsters and 170 recipes when counted from the content of 2026-12-23)

##### Example: removed records

Missions (`mission-<n>`): 10, 11, 13, 14, 32, 33, 34, 44, 45, 48, 49, 50, 61, 73, 79, 80, 83, 84, 87, 93, 95, 100, 101, 103, 112, 113, 114, 115, 116, 117, 118, 119, 126, 128, 129, 131, 133, 134, 148, 149, 150, 151, 152, 153, 154, 164, 167, 171, 172, 178, 179, 180, 181, 187, 188, 189, 206, 207, 208, 209, 210, 211, 212, 213, 214, 215, 216, 217, 218, 240, 241, 242, 243, 244, 245, 246, 247, 248, 249, 250, 251, 252, 253, 254, 255, 256, 257, 266, 267, 269, 270, 290, 291, 294, 295, 296, 297, 298, 299, 300, 301, 302, 303, 304, 305, 306, 307, 308, 309, 310, 311, 312, 313, 314, 315, 316, 317, 325, 326, 327.

Of these, the 10 that name a removed monster themselves are 73, 95, 151, 178, 187, 212, 213, 316, 317, 325, and the 33 removed because they ask for equipment without a source are 10, 11, 13, 14, 32, 33, 44, 48, 49, 50, 61, 80, 83, 84, 87, 93, 100, 101, 115, 116, 117, 118, 128, 131, 133, 164, 206, 211, 254, 255, 294, 299, 313.

Mission monsters (`monster-<n>`): 221, 222, 256, 265, 266, 281, 282, 283, 284, 285, 298, 313, 319, 334, 336, 338, 433, 434, 436, 437, 438, 466, 467, 468, 469, 477, 478, 486, 487, 488, 489.

Recipes (`recipe-<n>`): 174 to 196.

#### Scenario: Missions that could no longer be completed are removed too

- **WHEN** the official content is loaded
- **THEN** none of the missions below is in it, and no remaining mission asks for any of the items below

##### Example: items only a removed mission gave

| Removed mission | Asks for | Only given by |
| --- | --- | --- |
| `mission-45` | `item-427`, `item-428`, `item-430` | `mission-131`, `mission-134`, `mission-154` |
| `mission-103`, `mission-207` | `item-510` | `mission-100` |
| `mission-112` | `item-435` | `mission-48` |
| `mission-126` | `item-531` | `mission-128` |
| `mission-129` | `item-485` | `mission-84` |
| `mission-181` | `item-498` | `mission-95` |
| `mission-208` | `item-440` | `mission-50` |

#### Scenario: Remaining missions only ask for items with a source

- **WHEN** every item in the `deliver` lists of the remaining regular missions is looked up
- **THEN** each one is sold by the shop, made by a remaining recipe whose materials all have a source, rewarded by a remaining mission or exchanged by the honour shop, or, when it is not equipment, dropped by a remaining monster or a place

##### Example: equipment that only monsters and places dropped

- **GIVEN** `mission-294` asks for `item-230` 星星髮夾, which had no source other than drops
- **WHEN** the official content is loaded
- **THEN** `mission-294` is not in it, and neither are the missions that follow it, while its prerequisite `mission-293` stays

##### Example: equipment whose only recipe cannot be made

- **GIVEN** `mission-44` asks for `item-325` 勇者魂, which only `recipe-15` makes, and `recipe-15` needs 黃金之鎧, equipment without a source
- **WHEN** the official content is loaded
- **THEN** `mission-44` is not in it, and `recipe-15` stays

##### Example: an item that never had a source

- **GIVEN** `mission-240` 狂戰士修煉(無我) asks for `item-1842` 滅心能量, which no shop, recipe, mission, exchange, monster or place gives
- **WHEN** the official content is loaded
- **THEN** `mission-240` is not in it

##### Example: a mission behind one that cannot be completed

- **GIVEN** `mission-266` 賢人探尋 has `mission-256` as its prerequisite, and `mission-256` asks for an item without a source
- **WHEN** the official content is loaded
- **THEN** `mission-266`, `mission-267`, `mission-269` and `mission-270` are not in it, and neither are their mission monsters `monster-433`, `monster-434`, `monster-436`, `monster-437` and `monster-438`

#### Scenario: The main quest chain stays

- **WHEN** the official content is loaded
- **THEN** `mission-104` to `mission-110` and `mission-201` exist with the prerequisites they had before

#### Scenario: No mission gives a pet and no recipe needs a mission

- **WHEN** the official content is loaded
- **THEN** no mission has a pet reward and no recipe has `requiredMissionId`

### Requirement: Four missions use the redesigned magic kingdom monsters

The missions `mission-106` 末日的尾端(3), `mission-107` 末日的尾端(4), `mission-292` 證明實力 and `mission-293` 幻獸的狂亂 SHALL stay in the official content with the kill targets of the table below, in that order, each an ordinary monster of the mission's place with `encounterRate` 0. The pet that `mission-292` asks for SHALL change from `monster-113` 迷路的幻獸 to `monster-1054` 迷途幼獸, an ordinary hatchable monster of place 8. The counts, titles, descriptions, levels, prerequisites and rewards of the four missions SHALL NOT change.

#### Scenario: Retargeted missions

- **WHEN** the official content is loaded
- **THEN** each mission below has exactly the new kill targets, `mission-292` has `deliverPet` `monster-1054`, and the missions are otherwise as before

##### Example: kill targets

| Mission | Place | Target before | Target after |
| --- | --- | --- | --- |
| `mission-106` 末日的尾端(3) | 2 | `monster-12` 腐屍 ×10 | `monster-1050` 地道腐屍 ×10 |
| `mission-107` 末日的尾端(4) | 2 | `monster-104` 書怪 ×10 | `monster-1046` 書頁怪 ×10 |
| `mission-292` 證明實力 | 8 | `monster-126` 月神 ×10 | `monster-1062` 食夢獸 ×10 |
| `mission-292` 證明實力 | 8 | `monster-122` 幻獸 奧汀 ×10 | `monster-1060` 草原白虎 ×10 |
| `mission-293` 幻獸的狂亂 | 8 | `monster-124` 幻獸 仙人掌 ×10 | `monster-1061` 花冠精靈 ×10 |
| `mission-293` 幻獸的狂亂 | 8 | `monster-125` 幻獸 土撥鼠 ×10 | `monster-1056` 苔背土獸 ×10 |
| `mission-293` 幻獸的狂亂 | 8 | `monster-120` 幻獸 不死鳥 ×10 | `monster-1059` 雷羽鳥 ×10 |

#### Scenario: A win counts for the retargeted mission

- **GIVEN** a player with `mission-106` open and progress 9
- **WHEN** the player beats `monster-1050` 地道腐屍 in place 2
- **THEN** the progress is 10 and the mission can be completed

#### Scenario: The pet of the retargeted mission can be obtained

- **GIVEN** a player with `mission-292` open, both kill targets full, and a carried `monster-1054` 迷途幼獸 hatched from the egg of place 8
- **WHEN** the player completes the mission
- **THEN** the carried pet is removed and the reward of 900000 money is given

### Requirement: Daily pools use the magic kingdom monsters

The pools of the daily missions SHALL follow the same rule as before with the new roster: the pet pools of `mission-223` (places 1 to 4) and `mission-225` (places 5 to 8) SHALL list, in the order of `monsters.json`, every monster of those places that has `encounterRate` 0, no `missionId` and is not an NPC; the kill pool of `mission-274` (places 8 and 16) SHALL list the same kind of monsters of its places, each with the counts 5, 6 and 7 in turn. The kill pool of `mission-222` SHALL keep its 8 entries, order and counts, with `monster-19` replaced by `monster-1044` and `monster-104` by `monster-1046`. The titles, levels and rewards of the daily missions SHALL NOT change, and the pools of `mission-224`, `mission-271`, `mission-272` and `mission-273` SHALL NOT change.

#### Scenario: Pools after the change

- **WHEN** the official content is loaded
- **THEN** no daily pool names a removed monster, and the pools hold the magic kingdom monsters below

##### Example: magic kingdom monsters in the pools

| Mission | Entries in all | Magic kingdom entries |
| --- | --- | --- |
| `mission-223` | 45 | the 9 monsters `monster-1044` to `monster-1052`, last, after the central continent monsters |
| `mission-225` | 51 | the 9 monsters `monster-1054` to `monster-1062`, last, after the central continent monsters |
| `mission-274` | 66 | `monster-1054` to `monster-1062`, each ×5, ×6 and ×7 (27 entries), after the 39 entries of place 16 |
| `mission-222` | 8 | `monster-1001` ×6, `monster-1003` ×6, `monster-1044` ×6, `monster-1046` ×6, `monster-1021` ×5, `monster-1015` ×5, `monster-36` ×4, `monster-57` ×4 |

#### Scenario: Rare monsters are not in the pools

- **WHEN** the daily pools are read
- **THEN** none of them names `monster-1053`, `monster-1063`, `monster-1073` or `monster-1083`

### Requirement: The liberation missions of the magic kingdom target a redesigned monster

The four demonstration liberation missions of the area `magic` in `world.json` SHALL have the single kill target of 30 `monster-1045` 提燈侏儒, whose only encounter row is sub-place 1 of place 2 at levels 21 to 22, in place of `monster-7`. By the rule of the `region-liberation` capability the target of the second star SHALL have no `minimumMonsterLevel` and those of the stars 3, 4 and 5 SHALL have 33, 47 and 64. The titles, the stars' level bonuses and experience multipliers SHALL NOT change.

#### Scenario: Targets of the four missions

- **WHEN** the official content is loaded
- **THEN** the liberation missions of `magic` for the stars 2, 3, 4 and 5 each ask for 30 `monster-1045`, with no minimum level, 33, 47 and 64

### Requirement: The official content has no global monster

`monster-192` 不死小白 SHALL NOT be in the official content: no monster record, no encounter row and no monster skill row SHALL name it, and the official `encounters.json` SHALL have no row with `placeId` 0. The rule that a row with `placeId` 0 counts in every place (capability `monster-levels`) SHALL stay as it is.

#### Scenario: No global row

- **WHEN** the official content is loaded
- **THEN** there is no `monster-192`, no encounter row has `placeId` 0, and loading succeeds

#### Scenario: Only the place's own monsters are met

- **GIVEN** a character adventuring in sub-place 1 of place 1 with the official content and no open mission
- **WHEN** many fights are simulated
- **THEN** every monster met is one of `monster-1001`, `monster-1002`, `monster-1003` and `monster-1004`

#### Scenario: Content with a global row still works

- **GIVEN** content that has an encounter row with `placeId` 0
- **WHEN** a character adventures in any place of that content
- **THEN** the monster of that row is among the candidates, as before this change

### Requirement: Magic kingdom monsters show the placeholder images until their images are imported

This change SHALL NOT add any entry for `monster-1044` to `monster-1083` to the content image manifest. Until their images are imported, the content image lookup SHALL return the monster placeholder image for each of them and the battle stage SHALL show the generic monster battle sprite, as they already do for any monster without an image.

#### Scenario: A magic kingdom monster without an image

- **GIVEN** the manifest has no image for `monster-1044`
- **WHEN** the content image lookup is asked for that monster's image and for its battle sprite
- **THEN** it returns the monster placeholder image and the generic monster battle sprite

#### Scenario: The manifest is not changed

- **WHEN** this change is finished
- **THEN** `frontend/src/assets/content-manifest.json` has no entry whose key is one of `monster-1044` to `monster-1083`
