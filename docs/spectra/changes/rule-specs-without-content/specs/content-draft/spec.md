## MODIFIED Requirements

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

- **GIVEN** content with a first-tier job whose main stat is strength, whose maximum HP grows 40 to 60 a level and which starts with 350 HP and 60 SP
- **WHEN** the admin requests that job's record
- **THEN** the record has `"mainStat": "Strength"`, growth `maxHealthPoints` `{ "minimum": 40, "maximum": 60 }`, `"startingHealthPoints": 350` and `"startingManaPoints": 60`

#### Scenario: Encounter rows are read, written and deleted

- **GIVEN** `encounters.json` has `{ "placeId": 4, "subPlace": 2, "monsterId": "monster-10", "minimumLevel": 1, "maximumLevel": 1 }`
- **WHEN** the admin requests `GET /admin/content/encounters/4:2:monster-10`, then `PUT`s it with `maximumLevel` 3, then `DELETE`s it
- **THEN** the first response has `"id": "4:2:monster-10"` and the five fields, the draft's row has `maximumLevel` 3 after the `PUT`, and the draft has no such row after the `DELETE`

#### Scenario: Other kinds still cannot be deleted

- **WHEN** the admin sends `DELETE /admin/content/monsters/monster-10`
- **THEN** the response is 404 Not Found or 405 Method Not Allowed and the draft is unchanged

#### Scenario: Monster, place and area records carry the new fields

- **WHEN** the admin requests a monster, a place and an area
- **THEN** the monster record has `money` and no `level`, `placeId` or `subPlaceIndexes`, the place record has `drops`, and the area record has `experienceMultiplier` 1

#### Scenario: Job record carries level costs and requirements

- **GIVEN** content with a job whose level costs are 4,000, 6,000, 9,000, 13,000 and 18,000 and which requires level 3 of `job-6`
- **WHEN** the admin requests that job's record
- **THEN** the record has `"proficiencyLevelCosts": [4000, 6000, 9000, 13000, 18000]` and `"proficiencyRequirements": [{ "jobId": "job-6", "level": 3 }]`, and no `unlockLevel` or `proficiencyRequired`

#### Scenario: Saving a requirement for an unknown job is refused

- **WHEN** the admin saves `job-10` with a requirement for `job-9999`
- **THEN** the response is 400 and the draft is unchanged

### Requirement: Monster records carry rarity and the hatchable flag

The admin monster record SHALL carry `rarity` (one of `Common`, `Uncommon`, `Rare`, `Legendary`, or null when the content does not state it) and `hatchable` (true, false, or null when the content does not state it), next to the effective rarity and hatchable flag that the game uses. Saving a draft SHALL write `rarity` and `hatchable` to `monsters.json` only when they are not null, so a monster that never stated them keeps a byte-identical record. Saving SHALL be refused, with the same error path as other invalid monster drafts, when a monster with a mission id has `hatchable` true or when the draft leaves a region egg's place without a hatchable monster.

#### Scenario: Untouched monsters keep their records

- **WHEN** the monsters of a content directory are read into a draft and saved without edits
- **THEN** the draft `monsters.json` is byte-identical to that directory's file

#### Scenario: Stating a rarity

- **WHEN** an editor sets `monster-1001` to `rarity` "Rare" and `hatchable` false and saves
- **THEN** the draft record of `monster-1001` has `"rarity": "Rare"` and `"hatchable": false`, and reading it back reports the effective rarity Rare and not hatchable

#### Scenario: A mission monster cannot be made hatchable

- **WHEN** an editor sets `hatchable` true on a monster whose mission id is `mission-267` and saves
- **THEN** the save is refused and the draft is unchanged

### Requirement: Item records carry the egg place

The admin item record SHALL carry `eggPlaceId` (a place id, or null). Saving a draft SHALL write `eggPlaceId` only for items whose consumable kind is `PetEgg`, and SHALL be refused when a `PetEgg` item has no `eggPlaceId`, when another item has one, or when two eggs name the same place. The consumable kind `Capture` SHALL NOT be offered or accepted.

#### Scenario: A region egg round-trips

- **GIVEN** content with a pet egg item whose `eggPlaceId` is 3
- **WHEN** its items are read into a draft and saved without edits
- **THEN** the draft `items.json` is byte-identical to that content's file, and the egg reads back with `eggPlaceId` 3

#### Scenario: An egg without a place is refused

- **WHEN** an editor clears `eggPlaceId` on `region-egg-3` and saves
- **THEN** the save is refused and the draft is unchanged

