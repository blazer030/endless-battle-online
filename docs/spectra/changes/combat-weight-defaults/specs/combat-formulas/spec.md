## MODIFIED Requirements

### Requirement: Monsters use the same formulas with their content values

A monster's physical and magic damage maximums SHALL be its content `physicalDamage` and `magicDamage`, its minimums SHALL be the maximums × its stability (70 when its content gives none), and its physical and magic armor SHALL be its content `physicalArmor` and `magicArmor`. Each monster strike SHALL have one part: physical when its physical maximum is at least its magic maximum, otherwise magic with 80% chance and physical with 20%. Monster content MAY give `stability` (1 to 100), `armorPenetration` (0 or more) and any of the eight battle ratings `hit`, `evasion`, `physicalCritical`, `magicCritical`, `physicalCriticalResistance`, `magicCriticalResistance`, `magicResistance` and `statusResistance` (each 0 or more); loading SHALL fail, naming the monster, when stability is out of range or armor penetration or a rating is negative.

#### Scenario: A monster without the new fields

##### Example: 水妖

- **GIVEN** monster-6 水妖 with attack 20, magic attack 25, defense 5, magic defense 12, strength 12, intelligence 16, agility 6 and spirit 12, and none of the new fields
- **WHEN** it fights
- **THEN** its physical part is 14 to 20, its magic part is 18 to 25, its physical armor is 5 and magic armor 12, its hit, evasion and physical critical ratings are 6, its physical critical resistance rating is 12, its magic critical rating is 16, its magic critical resistance, magic resistance and status resistance ratings are 12, and each strike is magic with 80% chance

#### Scenario: Out-of-range monster fields are rejected

- **WHEN** a monster has stability 0, armor penetration −1 or `magicResistance` −1
- **THEN** loading throws a `GameContentException` that names the monster

#### Scenario: Armor penetration above 100 is accepted

- **WHEN** a monster has armor penetration 300
- **THEN** the content loads and the monster's strikes subtract 300 from the defender's armor
