## ADDED Requirements

### Requirement: The skill form edits the priest parts

The skill form SHALL let the developer set or clear `lowHitPoints` (`below` and `multiplier`) on a `Restore` effect, choose between `scaling` and `percentOfMaximum` on a `RestoreOverTime` effect, choose the effect kinds `Cleanse` and `Rescue` with their fields, and set or clear `opponentHitPointsShareAboveOwn` on a `DamageMultiplier` modifier. The effect preview of the form SHALL show the generated text of these parts.

#### Scenario: Change the low-HP heal of 聖光

- **WHEN** the developer opens `skill-771` at level 5, changes the `multiplier` of the `lowHitPoints` of the `onHit` `Restore` from 2 to 3 and saves
- **THEN** the saved effect has `"lowHitPoints": { "below": 50, "multiplier": 3 }` and the preview shows `回復 HP 傷害×22%（HP 低於 50% 時 ×3）`

#### Scenario: Clear the condition of 聖光

- **WHEN** the developer opens `skill-771` at level 10, clears `opponentHitPointsShareAboveOwn` on the `DamageMultiplier` modifier and saves
- **THEN** the saved modifier is `{ "kind": "DamageMultiplier", "percent": 125 }` and the preview shows `傷害 ×1.25`

#### Scenario: Change the share of 默禱

- **WHEN** the developer opens `skill-773` at level 1, changes `percentOfMaximum` from 2 to 3 and saves
- **THEN** the saved effect is `{ "kind": "RestoreOverTime", "resource": "SkillPoints", "percentOfMaximum": 3, "rounds": 0 }` and the preview shows `每回合回復 SP 最大值×3%`

#### Scenario: Add a rescue

- **WHEN** the developer adds a `Rescue` effect with 25, 40 and 1 use to an always-on level
- **THEN** the saved effect is `{ "kind": "Rescue", "hitPointsBelow": 25, "percentOfMaximumHitPoints": 40, "uses": 1, "rounds": 0 }` and the preview shows `HP 低於 25% 時回復最大 HP 的 40%（每場 1 次）`

#### Scenario: Add a cleanse

- **WHEN** the developer adds a `Cleanse` effect with count 2 to a level with conditions
- **THEN** the saved effect is `{ "kind": "Cleanse", "count": 2, "rounds": 0 }` and the preview shows `解除自己身上 2 個減益`
