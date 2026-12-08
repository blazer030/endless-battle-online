## ADDED Requirements

### Requirement: The job form edits level bonuses and the mastery skill

The job form SHALL show five level-bonus rows labelled Lv 1 to Lv 5, each with a choice of target among the 14 bonus targets (with the same labels as the job bonus inputs), a choice of kind (with the same labels as the job bonus inputs) and a number input for the value, and SHALL save them as `proficiencyLevelBonuses` in level order. The form SHALL show a mastery skill choice listing the skills of the content by name with an empty option, and SHALL save the chosen id as `masterySkillId` (null for the empty option). A refusal from the API for either field SHALL be shown at that field.

#### Scenario: Saving level bonuses

- **WHEN** the admin sets the Lv 3 row to the agility target, the percent kind and 3, and saves
- **THEN** the saved record's third `proficiencyLevelBonuses` entry is `Agility`, `Percent`, 3 and the other four entries are unchanged

#### Scenario: Clearing the mastery skill

- **WHEN** the admin chooses the empty option for the mastery skill and saves
- **THEN** the saved record's `masterySkillId` is null
