## ADDED Requirements

### Requirement: Skill records carry the assassin parts

A skill record of the admin SHALL carry, with the same names as the content file, the effect field `openingRounds`, the effect kinds `GuaranteedStrike` (`alwaysHit`, `alwaysCritical`) and `Execute` (`opponentHitPointsBelow`), the `trigger` value `CriticalHit`, and the `opponentHitPointsBelow` of a `DamageMultiplier` modifier. Reading a skill and writing it back unchanged SHALL leave its content the same. A write that breaks a load rule of these parts SHALL be rejected with status 400 and the loader's message, and SHALL leave the draft unchanged.

#### Scenario: Round trip

- **WHEN** the admin reads `skill-731`, `skill-732`, `skill-733` and `skill-609` of the released content and writes each back unchanged
- **THEN** the draft's records of the four skills equal the released ones

#### Scenario: A broken part is rejected

- **WHEN** the admin writes a skill whose always-on level has a `StatChange` with `openingRounds` 0
- **THEN** the response is 400 with a message naming the skill and the level, and the draft is unchanged
