## ADDED Requirements

### Requirement: Records carry the normal attack and the strike

A job record SHALL carry its `normalAttack` inside its damage settings. A skill record SHALL carry, in each level, the level's `strike` with `source`, `percent`, `hits`, `damageType` and, when present in the content, `judgedAs`; a level without a strike SHALL have no `strike` key in the record and none SHALL be written to the draft. Saving a record SHALL apply the same checks as content loading.

#### Scenario: A job's normal attack round-trips

- **WHEN** the admin reads the record of job-16 舞者 and saves it unchanged
- **THEN** the record has `normalAttack` `Both` and the draft file's entry for that job is unchanged

#### Scenario: A skill without a strike round-trips

- **WHEN** the admin reads the record of an official attack skill and saves it unchanged
- **THEN** no level of the record has a `strike` key and the draft file's entry for that skill is unchanged

#### Scenario: An invalid strike is refused

- **WHEN** the admin saves a skill record whose level 1 strike has `hits` 0
- **THEN** the draft is not changed and the response reports the failed check
