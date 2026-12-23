## MODIFIED Requirements

### Requirement: Content files use complete names

The content files in `backend/content/` and the draft directory SHALL use complete words for keys and enumerated values, the same words as the admin records and the game API. The following names SHALL replace the abbreviated ones, including inside `bonus`, `refine`, `stone`, `requires`, `growth`, `start` and `weights` objects:

| Abbreviated | Complete | Where |
| --- | --- | --- |
| `str`, `smart`, `agi` | `strength`, `intelligence`, `agility` | items, jobs, monsters |
| `hp`, `sp` | `healthPoints`, `manaPoints` | job growth and starting values, monsters |
| `hpMax` | `maxHealthPoints` | item bonus, refine, stone |
| `supplyHp`, `supplySp` | `supplyHealthPoints`, `supplyManaPoints` | items |
| `at`, `mat`, `df`, `mdf` | `physicalAttack`, `magicAttack`, `physicalArmor`, `magicArmor` | item bonus, refine, stone |
| `at`, `mat`, `df`, `mdf` | `physicalDamage`, `magicDamage`, `physicalArmor`, `magicArmor` | monsters |
| `meet` | `encounterRate` | monsters |
| `topr` | `dropRarity` | monster drops |
| `expPercent` | `experiencePercent` | mercenaries |

A job's `mainStat` SHALL be `Strength`, `Intelligence`, `Agility` or `Spirit`; skill `stat` and `basis` values SHALL start with a capital letter; elixir and room kinds SHALL be `Experience`, `JobExperience`, `Attack`, `Magic`, `Defense` and `MagicDefense`. Content loading SHALL fail, naming the file and the key or value, when a file uses an abbreviated key or an old value. The rename SHALL NOT change any number in the content. A monster SHALL NOT have `jobExperience` or `jobExp`, and a skill level SHALL NOT have `proficiency`; content loading SHALL fail, naming the file and the key, when a file has one of them, and the admin records of monsters and skills SHALL NOT have those fields.

#### Scenario: Official content uses the complete names

- **WHEN** the official content is loaded
- **THEN** loading succeeds and no content file contains the keys `at`, `mat`, `df`, `mdf`, `str`, `smart`, `agi`, `hp`, `sp`, `hpMax`, `supplyHp`, `supplySp`, `jobExp`, `meet`, `topr` or `expPercent`

##### Example: 腐蝕龍 and 戰士

- **GIVEN** the official content after the rename
- **WHEN** `monster-10` and `job-6` are read from the files
- **THEN** `monster-10` has `"healthPoints": 1647, "manaPoints": 850, "physicalDamage": 293, "magicDamage": 258, "physicalArmor": 180, "magicArmor": 190, "agility": 130, "encounterRate": 0` and a drop `{"itemId": "item-475", "dropRarity": 621}`, and `job-6` has `"mainStat": "Strength"`, growth `"strength": [2, 3]` and `"healthPoints": [40, 60]`, and start `{"healthPoints": 350, "manaPoints": 60}`

#### Scenario: An abbreviated key is rejected

- **WHEN** a content file has a monster with `"at": 19`
- **THEN** content loading fails and the message names the file and the key `at`

#### Scenario: An old value is rejected

- **WHEN** a job has `"mainStat": "str"` or an elixir has kind `Exp`
- **THEN** content loading fails and the message names the value

#### Scenario: A monster with job experience is rejected

- **WHEN** a record of `monsters.json` has `"jobExperience": 1`
- **THEN** loading fails with a message that names `monsters.json` and `jobExperience`

#### Scenario: Official content has no removed keys

- **WHEN** the official content is loaded
- **THEN** loading succeeds, no monster has `jobExperience`, and no skill level has `proficiency`

### Requirement: Editable content kinds

