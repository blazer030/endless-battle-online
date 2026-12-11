## MODIFIED Requirements

### Requirement: Content catalogue endpoint removed

`GET /api/content` SHALL NOT exist. Screens SHALL take monster names from battle events, and sex, birthplace and job names from `/api/public/settings` and `/api/public/jobs`.

#### Scenario: Catalogue request

- **WHEN** a client requests `GET /api/content`
- **THEN** the API responds 404

#### Scenario: Character page names come from public data

- **WHEN** the character page is shown for a character with sex 2 and birth 4
- **THEN** it shows the sex and birthplace names that `/api/public/settings` lists for ids 2 and 4

#### Scenario: Mission requirement names the job

- **WHEN** the mission board shows a mission limited to the job `job-6`
- **THEN** its requirement line shows the name that `/api/public/jobs` lists for `job-6`
