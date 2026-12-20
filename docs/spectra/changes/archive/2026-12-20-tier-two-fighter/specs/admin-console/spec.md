## ADDED Requirements

### Requirement: The skill form edits the fighter parts

The skill form SHALL let the developer switch `countsAsNormalAttack` on and off on a strike entry, set `stacking` (attack hit, maximum) on a `StatChange` effect that targets the caster with a percent in a level without conditions, and set or clear the `rounds` and `resetOnMiss` of a `stacking` on a `StatChange` or an `ArmorIgnore`. A switch that is off and a setting that is cleared SHALL be saved as an absent field. The effect preview of the form SHALL show the generated text of these parts.

#### Scenario: Take the flag off the sixth hit of 流星拳

- **WHEN** the developer opens `skill-761` at level 10, switches `countsAsNormalAttack` off on the second strike entry and saves
- **THEN** the saved level's second entry has no `countsAsNormalAttack`, the first entry still has it, and the preview's strike line is `造成 5 次 64% 物理傷害（視為普通攻擊），全部命中後再造成 150% 物理傷害`

#### Scenario: Change the layers of 氣貫

- **WHEN** the developer opens `skill-610`, sets the maximum of the `PhysicalDamage` effect's stacking to 8, clears its rounds and saves
- **THEN** the saved effect is `{ "kind": "StatChange", "target": "Caster", "stat": "PhysicalDamage", "percent": 5, "rounds": 0, "stacking": { "trigger": "AttackHit", "maximum": 8, "resetOnMiss": true } }` and the preview shows `每次攻擊命中 自己物理傷害 +5%（最多 8 層，落空時歸零）`

#### Scenario: Stacking is not offered where it cannot be saved

- **WHEN** the developer edits a `StatChange` effect that targets the opponent, or a `StatChange` effect of a level that has conditions (as the hit rating −30 percent of `skill-761` level 1)
- **THEN** the form does not offer `stacking` for it

## MODIFIED Requirements

### Requirement: The job form edits the normal attack

The job form's "傷害" section SHALL have a "普通攻擊" choice with the options "物理" (`Physical`), "魔法" (`Magic`) and "兩面" (`Both`). Saving SHALL write the chosen value to the draft as the job's `damage.normalAttack`. A choice that names a side whose multiplier is 0 SHALL be refused on saving with the failed check reported, as for any other invalid damage setting.

#### Scenario: Changing a job's normal attack

- **WHEN** the admin opens the form of 格鬥家, changes 普通攻擊 from 兩面 to 物理 and saves
- **THEN** the draft's job-15 has `damage.normalAttack` `Physical` and its other damage settings are unchanged

#### Scenario: A side without damage cannot be chosen

- **WHEN** the admin sets 魔法加乘 to 0 and 普通攻擊 to 兩面 and saves
- **THEN** the draft is not changed and the form shows the failed check
