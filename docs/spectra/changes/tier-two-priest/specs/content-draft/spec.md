## ADDED Requirements

### Requirement: Skill records carry the priest parts

A skill record of the admin SHALL carry, with the same names as the content file, the `lowHitPoints` (`below`, `multiplier`) of a `Restore` effect, the `percentOfMaximum` of a `RestoreOverTime` effect, the effect kinds `Cleanse` (`count`) and `Rescue` (`hitPointsBelow`, `percentOfMaximumHitPoints`, `uses`), and the `opponentHitPointsShareAboveOwn` of a `DamageMultiplier` modifier. Reading a skill and writing it back unchanged SHALL leave its content the same. A write that breaks a load rule of these parts SHALL be rejected with status 400 and the loader's message, and SHALL leave the draft unchanged.

#### Scenario: Round trip

- **WHEN** the admin reads `skill-771`, `skill-772`, `skill-773` and `skill-608` of the released content and writes each back unchanged
- **THEN** the draft's records of the four skills equal the released ones

#### Scenario: A broken part is rejected

- **WHEN** the admin writes a skill whose always-on level has a `Rescue` with `uses` 0
- **THEN** the response is 400 with a message naming the skill and the level, and the draft is unchanged
