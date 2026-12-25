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

##### Example: 香茅史萊姆 and 戰士

- **GIVEN** the official content after the rename
- **WHEN** `monster-1001` and `job-6` are read from the files
- **THEN** `monster-1001` states its values under `healthPoints`, `manaPoints`, `physicalDamage`, `magicDamage`, `physicalArmor`, `magicArmor`, `agility` and `encounterRate` and has a `drops` list whose entries, where a monster has any, use `itemId` and `dropRarity`, and `job-6` has `"mainStat": "Strength"`, growth `"strength": [2, 3]` and `"healthPoints": [40, 60]`, and start `{"healthPoints": 350, "manaPoints": 60}`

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

### Requirement: Monster records carry rarity and the hatchable flag

The admin monster record SHALL carry `rarity` (one of `Common`, `Uncommon`, `Rare`, `Legendary`, or null when the content does not state it) and `hatchable` (true, false, or null when the content does not state it), next to the effective rarity and hatchable flag that the game uses. Saving a draft SHALL write `rarity` and `hatchable` to `monsters.json` only when they are not null, so a monster that never stated them keeps a byte-identical record. Saving SHALL be refused, with the same error path as other invalid monster drafts, when a monster with a mission id has `hatchable` true or when the draft leaves a region egg's place without a hatchable monster.

#### Scenario: Untouched monsters keep their records

- **WHEN** the official monsters are read into a draft and saved without edits
- **THEN** the draft `monsters.json` is byte-identical to the official file

#### Scenario: Stating a rarity

- **WHEN** an editor sets `monster-1001` to `rarity` "Rare" and `hatchable` false and saves
- **THEN** the draft record of `monster-1001` has `"rarity": "Rare"` and `"hatchable": false`, and reading it back reports the effective rarity Rare and not hatchable

#### Scenario: A mission monster cannot be made hatchable

- **WHEN** an editor sets `hatchable` true on a monster whose mission id is `mission-267` and saves
- **THEN** the save is refused and the draft is unchanged

### Requirement: The content sheet carries the new fields

`tools/content-sheet` SHALL export `rarity` and `hatchable` as columns of the monsters sheet and `eggPlaceId` as a column of the items sheet, and SHALL write them back on import, leaving the field out of a record whose cell is empty.

#### Scenario: Export and import without edits

- **WHEN** the official content is exported to a workbook and imported back without edits
- **THEN** every content file is byte-identical to before

#### Scenario: A rarity typed in the sheet

- **WHEN** the `rarity` cell of `monster-1001` is set to Rare and the workbook is imported
- **THEN** the record of `monster-1001` in `monsters.json` gains `"rarity": "Rare"` and no other record changes
