## ADDED Requirements

### Requirement: Skill records carry the hexer parts

A skill record of the admin SHALL carry, with the same names as the content file, the `layers` object (`perApplication`, `maximum`) of a `DamageOverTime` effect, the effect kind `DamageOverTimeBoost` (`percent`, `critical`) and the `StatChange` stat `SkillActivationChance`. A key the content does not write SHALL NOT be added by a round trip. Reading a skill and writing it back unchanged SHALL leave its content the same. A write that breaks a load rule of these parts SHALL be rejected with status 400 and the loader's message, and SHALL leave the draft unchanged. A job record SHALL carry the two proficiency requirements of `job-19` and SHALL round-trip unchanged.

#### Scenario: Round trip

- **WHEN** the admin reads `skill-801`, `skill-802`, `skill-803`, `skill-614` and `job-19` of the released content and writes each back unchanged
- **THEN** the draft's records of the four skills and of the job equal the released ones

#### Scenario: A broken part is rejected

- **WHEN** the admin writes a skill whose strike entry has an `onHit` `DamageOverTime` with `layers` of `perApplication` 0
- **THEN** the response is 400 with a message naming the skill and the level, and the draft is unchanged
