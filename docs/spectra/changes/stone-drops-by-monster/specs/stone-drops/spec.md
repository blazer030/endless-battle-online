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

### Requirement: The stone's level follows the monster's level

Each stone drop SHALL carry a monster level range, and the ranges of a monster's stone drops SHALL NOT overlap, so that a monster of a given level drops at most one level of its stone. No stone SHALL drop from a monster below level 31. The ranges SHALL be:

| Stone | Level 1 | Level 2 | Level 3 | Level 4 | Level 5 | Level 6 |
| ----- | ------- | ------- | ------- | ------- | ------- | ------- |
| Magic stone | 31–55 | 56–85 | 86 and above | — | — | — |
| Refine stone | 31–45 | 46–58 | 59–71 | 72–84 | 85–97 | 98 and above |

#### Scenario: A low monster drops no stone

- **GIVEN** a monster whose stone is the 紫精鍊石 and whose level in the fight is 30
- **WHEN** its drops are rolled
- **THEN** no stone can drop

#### Scenario: A higher star gives a higher stone and not the lower one

- **GIVEN** a monster whose stone is the 紫精鍊石, met at level 40 at one star and at level 83 at four stars
- **WHEN** its drops are rolled in each fight
- **THEN** the only stone that can drop is 紫精鍊石LV1 in the first fight and 紫精鍊石LV4 in the second

### Requirement: The highest stones are only made

Nothing in the official content SHALL drop a magic stone of level 4 or 5, a magic stone without a level, a refine stone of level 7 to 10, or a refine stone of a kind that has a combination (kinds 8 to 18).

#### Scenario: No drop is one of the made-only stones

- **WHEN** the official content is loaded
- **THEN** no monster's drops name a magic stone of level 4 or 5 or without a level, a refine stone above level 6, or a refine stone of kinds 8 to 18

### Requirement: Stone drop chances follow the monster's rank

A stone drop SHALL have a chance of 1 in 150 on an ordinary monster, 1 in 75 on an elite monster and 1 in 30 on a rare monster, before a mercenary's adjustment.

#### Scenario: Chances by rank

- **WHEN** the official content is loaded
- **THEN** the stone drops of 香茅史萊姆 have a denominator of 150, those of 洞穴棕熊 75 and those of 謎語貓 30