### Requirement: Lossless record conversion

Converting a content file into records and writing those records back SHALL produce a file byte-identical to the original, for every editable content file in `backend/content/` and in the test content. A field present in a content file but not represented in its kind's record SHALL make this conversion fail rather than be dropped.

#### Scenario: Content round-trips

- **WHEN** each of `items.json`, `monsters.json`, `monster-skills.json`, `jobs.json`, `skills.json`, `job-skills.json`, and `world.json` of a content directory is read into records and written back
- **THEN** every written file is byte-identical to the original

#### Scenario: Unknown field is not silently dropped

- **WHEN** a monster in a content file has a field the monster record does not represent
- **THEN** the round-trip check for that file fails and names the file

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

#### Scenario: An abbreviated key is rejected

- **WHEN** a content file has a monster with `"at": 19`
- **THEN** content loading fails and the message names the file and the key `at`

#### Scenario: An old value is rejected

- **WHEN** a job has `"mainStat": "str"` or an elixir has kind `Exp`
- **THEN** content loading fails and the message names the value

#### Scenario: A monster with job experience is rejected

- **WHEN** a record of `monsters.json` has `"jobExperience": 1`
- **THEN** loading fails with a message that names `monsters.json` and `jobExperience`

### Requirement: Skill records carry the elemental swordsman parts

A skill record of the admin SHALL carry, with the same names as the content file: the condition kind `SkillPointsBelow` (`percent`); the effect kind `NextHit` (optional `damagePercent`, optional `alwaysCritical`); the value `Random` of the `element` of `AttackElement` and `DefenseElement` effects together with the optional `excludeDisadvantaged`; and the strike adjustment kind `TrueDamageShare` (`percent`). The `element` of these two effect records SHALL be of a type of its own whose values are the six element names and `Random`; the element of a monster record SHALL keep its type, none and the six elements, so a monster record with the element `Random` SHALL be rejected with status 400 as any unknown value is. The value none SHALL NOT be a value of the effect's element: a skill record whose `AttackElement` or `DefenseElement` effect has the element `None` SHALL be rejected with status 400 and SHALL leave the draft unchanged, where it was saved and reported as invalid content before. A field left out of the content SHALL stay left out when the record is written back. Reading a skill and writing it back unchanged SHALL leave its content the same. A write that breaks a load rule of these parts SHALL be rejected with status 400 and the loader's message, and SHALL leave the draft unchanged. A job record for `job-18` SHALL be read and written with the existing job record fields.

#### Scenario: Round trip

- **WHEN** the admin reads `skill-791`, `skill-792`, `skill-793`, `skill-613` and the job `job-18` and writes each back unchanged
- **THEN** the draft's records equal the ones that were read

#### Scenario: A monster cannot have a random element

- **WHEN** the admin writes a monster record whose `element` is `Random`
- **THEN** the response is 400 and the draft is unchanged

#### Scenario: An effect cannot have no element

- **WHEN** the admin writes a skill whose level has a `DefenseElement` effect with the `element` `None`
- **THEN** the response is 400 and the draft is unchanged

#### Scenario: A broken part is rejected

- **WHEN** the admin writes a skill whose level has a `NextHit` with neither `damagePercent` nor `alwaysCritical`
- **THEN** the response is 400 with a message naming the skill and the level, and the draft is unchanged

#### Scenario: The content sheet keeps the new keys

- **WHEN** content with the four skills is exported with `tools/content-sheet` and imported back without edits
- **THEN** every content file is byte-identical to before

### Requirement: Records carry the normal attack and the strike

A job record SHALL carry its `normalAttack` inside its damage settings. A skill record SHALL carry, in each level, the level's `strikes` list, each entry with `source`, `percent`, `damageType` and, when present in the content, `hits` and `judgedAs`; a level without strikes SHALL have no `strikes` key in the record and none SHALL be written to the draft. Saving a record SHALL apply the same checks as content loading.

#### Scenario: A job's normal attack round-trips

- **WHEN** the admin reads the record of job-18 元素劍士 and saves it unchanged
- **THEN** the record has `normalAttack` `Both` and the draft file's entry for that job is unchanged

#### Scenario: A skill without strikes round-trips

- **WHEN** the admin reads the record of an attack skill that defines no strikes and saves it unchanged
- **THEN** no level of the record has a `strikes` key and the draft file's entry for that skill is unchanged

#### Scenario: A skill with two entries round-trips

