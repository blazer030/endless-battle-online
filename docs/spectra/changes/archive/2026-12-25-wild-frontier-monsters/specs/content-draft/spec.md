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

##### Example: 天使 and 戰士

- **GIVEN** the official content after the rename
- **WHEN** `monster-32` and `job-6` are read from the files
- **THEN** `monster-32` has `"healthPoints": 5526, "manaPoints": 1138, "physicalDamage": 527, "magicDamage": 452, "physicalArmor": 357, "magicArmor": 366, "agility": 267, "encounterRate": 0` and a drop `{"itemId": "item-315", "dropRarity": 810}`, and `job-6` has `"mainStat": "Strength"`, growth `"strength": [2, 3]` and `"healthPoints": [40, 60]`, and start `{"healthPoints": 350, "manaPoints": 60}`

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
