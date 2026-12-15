## ADDED Requirements

### Requirement: The skill form edits the tamer parts

The skill form SHALL let the developer choose the target `Pet` on a `StatChange` (the stat choices then being the stats that target accepts, `EntryRate` included), choose the effect kinds `PetAssist`, `PetEntry`, `PetRestore`, `PetAlwaysActs` and `PetRevive` with their fields, set or clear `alwaysHit` and `bonus` on a `PetAssist`, and choose the condition kind `PetAbsentOrHitPointsBelow` with its percent. The effect preview of the form SHALL show the generated text of these parts.

#### Scenario: Raise the pet's damage of 默契

- **WHEN** the developer opens `skill-783` at level 1, changes the `percent` of both effects from 10 to 12 and saves
- **THEN** both saved effects have `"target": "Pet"` and `"percent": 12`, and the preview shows `寵物物理傷害 +12%`

#### Scenario: Add the bonus to 夾擊

- **WHEN** the developer opens `skill-781` at level 9, sets the `PetAssist` effect's bonus to above 50 and 30 percent, and saves
- **THEN** the saved effect has `"bonus": { "petHitPointsAbove": 50, "percent": 30 }` and the preview shows `寵物 HP 高於 50% 時傷害 +30%`

#### Scenario: Change the condition of 呼喚

- **WHEN** the developer opens `skill-782` at level 1, changes the percent of the `PetAbsentOrHitPointsBelow` condition from 50 to 60 and saves
- **THEN** the saved condition is `{ "kind": "PetAbsentOrHitPointsBelow", "percent": 60 }` and the trigger row of the preview shows `寵物不在場或寵物 HP 低於 60%`
