## ADDED Requirements

### Requirement: Skill records carry the knight parts

A skill record of the admin SHALL carry, with the same names as the content file, the effect kinds `Reflect` (`percent`, `rounds`, optional `restore` with `percentOfMaximumHitPoints`) and `DamageCap` (`percentOfMaximumHitPoints`). Reading a skill and writing it back unchanged SHALL leave its content the same. A write that breaks a load rule of these parts SHALL be rejected with status 400 and the loader's message, and SHALL leave the draft unchanged.

#### Scenario: Round trip

- **WHEN** the admin reads `skill-721`, `skill-722`, `skill-723` and `skill-606` of the released content and writes each back unchanged
- **THEN** the draft's records of the four skills equal the released ones

#### Scenario: A broken part is rejected

- **WHEN** the admin writes a skill whose level has a `Reflect` with `rounds` 0
- **THEN** the response is 400 with a message naming the skill and the level, and the draft is unchanged
