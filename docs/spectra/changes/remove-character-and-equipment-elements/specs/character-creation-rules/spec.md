## MODIFIED Requirements

### Requirement: Creation choices

A new character SHALL choose a sex (1 男, 2 女), a birthplace (1 中央大陸 to 4 末日王城) and a first-tier job; any other value SHALL respond 400 with the reason `SEX_INVALID`, `BIRTH_INVALID`, `JOB_UNKNOWN` (no such job) or `JOB_NOT_FIRST_TIER` (a job whose tier is not 1). Creation SHALL NOT take a stat allocation, and the reasons `STAT_BELOW_ONE` and `POINTS_NOT_SPENT` SHALL NOT exist. An `allocation` field in the request SHALL be ignored. A character SHALL NOT have an element: creation SHALL NOT take one, an `element` field in the request SHALL be ignored whatever its value, the reason `ELEMENT_INVALID` SHALL NOT exist, the character response SHALL NOT contain `element`, and the `characters` table SHALL NOT store one.

#### Scenario: Created without an allocation

- **WHEN** a creation request gives a name, sex 1, birthplace 2 and the job `job-6`
- **THEN** the API responds 201

#### Scenario: Advanced job at creation

- **WHEN** a character is created with a job whose tier is not 1
- **THEN** the API responds 400 with the reason `JOB_NOT_FIRST_TIER`

#### Scenario: An element in the request is ignored

- **WHEN** a creation request gives a name, sex 1, birthplace 2, the job `job-6` and `element` 99
- **THEN** the API responds 201, and the response has no `element`

#### Scenario: The column is gone

- **WHEN** all migrations have been applied
- **THEN** the `characters` table has no `element` column
