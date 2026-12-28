## Purpose

Where magic stones and refine stones come from in the official content: which monster drops which stone, at which level, and which stones can only be made.

## ADDED Requirements

### Requirement: A monster drops stones of one kind only

In the official content, magic stones (category `Stone`) and refine stones (category `RefineStone`) SHALL be dropped by monsters only: no place's `drops` SHALL name one. Every monster met in an encounter SHALL drop stones of exactly one kind — one of the nine magic stone kinds with levels, or one of the seven single-stat refine stone kinds (kinds 1 to 7) — and SHALL NOT drop both a magic stone and a refine stone. In every area, each of those sixteen kinds SHALL be dropped by at least one monster.

#### Scenario: One kind per monster

- **WHEN** the official content is loaded
- **THEN** no place's drops name a magic stone or a refine stone, and the stones named by any one monster's drops are all of the same kind

#### Scenario: Every kind has a source in every area

- **WHEN** the monsters of the encounters of any one area are taken together
- **THEN** their drops cover the nine magic stone kinds and the refine stone kinds 1 to 7

### Requirement: The stone's level and chance follow the area and the star

Within one star of an area, a monster SHALL drop the same level of its stone at the same chance whatever level it is met at; each stone drop SHALL carry the monster level range of one star, and the ranges of a monster's stone drops SHALL NOT overlap. Each star SHALL move one step along the stone's ladder: a level at its base chance, the same level at its raised chance, then the next level at its base chance. The step at one star SHALL follow the area:

| Area | Refine stone at one star | Refine stone at five stars | Magic stone at one star | Magic stone at five stars |
| ---- | ------------------------ | -------------------------- | ----------------------- | ------------------------- |
| 中央大陸 | level 1, base | level 3, base | none (first drop at three stars: level 1, base) | level 2, base |
| 魔法王國 | level 2, base | level 4, base | none (first drop at two stars: level 1, base) | level 2, raised |
| 蠻荒邊境 | level 2, raised | level 4, raised | none (first drop at two stars: level 1, base) | level 2, raised |
| 末日王城 | level 3, raised | level 5, raised | level 1, base | level 3, base |
| 禁區 | level 4, raised | level 6, raised | level 1, raised | level 3, raised |

The base chance SHALL be 1 in 400 on an ordinary monster, 1 in 200 on an elite monster and 1 in 80 on a rare monster; the raised chance SHALL be 1 in 300, 1 in 150 and 1 in 60, before a mercenary's adjustment.

#### Scenario: One star, one stone and one chance

- **GIVEN** 香茅史萊姆, an ordinary monster of 中央大陸 whose stone is the 紫精鍊石, met at any of its levels at one star
- **WHEN** its drops are rolled
- **THEN** the only stone that can drop is 紫精鍊石LV1, at 1 in 400

#### Scenario: The next star raises the chance, the one after raises the level

- **GIVEN** the same monster
- **WHEN** it is met at two stars, at three stars and at five stars
- **THEN** the only stone that can drop is 紫精鍊石LV1 at 1 in 300, then 紫精鍊石LV2 at 1 in 400, then 紫精鍊石LV3 at 1 in 400

#### Scenario: A rare monster of the first area drops no magic stone before three stars

- **GIVEN** 謎語貓, a rare monster of 中央大陸 whose stone is the 敏捷魔石
- **WHEN** it is met at one star, at two stars and at three stars
- **THEN** no stone can drop at one and two stars, and 敏捷魔石LV1 can drop at 1 in 80 at three stars

### Requirement: The highest stones are only made

Nothing in the official content SHALL drop a magic stone of level 4 or 5, a magic stone without a level, a refine stone of level 7 to 10, or a refine stone of a kind that has a combination (kinds 8 to 18).

#### Scenario: No drop is one of the made-only stones

- **WHEN** the official content is loaded
- **THEN** no monster's drops name a magic stone of level 4 or 5 or without a level, a refine stone above level 6, or a refine stone of kinds 8 to 18
