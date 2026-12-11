## ADDED Requirements

### Requirement: Damage numbers are coloured by damage type

The damage number of each part of an attack event SHALL use the colour of the part's `damageType`: the physical colour for `Physical`, the magic colour for `Magic` and the true-damage colour (the one already used for damage over time) for `True`. The part's `kind` SHALL NOT decide the colour. The marks for a critical, a miss and a resisted part SHALL stay as they are.

#### Scenario: A physical-judged strike dealt as true damage

- **WHEN** an attack event has one part with `kind` `Physical`, `damageType` `True`, hit, damage 300
- **THEN** the number `300` is shown in the true-damage colour

#### Scenario: A normal attack keeps its colours

- **WHEN** an attack event has a part with `kind` and `damageType` `Physical` and a part with `kind` and `damageType` `Magic`
- **THEN** the first number is shown in the physical colour and the second in the magic colour
