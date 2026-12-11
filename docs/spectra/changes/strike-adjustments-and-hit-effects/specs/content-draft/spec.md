## ADDED Requirements

### Requirement: Skill records carry adjustments, effects on hit and effect timing

A skill record SHALL carry, on each entry of a level's `strikes`, the entry's `modifiers` list (each with `kind`, the fields of its kind and, when present, `chance`) and its `onHit` list of effects, and SHALL carry `when` on each effect of a level that has one. An entry without modifiers or without effects on hit SHALL have no such key in the record and none SHALL be written to the draft; an effect without `when` SHALL be written without the key. Saving a record SHALL apply the same checks as content loading (capability `skill-strikes`) and SHALL refuse with 400, leaving the draft unchanged, when one fails.

#### Scenario: A skill with the new fields round-trips

- **GIVEN** a draft skill whose level 1 has an entry with `modifiers` `HitRate` −10 and an `onHit` `StatChange`, and an effect with `when` `AllStrikesHit`
- **WHEN** the admin reads its record and saves it unchanged
- **THEN** the draft file's entry for that skill is unchanged

#### Scenario: A skill without the new fields round-trips

- **WHEN** the admin reads the record of a skill whose entries have no modifiers and no effects on hit and saves it unchanged
- **THEN** the draft's entries have no `modifiers` and no `onHit` key and its effects no `when` key

#### Scenario: Saving applies the load checks

##### Example: refused records

| Record | Result |
| --- | --- |
| a magic-judged entry with `HitRate` −10 | 400, draft unchanged |
| an entry with `AlwaysCritical` twice | 400, draft unchanged |
| an `onHit` holding a `MultiHit` | 400, draft unchanged |
| an effect with `when` on a level without strikes | 400, draft unchanged |
| a modifier of unknown `kind` | 400, draft unchanged |
