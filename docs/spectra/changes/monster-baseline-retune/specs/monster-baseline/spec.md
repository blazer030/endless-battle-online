## Purpose

How the level 1 values of the monsters are laid out from place to place: each place has a baseline, a later place never has a lower one, and a monster's values come from the baseline of its place and its role.

## ADDED Requirements

### Requirement: A later place never has a lower level 1 baseline

The places from place 2 試鍊洞窟 onward SHALL each have one level 1 baseline of four numbers: health points, damage, armour and stat. The starting point SHALL be 76.25 health points, 20.66 damage, 10.68 armour and 16.20 stat. Going through the places in the order 2 試鍊洞窟, 8 幻獸森林, 12 天空之城, 15 最果之島 (the magic kingdom), 4 迷霧森林, 11 無淵洞窟, 16 冷峰寒地, 9 星落河谷 (the wild frontier), the baseline of 試鍊洞窟 SHALL be the starting point multiplied by 1.02, the baseline of a place in the same area as the place before it SHALL be that place's baseline multiplied by 1.02, and the baseline of the first place of a new area SHALL be the baseline of the last place of the area before it multiplied by 1.10. Every later place therefore has a higher baseline than the place before it, and a monster of a later place is never weaker than a monster of the same role in an earlier place met at the same level. A place or an area added after these SHALL continue the same sequence.

The level 1 values of a monster of these places SHALL be the baseline of its place multiplied by the multipliers of the monster's role: its main damage from the damage baseline and its other damage half of that, its two armours from the armour baseline, its four stats from the stat baseline, and a rare monster's health points multiplied by a further 2.2. `physicalDamage`, `magicDamage`, `physicalArmor`, `magicArmor`, `strength`, `intelligence`, `agility` and `spirit` SHALL be rounded to one decimal place; `healthPoints`, `hit`, `evasion` and `physicalCritical` SHALL be rounded to whole numbers. The level a monster is met at SHALL be chosen after its level 1 values, and SHALL NOT be used to derive them.

#### Scenario: Baselines rise from place to place

- **WHEN** the baselines of the eight places are computed
- **THEN** they are the values of the example, each higher than the one before

##### Example: baselines

| n | Place | Health points | Damage | Armour | Stat |
| --- | --- | --- | --- | --- | --- |
| 1 | 2 試鍊洞窟 | 77.78 | 21.07 | 10.89 | 16.52 |
| 2 | 8 幻獸森林 | 79.33 | 21.49 | 11.11 | 16.85 |
| 3 | 12 天空之城 | 80.92 | 21.92 | 11.33 | 17.19 |
| 4 | 15 最果之島 | 82.54 | 22.36 | 11.56 | 17.54 |
| 5 | 4 迷霧森林 | 90.79 | 24.60 | 12.72 | 19.29 |
| 6 | 11 無淵洞窟 | 92.60 | 25.09 | 12.97 | 19.67 |
| 7 | 16 冷峰寒地 | 94.46 | 25.59 | 13.23 | 20.07 |
| 8 | 9 星落河谷 | 96.35 | 26.11 | 13.49 | 20.47 |

#### Scenario: A monster with no role multiplier holds the baseline

- **GIVEN** `monster-1045` 提燈侏儒 of place 2, an ordinary monster that attacks physically and whose role has no multiplier
- **WHEN** the official content is loaded
- **THEN** it has 78 `healthPoints`, 21.1 `physicalDamage`, 10.5 `magicDamage`, 10.9 `physicalArmor`, 10.9 `magicArmor` and 16.5 in each of the four stats

#### Scenario: The same role in a later place is not weaker at level 1

- **GIVEN** `monster-1045` 提燈侏儒 of place 2 and `monster-1094` 妖魔戰士 of place 11, both ordinary monsters that attack physically and whose roles have no multiplier
- **WHEN** their level 1 values are compared
- **THEN** every one of health points, physical damage, magic damage, the two armours and the four stats of `monster-1094` is higher than that of `monster-1045`
