## ADDED Requirements

### Requirement: The skill form edits the knight parts

The skill form SHALL let the developer choose the effect kinds `Reflect` and `DamageCap` with their fields, and set or clear `restore` on a `Reflect`. The effect preview of the form SHALL show the generated text of these parts.

#### Scenario: Add the restore to 反擊

- **WHEN** the developer opens `skill-722` at level 9, sets the `Reflect` effect's restore to 3 and saves
- **THEN** the saved effect has `"restore": { "percentOfMaximumHitPoints": 3 }` and the preview shows `（每次反射回復最大 HP 3%）`

#### Scenario: Add a damage cap

- **WHEN** the developer adds a `DamageCap` effect with 25 to an always-on level
- **THEN** the saved effect is `{ "kind": "DamageCap", "percentOfMaximumHitPoints": 25 }` and the preview shows `單次受到的傷害不超過最大 HP 的 25%`
