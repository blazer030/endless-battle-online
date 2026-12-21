## ADDED Requirements

### Requirement: Skill records carry the ally parts

A skill record of the admin SHALL carry, with the same names as the content file, the optional `target` (`Ally`) of a `Restore`, a `RestoreOverTime` and a `Cleanse`, and the condition kind `AllyHitPointsBelow` (`percent`). A record without `target` SHALL be written back without it. Reading a skill and writing it back unchanged SHALL leave its content the same. A write that breaks a load rule of these parts SHALL be rejected with status 400 and the loader's message, and SHALL leave the draft unchanged.

#### Scenario: Round trip of the two skills

- **WHEN** `skill-772` and `skill-707` are read through the admin and written back unchanged
- **THEN** the draft content of both is the same as the released content

#### Scenario: A broken ally part is rejected

- **WHEN** a skill is written with a `Restore` of `SkillPoints` and `target` `Ally`
- **THEN** the response is 400 with the loader's message and the draft is unchanged
