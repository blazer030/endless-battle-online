## MODIFIED Requirements

### Requirement: Rating bonuses on items are listed by name

Wherever an item's bonuses are listed (the bag's details and socket lines, the shop's goods rows and purchase confirmation, the forge's lists and result popups), a battle rating bonus SHALL be listed like the other bonuses, after them, with these names: 命中, 迴避, 物理暴擊, 魔法暴擊, 物理暴擊抵抗, 魔法暴擊抵抗, 魔法抵抗 and 異常狀態抵抗. A rating bonus of 0 SHALL NOT be listed. The difference shown beside a bonus in the bag's details and on the shop's purchase confirmation SHALL have thousands separators.

#### Scenario: A ring with a rating bonus

- **WHEN** the bag shows the details of an item whose bonus is agility 2 and status resistance 25
- **THEN** its bonus lines are `敏捷 +2` and `異常狀態抵抗 +25`

#### Scenario: Items without rating bonuses are unchanged

- **WHEN** the bag shows the details of an item whose rating bonuses are all 0
- **THEN** no rating line is shown

#### Scenario: A four-digit difference

- **WHEN** the details of an item show a bonus that is 1200 higher than the equipped item's
- **THEN** the difference reads `▲ 1,200`
