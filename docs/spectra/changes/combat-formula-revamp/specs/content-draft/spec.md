## ADDED Requirements

### Requirement: Records carry the combat settings

A job record SHALL carry its damage weights for the four base stats, its physical multiplier, its magic multiplier and its stability. A monster record SHALL carry the optional `stability`, `armorPenetration` and the eight battle ratings (`hit`, `evasion`, `physicalCritical`, `magicCritical`, `physicalCriticalResistance`, `magicCriticalResistance`, `magicResistance`, `statusResistance`), absent when the content does not set them. A monster record SHALL name its damage maximums and armors `physicalDamage`, `magicDamage`, `physicalArmor` and `magicArmor`. An item record SHALL name its attack and armor bonuses `physicalAttack`, `magicAttack`, `physicalArmor` and `magicArmor` and SHALL carry `armorPenetration` and the eight battle ratings under the same names, in its bonus, its random stone values and its refine ranges; a rating the content does not set SHALL NOT be written to the draft. Skill records SHALL use the value names of the combat formulas. Saving a record SHALL apply the same checks as content loading.

#### Scenario: Read a job's damage settings

- **WHEN** the admin reads the record of job-16 舞者
- **THEN** the record has damage weights spirit 1.1 and agility 0.6 with strength and intelligence 0, physical multiplier 0.3, magic multiplier 0.7 and stability 70

#### Scenario: An invalid damage setting is refused

- **WHEN** the admin saves a job record whose stability is 0
- **THEN** the draft is not changed and the response reports the failed check

#### Scenario: A monster without the optional fields round-trips

- **WHEN** the admin reads a monster record that sets none of the optional fields and saves it unchanged
- **THEN** the draft file's entry for that monster is unchanged

#### Scenario: An item rating bonus round-trips

- **WHEN** the admin saves an item record whose bonus has `statusResistance` 25 and reads it again
- **THEN** the record's bonus has `statusResistance` 25, the draft entry's `bonus` has the key `statusResistance`, and no other rating key was added

#### Scenario: A negative rating is refused

- **WHEN** the admin saves a monster record with `magicResistance` −1 or an item record whose bonus has `hit` −5
- **THEN** the draft is not changed and the response reports the failed check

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
| `jobExp` | `jobExperience` | monsters |
| `meet` | `encounterRate` | monsters |
| `topr` | `dropRarity` | monster drops |
| `expPercent` | `experiencePercent` | mercenaries |

A job's `mainStat` SHALL be `Strength`, `Intelligence`, `Agility` or `Spirit`; skill `stat` and `basis` values SHALL start with a capital letter; elixir and room kinds SHALL be `Experience`, `JobExperience`, `Attack`, `Magic`, `Defense` and `MagicDefense`. Content loading SHALL fail, naming the file and the key or value, when a file uses an abbreviated key or an old value. The rename SHALL NOT change any number in the content.

#### Scenario: Official content uses the complete names

- **WHEN** the official content is loaded
- **THEN** loading succeeds and no content file contains the keys `at`, `mat`, `df`, `mdf`, `str`, `smart`, `agi`, `hp`, `sp`, `hpMax`, `supplyHp`, `supplySp`, `jobExp`, `meet`, `topr` or `expPercent`

##### Example: 史萊姆 and 戰士

- **GIVEN** the official content after the rename
- **WHEN** `monster-1` and `job-6` are read from the files
- **THEN** `monster-1` has `"healthPoints": 32, "manaPoints": 100, "physicalDamage": 19, "magicDamage": 15, "physicalArmor": 8, "magicArmor": 5, "agility": 2, "jobExperience": 1, "encounterRate": 0` and a drop `{"itemId": "item-204", "dropRarity": 90}`, and `job-6` has `"mainStat": "Strength"`, growth `"strength": [2, 3]` and `"healthPoints": [40, 60]`, and start `{"healthPoints": 350, "manaPoints": 60}`

#### Scenario: An abbreviated key is rejected

- **WHEN** a content file has a monster with `"at": 19`
- **THEN** content loading fails and the message names the file and the key `at`

#### Scenario: An old value is rejected

- **WHEN** a job has `"mainStat": "str"` or an elixir has kind `Exp`
- **THEN** content loading fails and the message names the value

## MODIFIED Requirements

### Requirement: Editable content kinds

The admin SHALL support reading, updating, and creating records of exactly six content kinds: items, monsters, jobs, skills, areas, and places. Each kind SHALL have its own typed record whose field names are complete words (for example `magicArmor`, `spirit`, `dropRarity`), the same words the content files use, and enumerated values SHALL be strings. A monster's record SHALL include the skills it can use, stored in `monster-skills.json`, and a skill's record SHALL include the jobs that can learn it, stored in `job-skills.json`. A job's record SHALL include its main stat, the growth ranges of the four base stats and of maximum HP and SP, and, for a first-tier job, the starting HP and SP. No record SHALL have a life, vitality, charisma or faith field. Records SHALL be identified by their `id` field. Deleting records SHALL NOT be supported. The admin SHALL also offer a read-only list of missions with each mission's `id`, `title`, and whether it is daily.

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

---
