## MODIFIED Requirements

### Requirement: The central continent has 43 redesigned monsters

The official content SHALL hold the 43 monsters `monster-1001` to `monster-1043` with the names and elements of the table below, and none of them SHALL have a `missionId` or be an NPC. The encounter rows of places 1, 3, 7 and 13 SHALL name only these 43 monsters, and no other place SHALL have an encounter row for any of them. The 84 ordinary monsters that these places had before SHALL NOT be in the official content: no monster record, no encounter row, no monster skill row and no other record SHALL refer to them. The mission monsters and NPCs of these places SHALL NOT be in the official content either (capability `magic-kingdom-monsters`, 「The official content has no regular mission」).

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

### Requirement: Rare monsters of the central continent

`monster-1011` 謎語貓, `monster-1022` 盜墓者, `monster-1033` 熔岩幼龍 and `monster-1043` 水晶王 SHALL have `encounterRate` 85 and `rarity` `Rare`, and SHALL NOT write `hatchable`, so they can hatch from their place's egg. Each SHALL carry the drops of the table below, in that order; none of them is equipment, because the `equipment-drops` capability removed the equipment these monsters carried. The other 39 monsters SHALL have `encounterRate` 0, SHALL NOT write `rarity` or `hatchable`, and SHALL have no drops of their own.

#### Scenario: Rarity and hatching

- **WHEN** the monster overview is read with the official content
- **THEN** the four rare monsters are `Rare` and hatchable, and the other 39 are `Common` and hatchable

#### Scenario: Rare monsters carry drops

- **WHEN** the official content is loaded
- **THEN** each rare monster has exactly the drops below and every other monster of the 43 has none

##### Example: drops of the rare monsters

| Monster | Drops (`item id` name: `dropRarity`) |
| --- | --- |
| `monster-1011` 謎語貓 | `item-289` 魅力之水: 917 |
| `monster-1022` 盜墓者 | `item-284` 速度之水: 1078 |
| `monster-1033` 熔岩幼龍 | `item-1211` 飄影魔石LV1: 150, `item-1215` 再生魔石LV1: 150 |
| `monster-1043` 水晶王 | `item-488` 解毒草: 580, `item-406` 聖潔之花: 620, `item-288` 信仰之水: 250 |

### Requirement: Place drop tables carry the old drops

Each of places 1, 3, 7 and 13 SHALL keep its region egg entry first in its `drops` and SHALL add one entry for every item that is not equipment (capability `equipment-drops`) that the removed ordinary monsters of that place dropped (the four monsters whose drops went to the rare monsters excepted), so that no such item loses its only drop source. The entries SHALL follow the order of those monsters in `monsters.json` before this change and of each monster's own drops, an item appearing once at its first position; the entries for equipment that these tables held before the `equipment-drops` capability SHALL NOT be in them, and the remaining entries SHALL keep their order and `dropRarity`. An entry's `dropRarity` SHALL be N divided by the sum of 1 ÷ `dropRarity` over every drop of that item among those monsters, rounded half away from zero, where N is the number of those monsters, so that the average chance per fight stays what it was.

#### Scenario: Entries per place

- **WHEN** the official content is loaded
- **THEN** each place has the number of entries below after its egg, starting and ending with the entries shown

##### Example: place drop tables

| Place | Monsters merged (N) | Entries after the egg | First entry | Second entry | Last entry | Sum of 1 ÷ dropRarity over the entries |
| --- | --- | --- | --- | --- | --- | --- |
| 1 中央平原 | 16 | 19 | `item-204` 錢包: 1440 | `item-1893` 綠精鍊石LV1: 6720 | `item-1883` 藍精鍊石LV1: 6720 | 0.00569 |
| 3 黑暗沼澤 | 17 | 18 | `item-478` 嵐之詩集: 10625 | `item-468` 山之詩集: 10251 | `item-1863` 白精鍊石LV1: 7140 | 0.00373 |
| 7 王者之路 | 26 | 24 | `item-562` 火焰龍蛋: 12740 | `item-1863` 白精鍊石LV1: 3640 | `item-1298` 人蔘: 5980 | 0.00314 |
| 13 水晶之間 | 21 | 34 | `item-332` 水晶碎片: 9513 | `item-394` 陽光盒: 18900 | `item-1855` 魔導心得書LV1: 17850 | 0.00381 |

