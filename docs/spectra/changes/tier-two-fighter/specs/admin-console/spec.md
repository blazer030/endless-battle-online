## ADDED Requirements

### Requirement: The skill form edits the fighter parts

The skill form SHALL let the developer switch `countsAsNormalAttack` on and off on a strike entry, set `stacking` (attack hit, maximum) on a `StatChange` effect that targets the caster with a percent, and set or clear the `rounds` and `resetOnMiss` of a `stacking` on a `StatChange` or an `ArmorIgnore`. A switch that is off and a setting that is cleared SHALL be saved as an absent field. The effect preview of the form SHALL show the generated text of these parts.

#### Scenario: Take the flag off the sixth hit of 流星拳

- **WHEN** the developer opens `skill-761` at level 10, switches `countsAsNormalAttack` off on the second strike entry and saves
- **THEN** the saved level's second entry has no `countsAsNormalAttack`, the first entry still has it, and the preview's strike line is `造成 5 次 64% 物理傷害（視為普通攻擊），全部命中後再造成 150% 物理傷害`

#### Scenario: Change the layers of 氣貫

- **WHEN** the developer opens `skill-610`, sets the maximum of the `PhysicalDamage` effect's stacking to 8, clears its rounds and saves
- **THEN** the saved effect is `{ "kind": "StatChange", "target": "Caster", "stat": "PhysicalDamage", "percent": 5, "rounds": 0, "stacking": { "trigger": "AttackHit", "maximum": 8, "resetOnMiss": true } }` and the preview shows `每次攻擊命中 自己物理傷害 +5%（最多 8 層，落空時歸零）`

#### Scenario: Stacking is not offered where it cannot be saved

- **WHEN** the developer edits a `StatChange` effect that targets the opponent
- **THEN** the form does not offer `stacking` for it
