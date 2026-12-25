## MODIFIED Requirements

### Requirement: Job form edits the damage settings

The job form SHALL show a section "傷害" with two rows labelled 物理傷害 and 魔法傷害, each with four weight inputs labelled 力量, 智力, 敏捷 and 精神 (decimals allowed, 0 or more), and a stability input from 1 to 100. The section SHALL NOT have 物理加乘 or 魔法加乘 inputs. Saving SHALL send them with the job record. The monster form SHALL offer the optional 穩定度 and 穿甲 inputs and one optional input for each battle rating (命中, 迴避, 物理暴擊, 魔法暴擊, 物理暴擊抵抗, 魔法暴擊抵抗, 魔法抵抗, 異常狀態抵抗), left empty when unset. The item form SHALL label its bonuses 物理攻擊, 魔法攻擊, 物理護甲 and 魔法護甲, offer 穿甲, and offer the same eight ratings wherever it edits a bonus, a random stone's values or a refine stone's ranges.

#### Scenario: Edit a job's damage settings

- **WHEN** the admin opens the form of 戰士, changes the 力量 weight of 物理傷害 to 1.3 and the stability to 80, and saves
- **THEN** the saved job has physical weight strength 1.3 and stability 80 and its other damage settings, its magic weights among them, are unchanged

#### Scenario: The two sides are independent

- **WHEN** the admin sets the 敏捷 weight of 物理傷害 to 0.4 and the 敏捷 weight of 魔法傷害 to 0 and saves
- **THEN** the saved job has physical weight agility 0.4 and magic weight agility 0

#### Scenario: Empty optional monster inputs stay unset

- **WHEN** the admin saves a monster without filling the optional inputs
- **THEN** the saved monster has none of the optional fields

#### Scenario: Give an item a rating bonus

- **WHEN** the admin opens an accessory's form, sets 異常狀態抵抗 to 25 and saves
- **THEN** the saved item's bonus has status resistance 25 and its other bonuses are unchanged

### Requirement: The job form edits the normal attack

The job form's "傷害" section SHALL have a "普通攻擊" choice with the options "物理" (`Physical`), "魔法" (`Magic`) and "兩面" (`Both`). Saving SHALL write the chosen value to the draft as the job's `damage.normalAttack`. A choice that names a side whose weights are all 0 SHALL be refused on saving with the failed check reported, as for any other invalid damage setting.

#### Scenario: Changing a job's normal attack

- **WHEN** the admin opens the form of 元素劍士, changes 普通攻擊 from 兩面 to 物理 and saves
- **THEN** the draft's job-18 has `damage.normalAttack` `Physical` and its other damage settings are unchanged

#### Scenario: A side without damage cannot be chosen

- **WHEN** the admin sets 魔法加乘 to 0 and 普通攻擊 to 兩面 and saves
- **THEN** the draft is not changed and the form shows the failed check