The admin SHALL support reading, updating, and creating records of exactly seven content kinds: items, monsters, jobs, skills, areas, places, and encounters. Each kind SHALL have its own typed record whose field names are complete words (for example `magicArmor`, `spirit`, `dropRarity`), the same words the content files use, and enumerated values SHALL be strings. A monster's record SHALL include the skills it can use, stored in `monster-skills.json`, and a skill's record SHALL include the jobs that can learn it, stored in `job-skills.json`. A job's record SHALL include its main stat, the growth ranges of the four base stats and of maximum HP and SP, and, for a first-tier job, the starting HP and SP; it SHALL also include `proficiencyLevelCosts` (five numbers) and `proficiencyRequirements` (entries with `jobId` and `level`), and SHALL NOT have `unlockLevel` or `proficiencyRequired`. Saving a job whose costs or requirements break the rules of the `job-proficiency-levels` capability SHALL be refused with HTTP 400. No record SHALL have a life, vitality, charisma or faith field. Records SHALL be identified by their `id` field; an encounter record's `id` SHALL be `<placeId>:<subPlace>:<monsterId>`, with 0 for `subPlace` when the row has none, and SHALL NOT be stored in `encounters.json`. A monster record SHALL have `money` and SHALL NOT have `level`, `placeId` or `subPlaceIndexes`; a place record SHALL have `drops`; an area record SHALL have `experienceMultiplier`; an encounter record SHALL have `placeId`, `subPlace`, `monsterId`, `minimumLevel` and `maximumLevel`. Deleting records SHALL be supported for encounters only. The admin SHALL also offer a read-only list of missions with each mission's `id`, `title`, and whether it is daily.

#### Scenario: List records of a kind

- **WHEN** the admin requests `GET /admin/content/monsters`
- **THEN** the response lists every monster record with all of its fields under their complete names
- **AND** the records come from the draft when a draft exists, otherwise from the official content

##### Example: monster field names

- **GIVEN** the content files have monster `monster-10` with `"physicalDamage": 293, "magicArmor": 190, "encounterRate": 0`, a drop `{"itemId": "item-475", "dropRarity": 621}`, and a `monster-skills.json` row `{"monsterId": "monster-10", "skillId": "skill-88", "level": 2, "rate": 8}`
- **WHEN** the admin requests `GET /admin/content/monsters/monster-10`
- **THEN** the record has `"physicalDamage": 293`, `"magicArmor": 190`, `"encounterRate": 0`, a drop `{"itemId": "item-475", "dropRarity": 621}`, and a skill `{"skillId": "skill-88", "level": 2, "activationRate": 8}`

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

- **GIVEN** `encounters.json` has `{ "placeId": 4, "subPlace": 2, "monsterId": "monster-10", "minimumLevel": 1, "maximumLevel": 1 }`
- **WHEN** the admin requests `GET /admin/content/encounters/4:2:monster-10`, then `PUT`s it with `maximumLevel` 3, then `DELETE`s it
- **THEN** the first response has `"id": "4:2:monster-10"` and the five fields, the draft's row has `maximumLevel` 3 after the `PUT`, and the draft has no such row after the `DELETE`

#### Scenario: Other kinds still cannot be deleted

- **WHEN** the admin sends `DELETE /admin/content/monsters/monster-10`
- **THEN** the response is 404 Not Found or 405 Method Not Allowed and the draft is unchanged

#### Scenario: Monster, place and area records carry the new fields

- **WHEN** the admin requests a monster, a place and an area of the official content
- **THEN** the monster record has `money` and no `level`, `placeId` or `subPlaceIndexes`, the place record has `drops`, and the area record has `experienceMultiplier` 1

#### Scenario: Job record carries level costs and requirements

- **WHEN** the admin requests `GET /admin/content/jobs/job-10` with the official content
- **THEN** the record has `"proficiencyLevelCosts": [4000, 6000, 9000, 13000, 18000]` and `"proficiencyRequirements": [{ "jobId": "job-6", "level": 3 }]`, and no `unlockLevel` or `proficiencyRequired`

#### Scenario: Saving a requirement for an unknown job is refused

- **WHEN** the admin saves `job-10` with a requirement for `job-9999`
- **THEN** the response is 400 and the draft is unchanged

### Requirement: Edits only change the draft

