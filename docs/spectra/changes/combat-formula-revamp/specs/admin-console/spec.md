## ADDED Requirements

### Requirement: Job form edits the damage settings

The job form SHALL show a section "傷害" with four weight inputs labelled 力量, 智力, 敏捷 and 精神 (decimals allowed, 0 or more), a physical multiplier input and a magic multiplier input (each 0 or more, decimals allowed, labelled 物理加乘 and 魔法加乘), and a stability input from 1 to 100. Saving SHALL send them with the job record. The monster form SHALL offer the optional 穩定度 and 穿甲 inputs and one optional input for each battle rating (命中, 迴避, 物理暴擊, 魔法暴擊, 物理暴擊抵抗, 魔法暴擊抵抗, 魔法抵抗, 異常狀態抵抗), left empty when unset. The item form SHALL label its bonuses 物理攻擊, 魔法攻擊, 物理護甲 and 魔法護甲, offer 穿甲, and offer the same eight ratings wherever it edits a bonus, a random stone's values or a refine stone's ranges.

#### Scenario: Edit a job's damage settings

- **WHEN** the admin opens the form of 戰士, changes the 力量 weight to 1.3 and the stability to 80, and saves
- **THEN** the saved job has strength weight 1.3 and stability 80 and its other damage settings are unchanged

#### Scenario: The multipliers are independent

- **WHEN** the admin sets 物理加乘 to 1 and 魔法加乘 to 0.1 and saves
- **THEN** the saved job has physical multiplier 1 and magic multiplier 0.1

#### Scenario: Empty optional monster inputs stay unset

- **WHEN** the admin saves a monster without filling the optional inputs
- **THEN** the saved monster has none of the optional fields

#### Scenario: Give an item a rating bonus

- **WHEN** the admin opens an accessory's form, sets 異常狀態抵抗 to 25 and saves
- **THEN** the saved item's bonus has status resistance 25 and its other bonuses are unchanged
