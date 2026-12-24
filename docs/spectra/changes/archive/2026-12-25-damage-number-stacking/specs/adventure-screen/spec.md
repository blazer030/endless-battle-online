## ADDED Requirements

### Requirement: Damage numbers on the same target do not overlap

The damage numbers of one damage cue form a group on its target (the monster, the hero or the pet). While a group is still shown, every later group that appears on the same target SHALL push it up: the newest group SHALL appear at the target's usual place, and each earlier group still shown SHALL be shifted up by one line height for every line of its own and of every group between it and the newest one on the same target (a group's first line stays at the top and its further lines run downwards, so an earlier group has to clear its own height; the newest group's lines are not counted). A group's own lines SHALL keep their order, colours, sizes, marks, stagger and duration. Groups on different targets SHALL NOT affect one another. A group that has finished and been removed SHALL no longer count. The number of lines a group is pushed SHALL be computed in `src/game` and the screen SHALL only apply it.

#### Scenario: A follow-up hit pushes the first number up

- **GIVEN** a damage group of 1 line is shown on the monster
- **WHEN** a second damage group of 1 line appears on the monster before the first is removed
- **THEN** the second group is at the monster's usual place and the first group is shifted up by 1 line

##### Example: lines each group is pushed

| Groups shown on the monster, oldest first (lines) | Lines each is pushed, oldest first |
| --- | --- |
| 1 | 0 |
| 1, 1 | 1, 0 |
| 2, 1 | 2, 0 |
| 1, 2 | 1, 0 |
| 2, 1, 2 | 3, 1, 0 |

#### Scenario: Other targets are not pushed

- **GIVEN** a damage group is shown on the monster
- **WHEN** a damage group appears on the hero
- **THEN** neither group is shifted

#### Scenario: A removed group no longer pushes or is pushed

- **GIVEN** a damage group on the monster has finished and been removed
- **WHEN** a new damage group appears on the monster
- **THEN** the new group is at the usual place and is not shifted
