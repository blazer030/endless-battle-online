## ADDED Requirements

### Requirement: Skill records carry the swordsman parts

A skill record of the admin SHALL carry, with the same names as the content file, a strike entry's `when`, an effect's `extension` (`trigger`, `rounds`, `maximum`), the effect kinds `ArmorIgnore` (`percent`, optional `stacking` with `trigger` and `maximum`) and `ReduceCooldown` (`role`, `amount`), and the `trigger` value `NormalAttackHit`. Reading a skill and writing it back unchanged SHALL leave its content the same. A write that breaks a load rule of these parts SHALL be reported by the draft check with the loader's message.

#### Scenario: Round trip

- **WHEN** the admin reads `skill-711`, `skill-712`, `skill-713` and `skill-605` of the released content and writes each back unchanged
- **THEN** the draft's records of the four skills equal the released ones

#### Scenario: A broken part is reported

- **WHEN** the admin writes a skill whose first strike entry has `when` `AllPreviousStrikesHit`
- **THEN** the response reports the draft as invalid with a message naming the skill and the level
