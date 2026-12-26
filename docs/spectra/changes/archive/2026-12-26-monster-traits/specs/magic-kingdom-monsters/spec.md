## MODIFIED Requirements

### Requirement: Level 1 values of the magic kingdom monsters

Each of the 40 monsters SHALL hold its level 1 values in its monster record, derived as the `monster-baseline` capability defines. `physicalDamage`, `magicDamage`, `physicalArmor`, `magicArmor`, `strength`, `intelligence`, `agility` and `spirit` MAY carry one decimal place; `healthPoints`, `manaPoints`, `experience`, `money` and any written `hit`, `physicalCritical`, `magicCritical` or `stability` SHALL be whole numbers. They SHALL be written only for the monsters whose role calls for them, as the `monster-baseline` capability defines, so for the others a battle rating is derived from the monster's stats by the default weights. `armorPenetration` SHALL NOT be written for any of them. A monster whose physical damage is at least its magic damage attacks physically, and the others attack mostly with magic, by the existing rule; no field is added for it. This specification SHALL NOT list the values of the 40 monsters; they are content.

#### Scenario: Level 1 values are well formed

- **WHEN** the official content is loaded
- **THEN** every one of the 40 monster records has `healthPoints`, `manaPoints`, `experience` and `money` as whole numbers greater than 0, the two damages, the two armours and the four stats with at most one decimal place, and no `armorPenetration`

#### Scenario: Values grow with the level met

- **GIVEN** a magic kingdom monster with 124 HP and 126 experience at level 1
- **WHEN** it is met at level 22
- **THEN** its HP is 345 and its experience is 351, the level 1 values multiplied by 1.05 to the power of 21 by the existing level rule, with no rule specific to these monsters
