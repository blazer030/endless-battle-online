## ADDED Requirements

### Requirement: Reading an unreadable draft is refused, not a server error

When a draft file holds a value its kind's record cannot represent, every admin read of that kind (the list and a single record) SHALL respond 409 with `reason` `invalidDraft` and a non-empty `error` carrying the parse or loader message. It SHALL NOT respond 500. `GET /admin/draft` SHALL keep reporting such a draft as `valid: false` with the message.

#### Scenario: A skill with an unknown element

- **GIVEN** a draft whose `skills.json` has a skill with `element` set to `Light`
- **WHEN** the admin requests `GET /admin/content/skills`
- **THEN** the response is 409 with `reason` `invalidDraft` and a non-empty `error`

#### Scenario: A single record of the same kind

- **GIVEN** the same draft
- **WHEN** the admin requests one skill by id
- **THEN** the response is 409 with `reason` `invalidDraft` and a non-empty `error`

#### Scenario: Other kinds stay readable

- **GIVEN** the same draft
- **WHEN** the admin requests `GET /admin/content/items`
- **THEN** the response is 200 with the items

### Requirement: Saving a job writes only the current damage keys

Writing a job record SHALL write its `damage` with only the current keys (`physicalWeights`, `magicWeights`, `stability` and, when set, `normalAttack`). A removed key (`weights`, `physicalMultiplier`, `magicMultiplier`) present in the draft before the write SHALL NOT remain afterwards.

#### Scenario: A draft job that still carries a removed key

- **GIVEN** a draft job whose `damage` has `physicalWeights`, `magicWeights`, `stability` and also `weights`
- **WHEN** the admin saves that job without changing any value
- **THEN** the job's `damage` in the draft has no `weights`, and the draft loads as valid
