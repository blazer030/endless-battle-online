## ADDED Requirements

### Requirement: The skill form edits the elemental swordsman parts

The skill form SHALL let the developer choose the condition kind `SkillPointsBelow` with its percent, the effect kind `NextHit` with its damage percent and its always-critical switch, the element `Random` for `AttackElement` and `DefenseElement` effects with a switch for leaving out the disadvantaged element (shown only when the element is `Random`), and the strike adjustment `TrueDamageShare` with its percent. The effect preview of the form SHALL show the generated text of the effects and of the strike adjustment; it has no row for the activation condition, as before. The value `Random` SHALL be offered only for skill effects: the monster form's element choices SHALL stay the six elements and none.

#### Scenario: Make a defense element random

- **WHEN** the developer opens `skill-793` at level 4, turns on the switch for leaving out the disadvantaged element and saves
- **THEN** the saved effect is `{ "kind": "DefenseElement", "element": "Random", "excludeDisadvantaged": true, "rounds": 0 }` and the preview shows `每回合隨機換上一種防禦屬性（不會是被對手剋制的屬性）`

#### Scenario: Add a next-hit effect

- **WHEN** the developer adds a `NextHit` effect with damage percent 30 and always critical on to a level with conditions of a support skill
- **THEN** the saved effect is `{ "kind": "NextHit", "damagePercent": 30, "alwaysCritical": true }` and the preview shows `下一擊傷害 +30%、必定暴擊`

#### Scenario: Choose the SP condition

- **WHEN** the developer sets a level's condition to `SkillPointsBelow` with 50
- **THEN** the saved condition is `{ "kind": "SkillPointsBelow", "percent": 50 }` ; the effect preview of the form has no row for the activation condition, so the text `SP 低於 50%` is that of the skill summary and is not shown in the form

#### Scenario: Add a true damage share to a strike

- **WHEN** the developer adds the adjustment `TrueDamageShare` with 30 to a strike entry
- **THEN** the saved adjustment is `{ "kind": "TrueDamageShare", "percent": 30 }` and the preview's strike line contains `30% 轉為真實傷害`

#### Scenario: Monsters cannot be given a random element

- **WHEN** the developer opens the monster form
- **THEN** the element choices do not include `Random`
