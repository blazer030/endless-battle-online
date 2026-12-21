## ADDED Requirements

### Requirement: The skill form edits the ally parts

The skill form SHALL let the developer choose, on a `Restore`, a `RestoreOverTime` and a `Cleanse`, whether the effect acts on the caster or on an ally (`target` `Ally`), and choose the condition kind `AllyHitPointsBelow` with its percent. An effect left on the caster SHALL be saved without `target`. The effect preview of the form SHALL show the generated text of these parts.

#### Scenario: Turn a restore to the ally

- **WHEN** the developer opens a support skill with a `Restore` of `HitPoints`, chooses the ally as its target and saves
- **THEN** the saved effect has `target` `Ally` and the preview shows `回復我方 HP 較低者的 HP` before the amount

#### Scenario: Turn it back

- **WHEN** the developer opens `skill-772` at level 1, chooses the caster as the target of its `Restore` and saves
- **THEN** the saved effect has no `target`
