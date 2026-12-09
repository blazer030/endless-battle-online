## MODIFIED Requirements

### Requirement: Complete field names in the game API

Responses and requests of every game endpoint under `/api/` SHALL use complete words for field names and enumeration values. The following names SHALL replace the abbreviated names, and the abbreviated names SHALL NOT appear in those responses:

| Abbreviated | Complete |
| --- | --- |
| `str` | `strength` |
| `smart` | `intelligence` |
| `agi` | `agility` |
| `at` | `physicalAttack` |
| `mat` | `magicAttack` |
| `df` | `physicalArmor` |
| `mdf` | `magicArmor` |
| `hp` | `healthPoints` |
| `hpMax` | `maxHealthPoints` |
| `sp` | `manaPoints` |
| `spMax` | `maxManaPoints` |
| `exp` | `experience` |
| `nextExp` | `nextLevelExperience` |
| `supplyHp` | `supplyHealthPoints` |
| `supplySp` | `supplyManaPoints` |
| `expPercent` | `experiencePercent` |

The same substitution SHALL apply where an abbreviation is part of a longer name (for example `playerHp` becomes `playerHealthPoints`, `potionHpPercent` becomes `potionHealthPointsPercent`, `spCost` becomes `manaPointsCost`). Level ranges SHALL use `minimum` and `maximum` instead of `min` and `max`. The stat that the content files call `spirit` SHALL be `spirit`, and no response SHALL contain `life`, `vitality`, `charisma` or `faith`. Buff kinds SHALL be `Experience`, `JobExperience`, `Attack`, `Magic`, `Defense` and `MagicDefense`; `Exp` and `JobExp` SHALL NOT appear. No response field SHALL be named `jobExp` or `jobExperience`: a reward event SHALL NOT carry job experience, a `levelUp` event SHALL carry `proficiency` (the proficiency points that level added to the current job after the limit), `jobName` (the current job's name), `proficiencyLevelBefore` and `proficiencyLevelAfter` (that job's proficiency level, 0 to 5, before and after that level) and `masterySkillName` (the name of that job's mastery skill when that level took the job from below proficiency level 5 to 5 and the job has one; otherwise null), all computed in the Domain, the advance summary SHALL carry `proficiency`, and each entry of the character's `proficiencies` SHALL carry `jobId` and `proficiency` only. Field names that denote a time (`atSeconds`, `at`, `endsAt`, `expiresAt`) are not abbreviations and SHALL stay as they are.

#### Scenario: Character stats use complete names

- **WHEN** a signed-in client requests `GET /api/characters/me`
- **THEN** the character object has `healthPoints`, `manaPoints`, `experience` and `nextLevelExperience`, its `baseMaxHealthPoints` and `baseMaxManaPoints` give the maximums without equipment, its `stats` object has `strength`, `intelligence`, `agility`, `spirit`, `physicalDamage`, `magicDamage`, `physicalArmor`, `magicArmor`, `hit`, `evasion`, `physicalCritical`, `magicCritical`, `physicalCriticalResistance`, `magicCriticalResistance`, `magicResistance`, `statusResistance`, `maxHealthPoints` and `maxManaPoints`, and none of the abbreviated names appear

##### Example: new character

- **GIVEN** a character created as 戰士 (`job-6`)
- **WHEN** the client requests `GET /api/characters/me`
- **THEN** `baseStats` is `{"strength":15,"intelligence":10,"agility":10,"spirit":10}`, `healthPoints` and `baseMaxHealthPoints` are 350, and `manaPoints` and `baseMaxManaPoints` are 60

#### Scenario: Level-up events use complete names

- **WHEN** a signed-in client advances an adventure in which the character gained a level
- **THEN** the `levelUp` event's `growth` object has `strength`, `intelligence`, `agility` and `spirit`, and the event has `maxHealthPointsGrowth`, `maxManaPointsGrowth`, `proficiency`, `jobName`, `proficiencyLevelBefore`, `proficiencyLevelAfter` and `masterySkillName`

#### Scenario: A level-up event that completes the job

- **GIVEN** a 戰士 whose proficiency is 49,800 (level 4, total 50,000) and whose mastery skill is 不屈
- **WHEN** an advance reports two `levelUp` events from one battle
- **THEN** the first has `proficiency` 200, `proficiencyLevelBefore` 4, `proficiencyLevelAfter` 5 and `masterySkillName` 不屈, and the second has `proficiency` 0, `proficiencyLevelBefore` 5, `proficiencyLevelAfter` 5 and `masterySkillName` null; both have `jobName` 戰士

#### Scenario: Battle events use complete names

- **WHEN** a signed-in client advances an adventure that produced at least one fight
- **THEN** each encounter event has `monsterHealthPoints`, `monsterMaxHealthPoints`, `playerHealthPoints`, `playerMaxHealthPoints`, `playerManaPoints` and `playerMaxManaPoints`, each reward event has `experience` and no `jobExperience`, and the summary has `experience` and `proficiency` and no `jobExperience`

#### Scenario: Item bonuses use complete names

- **WHEN** a signed-in client requests `GET /api/inventory` holding a weapon whose content bonus is 8 attack
- **THEN** that item's `bonus` object has `physicalAttack` 8 and has neither an `at` nor an `attack` field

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

#### Scenario: Character proficiencies carry no skill points

- **WHEN** a signed-in client requests `GET /api/characters/me`
- **THEN** each entry of `proficiencies` has `jobId` and `proficiency` and no `skillPoints`

### Requirement: Job list and skill overview report conditions as status

Successful game API responses SHALL NOT carry reason codes. `GET /api/jobs` SHALL report, for each job, `current`, `met` on each entry of `proficiencyRequirements` (the character's proficiency level in that job is at least the entry's `level`), `met` on each entry of `statRequirements` (the base stat is at least `minimum`), and `eligible`, which SHALL be `true` only when the job is not current and every condition is met; it SHALL NOT have `reasons`. `GET /api/skills` SHALL report, for each skill, `taughtByCurrentJob`, `met` on `prerequisite` when the skill has one, and on `next` (absent at the maximum level) `enoughMoney` and `canLearn`, which SHALL be `true` only when the skill is learned or taught by the current job, its prerequisite is met, and money is enough; `next` SHALL NOT have `enoughProficiency` or `enoughSkillPoints`; `next` SHALL NOT have `reasons`. Changing job or learning a skill that does not meet these conditions SHALL still fail with the reason codes in the error response.

#### Scenario: A job reports which conditions are met

- **GIVEN** a character whose base strength is 20, and an advanced job that requires a job at a proficiency level the character has reached and another job at a level it has not, and a strength requirement of 50
- **WHEN** the client requests `GET /api/jobs`
- **THEN** that job's first proficiency requirement has `met` true and its second `met` false, its strength requirement has `met` false, `eligible` is false, and it has no `reasons`, `levelMet` or `parentProficiencyMet`

#### Scenario: The current job is not eligible

- **WHEN** the client requests `GET /api/jobs`
- **THEN** the character's current job has `current` true and `eligible` false

#### Scenario: A skill's next level reports money

- **GIVEN** a skill taught by the current job without a prerequisite, whose next level costs more money than the character has
- **WHEN** the client requests `GET /api/skills`
- **THEN** that skill has `taughtByCurrentJob` true, and `next` has `enoughMoney` false, `canLearn` false, no `enoughProficiency` and no `reasons`

#### Scenario: A skill reports its prerequisite

- **GIVEN** a skill whose prerequisite is 爆氣 level 3, and a character with 爆氣 level 2
- **WHEN** the client requests `GET /api/skills`
- **THEN** that skill's `prerequisite` has `met` false and `next.canLearn` is false