- **WHEN** the admin saves a skill record whose level 1 has two strike entries, the first with `hits` 2 and the second without `hits`, then reads it back
- **THEN** the record has the same two entries in the same order and the second has no `hits` key

#### Scenario: Invalid strikes are refused

- **WHEN** the admin saves a skill record whose level 1 has an entry with `hits` 0
- **THEN** the draft is not changed and the response reports the failed check

### Requirement: Skill records carry the swordsman parts

A skill record of the admin SHALL carry, with the same names as the content file, a strike entry's `when`, an effect's `extension` (`trigger`, `rounds`, `maximum`), the effect kinds `ArmorIgnore` (`percent`, optional `stacking` with `trigger` and `maximum`) and `ReduceCooldown` (`role`, `amount`), and the `trigger` value `NormalAttackHit`. Reading a skill and writing it back unchanged SHALL leave its content the same. A write that breaks a load rule of these parts SHALL be reported by the draft check with the loader's message.

#### Scenario: Round trip

- **WHEN** the admin reads `skill-711`, `skill-712`, `skill-713` and `skill-605` and writes each back unchanged
- **THEN** the draft's records of the four skills equal the ones that were read

#### Scenario: A broken part is reported

- **WHEN** the admin writes a skill whose first strike entry has `when` `AllPreviousStrikesHit`
- **THEN** the response reports the draft as invalid with a message naming the skill and the level

### Requirement: Skill records carry the knight parts

A skill record of the admin SHALL carry, with the same names as the content file, the effect kinds `Reflect` (`percent`, `rounds`, optional `restore` with `percentOfMaximumHitPoints`) and `DamageCap` (`percentOfMaximumHitPoints`). Reading a skill and writing it back unchanged SHALL leave its content the same. A write that breaks a load rule of these parts SHALL be rejected with status 400 and the loader's message, and SHALL leave the draft unchanged.

#### Scenario: Round trip

- **WHEN** the admin reads `skill-721`, `skill-722`, `skill-723` and `skill-606` and writes each back unchanged
- **THEN** the draft's records of the four skills equal the ones that were read

#### Scenario: A broken part is rejected

- **WHEN** the admin writes a skill whose level has a `Reflect` with `rounds` 0
- **THEN** the response is 400 with a message naming the skill and the level, and the draft is unchanged

### Requirement: Skill records carry the assassin parts

A skill record of the admin SHALL carry, with the same names as the content file, the effect field `openingRounds`, the effect kinds `GuaranteedStrike` (`alwaysHit`, `alwaysCritical`) and `Execute` (`opponentHitPointsBelow`), the `trigger` value `CriticalHit`, and the `opponentHitPointsBelow` of a `DamageMultiplier` modifier. Reading a skill and writing it back unchanged SHALL leave its content the same. A write that breaks a load rule of these parts SHALL be rejected with status 400 and the loader's message, and SHALL leave the draft unchanged.

#### Scenario: Round trip

- **WHEN** the admin reads `skill-731`, `skill-732`, `skill-733` and `skill-609` and writes each back unchanged
- **THEN** the draft's records of the four skills equal the ones that were read

#### Scenario: A broken part is rejected

- **WHEN** the admin writes a skill whose always-on level has a `StatChange` with `openingRounds` 0
- **THEN** the response is 400 with a message naming the skill and the level, and the draft is unchanged

### Requirement: Skill records carry the priest parts

A skill record of the admin SHALL carry, with the same names as the content file, the `lowHitPoints` (`below`, `multiplier`) of a `Restore` effect, the `percentOfMaximum` of a `RestoreOverTime` effect, the effect kinds `Cleanse` (`count`) and `Rescue` (`hitPointsBelow`, `percentOfMaximumHitPoints`, `uses`), and the `opponentHitPointsShareAboveOwn` of a `DamageMultiplier` modifier. Reading a skill and writing it back unchanged SHALL leave its content the same. A write that breaks a load rule of these parts SHALL be rejected with status 400 and the loader's message, and SHALL leave the draft unchanged.

#### Scenario: Round trip

- **WHEN** the admin reads `skill-771`, `skill-772`, `skill-773` and `skill-608` and writes each back unchanged
- **THEN** the draft's records of the four skills equal the ones that were read

#### Scenario: A broken part is rejected

- **WHEN** the admin writes a skill whose always-on level has a `Rescue` with `uses` 0
- **THEN** the response is 400 with a message naming the skill and the level, and the draft is unchanged

### Requirement: Skill records carry the bard parts

