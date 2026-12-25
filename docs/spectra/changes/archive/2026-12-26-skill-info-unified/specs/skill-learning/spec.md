## MODIFIED Requirements

### Requirement: Skill level detail rows

Each level's detail rows SHALL be, in order: a `Role` row whose text is `攻擊` for an `Attack` skill and `輔助` for a `Support` skill, omitted when the level has no condition; a `Timing` row whose text is `魔法命中後` for a skill with timing `AfterMagicHit` and `普通攻擊命中後` for timing `AfterNormalAttackHit`, omitted for every other timing; a `Trigger` row whose text is the conditions joined by `、`, or `常駐` when the level has no condition; a `Cost` row whose text is the costs joined by `、` (`SP N`, `SP 最大值×N%`, `全部 SP`, `HP N`, `HP 最大值×N%`, `金錢 N`), omitted when the level has no cost; one `Effect` row for each effect text of the level, in the order the skill summary writes them — the strikes of the level as one text, then each effect on hit, then each effect of the level — each written as in the skill summary but without the timing in front; and a `Cooldown` row with `N 回合`, omitted when the cooldown is 0. A `、` inside one effect's own text (`下一擊傷害 +20%、必定暴擊`) SHALL NOT split it into two rows. Each row SHALL carry `kind` (`Role`, `Timing`, `Trigger`, `Cost`, `Effect` or `Cooldown`) and `text`; the client names the row. The skill summary text SHALL stay as it was: the effects joined by `、` with the timing in front.

#### Scenario: Rows of an active skill

- **WHEN** the rows of 爆氣 level 1 are built
- **THEN** they are `Role` `輔助`, `Trigger` `機率 40%`, `Cost` `SP 2`, `Effect` `自己物理傷害 +1%，3 回合`, `Cooldown` `6 回合`

#### Scenario: Rows of a passive skill without conditions or costs

- **WHEN** the rows of 華爾滋 (`skill-492`) level 1 are built
- **THEN** they are a `Trigger` row `常駐` and its `Effect` rows, with no `Role`, no `Timing`, no `Cost` and no `Cooldown` row

#### Scenario: Cooldown row

- **WHEN** a level has cooldown 4
- **THEN** its last row is `Cooldown` `4 回合`

#### Scenario: Role row of an attack skill

- **WHEN** the rows of a skill with role `Attack` are built
- **THEN** the first row is `Role` `攻擊`

#### Scenario: The skills screen shows the role in the tag

- **WHEN** the skills screen shows an active skill whose rows start with `Role` `攻擊`
- **THEN** the card's tag reads `主動・攻擊` and the expanded card has no line for the role

#### Scenario: Each effect is its own row

- **WHEN** the rows of a passive level with the effects `受到的物理傷害 -8%` and `HP 低於 30% 時 受到的物理傷害 -8%` are built
- **THEN** they are `Trigger` `常駐`, `Effect` `受到的物理傷害 -8%` and `Effect` `HP 低於 30% 時 受到的物理傷害 -8%`, and the level's summary still joins the two with `、`

#### Scenario: A strike and its effect on hit are two rows

- **WHEN** the rows of a level with one strike of 120% physical damage and an effect on hit that lowers the opponent's physical armor by 10% for 2 rounds are built
- **THEN** the strike is one `Effect` row and the effect on hit, starting with `命中後 `, is the next `Effect` row

#### Scenario: The timing is its own row

- **WHEN** the rows of a level-1 skill with timing `AfterMagicHit`, no condition and the effect `回復 SP 傷害×1%` are built
- **THEN** they are `Timing` `魔法命中後`, `Trigger` `常駐` and `Effect` `回復 SP 傷害×1%`, and the summary still starts with `魔法命中後 `

#### Scenario: A comma inside one effect stays in its row

- **WHEN** the rows of a level whose only effect strengthens the next hit by 20% and makes it always critical are built
- **THEN** there is one `Effect` row reading `下一擊傷害 +20%、必定暴擊`
