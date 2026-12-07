## ADDED Requirements

### Requirement: Job form edits the damage settings

The job form SHALL show a section "傷害" with four weight inputs labelled 力量, 智力, 敏捷 and 精神 (decimals allowed, 0 or more), a physical share input from 0 to 100 that shows the magic share as 100 minus it, and a stability input from 1 to 100. Saving SHALL send them with the job record. The monster form SHALL offer the optional 物理命中, 物理迴避, 魔法命中, 魔法迴避, 穩定度 and 穿甲 inputs, left empty when unset. The item form SHALL label its bonuses 物理攻擊, 魔法攻擊, 物理護甲 and 魔法護甲 and offer 穿甲.

#### Scenario: Edit a job's damage settings

- **WHEN** the admin opens the form of 戰士, changes the 力量 weight to 1.3 and the stability to 80, and saves
- **THEN** the saved job has strength weight 1.3 and stability 80 and its other damage settings are unchanged

#### Scenario: The magic share follows the physical share

- **WHEN** the admin sets the physical share to 30
- **THEN** the form shows the magic share as 70

#### Scenario: Empty optional monster inputs stay unset

- **WHEN** the admin saves a monster without filling the optional inputs
- **THEN** the saved monster has none of the optional fields
