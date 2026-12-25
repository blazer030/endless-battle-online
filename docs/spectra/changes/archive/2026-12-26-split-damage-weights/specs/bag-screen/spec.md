## MODIFIED Requirements

### Requirement: Stats panel and previews

The stats panel SHALL have two tabs, 能力 and 戰鬥. The 能力 tab SHALL show strength, intelligence, agility and spirit and, below them, a row with maximum health points (HP) and maximum mana points (SP). The 戰鬥 tab SHALL show a table headed 物理 and 魔法 with the rows 傷害 (physical damage and magic damage maximums), 護甲 (physical armor and magic armor), 暴擊 (physical and magic critical ratings) and 暴擊抵抗 (physical and magic critical resistance ratings), and below it the single values 命中, 迴避, 魔法抵抗 and 異常狀態抵抗. The 能力 tab SHALL be selected when the bag screen opens, and the selected tab SHALL stay selected while details open and close. The tabs SHALL be selectable while details are open, and selecting one SHALL NOT close the details. While a preview changes a value on the tab that is not selected, that tab's name SHALL be followed by "▲" when a value there rises, "▼" when one falls, and "▲▼" when both happen. Every value SHALL be computed from the character's job, base stats, base maximum health points and mana points, and the inventory's equipment bonus and the current job's `combatWeights` with the same formulas as the server (the `character-stats`, `combat-formulas` and `combat-stat-weights` capabilities), and SHALL be shown with thousands separators. While the details of an equipment item in the bag are open, the panel SHALL show the values after swapping it into its slot; while the details of an equipped item are open, the values after unequipping it. A value that rises SHALL be green with "▲" to the left of the number, a value that falls red with "▼" to the left of the number; unchanged values keep their colour.

#### Scenario: Current values match the server

- **WHEN** the bag screen shows a character's stats with no details open
- **THEN** every value equals the character response's stats

##### Example: swap preview

- **GIVEN** a character with strength 20 and agility 10 whose job has no bonuses, physical weights strength 1.2 and agility 0.4, hit weights strength 0.3 and agility 0.7, evasion weight agility 1 and `physicalArmor` weight strength 0.2; an equipped sword with physical attack 8 and an unequipped sword with physical attack 12 and strength 2
- **WHEN** the player opens the unequipped sword's details
- **THEN** strength shows ▲ 22 and 物理 傷害 shows ▲ 34 (30 before), 命中 shows ▲ 14 (13 before; 6.6 + 7 = 13.6), and 物理 護甲 (4) and 迴避 are unchanged

#### Scenario: A change on the other tab is marked

- **GIVEN** the 能力 tab is selected, a character whose base physical armor is 4 with no armor equipped, and an unequipped armor whose only bonus is physical armor 25
- **WHEN** the player opens the armor's details
- **THEN** the 戰鬥 tab's name is followed by ▲, and after the player selects 戰鬥 the 物理 護甲 row shows ▲ 29 and neither tab name carries a mark for the selected tab

##### Example: rating preview

- **GIVEN** a character with agility 10 and spirit 10 whose job's weights are agility 1 for hit, evasion, physical critical and physical critical resistance and spirit 1 for the other four ratings, nothing equipped, and an unequipped ring with agility 2 and status resistance 25
- **WHEN** the player opens the ring's details
- **THEN** 命中, 迴避 and 物理 暴擊 and 暴擊抵抗 show ▲ 12, 異常狀態抵抗 shows ▲ 35, and 魔法 暴擊, 暴擊抵抗 and 魔法抵抗 stay 10

##### Example: armor preview

- **GIVEN** base maximum health points 900, base physical armor 4, no body armor equipped, and an unequipped armor with physical armor 25 and maximum health points 100
- **WHEN** the player opens the armor's details
- **THEN** 物理 護甲 shows ▲ 29 and HP shows ▲ 1,000
