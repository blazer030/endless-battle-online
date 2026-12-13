## MODIFIED Requirements

### Requirement: Editable content kinds

The admin SHALL support reading, updating, and creating records of exactly seven content kinds: items, monsters, jobs, skills, areas, places, and encounters. Each kind SHALL have its own typed record whose field names are complete words (for example `magicArmor`, `spirit`, `dropRarity`), the same words the content files use, and enumerated values SHALL be strings. A monster's record SHALL include the skills it can use, stored in `monster-skills.json`, and a skill's record SHALL include the jobs that can learn it, stored in `job-skills.json`. A job's record SHALL include its main stat, the growth ranges of the four base stats and of maximum HP and SP, and, for a first-tier job, the starting HP and SP; it SHALL also include `proficiencyLevelCosts` (five numbers) and `proficiencyRequirements` (entries with `jobId` and `level`), and SHALL NOT have `unlockLevel` or `proficiencyRequired`. Saving a job whose costs or requirements break the rules of the `job-proficiency-levels` capability SHALL be refused with HTTP 400. No record SHALL have a life, vitality, charisma or faith field. Records SHALL be identified by their `id` field; an encounter record's `id` SHALL be `<placeId>:<subPlace>:<monsterId>`, with 0 for `subPlace` when the row has none, and SHALL NOT be stored in `encounters.json`. A monster record SHALL have `money` and SHALL NOT have `level`, `placeId` or `subPlaceIndexes`; a place record SHALL have `drops`; an area record SHALL have `experienceMultiplier`; an encounter record SHALL have `placeId`, `subPlace`, `monsterId`, `minimumLevel` and `maximumLevel`. Deleting records SHALL be supported for encounters only. The admin SHALL also offer a read-only list of missions with each mission's `id`, `title`, and whether it is daily.

#### Scenario: List records of a kind

- **WHEN** the admin requests `GET /admin/content/monsters`
- **THEN** the response lists every monster record with all of its fields under their complete names
- **AND** the records come from the draft when a draft exists, otherwise from the official content

##### Example: monster field names

- **GIVEN** the content files have monster `monster-1` with `"physicalDamage": 19, "magicArmor": 5, "encounterRate": 0`, a drop `{"itemId": "item-204", "dropRarity": 90}`, and a `monster-skills.json` row `{"monsterId": "monster-1", "skillId": "skill-1", "level": 2, "rate": 10}`
- **WHEN** the admin requests `GET /admin/content/monsters/monster-1`
- **THEN** the record has `"physicalDamage": 19`, `"magicArmor": 5`, `"encounterRate": 0`, a drop `{"itemId": "item-204", "dropRarity": 90}`, and a skill `{"skillId": "skill-1", "level": 2, "activationRate": 10}`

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

#### Scenario: Encounter rows are read, written and deleted

- **GIVEN** `encounters.json` has `{ "placeId": 1, "subPlace": 1, "monsterId": "monster-1", "minimumLevel": 1, "maximumLevel": 1 }`
- **WHEN** the admin requests `GET /admin/content/encounters/1:1:monster-1`, then `PUT`s it with `maximumLevel` 3, then `DELETE`s it
- **THEN** the first response has `"id": "1:1:monster-1"` and the five fields, the draft's row has `maximumLevel` 3 after the `PUT`, and the draft has no such row after the `DELETE`

#### Scenario: Other kinds still cannot be deleted

- **WHEN** the admin sends `DELETE /admin/content/monsters/monster-1`
- **THEN** the response is 404 Not Found or 405 Method Not Allowed and the draft is unchanged

#### Scenario: Monster, place and area records carry the new fields

- **WHEN** the admin requests a monster, a place and an area of the official content
- **THEN** the monster record has `money` and no `level`, `placeId` or `subPlaceIndexes`, the place record has `drops` (empty), and the area record has `experienceMultiplier` 1

#### Scenario: Job record carries level costs and requirements

- **WHEN** the admin requests `GET /admin/content/jobs/job-10` with the official content
- **THEN** the record has `"proficiencyLevelCosts": [4000, 6000, 9000, 13000, 18000]` and `"proficiencyRequirements": [{ "jobId": "job-6", "level": 3 }]`, and no `unlockLevel` or `proficiencyRequired`

#### Scenario: Saving a requirement for an unknown job is refused

- **WHEN** the admin saves `job-10` with a requirement for `job-9999`
- **THEN** the response is 400 and the draft is unchanged
