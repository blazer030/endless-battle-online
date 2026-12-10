## MODIFIED Requirements

### Requirement: Skill level detail rows

Each level's detail rows SHALL be, in order: a `Role` row whose text is `攻擊` for an `Attack` skill and `輔助` for a `Support` skill, omitted when the level has no condition; a `Trigger` row whose text is the conditions joined by `、`, or `常駐` when the level has no condition; a `Cost` row whose text is the costs joined by `、` (`SP N`, `SP 最大值×N%`, `全部 SP`, `HP N`, `HP 最大值×N%`, `金錢 N`), omitted when the level has no cost; an `Effect` row whose text is the effects joined by `、`, written as in the skill summary; and a `Cooldown` row with `N 回合`, omitted when the cooldown is 0. Each row SHALL carry `kind` (`Role`, `Trigger`, `Cost`, `Effect` or `Cooldown`) and `text`; the client names the row.

#### Scenario: Rows of an active skill

- **WHEN** the rows of 爆氣 level 1 are built
- **THEN** they are `Role` `輔助`, `Trigger` `機率 40%`, `Cost` `SP 2`, `Effect` `自己物理傷害 +1%，3 回合`, `Cooldown` `6 回合`

#### Scenario: Rows of a passive skill without conditions or costs

- **WHEN** the rows of 華爾滋 (`skill-492`) level 1 are built
- **THEN** they are a `Trigger` row `常駐` and an `Effect` row, with no `Role`, no `Cost` and no `Cooldown` row

#### Scenario: Cooldown row

- **WHEN** a level has cooldown 4
- **THEN** its last row is `Cooldown` `4 回合`

#### Scenario: Role row of an attack skill

- **WHEN** the rows of a skill with role `Attack` are built
- **THEN** the first row is `Role` `攻擊`

#### Scenario: The skills screen names the role row

- **WHEN** the skills screen shows a level whose rows start with `Role` `攻擊`
- **THEN** the row is labelled "類型" and reads "攻擊", in the same style as the other detail rows