A skill record of the admin SHALL carry, with the same names as the content file, the `target` value `OwnSide` of a `StatChange`, the `chanceBonus` (`opponentHitPointsAbove`, `amount`) of a `Silence`, the `whileBuffed` of a `RestoreOverTime`, and the effect kind `CastAmplify` (`chance`, `percent`). Reading a skill and writing it back unchanged SHALL leave its content the same. A write that breaks a load rule of these parts SHALL be rejected with status 400 and the loader's message, and SHALL leave the draft unchanged.

#### Scenario: Round trip

- **WHEN** the admin reads `skill-751`, `skill-752`, `skill-753` and `skill-611` and writes each back unchanged
- **THEN** the draft's records of the four skills equal the ones that were read

#### Scenario: A broken part is rejected

- **WHEN** the admin writes a skill whose level with conditions has a `RestoreOverTime` with `whileBuffed` true
- **THEN** the response is 400 with a message naming the skill and the level, and the draft is unchanged

### Requirement: Skill records carry the mage parts

A skill record of the admin SHALL carry, with the same names as the content file, the level field `strikeDelayRounds`, the `when` value `AllPreviousStrikesCritical` of a strike entry, and the effect kinds `ArmorSubstitution` (`damageType`, `armor`, `rounds`), `DamageToSkillPoints` (`percent`, `rounds`) and `ShortenCooldown` (`percent`, `when`). Reading a skill and writing it back unchanged SHALL leave its content the same. A write that breaks a load rule of these parts SHALL be rejected with status 400 and the loader's message, and SHALL leave the draft unchanged; the effect preview SHALL report the same problem for the same level.

#### Scenario: Round trip

- **WHEN** the admin reads `skill-741`, `skill-742`, `skill-743` and `skill-607` and writes each back unchanged
- **THEN** the draft's records of the four skills equal the ones that were read

#### Scenario: A broken part is rejected

##### Example: writes

| Written skill | Response |
| --- | --- |
| a support level with `DamageToSkillPoints` of `percent` 0 | 400 |
| a level with strikes, cooldown 1 and `strikeDelayRounds` 2 | 400 |
| a support level with `ArmorSubstitution` `Physical` and `armor` `PhysicalArmor` | 400 |
| a level with strikes and `strikeDelayRounds` 2 in a skill whose timing is `AfterNormalAttackHit` | 400 |
| a level with strikes and cooldown 10 holding both a `ShortenCooldown` and a `ResetCooldown` with `when` | 400 |
| a level with strikes and cooldown 10 holding a `ShortenCooldown` without `when` | 400 |
| an attack skill's level holding a `DamageToSkillPoints` of `percent` 50 and `rounds` 4 | 400 |

- **WHEN** the admin writes the skill of a row
- **THEN** the response is 400 with a message naming the skill and the level, and the draft is unchanged

### Requirement: Skill records carry the fighter parts

A skill record of the admin SHALL carry, with the same names as the content file, a strike entry's `countsAsNormalAttack`, `stacking` on a `StatChange` effect (`trigger`, `maximum`), and the optional `rounds` and `resetOnMiss` of a `stacking` on a `StatChange` or an `ArmorIgnore`. Reading a skill and writing it back unchanged SHALL leave its content the same; a field that is absent in the content SHALL stay absent. A write that breaks a load rule of these parts SHALL be rejected with status 400 and the loader's message, and SHALL leave the draft unchanged.

#### Scenario: Round trip

- **WHEN** the admin reads `skill-761`, `skill-762`, `skill-763`, `skill-610` and `skill-713` and writes each back unchanged
- **THEN** the draft's records of the five skills equal the ones that were read, and the `stacking` of `skill-713` has no `rounds` and no `resetOnMiss`

#### Scenario: A broken part is rejected

- **WHEN** the admin writes a skill whose always-on level has a `StatChange` with `stacking` of `maximum` 0
- **THEN** the response is 400 with a message naming the skill and the level, and the draft is unchanged

#### Scenario: The flag on a follow-up skill is rejected

- **WHEN** the admin writes `skill-708` with `countsAsNormalAttack` true on its strike entry
- **THEN** the response is 400 with a message naming the skill and the level, and the draft is unchanged

### Requirement: Skill records carry the hexer parts

A skill record of the admin SHALL carry, with the same names as the content file, the `layers` object (`perApplication`, `maximum`) of a `DamageOverTime` effect, the effect kind `DamageOverTimeBoost` (`percent`, `critical`) and the `StatChange` stat `SkillActivationChance`. A key the content does not write SHALL NOT be added by a round trip. Reading a skill and writing it back unchanged SHALL leave its content the same. A write that breaks a load rule of these parts SHALL be rejected with status 400 and the loader's message, and SHALL leave the draft unchanged. A job record SHALL carry the two proficiency requirements of `job-19` and SHALL round-trip unchanged.

