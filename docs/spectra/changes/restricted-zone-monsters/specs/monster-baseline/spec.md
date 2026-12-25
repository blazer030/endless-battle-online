## MODIFIED Requirements

### Requirement: A later place never has a lower level 1 baseline

The places from place 2 試鍊洞窟 onward SHALL each have one level 1 baseline of four numbers: health points, damage, armour and stat. The starting point SHALL be 76.25 health points, 20.66 damage, 10.68 armour and 16.20 stat. The places are taken area by area in the order 2 試鍊洞窟, 8 幻獸森林, 12 天空之城, 15 最果之島 (the magic kingdom), then 4 迷霧森林, 11 無淵洞窟, 16 冷峰寒地, 9 星落河谷 (the wild frontier), then 10 灼熱荒漠, 5 古代遺跡, 6 久遠戰場, 14 失落古船, 21 血之魔域 (the doom kingdom), then 17 廢棄洞窟, 18 日沒碉堡, 19 靜止之城, 20 黑曜神廟 (the restricted zone). The baseline of the first place of the magic kingdom SHALL be the starting point multiplied by 1.05, and the baseline of the first place of the wild frontier and of the doom kingdom SHALL be 1.5 times the baseline of the first place of the area before it. Inside each of these three areas, of p places, the baseline of the i-th place (i from 1) SHALL be the baseline of its first place multiplied by 1.25 to the power of (i − 1) ÷ (p − 1), so the last place of the area has 1.25 times the baseline of its first place. The restricted zone, the last area, SHALL NOT take the 1.5 step: its places continue the steps of the doom kingdom, the baseline of its i-th place being the baseline of place 21 血之魔域 multiplied by 1.25 to the power of i ÷ 4. Every later place therefore has a higher baseline than the place before it, and a monster of a later place is never weaker than a monster of the same role in an earlier place met at the same level. A place or an area added after these SHALL continue the same sequence.

The level 1 values of a monster of these places SHALL be the baseline of its place multiplied by the multipliers of the monster's role: its main damage from the damage baseline and its other damage half of that, its two armours from the armour baseline, its four stats from the stat baseline, and a rare monster's health points multiplied by a further 2.2. `physicalDamage`, `magicDamage`, `physicalArmor`, `magicArmor`, `strength`, `intelligence`, `agility` and `spirit` SHALL be rounded to one decimal place; `healthPoints`, `hit`, `evasion` and `physicalCritical` SHALL be rounded to whole numbers. The level a monster is met at SHALL be chosen after its level 1 values, and SHALL NOT be used to derive them.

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
| 14 | 17 廢棄洞窟 | 238.09 | 64.51 | 33.35 | 50.59 |
| 15 | 18 日沒碉堡 | 251.76 | 68.21 | 35.26 | 53.49 |
| 16 | 19 靜止之城 | 266.20 | 72.13 | 37.29 | 56.56 |
| 17 | 20 黑曜神廟 | 281.48 | 76.27 | 39.42 | 59.80 |

#### Scenario: A monster with no role multiplier holds the baseline

- **GIVEN** `monster-1045` 提燈侏儒 of place 2, an ordinary monster that attacks physically and whose role has no multiplier
- **WHEN** the official content is loaded
- **THEN** it has 80 `healthPoints`, 21.7 `physicalDamage`, 10.8 `magicDamage`, 11.2 `physicalArmor`, 11.2 `magicArmor` and 17 in each of the four stats

#### Scenario: The same role in a later place is not weaker at level 1

- **GIVEN** `monster-1045` 提燈侏儒 of place 2 and `monster-1094` 妖魔戰士 of place 11, both ordinary monsters that attack physically and whose roles have no multiplier
- **WHEN** their level 1 values are compared
- **THEN** every one of health points, physical damage, magic damage, the two armours and the four stats of `monster-1094` is higher than that of `monster-1045`

#### Scenario: The doom kingdom continues the sequence

- **GIVEN** `monster-1094` 妖魔戰士 of place 11 and `monster-1139` 遺跡黑衛 of place 5, both ordinary monsters that attack physically and whose roles have no multiplier
- **WHEN** the official content is loaded
- **THEN** `monster-1139` has 190 `healthPoints`, 51.6 `physicalDamage`, 25.8 `magicDamage`, 26.7 in each armour and 40.5 in each of the four stats, each higher than that of `monster-1094`

#### Scenario: The restricted zone continues the steps of the doom kingdom

- **GIVEN** `monster-1139` 遺跡黑衛 of place 5 and `monster-1194` 停步的衛兵 of place 19, both ordinary monsters that attack physically and whose roles have no multiplier
- **WHEN** the official content is loaded
- **THEN** `monster-1194` has 266 `healthPoints`, 72.1 `physicalDamage`, 36.1 `magicDamage`, 37.3 in each armour and 56.6 in each of the four stats, each higher than that of `monster-1139`, and the health point baseline of place 17 is the baseline of place 21 multiplied by 1.25 to the power of 1 ÷ 4, not 1.5 times the baseline of place 10
