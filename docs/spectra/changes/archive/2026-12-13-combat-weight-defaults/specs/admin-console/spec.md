## MODIFIED Requirements

### Requirement: The job form edits combat weights

The job form SHALL have a section for the job's combat weights: one row for each of the ten values (命中, 迴避, 物理暴擊, 魔法暴擊, 物理暴擊抵抗, 魔法暴擊抵抗, 魔法抵抗, 異常狀態抵抗, 物理護甲, 魔法護甲) with a number input for 力量, 智力, 敏捷 and 精神 (0 to 5, step 0.05). The 智力 and 精神 inputs of 物理護甲 and the 力量 and 敏捷 inputs of 魔法護甲 SHALL be disabled and hold 0. The section SHALL also have two integer inputs, 物理暴擊傷害 and 魔法暴擊傷害 (100 to 300, shown with %), starting at 150 and 130 for a new job. The target pickers of the job bonus and level bonus inputs SHALL offer 物理暴擊傷害 and 魔法暴擊傷害, and choosing one SHALL fix the kind to the flat one. A new job SHALL start with agility 1 for 命中, 迴避 and 物理暴擊, strength 1 for 物理暴擊抵抗, intelligence 1 for 魔法暴擊, spirit 1 for 魔法暴擊抵抗, 魔法抵抗 and 異常狀態抵抗, and 0 for both armors. When the save is rejected because of the weights, the form SHALL show the error of the rule that was broken, like the other save errors of the job form.

#### Scenario: Editing a weight

- **WHEN** an editor opens a job, sets 命中 力量 to 0.3 and 敏捷 to 0.7, and saves
- **THEN** the save request carries `combatWeights.hit` with strength 0.3 and agility 0.7, and reopening the job shows the two values

#### Scenario: A new job cannot be saved without base armor

- **WHEN** an editor saves a new job without setting any weight for 物理護甲
- **THEN** the save is rejected and the form shows that 物理護甲 needs a weight above 0

#### Scenario: A new job starts with the default weights

- **WHEN** an editor opens the form for a new job
- **THEN** 物理暴擊抵抗 shows 力量 1 and 魔法暴擊 shows 智力 1, each with 0 in the other three inputs
