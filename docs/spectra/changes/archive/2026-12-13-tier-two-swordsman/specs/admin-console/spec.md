## ADDED Requirements

### Requirement: The skill form edits the swordsman parts

The skill form SHALL let the developer set a strike entry's `when`, choose the effect kinds `ArmorIgnore` and `ReduceCooldown` with their fields, set `stacking` on an `ArmorIgnore`, choose `NormalAttackHit` as an effect's trigger, and set an effect's `extension`. The effect preview of the form SHALL show the generated text of these parts.

#### Scenario: Edit the third hit of 十字斬

- **WHEN** the developer opens `skill-711` at level 10, removes `when` from the third strike entry and saves
- **THEN** the saved level's third entry has no `when`

#### Scenario: Add a stacking armor ignore

- **WHEN** the developer adds an `ArmorIgnore` effect with percent 2, stacking on attack hit and maximum 5 to an always-on level
- **THEN** the saved effect is `{ "kind": "ArmorIgnore", "percent": 2, "stacking": { "trigger": "AttackHit", "maximum": 5 } }` and the preview shows `每次攻擊命中 再無視 2% 護甲（最多 5 層）`
