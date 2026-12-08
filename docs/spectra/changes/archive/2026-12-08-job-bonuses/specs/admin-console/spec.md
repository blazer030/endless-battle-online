## ADDED Requirements

### Requirement: Job form edits job bonuses

The job form SHALL list the job's bonuses as rows of target, kind and value, and SHALL let the developer add, change and remove rows. The targets and kinds offered SHALL be those the `job-bonuses` capability defines, labelled 力量, 智力, 敏捷, 精神, 命中, 迴避, 物理暴擊, 魔法暴擊, 物理暴擊抵抗, 魔法暴擊抵抗, 魔法抵抗, 異常狀態抵抗, 物理護甲, 魔法護甲 and 百分比, 固定值. The form SHALL refuse to save a row with value 0, a percent below −100, or a target used by another row, and SHALL say which row. Saving SHALL write the bonuses to the draft only; the job list SHALL show how many bonuses each job has.

#### Scenario: Add a bonus and save

- **WHEN** the developer adds the row 力量, 百分比, 10 to 戰士 and saves
- **THEN** the draft's 戰士 has `bonuses` containing `{ "target": "Strength", "kind": "Percent", "value": 10 }` and the official content is unchanged

#### Scenario: Duplicate target is refused

- **WHEN** the developer adds a second row with target 力量 and saves
- **THEN** nothing is saved and the form marks the second row

##### Example: bonuses survive a round trip

- **GIVEN** a job whose draft has bonuses Strength Percent 15 and Spirit Percent −10
- **WHEN** the developer opens the job form and saves without changes
- **THEN** the draft's bonuses for that job are unchanged
