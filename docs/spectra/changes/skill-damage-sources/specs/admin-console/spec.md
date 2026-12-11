## ADDED Requirements

### Requirement: The job form edits the normal attack

The job form's "傷害" section SHALL have a "普通攻擊" choice with the options "物理" (`Physical`), "魔法" (`Magic`) and "兩面" (`Both`). Saving SHALL write the chosen value to the draft as the job's `damage.normalAttack`. A choice that names a side whose multiplier is 0 SHALL be refused on saving with the failed check reported, as for any other invalid damage setting.

#### Scenario: Changing a job's normal attack

- **WHEN** the admin opens the form of 武術家, changes 普通攻擊 from 兩面 to 物理 and saves
- **THEN** the draft's job-15 has `damage.normalAttack` `Physical` and its other damage settings are unchanged

#### Scenario: A side without damage cannot be chosen

- **WHEN** the admin sets 魔法加乘 to 0 and 普通攻擊 to 兩面 and saves
- **THEN** the draft is not changed and the form shows the failed check

### Requirement: The skill form edits the strike

For a skill whose 類型 is 攻擊, each level of the skill form SHALL have a "出手" section with a switch and, when the switch is on, a 來源 choice (物理傷害, 魔法傷害, 力量, 智力, 敏捷, 精神), a 倍率 input in percent (greater than 0), a 下數 input (1 to 20), a 傷害類型 choice (物理, 魔法, 真實) and, only when the 來源 is a base stat, a 判定 choice (物理, 魔法). Saving SHALL write the level's `strike` to the draft when the switch is on and SHALL leave the level without a `strike` when it is off. The section SHALL NOT be offered for a skill whose 類型 is 輔助. A draft that breaks the strike rules of `skill-strikes` SHALL be refused with the loader's message, as for any other invalid content.

#### Scenario: Giving a level a strike

- **WHEN** the admin turns 出手 on for every level of an attack skill, sets level 1 to 來源 物理傷害, 倍率 150, 下數 1, 傷害類型 真實, fills the other levels and saves
- **THEN** the draft's level 1 has `"strike": { "source": "PhysicalDamage", "percent": 150, "hits": 1, "damageType": "True" }`

#### Scenario: A stat source asks for the judged side

- **WHEN** the admin chooses 來源 精神
- **THEN** the 判定 choice appears and the saved strike carries `judgedAs`

#### Scenario: A strike on only some levels is refused

- **WHEN** the admin turns 出手 on for level 1 only of a skill with two levels and saves
- **THEN** the draft is not changed and the form shows the loader's message
