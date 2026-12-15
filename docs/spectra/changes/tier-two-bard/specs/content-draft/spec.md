## ADDED Requirements

### Requirement: Skill records carry the bard parts

A skill record of the admin SHALL carry, with the same names as the content file, the `target` value `OwnSide` of a `StatChange`, the `chanceBonus` (`opponentHitPointsAbove`, `amount`) of a `Silence`, the `whileBuffed` of a `RestoreOverTime`, and the effect kind `CastAmplify` (`chance`, `percent`). Reading a skill and writing it back unchanged SHALL leave its content the same. A write that breaks a load rule of these parts SHALL be rejected with status 400 and the loader's message, and SHALL leave the draft unchanged.

#### Scenario: Round trip

- **WHEN** the admin reads `skill-751`, `skill-752`, `skill-753` and `skill-611` of the released content and writes each back unchanged
- **THEN** the draft's records of the four skills equal the released ones

#### Scenario: A broken part is rejected

- **WHEN** the admin writes a skill whose level with conditions has a `RestoreOverTime` with `whileBuffed` true
- **THEN** the response is 400 with a message naming the skill and the level, and the draft is unchanged
