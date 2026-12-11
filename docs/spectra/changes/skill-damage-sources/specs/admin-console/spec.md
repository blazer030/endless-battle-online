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

For a skill whose 類型 is 攻擊, each level of the skill form SHALL have a "出手" section holding a list of entries with a "新增出手" button and a remove button on each entry; the entries SHALL be saved in the order shown. Each entry SHALL have a 來源 choice (物理傷害, 魔法傷害, 力量, 智力, 敏捷, 精神), a 倍率 input in percent (greater than 0, refused in the form when it is not), a 下數 input (1 or more, 1 by default), a 傷害類型 choice (物理, 魔法, 真實) and, only when the 來源 is a base stat, a 判定 choice (物理, 魔法). Saving SHALL write the level's `strikes` to the draft when the list has entries, writing an entry's `hits` only when it is not 1, and SHALL leave the level without a `strikes` key when the list is empty. A level whose list has entries MAY be saved with no other effect. The section SHALL NOT be offered for a skill whose 類型 is 輔助. A draft that breaks the strike rules of `skill-strikes` SHALL be refused with the failed check reported, as for any other invalid content.

#### Scenario: Giving a level a strike

- **WHEN** the admin adds one entry to 出手 on every level of an attack skill, sets level 1's entry to 來源 物理傷害, 倍率 150, 下數 1, 傷害類型 真實, fills the other levels and saves
- **THEN** the draft's level 1 has `"strikes": [{ "source": "PhysicalDamage", "percent": 150, "damageType": "True" }]`

#### Scenario: Two entries are saved in order

- **WHEN** the admin gives level 1 the entries 物理傷害 80% 2 下 物理 and 物理傷害 200% 1 下 真實 and saves
- **THEN** the draft's level 1 has those two entries in that order, the first with `"hits": 2` and the second without `hits`

#### Scenario: A stat source asks for the judged side

- **WHEN** the admin chooses 來源 精神 on an entry
- **THEN** the 判定 choice appears on that entry and the saved entry carries `judgedAs`

#### Scenario: Strikes on only some levels are refused

- **WHEN** the admin adds an entry to level 1 only of a skill with two levels and saves
- **THEN** the draft is not changed and the form shows the failed check

#### Scenario: A level with strikes needs no other effect

- **WHEN** the admin removes every effect of the levels of an attack skill whose levels all have an entry in 出手 and saves
- **THEN** the draft's levels have `"effects": []` and their `strikes`
