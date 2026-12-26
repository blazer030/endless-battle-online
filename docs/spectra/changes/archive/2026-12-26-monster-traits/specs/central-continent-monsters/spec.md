## MODIFIED Requirements

### Requirement: Level 1 values of the central continent monsters

Each of the 43 monsters SHALL have the level 1 values of the table below. They SHALL be derived by the rule of `monster-baseline` — a kind, an attack side, a role and a rank chosen for each monster, with the same multipliers and the same factors 1.04 for health points, 1.06 for damage and 1.17 for armour — from one level 1 baseline per place, given in the baseline example. Each of these baselines SHALL be higher than that of the place before it, and no number of the baseline of 13 水晶之間 SHALL be above that of 2 試鍊洞窟. No monster of the 43 SHALL have the same value in all four stats. A column marked "—" SHALL NOT be written in the monster record, so that value is derived from the monster's stats by the default weights. `evasion` and `armorPenetration` SHALL NOT be written for any of them. A monster whose physical damage is at least its magic damage attacks physically, and the others attack mostly with magic, by the existing rule; the table relies on that rule and adds no field.

#### Scenario: Level 1 values

- **WHEN** the official content is loaded
- **THEN** every one of the 43 monster records has exactly the values of its row

##### Example: baselines

| Place | Health points | Damage | Armour | Stat |
| --- | --- | --- | --- | --- |
| 1 中央平原 | 34.7 | 12.2 | 4.1 | 9.1 |
| 3 黑暗沼澤 | 56.0 | 15.8 | 6.3 | 13.75 |
| 7 王者之路 | 72.7 | 20.9 | 8.3 | 16.02 |
| 13 水晶之間 | 76.0 | 21.11 | 10.83 | 17.0 |

##### Example: values

HP = `healthPoints`, SP = `manaPoints`, PD = `physicalDamage`, MD = `magicDamage`, PA = `physicalArmor`, MA = `magicArmor`, STR/INT/AGI/SPI = `strength`/`intelligence`/`agility`/`spirit`, HIT = `hit`, PCRIT = `physicalCritical`, MCRIT = `magicCritical`, STAB = `stability`, Rate = `encounterRate`, EXP = `experience`, Money = `money`.

