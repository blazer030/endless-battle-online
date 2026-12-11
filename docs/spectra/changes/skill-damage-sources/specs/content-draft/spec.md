## ADDED Requirements

### Requirement: Records carry the normal attack and the strike

A job record SHALL carry its `normalAttack` inside its damage settings. A skill record SHALL carry, in each level, the level's `strikes` list, each entry with `source`, `percent`, `damageType` and, when present in the content, `hits` and `judgedAs`; a level without strikes SHALL have no `strikes` key in the record and none SHALL be written to the draft. Saving a record SHALL apply the same checks as content loading.

#### Scenario: A job's normal attack round-trips

- **WHEN** the admin reads the record of job-16 舞者 and saves it unchanged
- **THEN** the record has `normalAttack` `Both` and the draft file's entry for that job is unchanged

#### Scenario: A skill without strikes round-trips

- **WHEN** the admin reads the record of an official attack skill and saves it unchanged
- **THEN** no level of the record has a `strikes` key and the draft file's entry for that skill is unchanged

#### Scenario: A skill with two entries round-trips

- **WHEN** the admin saves a skill record whose level 1 has two strike entries, the first with `hits` 2 and the second without `hits`, then reads it back
- **THEN** the record has the same two entries in the same order and the second has no `hits` key

#### Scenario: Invalid strikes are refused

- **WHEN** the admin saves a skill record whose level 1 has an entry with `hits` 0
- **THEN** the draft is not changed and the response reports the failed check
