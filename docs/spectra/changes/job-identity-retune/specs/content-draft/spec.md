## MODIFIED Requirements

### Requirement: Job records carry level bonuses and the mastery skill

The admin's job record SHALL carry `proficiencyLevelBonuses` (entries of `level`, `target`, `kind` and `value`) and `masterySkillId` (a skill id or null), read from and written to the draft unchanged. Saving a job record SHALL apply the rules of "Jobs define five level bonuses and an optional mastery skill" in the `job-mastery-rewards` capability against the draft's skills and job-skill links; a record that breaks one SHALL be refused with 400 naming the field (`proficiencyLevelBonuses` or `masterySkillId`), and the draft SHALL NOT be written.

#### Scenario: Reading a job

- **WHEN** the admin requests `GET /admin/content/jobs/job-6`
- **THEN** the record carries the `proficiencyLevelBonuses` of the content, each with its `level`, and the `masterySkillId` of the content

#### Scenario: A level without a bonus

- **WHEN** the admin saves a job whose `proficiencyLevelBonuses` has entries for the levels 1 to 4 only
- **THEN** the API responds 400 with `field` `proficiencyLevelBonuses` and no draft is written

#### Scenario: A percent with one decimal

- **WHEN** the admin saves a job whose level 2 bonus is `Strength` `Percent` 1.5
- **THEN** the draft is written with the value 1.5

#### Scenario: Mastery skill that a job teaches

- **WHEN** the admin saves a job whose `masterySkillId` names a skill that `job-skills.json` lists for a job
- **THEN** the API responds 400 with `field` `masterySkillId` and no draft is written
