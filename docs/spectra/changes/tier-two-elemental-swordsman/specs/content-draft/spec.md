## ADDED Requirements

### Requirement: Skill records carry the elemental swordsman parts

A skill record of the admin SHALL carry, with the same names as the content file: the condition kind `SkillPointsBelow` (`percent`); the effect kind `NextHit` (optional `damagePercent`, optional `alwaysCritical`); the value `Random` of the `element` of `AttackElement` and `DefenseElement` effects together with the optional `excludeDisadvantaged`; and the strike adjustment kind `TrueDamageShare` (`percent`). A field left out of the content SHALL stay left out when the record is written back. Reading a skill and writing it back unchanged SHALL leave its content the same. A write that breaks a load rule of these parts SHALL be rejected with status 400 and the loader's message, and SHALL leave the draft unchanged. A job record for `job-18` SHALL be read and written with the existing job record fields.

#### Scenario: Round trip

- **WHEN** the admin reads `skill-791`, `skill-792`, `skill-793`, `skill-613` and the job `job-18` of the released content and writes each back unchanged
- **THEN** the draft's records equal the released ones

#### Scenario: A broken part is rejected

- **WHEN** the admin writes a skill whose level has a `NextHit` with neither `damagePercent` nor `alwaysCritical`
- **THEN** the response is 400 with a message naming the skill and the level, and the draft is unchanged

#### Scenario: The content sheet keeps the new keys

- **WHEN** the released content with the four skills is exported with `tools/content-sheet` and imported back without edits
- **THEN** every content file is byte-identical to before
