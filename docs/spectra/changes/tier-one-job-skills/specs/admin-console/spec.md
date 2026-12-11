## ADDED Requirements

### Requirement: The skill form edits the tier-one parts

The skill form of the content console SHALL let every part added by the `skill-effects` and `skill-strikes` capabilities in this change be set and cleared: the two new timings in the timing choice; the six new effect kinds in the effect kind choice, each showing only the fields that kind has; `whileHitPointsBelow` and `trigger` on the effects that accept them; `criticalMultiplier` on a `Restore` by percent of damage; `AnyStrikeCritical` in the `when` choice; `percentOfCurrent` and `maximum` on a skill point cost; `DamagePerSkillPointSpent` in the adjustment kind choice; and `NormalAttack` in the strike source choice, which hides the damage type and judged side. The effect text preview SHALL show the wording of the `skill-effects` capability for these parts.

#### Scenario: Setting a low-HP condition

- **WHEN** the editor opens 鐵壁, sets `whileHitPointsBelow` of the second reduction of level 5 from 30 to 40 and saves
- **THEN** the draft's record of the skill has 40 there and nothing else changed

#### Scenario: A normal-attack strike has no type fields

- **WHEN** the editor chooses the source `NormalAttack` for a strike entry
- **THEN** the damage type and judged side fields are not shown and the saved entry has neither
