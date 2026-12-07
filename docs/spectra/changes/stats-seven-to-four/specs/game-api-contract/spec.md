## MODIFIED Requirements

### Requirement: Complete field names in the game API

Responses and requests of every game endpoint under `/api/` SHALL use complete words for field names and enumeration values. The following names SHALL replace the abbreviated names, and the abbreviated names SHALL NOT appear in those responses:

| Abbreviated | Complete |
| --- | --- |
| `str` | `strength` |
| `smart` | `intelligence` |
| `agi` | `agility` |
| `at` | `attack` |
| `mat` | `magicAttack` |
| `df` | `defense` |
| `mdf` | `magicDefense` |
| `hp` | `healthPoints` |
| `hpMax` | `maxHealthPoints` |
| `sp` | `manaPoints` |
| `spMax` | `maxManaPoints` |
| `exp` | `experience` |
| `jobExp` | `jobExperience` |
| `nextExp` | `nextLevelExperience` |
| `supplyHp` | `supplyHealthPoints` |
| `supplySp` | `supplyManaPoints` |
| `expPercent` | `experiencePercent` |

The same substitution SHALL apply where an abbreviation is part of a longer name (for example `playerHp` becomes `playerHealthPoints`, `potionHpPercent` becomes `potionHealthPointsPercent`, `spCost` becomes `manaPointsCost`). Level ranges SHALL use `minimum` and `maximum` instead of `min` and `max`. The stat that the content files call `spirit` SHALL be `spirit`, and no response SHALL contain `life`, `vitality`, `charisma` or `faith`. Buff kinds SHALL be `Experience`, `JobExperience`, `Attack`, `Magic`, `Defense` and `MagicDefense`; `Exp` and `JobExp` SHALL NOT appear. Field names that denote a time (`atSeconds`, `at`, `endsAt`, `expiresAt`) are not abbreviations and SHALL stay as they are.

#### Scenario: Character stats use complete names

- **WHEN** a signed-in client requests `GET /api/characters/me`
- **THEN** the character object has `healthPoints`, `manaPoints`, `experience` and `nextLevelExperience`, its `baseMaxHealthPoints` and `baseMaxManaPoints` give the maximums without equipment, its `stats` object has `strength`, `intelligence`, `agility`, `spirit`, `attack`, `magicAttack`, `defense`, `magicDefense`, `maxHealthPoints` and `maxManaPoints`, and none of the abbreviated names appear

##### Example: new character

- **GIVEN** a character created as 戰士 (`job-6`)
- **WHEN** the client requests `GET /api/characters/me`
- **THEN** `baseStats` is `{"strength":15,"intelligence":10,"agility":10,"spirit":10}`, `healthPoints` and `baseMaxHealthPoints` are 350, and `manaPoints` and `baseMaxManaPoints` are 60

#### Scenario: Level-up events use complete names

- **WHEN** a signed-in client advances an adventure in which the character gained a level
- **THEN** the `levelUp` event's `growth` object has `strength`, `intelligence`, `agility` and `spirit`, and the event has `maxHealthPointsGrowth` and `maxManaPointsGrowth`

#### Scenario: Battle events use complete names

- **WHEN** a signed-in client advances an adventure that produced at least one fight
- **THEN** each encounter event has `monsterHealthPoints`, `monsterMaxHealthPoints`, `playerHealthPoints`, `playerMaxHealthPoints`, `playerManaPoints` and `playerMaxManaPoints`, each reward event has `experience` and `jobExperience`, and the summary has `experience` and `jobExperience`

#### Scenario: Item bonuses use complete names

- **WHEN** a signed-in client requests `GET /api/inventory` holding a weapon whose content bonus is 8 attack
- **THEN** that item's `bonus` object has `attack` 8 and has no `at` field

#### Scenario: World level ranges use complete names

- **WHEN** a signed-in client requests `GET /api/world`
- **THEN** each place's `recommended` object has `minimum` and `maximum`

#### Scenario: Supply items use complete names

- **WHEN** a signed-in client requests `GET /api/inventory` holding a supply item that restores 50 health points and 25 mana points
- **THEN** that item has `supplyHealthPoints` 50 and `supplyManaPoints` 25, and has no `supplyHp` or `supplySp` field

#### Scenario: Mission rewards use complete names

- **WHEN** a signed-in client requests `GET /api/missions` and when it completes a mission
- **THEN** each mission's `rewards` object and the completion response have `experience` and no `exp` field

#### Scenario: Mercenary catalogue uses complete names

- **WHEN** a signed-in client requests `GET /api/mercenaries`
- **THEN** each catalogue entry has `experiencePercent` equal to the mercenary's experience share in `mercenaries.json`, and has no `expPercent` field

#### Scenario: Buff kinds use complete names

- **WHEN** a signed-in client requests `GET /api/inn`
- **THEN** the room that grants experience has `kind` `Experience` and the room that grants job experience has `kind` `JobExperience`

### Requirement: Stat reason codes name the stat in full

A reason code that reports a stat below a requirement SHALL be `STAT_TOO_LOW:<stat>`, where `<stat>` is one of `strength`, `intelligence`, `agility` and `spirit`.

#### Scenario: Job change blocked by a stat

- **WHEN** a signed-in client posts `POST /api/jobs/change` for an advanced job that requires 50 strength while the character's base strength is 20
- **THEN** the API responds 400 and the `reasons` list contains `STAT_TOO_LOW:strength`

#### Scenario: Equipping blocked by a stat

- **WHEN** a signed-in client equips an item that requires more spirit than the character's base spirit
- **THEN** the API responds 400 and the `reasons` list contains `STAT_TOO_LOW:spirit`

### Requirement: Stored formats stay readable

Renaming fields SHALL NOT change the format of stored data beyond what the `character-stats` capability defines. Content files under `backend/content/` SHALL keep their abbreviated keys for attack, magic attack, defense, magic defense, health points and mana points. Enhancement data and buff kinds already stored for a player SHALL stay readable: buff kinds SHALL read back with the same values and SHALL be written with the same codes as before, and enhancement data SHALL read back and be written as the `character-stats` capability defines.

#### Scenario: Existing content loads unchanged

- **WHEN** the API starts with the current `backend/content/` files
- **THEN** content loading succeeds and each monster's attack, magic attack, defense, magic defense, health points and mana points equal the `at`, `mat`, `df`, `mdf`, `hp` and `sp` values in `monsters.json`

#### Scenario: Previously stored refine bonus reads back

- **WHEN** an inventory row's stored refine bonus is `{"str":2,"smart":0,"life":0,"vit":0,"agi":0,"au":0,"be":0,"at":3,"mat":0,"df":0,"mdf":0,"hpMax":0}`
- **THEN** that item's refine bonus reads back as strength 2 and attack 3

#### Scenario: Previously stored buff kind reads back

- **WHEN** a character has a stored buff whose kind is `Exp`
- **THEN** `GET /api/characters/me/buffs` returns that buff with `kind` `Experience`, and drinking another experience elixir stores the kind as `Exp`
