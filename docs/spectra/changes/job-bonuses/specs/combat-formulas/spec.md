## ADDED Requirements

### Requirement: Skills and buffs can push armor below zero

A flat change to physical or magic armor from a skill SHALL be added without a floor, so armor MAY end below 0. A percent change to armor from a skill, an elixir or a lodging buff SHALL add the armor's magnitude × the percent change to the armor, so that an increase always raises it and a decrease always lowers it, also when the armor is negative. Agility and spirit changed by skills SHALL still be at least 0. Bonus damage that scales with the caster's physical armor SHALL use the armor as it is, so a caster with negative armor adds a negative amount to that part's damage before armor; the damage after armor SHALL still be at least 1 for a part that hit.

#### Scenario: A flat reduction goes below zero

- **GIVEN** a defender with physical armor 100 under a skill effect of physical armor −300
- **WHEN** a physical part of 200 hits it with no armor penetration
- **THEN** its physical armor is −200 and the damage after armor is 300

#### Scenario: Bonus damage scaled by negative armor lowers the hit

- **GIVEN** a caster with physical armor −500 whose skill adds bonus physical damage of 12% of its physical armor
- **WHEN** its physical part of 200 hits
- **THEN** the bonus is −60 and the part's damage before armor is 140

##### Example: percent changes on negative armor

| Armor | Change | Result |
| --- | --- | --- |
| −250 | −20% | −300 |
| −250 | +20% | −200 |
| 250 | −20% | 200 |

## MODIFIED Requirements

### Requirement: Armor reduces each part by its own damage

Physical parts SHALL be reduced by the defender's physical armor and magic parts by its magic armor. The attacker's armor penetration SHALL first be subtracted from the defender's armor, and the result MAY be below 0. When that armor is 0 or more, the part SHALL be reduced by armor ÷ (armor + coefficient × the part's damage), capped at 90%, with coefficient 1. When that armor is below 0, the part SHALL instead be increased by |armor| ÷ (|armor| + coefficient × the part's damage), capped at 90%, so that the more negative the armor, the more damage the defender takes. The damage after armor SHALL be rounded half away from zero and SHALL be at least 1 for a part that hit. A character's armor penetration SHALL be the sum from its equipment; a monster's SHALL come from its content; skills MAY add to it.

#### Scenario: Reduction by armor

##### Example: reduction table

| Armor | Damage before armor | Penetration | Damage after armor |
| --- | --- | --- | --- |
| 0 | 200 | 0 | 200 |
| 1000 | 200 | 0 | 33 |
| 1000 | 1000 | 0 | 500 |
| 1000 | 5000 | 0 | 4167 |
| 4000 | 1000 | 0 | 200 |
| 20000 | 1000 | 0 | 100 |
| 1000 | 1000 | 500 | 667 |
| 200 | 100 | 300 | 150 |
| 200 | 100 | 200 | 100 |
| −250 | 500 | 0 | 667 |
| −250 | 100 | 0 | 171 |
| −1000 | 500 | 0 | 833 |
| −5000 | 500 | 0 | 950 |
| 100000 | 3 | 0 | 1 |

- **WHEN** a part with the damage and penetration of a row hits a defender with that armor
- **THEN** the damage after armor is as in the row

### Requirement: Monsters use the same formulas with their content values

A monster's physical and magic damage maximums SHALL be its content `physicalDamage` and `magicDamage`, its minimums SHALL be the maximums × its stability (70 when its content gives none), and its physical and magic armor SHALL be its content `physicalArmor` and `magicArmor`. Each monster strike SHALL have one part: physical when its physical maximum is at least its magic maximum, otherwise magic with 80% chance and physical with 20%. Monster content MAY give `stability` (1 to 100), `armorPenetration` (0 or more) and any of the eight battle ratings `hit`, `evasion`, `physicalCritical`, `magicCritical`, `physicalCriticalResistance`, `magicCriticalResistance`, `magicResistance` and `statusResistance` (each 0 or more); loading SHALL fail, naming the monster, when stability is out of range or armor penetration or a rating is negative.

#### Scenario: A monster without the new fields

##### Example: 水妖

- **GIVEN** monster-6 水妖 with attack 20, magic attack 25, defense 5, magic defense 12, agility 6 and spirit 12, and none of the new fields
- **WHEN** it fights
- **THEN** its physical part is 14 to 20, its magic part is 18 to 25, its physical armor is 5 and magic armor 12, its hit, evasion, physical critical and physical critical resistance ratings are 60, its magic critical, magic critical resistance, magic resistance and status resistance ratings are 120, and each strike is magic with 80% chance

#### Scenario: Out-of-range monster fields are rejected

- **WHEN** a monster has stability 0, armor penetration −1 or `magicResistance` −1
- **THEN** loading throws a `GameContentException` that names the monster

#### Scenario: Armor penetration above 100 is accepted

- **WHEN** a monster has armor penetration 300
- **THEN** the content loads and the monster's strikes subtract 300 from the defender's armor