Updating or creating a record SHALL write only to the draft directory configured by `Admin:DraftDirectory`. The first write SHALL create the draft as a full copy of the official content directory and record a fingerprint of every official file. Official content files and the content loaded by the running game SHALL NOT change until publish. A request body that does not match the kind's record shape, or that refers to a skill or job that does not exist in the draft through a monster's `skills` or a skill's `jobIds`, SHALL be rejected with 400 Bad Request naming the offending field, and SHALL NOT change the draft. Saving a monster SHALL update `monsters.json` and `monster-skills.json` together, and saving a skill SHALL update `skills.json` and `job-skills.json` together.

#### Scenario: First edit creates the draft

- **WHEN** no draft exists and the admin updates item `item-2`
- **THEN** the draft directory contains all twelve content files with the updated `item-2`
- **AND** `backend/content/items.json` is byte-identical to before the request

##### Example: one field changed

- **GIVEN** official `item-2` has `"price": 6`
- **WHEN** the admin updates `item-2` with `"price": 8`
- **THEN** the draft `items.json` has `item-2` with `"price": 8` and every other item unchanged
- **AND** the game content the running API loaded at startup still has `item-2` with price 6

#### Scenario: Create a new record

- **WHEN** the admin creates a monster whose `id` does not exist
- **THEN** the draft `monsters.json` contains the new record after the existing ones

#### Scenario: Create with an existing id

- **WHEN** the admin creates an item whose `id` already exists
- **THEN** the response is 409 Conflict and the draft is unchanged

#### Scenario: Body with the wrong shape

- **WHEN** the admin updates a skill with `"slotType": "Sometimes"`
- **THEN** the response is 400 Bad Request naming `slotType` and the draft is unchanged

#### Scenario: A monster refers to a skill that does not exist

- **WHEN** the admin updates a monster with a skill whose `skillId` is not in the draft's skills
- **THEN** the response is 400 Bad Request naming `skills[0].skillId` and the draft is unchanged

#### Scenario: A monster's skills are saved with the monster

- **WHEN** the admin updates `monster-10` with the skills `skill-1` at level 3 and activation rate 20
- **THEN** the draft `monster-skills.json` has only that row for `monster-10`, every other row is unchanged, and the draft `monsters.json` has the updated `monster-10`

### Requirement: Monster records carry rarity and the hatchable flag

The admin monster record SHALL carry `rarity` (one of `Common`, `Uncommon`, `Rare`, `Legendary`, or null when the content does not state it) and `hatchable` (true, false, or null when the content does not state it), next to the effective rarity and hatchable flag that the game uses. Saving a draft SHALL write `rarity` and `hatchable` to `monsters.json` only when they are not null, so a monster that never stated them keeps a byte-identical record. Saving SHALL be refused, with the same error path as other invalid monster drafts, when a monster with a mission id has `hatchable` true or when the draft leaves a region egg's place without a hatchable monster.

#### Scenario: Untouched monsters keep their records

- **WHEN** the official monsters are read into a draft and saved without edits
- **THEN** the draft `monsters.json` is byte-identical to the official file

#### Scenario: Stating a rarity

- **WHEN** an editor sets `monster-13` to `rarity` "Rare" and `hatchable` false and saves
- **THEN** the draft record of `monster-13` has `"rarity": "Rare"` and `"hatchable": false`, and reading it back reports the effective rarity Rare and not hatchable

#### Scenario: A mission monster cannot be made hatchable

- **WHEN** an editor sets `hatchable` true on a monster whose mission id is `mission-267` and saves
- **THEN** the save is refused and the draft is unchanged

### Requirement: The content sheet carries the new fields

`tools/content-sheet` SHALL export `rarity` and `hatchable` as columns of the monsters sheet and `eggPlaceId` as a column of the items sheet, and SHALL write them back on import, leaving the field out of a record whose cell is empty.

#### Scenario: Export and import without edits

- **WHEN** the official content is exported to a workbook and imported back without edits
- **THEN** every content file is byte-identical to before

#### Scenario: A rarity typed in the sheet

- **WHEN** the `rarity` cell of `monster-13` is set to Rare and the workbook is imported
- **THEN** the record of `monster-13` in `monsters.json` gains `"rarity": "Rare"` and no other record changes
