## MODIFIED Requirements

### Requirement: Attack events carry one entry per part

An attack event in the game API SHALL carry `parts`, a list of one or two entries, each with `kind` (`Physical` or `Magic`, the side the part is judged on), `damageType` (`Physical`, `Magic` or `True`), `hit`, `critical`, `resisted` and `damage` (after armor, magic resistance and reductions, 0 when missed), together with the total `damage`, `targetHealthPointsAfter` and `targetManaPointsLoss`. `targetManaPointsLoss` SHALL be the part of that hit's damage that was taken from the target's SP instead of its HP (`DamageToSkillPoints`, capability `skill-effects`, 「Taking a share of damage from SP」), 0 when there is none; when it is above 0, the `damage` of the parts and the total `damage` SHALL be the share taken from HP, the SP share having been taken off the part of damage type `Magic` first, then off the other part. A part of a normal attack SHALL have a `damageType` equal to its `kind`; a hit of a skill's strike SHALL have the strike's damage type. The event SHALL NOT carry `kind`, `hit` or `critical` of its own. A stunned attacker's event SHALL have an empty `parts` list. Each hit of a multi-hit and each hit of a skill's strike SHALL be its own event.

#### Scenario: A mixed strike

- **GIVEN** a 吟遊詩人 whose physical part hits for 20 and whose magic part is a critical for 90
- **WHEN** the strike is reported
- **THEN** the event has `parts` `[{"kind":"Physical","damageType":"Physical","hit":true,"critical":false,"resisted":false,"damage":20},{"kind":"Magic","damageType":"Magic","hit":true,"critical":true,"resisted":false,"damage":90}]` and `damage` 110

#### Scenario: A physical job's strike

- **WHEN** a 戰士 strikes
- **THEN** the event's `parts` has one entry of kind `Physical`

#### Scenario: A skill's strike dealt as true damage

- **GIVEN** a strike of `PhysicalDamage` with damage type `True` that hits for 300
- **WHEN** the hit is reported
- **THEN** the event has `parts` `[{"kind":"Physical","damageType":"True","hit":true,"critical":false,"resisted":false,"damage":300}]`
