## MODIFIED Requirements

### Requirement: Level 1 values of the magic kingdom monsters

Each of the 40 monsters SHALL hold its level 1 values in its monster record, derived as the `monster-baseline` capability defines. `physicalDamage`, `magicDamage`, `physicalArmor`, `magicArmor`, `strength`, `intelligence`, `agility` and `spirit` MAY carry one decimal place; `healthPoints`, `manaPoints`, `experience`, `money` and any written `hit`, `evasion` or `physicalCritical` SHALL be whole numbers. `hit`, `evasion` and `physicalCritical` SHALL be written only for the monsters whose role raises them, so for the others that value is derived from the monster's stats by the default weights. `stability` and `armorPenetration` SHALL NOT be written for any of them. A monster whose physical damage is at least its magic damage attacks physically, and the others attack mostly with magic, by the existing rule; no field is added for it. This specification SHALL NOT list the values of the 40 monsters; they are content.

#### Scenario: Level 1 values are well formed

- **WHEN** the official content is loaded
- **THEN** every one of the 40 monster records has `healthPoints`, `manaPoints`, `experience` and `money` as whole numbers greater than 0, the two damages, the two armours and the four stats with at most one decimal place, and neither `stability` nor `armorPenetration`

#### Scenario: Values grow with the level met

- **GIVEN** a magic kingdom monster with 124 HP and 126 experience at level 1
- **WHEN** it is met at level 22
- **THEN** its HP is 345 and its experience is 351, the level 1 values multiplied by 1.05 to the power of 21 by the existing level rule, with no rule specific to these monsters

### Requirement: Encounter rows and recommended levels of the magic kingdom

Each of places 2, 8, 12 and 15 SHALL cover five levels starting at its base level: 21 for place 2, 22 for place 8, 23 for place 12 and 24 for place 15, so neighbouring places share four levels. Every encounter row of sub-place k (1 to 4) of such a place SHALL have `minimumLevel` base + k − 1 and `maximumLevel` base + k, so neighbouring sub-places share one level. A monster SHALL have one row for each sub-place it appears in, and every sub-place SHALL have at least three monsters. The `recommended` levels in `world.json` SHALL stay 21 to 25 for place 2, 26 to 30 for place 8, 31 to 35 for place 12 and 36 to 40 for place 15: they are the levels of the character, and SHALL NOT be derived from the levels of the monsters. The names and order of the sub-places and every other place SHALL stay as they are. This specification SHALL NOT list the encounter rows; which monster is met in which sub-place is content.

#### Scenario: Levels per sub-place

- **WHEN** the official content is loaded
- **THEN** every encounter row of the four places has the levels of its sub-place in the example, and every sub-place has at least three rows

##### Example: levels

| Place | Recommended | Sub-place 1 | Sub-place 2 | Sub-place 3 | Sub-place 4 |
| --- | --- | --- | --- | --- | --- |
| 2 | 21 to 25 | 21 to 22 | 22 to 23 | 23 to 24 | 24 to 25 |
| 8 | 26 to 30 | 22 to 23 | 23 to 24 | 24 to 25 | 25 to 26 |
| 12 | 31 to 35 | 23 to 24 | 24 to 25 | 25 to 26 | 26 to 27 |
| 15 | 36 to 40 | 24 to 25 | 25 to 26 | 26 to 27 | 27 to 28 |

#### Scenario: A monster in two sub-places is stronger in the later one

- **GIVEN** `monster-1044` 燈影蝙蝠 with rows in sub-places 1 and 3 of place 2
- **WHEN** the encounter rows are read
- **THEN** its row in sub-place 1 has levels 21 to 22 and its row in sub-place 3 has levels 23 to 24

#### Scenario: Recommended levels

- **WHEN** `GET /api/world` is requested with the official content
- **THEN** places 2, 8, 12 and 15 report the recommended levels 21 to 25, 26 to 30, 31 to 35 and 36 to 40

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
| `monster-1060` 草原白虎 | `skill-1021` 連撲 | 25 | 3 |
| `monster-1073` 六翼使者 | `skill-1027` 光羽 | 27 | 3 |
| `monster-1067` 巡城武者 | `skill-1006` 雙連斬 | 37 (sub-place 2 with two stars) | 3 (the skill has 3 levels) |

