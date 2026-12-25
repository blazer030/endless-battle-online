## MODIFIED Requirements

### Requirement: The job form edits level bonuses and the mastery skill

The job form SHALL show the job's level bonuses as a list of rows that the developer can add to and remove from. Each row SHALL have a choice of level from Lv 1 to Lv 5, a choice of target among the 17 bonus targets (with the same labels as the job bonus inputs, and 持續傷害 for `DamageOverTime`), a choice of kind (with the same labels as the job bonus inputs) and a number input for the value that accepts one decimal when the kind is percent. The job bonus inputs SHALL offer the same 17 targets and the same value input. The form SHALL save the rows as `proficiencyLevelBonuses` in ascending order of level. The form SHALL show a mastery skill choice listing the skills of the content by name with an empty option, and SHALL save the chosen id as `masterySkillId` (null for the empty option). A refusal from the API for either field SHALL be shown at that field.

#### Scenario: Saving level bonuses

- **WHEN** the admin sets the Lv 3 row to the agility target, the percent kind and 1.5, and saves
- **THEN** the saved record's level 3 entry of `proficiencyLevelBonuses` is `Agility`, `Percent`, 1.5 and the other entries are unchanged

#### Scenario: Adding a second bonus to a level

- **GIVEN** a job with one level bonus for each of the levels 1 to 5
- **WHEN** the admin adds a row with Lv 5, the intelligence target, the percent kind and 2, and saves
- **THEN** the saved record's `proficiencyLevelBonuses` has six entries and the last two have `level` 5

#### Scenario: Clearing the mastery skill

- **WHEN** the admin chooses the empty option for the mastery skill and saves
- **THEN** the saved record's `masterySkillId` is null
