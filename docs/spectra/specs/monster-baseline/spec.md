# monster-baseline Specification

## Purpose

How the level 1 values of the monsters are laid out from place to place: each place has a baseline, a later place never has a lower one, and a monster's values come from the baseline of its place and its role.

## Requirements

### Requirement: A later place never has a lower level 1 baseline

The places from place 2 試鍊洞窟 onward SHALL each have one level 1 baseline of four numbers: health points, damage, armour and stat. The starting point SHALL be 76.25 health points, 20.66 damage, 10.68 armour and 16.20 stat. The places are taken area by area in the order 2 試鍊洞窟, 8 幻獸森林, 12 天空之城, 15 最果之島 (the magic kingdom), then 4 迷霧森林, 11 無淵洞窟, 16 冷峰寒地, 9 星落河谷 (the wild frontier), then 10 灼熱荒漠, 5 古代遺跡, 6 久遠戰場, 14 失落古船, 21 血之魔域 (the doom kingdom), then 17 廢棄洞窟, 18 日沒碉堡, 19 靜止之城, 20 黑曜神廟 (the restricted zone). The baseline of the first place of the magic kingdom SHALL be the starting point multiplied by 1.05, and the baseline of the first place of every later area SHALL be 1.5 times the baseline of the first place of the area before it. Inside an area of p places, the baseline of the i-th place (i from 1) SHALL be the baseline of its first place multiplied by 1.25 to the power of (i − 1) ÷ (p − 1), so the last place of an area has 1.25 times the baseline of its first place. Every later place therefore has a higher baseline than the place before it, and a monster of a later place is never weaker than a monster of the same role in an earlier place met at the same level. A place or an area added after these SHALL continue the same sequence.

The level 1 values of a monster of these places SHALL be derived from four choices made for it — a kind, an attack side (physical or magic), a role and a rank (ordinary, elite or boss) — none of which is a field of the content. Its health points SHALL be the health point baseline of its place × 1.04, its main damage the damage baseline × 1.06 and its other damage half of its main damage, each armour the armour baseline × 1.17, and each stat the stat baseline; each of these SHALL then be multiplied by the multipliers of its kind, of its role and of its rank for that value. The multipliers SHALL be the same in every place, so a monster of a later place is never weaker than a monster of an earlier place with the same four choices. Every role SHALL change at least one stat, and no monster of these places SHALL have the same value in all four stats. A boss SHALL be a rare monster and SHALL multiply every value by 1.3 and its health points by a further 2.2; an elite SHALL multiply every value by 1.2. `physicalDamage`, `magicDamage`, `physicalArmor`, `magicArmor`, `strength`, `intelligence`, `agility` and `spirit` SHALL be rounded to one decimal place; `healthPoints` and any written battle rating SHALL be rounded to whole numbers. A monster MAY write `hit`, `physicalCritical`, `magicCritical` and `stability` when its role calls for them. The level a monster is met at SHALL be chosen after its level 1 values, and SHALL NOT be used to derive them.

#### Scenario: Baselines rise from place to place

- **WHEN** the baselines of the seventeen places are computed
- **THEN** they are the values of the example, each higher than the one before

##### Example: baselines

| n | Place | Health points | Damage | Armour | Stat |
| --- | --- | --- | --- | --- | --- |
| 1 | 2 試鍊洞窟 | 80.06 | 21.69 | 11.21 | 17.01 |
| 2 | 8 幻獸森林 | 86.24 | 23.37 | 12.08 | 18.32 |
| 3 | 12 天空之城 | 92.90 | 25.17 | 13.01 | 19.74 |
| 4 | 15 最果之島 | 100.08 | 27.12 | 14.02 | 21.26 |
| 5 | 4 迷霧森林 | 120.09 | 32.54 | 16.82 | 25.52 |
| 6 | 11 無淵洞窟 | 129.37 | 35.05 | 18.12 | 27.49 |
| 7 | 16 冷峰寒地 | 139.36 | 37.76 | 19.52 | 29.61 |
| 8 | 9 星落河谷 | 150.12 | 40.67 | 21.03 | 31.89 |
| 9 | 10 灼熱荒漠 | 180.14 | 48.81 | 25.23 | 38.27 |
| 10 | 5 古代遺跡 | 190.48 | 51.61 | 26.68 | 40.47 |
| 11 | 6 久遠戰場 | 201.40 | 54.57 | 28.21 | 42.79 |
| 12 | 14 失落古船 | 212.96 | 57.70 | 29.83 | 45.24 |
| 13 | 21 血之魔域 | 225.18 | 61.01 | 31.54 | 47.84 |
| 14 | 17 廢棄洞窟 | 270.21 | 73.21 | 37.85 | 57.41 |
| 15 | 18 日沒碉堡 | 291.08 | 78.87 | 40.77 | 61.84 |
| 16 | 19 靜止之城 | 313.55 | 84.96 | 43.92 | 66.62 |
| 17 | 20 黑曜神廟 | 337.76 | 91.52 | 47.31 | 71.76 |

#### Scenario: Values follow the four choices

##### Example: monsters of the official content

| Monster | Place | Kind, side, role, rank | Health points | Physical damage | Magic damage | Physical armour | Magic armour | Strength | Intelligence | Agility | Spirit |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `monster-1045` 提燈侏儒 | 2 | humanoid, physical, agile, ordinary | 75 | 23 | 11.5 | 13.1 | 13.1 | 18.7 | 15.3 | 20.4 | 17 |
| `monster-1047` 晶礦石人 | 2 | construct, physical, enduring, ordinary | 124 | 20.7 | 10.3 | 19.7 | 9.2 | 22.1 | 10.2 | 7.1 | 11.9 |
| `monster-1098` 瘴氣怨靈 | 11 | spirit, magic, agile, ordinary | 91 | 18.6 | 37.2 | 17 | 25.4 | 16.5 | 33 | 46.2 | 33 |
| `monster-1139` 遺跡黑衛 | 5 | humanoid, physical, striker, elite | 202 | 75.5 | 37.7 | 37.5 | 37.5 | 61.4 | 43.7 | 48.6 | 48.6 |

- **WHEN** the official content is loaded
- **THEN** each monster of the table has the values of its row

#### Scenario: The same choices in a later place are not weaker at level 1

- **GIVEN** `monster-1045` 提燈侏儒 of place 2, `monster-1086` 林梢風刃獵手 of place 4, `monster-1129` 沙盜頭目 of place 10 and `monster-1155` 人魚槍衛 of place 14, all humanoid, physical, agile and ordinary
- **WHEN** their level 1 values are compared in that order
- **THEN** every one of health points, physical damage, magic damage, the two armours and the four stats is higher than that of the monster before it

#### Scenario: No monster has four equal stats

- **WHEN** the official content is loaded
- **THEN** no monster from `monster-1044` to `monster-1211` has the same value in strength, intelligence, agility and spirit

#### Scenario: The restricted zone continues the sequence

- **WHEN** the baselines are computed
- **THEN** the health point baseline of place 17 is 1.5 times that of place 10

<!-- @trace
source: monster-traits
updated: 2026-12-26
code:
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Content/MonsterValueFormat.cs
  - backend/EndlessBattle.Tests/Content/CentralContinentMonstersTests.cs
  - backend/EndlessBattle.Tests/Content/CentralContinentTables.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Content/MagicKingdomMonstersTests.cs
-->