#### Scenario: Every old drop that is not equipment still has a source in its place

- **WHEN** the items that are not equipment among the drops of the 84 removed monsters are compared with the place tables and the rare monsters' drops
- **THEN** each of those 82 items is in the drop table of every place where one of those monsters dropped it, or in the drops of that place's rare monster

#### Scenario: The ordinary monsters drop nothing themselves

- **GIVEN** the player wins against `monster-1001` 香茅史萊姆 in place 1
- **WHEN** the drops are rolled
- **THEN** only the entries of place 1's drop table are rolled

### Requirement: Daily pools use the redesigned monsters

The pools of the daily missions SHALL follow the same rule as before with the new roster: the pet pools of `mission-223` (places 1 to 4) and `mission-225` (places 5 to 8) SHALL list, in the order of `monsters.json`, every monster of those places that has `encounterRate` 0, no `missionId` and is not an NPC; the kill pools of `mission-271` (places 3 and 4) and `mission-273` (places 7 and 13) SHALL list the same kind of monsters of their places, each with the counts 5, 6 and 7 in turn. The kill pool of `mission-222` SHALL keep its 8 entries, order and counts, with `monster-1` replaced by `monster-1001`, `monster-49` by `monster-1003`, `monster-22` by `monster-1021` and `monster-26` by `monster-1015`; its two entries of place 2 are set by the `magic-kingdom-monsters` capability. The titles, levels and rewards of the daily missions SHALL NOT change.

#### Scenario: Pools after the change

- **WHEN** the official content is loaded
- **THEN** no daily pool names a removed monster, and the pools hold the central continent monsters below

##### Example: central continent monsters in the pools

| Mission | Central continent entries |
| --- | --- |
| `mission-223` | the 20 monsters `monster-1001` to `monster-1010` and `monster-1012` to `monster-1021`, after the monsters of place 4 and before the magic kingdom monsters of place 2 |
| `mission-225` | the 10 monsters `monster-1023` to `monster-1032`, after the monsters of places 5 and 6 and before the magic kingdom monsters of place 8 |
| `mission-271` | `monster-1012` to `monster-1021`, each ×5, ×6 and ×7 (30 entries), after the entries of place 4 |
| `mission-273` | `monster-1023` to `monster-1032` and `monster-1034` to `monster-1042`, each ×5, ×6 and ×7 (57 entries) |
| `mission-222` | `monster-1001` ×6, `monster-1003` ×6, `monster-1044` ×6, `monster-1046` ×6, `monster-1021` ×5, `monster-1015` ×5, `monster-36` ×4, `monster-57` ×4 |

#### Scenario: Rare monsters are not in the pools

- **WHEN** the daily pools are read
- **THEN** none of them names `monster-1011`, `monster-1022`, `monster-1033` or `monster-1043`

## REMOVED Requirements

### Requirement: Missions that depended on the removed monsters leave the content

**Reason**: The official content no longer holds any regular mission, so there is nothing left to say about which of them stay.

**Migration**: Capability `magic-kingdom-monsters`, requirement 「The official content has no regular mission」, covers every regular mission, mission monster and mission recipe. Saved mission records are skipped as before; no data migration is needed.

### Requirement: Four missions fight the redesigned monsters

**Reason**: `mission-104`, `mission-105`, `mission-108` and `mission-340` leave the official content with every other regular mission.

**Migration**: Capability `magic-kingdom-monsters`, requirement 「The official content has no regular mission」. The rule that a win over a kill target counts for an open mission stays in the `missions` and `mission-objectives` capabilities.
