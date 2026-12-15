## ADDED Requirements

### Requirement: Skill records carry the fighter parts

A skill record of the admin SHALL carry, with the same names as the content file, a strike entry's `countsAsNormalAttack`, `stacking` on a `StatChange` effect (`trigger`, `maximum`), and the optional `rounds` and `resetOnMiss` of a `stacking` on a `StatChange` or an `ArmorIgnore`. Reading a skill and writing it back unchanged SHALL leave its content the same; a field that is absent in the content SHALL stay absent. A write that breaks a load rule of these parts SHALL be rejected with status 400 and the loader's message, and SHALL leave the draft unchanged.

#### Scenario: Round trip

- **WHEN** the admin reads `skill-761`, `skill-762`, `skill-763`, `skill-610` and `skill-713` of the released content and writes each back unchanged
- **THEN** the draft's records of the five skills equal the released ones, and the `stacking` of `skill-713` has no `rounds` and no `resetOnMiss`

#### Scenario: A broken part is rejected

- **WHEN** the admin writes a skill whose always-on level has a `StatChange` with `stacking` of `maximum` 0
- **THEN** the response is 400 with a message naming the skill and the level, and the draft is unchanged

#### Scenario: The flag on a follow-up skill is rejected

- **WHEN** the admin writes `skill-708` with `countsAsNormalAttack` true on its strike entry
- **THEN** the response is 400 with a message naming the skill and the level, and the draft is unchanged
