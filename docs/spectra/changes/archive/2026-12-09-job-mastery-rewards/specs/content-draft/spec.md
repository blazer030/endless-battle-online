## ADDED Requirements

### Requirement: Job records carry level bonuses and the mastery skill

The admin's job record SHALL carry `proficiencyLevelBonuses` (five entries of `target`, `kind` and `value`) and `masterySkillId` (a skill id or null), read from and written to the draft unchanged. Saving a job record SHALL apply the rules of "Jobs define five level bonuses and an optional mastery skill" in the `job-mastery-rewards` capability against the draft's skills and job-skill links; a record that breaks one SHALL be refused with 400 naming the field (`proficiencyLevelBonuses` or `masterySkillId`), and the draft SHALL NOT be written.

#### Scenario: Reading a job

- **WHEN** the admin requests `GET /admin/content/jobs/job-6`
- **THEN** the record carries five `proficiencyLevelBonuses` and the `masterySkillId` of the content

#### Scenario: Four level bonuses

- **WHEN** the admin saves a job whose `proficiencyLevelBonuses` has four entries
- **THEN** the API responds 400 with `field` `proficiencyLevelBonuses` and no draft is written

#### Scenario: Mastery skill that a job teaches

- **WHEN** the admin saves a job whose `masterySkillId` names a skill that `job-skills.json` lists for a job
- **THEN** the API responds 400 with `field` `masterySkillId` and no draft is written