#### Scenario: Round trip

- **WHEN** the admin reads `skill-801`, `skill-802`, `skill-803`, `skill-614` and `job-19` and writes each back unchanged
- **THEN** the draft's records of the four skills and of the job equal the ones that were read

#### Scenario: A broken part is rejected

- **WHEN** the admin writes a skill whose strike entry has an `onHit` `DamageOverTime` with `layers` of `perApplication` 0
- **THEN** the response is 400 with a message naming the skill and the level, and the draft is unchanged

### Requirement: Skill records carry the tamer parts

A skill record of the admin SHALL carry, with the same names as the content file, the `target` value `Pet` and the stat `EntryRate` of a `StatChange`, the effect kinds `PetAssist` (`percent`, optional `alwaysHit`, optional `bonus` with `petHitPointsAbove` and `percent`), `PetEntry` (`rolled`), `PetRestore` (`percentOfMaximumHitPoints`), `PetAlwaysActs` (`rounds`) and `PetRevive` (`uses`, `percentOfMaximumHitPoints`), and the condition kind `PetAbsentOrHitPointsBelow` (`percent`). Reading a skill and writing it back unchanged SHALL leave its content the same. A write that breaks a load rule of these parts SHALL be rejected with status 400 and the loader's message, and SHALL leave the draft unchanged.

#### Scenario: Round trip

- **WHEN** the admin reads `skill-781`, `skill-782`, `skill-783` and `skill-612` and writes each back unchanged
- **THEN** the draft's records of the four skills equal the ones that were read

#### Scenario: A broken part is rejected

- **WHEN** the admin writes a skill whose level has a `PetAlwaysActs` with `rounds` 0
- **THEN** the response is 400 with a message naming the skill and the level, and the draft is unchanged

### Requirement: The content sheet carries the new fields

`tools/content-sheet` SHALL export `rarity` and `hatchable` as columns of the monsters sheet and `eggPlaceId` as a column of the items sheet, and SHALL write them back on import, leaving the field out of a record whose cell is empty.

#### Scenario: Export and import without edits

- **WHEN** a content directory is exported to a workbook and imported back without edits
- **THEN** every content file is byte-identical to before

#### Scenario: A rarity typed in the sheet

- **WHEN** the `rarity` cell of `monster-1001` is set to Rare and the workbook is imported
- **THEN** the record of `monster-1001` in `monsters.json` gains `"rarity": "Rare"` and no other record changes

### Requirement: The content sheet carries the liberation fields

`tools/content-sheet` SHALL export an area's `stars` as a child sheet of the areas sheet with `levelBonus`, `experienceMultiplier` and the liberation's `title` as columns, a liberation's `kills` and `deliver` as child sheets of that stars sheet, `minimumStars` as a column of the encounters sheet, and `minimumMonsterLevel` and `maximumMonsterLevel` as columns of the drop sheets of monsters and of places, and SHALL write them back on import, leaving a field out of a record whose cells are empty. The places sheet SHALL have no `restricted` column and the items sheet no `key` columns.

#### Scenario: Export and import without edits

- **WHEN** a content directory is exported to a workbook and imported back without edits
- **THEN** every content file is byte-identical to before

#### Scenario: A value typed in the sheet

- **WHEN** the `minimumStars` cell of one encounter row is set to 3 and the workbook is imported
- **THEN** that row in `encounters.json` gains `"minimumStars": 3` and no other record changes

### Requirement: Skill records carry the ally parts

A skill record of the admin SHALL carry, with the same names as the content file, the optional `target` (`Ally`) of a `Restore`, a `RestoreOverTime` and a `Cleanse`, and the condition kind `AllyHitPointsBelow` (`percent`). A record without `target` SHALL be written back without it. Reading a skill and writing it back unchanged SHALL leave its content the same. A write that breaks a load rule of these parts SHALL be rejected with status 400 and the loader's message, and SHALL leave the draft unchanged.

#### Scenario: Round trip of the two skills

- **WHEN** `skill-772` and `skill-707` are read through the admin and written back unchanged
- **THEN** the draft content of both is the same as what was read

#### Scenario: A broken ally part is rejected

- **WHEN** a skill is written with a `Restore` of `SkillPoints` and `target` `Ally`
- **THEN** the response is 400 with the loader's message and the draft is unchanged
