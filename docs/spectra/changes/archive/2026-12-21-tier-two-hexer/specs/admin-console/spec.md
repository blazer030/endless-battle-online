## ADDED Requirements

### Requirement: The skill form edits the hexer parts

The skill form SHALL let the developer set or clear the `layers` of a `DamageOverTime` effect in an `onHit` list with its two numbers, choose the effect kind `DamageOverTimeBoost` with its `percent` and its `critical` switch, and choose `SkillActivationChance` as the stat of a `StatChange`. The effect preview of the form SHALL show the generated text of these parts.

#### Scenario: Raise the layer limit of 施毒

- **WHEN** the developer opens `skill-801` at level 1, changes the `maximum` of the `layers` from 5 to 6 and saves
- **THEN** the saved effect has `"layers": { "perApplication": 1, "maximum": 6 }` and the preview shows `命中後 每層每回合造成 魔法傷害×10% 傷害，4 回合（每次 1 層，最多 6 層）`

#### Scenario: Add a boost

- **WHEN** the developer adds a `DamageOverTimeBoost` with `percent` 15 and the critical switch off to an always-on level
- **THEN** the saved effect is `{ "kind": "DamageOverTimeBoost", "percent": 15, "rounds": 0 }` and the preview shows `持續傷害 +15%`

#### Scenario: Change the skill chance of 虛弱印記

- **WHEN** the developer opens `skill-802` at level 10, sets the percent of the `SkillActivationChance` effect to −40 and saves
- **THEN** the saved effect is `{ "kind": "StatChange", "target": "Opponent", "stat": "SkillActivationChance", "percent": -40, "rounds": 5 }` and the preview shows `對手技能發動機率 -40%，5 回合`
