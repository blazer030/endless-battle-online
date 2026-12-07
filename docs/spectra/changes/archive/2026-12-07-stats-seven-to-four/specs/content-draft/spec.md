## MODIFIED Requirements

### Requirement: Editable content kinds

The admin SHALL support reading, updating, and creating records of exactly six content kinds: items, monsters, jobs, skills, areas, and places. Each kind SHALL have its own typed record whose field names are complete words (for example `attack`, `magicDefense`, `spirit`, `dropRarity`) rather than the abbreviations used in the content files, and enumerated values SHALL be strings. A monster's record SHALL include the skills it can use, stored in `monster-skills.json`, and a skill's record SHALL include the jobs that can learn it, stored in `job-skills.json`. A job's record SHALL include its main stat, the growth ranges of the four base stats and of maximum HP and SP, and, for a first-tier job, the starting HP and SP. No record SHALL have a life, vitality, charisma or faith field. Records SHALL be identified by their `id` field. Deleting records SHALL NOT be supported. The admin SHALL also offer a read-only list of missions with each mission's `id`, `title`, and whether it is daily.

#### Scenario: List records of a kind

- **WHEN** the admin requests `GET /admin/content/monsters`
- **THEN** the response lists every monster record with all of its fields under their complete names
- **AND** the records come from the draft when a draft exists, otherwise from the official content

##### Example: monster field names

- **GIVEN** the content files have monster `monster-1` with `"at": 19, "mdf": 5, "meet": 0`, a drop `{"itemId": "item-204", "topr": 90}`, and a `monster-skills.json` row `{"monsterId": "monster-1", "skillId": "skill-1", "level": 2, "rate": 10}`
- **WHEN** the admin requests `GET /admin/content/monsters/monster-1`
- **THEN** the record has `"attack": 19`, `"magicDefense": 5`, `"encounterRate": 0`, a drop `{"itemId": "item-204", "dropRarity": 90}`, and a skill `{"skillId": "skill-1", "level": 2, "activationRate": 10}`

#### Scenario: Unsupported kind

- **WHEN** the admin requests `GET /admin/content/recipes`
- **THEN** the response is 404 Not Found

#### Scenario: Missions are read-only

- **WHEN** the admin requests `GET /admin/content/missions`
- **THEN** the response lists every mission's `id`, `title`, and `daily`
- **AND** a `PUT` or `POST` to a mission path returns 404 Not Found

#### Scenario: Job record carries the new fields

- **WHEN** the admin requests `GET /admin/content/jobs/job-6` with the official content
- **THEN** the record has `"mainStat": "Strength"`, growth `maxHealthPoints` `{ "minimum": 40, "maximum": 60 }`, `"startingHealthPoints": 350` and `"startingManaPoints": 60`