| Id | Name | HP | SP | PD | MD | PA | MA | STR | INT | AGI | SPI | HIT | PCRIT | MCRIT | STAB | Rate | EXP | Money |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `monster-1001` | 香茅史萊姆 | 32 | 20 | 11 | 5.5 | 4.8 | 7.8 | 6.4 | 12.7 | 9.1 | 11.5 | — | — | — | — | 0 | 18 | 3 |
| `monster-1002` | 草帽菇 | 63 | 20 | 11.6 | 5.8 | 4.8 | 4.3 | 9.1 | 8.2 | 3.2 | 11.8 | — | — | — | — | 0 | 29 | 5 |
| `monster-1003` | 綠風蜂 | 32 | 20 | 12.9 | 6.5 | 4.3 | 4.3 | 10.9 | 6.4 | 13.1 | 8.2 | — | — | — | — | 0 | 30 | 5 |
| `monster-1004` | 草原飛兔 | 36 | 20 | 12.9 | 6.5 | 3.7 | 3.7 | 10.9 | 6.4 | 12 | 8.2 | 14 | 14 | — | — | 0 | 28 | 5 |
| `monster-1005` | 草地哥布林 | 31 | 20 | 14.9 | 7.4 | 4.8 | 4.8 | 11.5 | 8.2 | 9.1 | 9.1 | — | — | — | — | 0 | 24 | 6 |
| `monster-1006` | 泥蟾 | 49 | 40 | 5.8 | 11.6 | 4.3 | 4.3 | 10.9 | 6.4 | 7.6 | 8.2 | — | — | — | — | 0 | 26 | 6 |
| `monster-1007` | 白沙蟹 | 36 | 20 | 11 | 5.5 | 5.4 | 5.4 | 10.9 | 6.4 | 10.9 | 9.4 | — | — | — | — | 0 | 26 | 6 |
| `monster-1008` | 淺灣水妖 | 28 | 20 | 7.4 | 14.9 | 4.3 | 5.8 | 8.2 | 13.6 | 9.1 | 11.8 | — | — | — | — | 0 | 27 | 6 |
| `monster-1009` | 洞穴棕熊 | 52 | 20 | 13.2 | 6.6 | 5.2 | 5.2 | 15.1 | 7.6 | 11.8 | 9.8 | — | — | — | — | 0 | 33 | 10 |
| `monster-1010` | 眠洞幽影 | 24 | 20 | 6.5 | 12.9 | 3.8 | 5.8 | 5.5 | 10.9 | 15.3 | 10.9 | — | — | — | — | 0 | 28 | 6 |
| `monster-1011` | 謎語貓 | 93 | 50 | 8.4 | 16.8 | 5.6 | 5.6 | 14.2 | 8.3 | 17 | 10.6 | — | — | — | — | 85 | 215 | 20 |
| `monster-1012` | 沼地毒蝠 | 52 | 50 | 16.7 | 8.4 | 6.6 | 6.6 | 16.5 | 9.6 | 19.8 | 12.4 | — | — | — | — | 0 | 55 | 11 |
| `monster-1013` | 泥沼蛇女 | 45 | 50 | 9.6 | 19.3 | 6.6 | 8.8 | 12.4 | 20.6 | 13.8 | 17.9 | — | — | — | — | 0 | 44 | 12 |
| `monster-1014` | 腐藤南瓜 | 102 | 50 | 15.1 | 7.5 | 7.4 | 6.6 | 13.8 | 12.4 | 4.8 | 17.9 | — | — | — | — | 0 | 60 | 12 |
| `monster-1015` | 沼原餓狼 | 58 | 30 | 16.7 | 8.4 | 5.6 | 5.6 | 16.5 | 9.6 | 18.2 | 12.4 | 22 | 22 | — | — | 0 | 53 | 13 |
| `monster-1016` | 腐葉甲蟲 | 58 | 30 | 14.2 | 7.1 | 8.3 | 8.3 | 16.5 | 9.6 | 16.5 | 14.2 | — | — | — | — | 0 | 47 | 12 |
| `monster-1017` | 祭壇火靈 | 52 | 30 | 10.9 | 21.8 | 4.1 | 6.7 | 9.6 | 23.1 | 13.8 | 12.1 | — | — | — | 50 | 0 | 57 | 13 |
| `monster-1018` | 祭火巫徒 | 58 | 50 | 8.4 | 16.7 | 6.3 | 6.3 | 12.4 | 15.1 | 15.1 | 13.8 | 18 | — | 18 | — | 0 | 52 | 13 |
| `monster-1019` | 沼霧精 | 47 | 30 | 8.4 | 16.7 | 5.9 | 9.6 | 9.6 | 19.3 | 16.5 | 15.1 | — | — | — | — | 0 | 52 | 13 |
| `monster-1020` | 墳場鏡妖 | 44 | 30 | 7.1 | 14.2 | 7.4 | 11.1 | 8.3 | 16.5 | 19.3 | 19 | — | — | — | — | 0 | 42 | 13 |
| `monster-1021` | 鏽釜骷髏兵 | 101 | 30 | 17.1 | 8.5 | 8.8 | 7.1 | 19 | 13.2 | 10.4 | 21.5 | — | — | — | — | 0 | 70 | 17 |
| `monster-1022` | 盜墓者 | 167 | 60 | 21.8 | 10.9 | 8.1 | 8.1 | 19.7 | 16.1 | 19.7 | 17.9 | 24 | 24 | — | — | 85 | 254 | 44 |
| `monster-1023` | 見習劍士 | 64 | 60 | 25.5 | 12.7 | 9.7 | 9.7 | 20.3 | 14.4 | 16 | 16 | — | — | — | — | 0 | 74 | 21 |
| `monster-1024` | 石道衛兵 | 76 | 40 | 18.8 | 9.4 | 12.1 | 12.1 | 17.6 | 14.4 | 16 | 18.4 | — | — | — | — | 0 | 72 | 22 |
| `monster-1025` | 幼火蜥 | 76 | 40 | 28.8 | 14.4 | 6.1 | 6.1 | 23.1 | 11.2 | 19.2 | 11.5 | — | — | — | 50 | 0 | 77 | 22 |
| `monster-1026` | 棧橋遊魂 | 51 | 40 | 11.1 | 22.2 | 7.8 | 11.7 | 9.6 | 19.2 | 26.9 | 19.2 | — | — | — | — | 0 | 76 | 22 |
| `monster-1027` | 落魄貴族亡靈 | 91 | 60 | 9.4 | 18.8 | 12.1 | 9.7 | 16 | 12.8 | 11.2 | 23.9 | — | — | — | — | 0 | 75 | 23 |
| `monster-1028` | 塔底石像 | 112 | 40 | 19.9 | 10 | 14.6 | 6.8 | 20.8 | 9.6 | 6.7 | 11.2 | — | — | — | — | 0 | 97 | 26 |
| `monster-1029` | 高塔刺客 | 76 | 40 | 22.2 | 11.1 | 8.3 | 8.3 | 17.6 | 14.4 | 17.6 | 16 | 21 | 21 | — | — | 0 | 95 | 23 |
| `monster-1030` | 塔樓鬥士 | 91 | 40 | 18.8 | 9.4 | 9.7 | 9.7 | 20.3 | 14.4 | 14.4 | 16 | — | — | — | — | 0 | 73 | 25 |
| `monster-1031` | 熔岩蟲 | 102 | 60 | 10 | 19.9 | 8.7 | 8.7 | 19.2 | 11.2 | 13.5 | 14.4 | — | — | — | — | 0 | 78 | 24 |
| `monster-1032` | 灰翼墮者 | 69 | 40 | 15.3 | 30.6 | 10.5 | 14 | 17.3 | 28.7 | 19.2 | 25 | — | — | — | — | 0 | 110 | 42 |
| `monster-1033` | 熔岩幼龍 | 221 | 90 | 16.6 | 33.1 | 15.1 | 13.9 | 27.1 | 26.3 | 16.7 | 20.8 | — | — | — | — | 85 | 418 | 100 |
| `monster-1034` | 幻影兵 | 53 | 50 | 22.4 | 11.2 | 10.1 | 15.2 | 10.2 | 20.4 | 28.6 | 20.4 | — | — | — | — | 0 | 87 | 32 |
| `monster-1035` | 晶霜石人 | 117 | 50 | 20.1 | 10.1 | 19 | 8.9 | 22.1 | 10.2 | 7.1 | 11.9 | — | — | — | — | 0 | 95 | 35 |
| `monster-1036` | 步道幽靈 | 59 | 50 | 9.5 | 19 | 12.7 | 19 | 10.2 | 20.4 | 23.8 | 23.5 | — | — | — | — | 0 | 74 | 32 |
| `monster-1037` | 鏡面妖 | 59 | 50 | 11.2 | 22.4 | 8.6 | 12.9 | 10.2 | 20.4 | 26.2 | 20.4 | 31 | — | 24 | — | 0 | 80 | 35 |
| `monster-1038` | 水池晶精 | 60 | 70 | 12.9 | 25.7 | 10.1 | 16.5 | 11.9 | 27.4 | 17 | 18.7 | — | — | — | — | 0 | 85 | 33 |
| `monster-1039` | 藍晶魔石 | 71 | 50 | 14.5 | 29.1 | 7.1 | 11.5 | 11.9 | 28.6 | 17 | 15 | — | — | — | 50 | 0 | 99 | 39 |
| `monster-1040` | 晶甲騎士 | 114 | 50 | 22.8 | 11.4 | 15.2 | 15.2 | 25.8 | 18.4 | 18.4 | 20.4 | — | — | — | — | 0 | 120 | 55 |
| `monster-1041` | 礦脈晶蟲 | 79 | 70 | 19 | 9.5 | 14.3 | 14.3 | 20.4 | 11.9 | 20.4 | 17.6 | — | — | — | — | 0 | 90 | 35 |
| `monster-1042` | 晶核人偶 | 87 | 50 | 9.5 | 19 | 23.8 | 11.1 | 22.1 | 10.2 | 10.2 | 13.7 | — | — | — | — | 0 | 90 | 38 |
| `monster-1043` | 水晶王 | 336 | 100 | 13.1 | 26.2 | 24.7 | 11.5 | 28.7 | 13.3 | 9.3 | 15.5 | — | — | — | — | 85 | 601 | 180 |

#### Scenario: No monster has four equal stats

- **WHEN** the official content is loaded
- **THEN** no monster from `monster-1001` to `monster-1043` has the same value in strength, intelligence, agility and spirit

#### Scenario: Values grow with the level

- **GIVEN** `monster-1009` 洞穴棕熊 with 52 HP and 33 experience at level 1
- **WHEN** it is met at level 5
- **THEN** its HP and experience are the level 1 values multiplied by 1.05 to the power of 4 by the existing level rule, with no rule specific to these monsters
