## Purpose

The second-tier job 元素劍士 (`job-18`), reached from 戰士 and 術士 together: its job record and change conditions, the skills it teaches, its mastery skill, its texts, and the images of the job and of its skills.

## ADDED Requirements

### Requirement: job-18 is 元素劍士, a second-tier job of 戰士 and 術士

The released content SHALL define the job `job-18` named 元素劍士 with tier 2, `parentId` `job-6`, no stat requirements, and `proficiencyRequirements` of exactly two entries in this order: `job-6` at level 3 and `job-7` at level 3. Its other values SHALL be those of the table below, and it SHALL have no starting HP or SP. The job–skill relation SHALL pair `job-18` with exactly `skill-791`, `skill-792` and `skill-793`. Every other job of the released content SHALL keep its values.

| Field | Value |
| --- | --- |
| `mainStat` | `Strength` |
| `growth` | strength 2–4, intelligence 2–3, agility 1–1, spirit 1–2, healthPoints 40–60, manaPoints 6–10 |
| `damage` | weights strength 0.9 and intelligence 0.9, `physicalMultiplier` 0.6, `magicMultiplier` 0.6, `stability` 70, `normalAttack` `Both` |
| `combatWeights` | `hit` strength 0.3 and agility 0.7; `evasion` agility 1; `physicalCritical` agility 1; `magicCritical` intelligence 1; `physicalCriticalResistance` strength 1; `magicCriticalResistance` spirit 1; `magicResistance` spirit 1; `statusResistance` spirit 1; `physicalArmor` strength 0.15; `magicArmor` intelligence 0.1 and spirit 0.1 |
| `criticalDamage` | physical 150, magic 140 |
| `bonuses` | `Strength` Percent 10, `Intelligence` Percent 10 |
| `proficiencyLevelCosts` | 4000, 6000, 9000, 13000, 18000 |
| `proficiencyLevelBonuses` | level 1 `Strength` Flat 15, level 2 `Intelligence` Flat 15, level 3 `Strength` Flat 15, level 4 `Intelligence` Flat 15, level 5 `Strength` Flat 15 |
| `masterySkillId` | `skill-613` |

#### Scenario: The released content loads with the new job

- **WHEN** the released content is loaded
- **THEN** `job-18` has the values of the table, and every job the content had before still has the values it had

#### Scenario: The job list shows both requirements

- **WHEN** a client requests `GET /api/public/jobs` with the released content
- **THEN** the `job-18` entry is named 元素劍士, has tier 2 and parent `job-6`, `proficiencyRequirements` `job-6` 戰士 level 3 followed by `job-7` 術士 level 3, `startingHealthPoints` null, and lists the skills 元素斬, 元素汲取 and 元素護體

#### Scenario: Both first-tier jobs are needed

##### Example: change requests to `job-18`

| Character | Response |
| --- | --- |
| 戰士 with 戰士 level 3 and 術士 level 0 | 400 with `reasons` `PROFICIENCY_LEVEL_TOO_LOW:job-7` |
| 術士 with 術士 level 3 and 戰士 level 2 | 400 with `reasons` `PROFICIENCY_LEVEL_TOO_LOW:job-6` |
| 盜賊 with 戰士 level 0 and 術士 level 0 | 400 with `reasons` `PROFICIENCY_LEVEL_TOO_LOW:job-6`, `PROFICIENCY_LEVEL_TOO_LOW:job-7` |
| 術士 with 戰士 level 3 and 術士 level 3 | 200, and the character's job is 元素劍士 |

- **WHEN** the character of a row requests `POST /api/jobs/change` to `job-18`
- **THEN** the response is as in the row

#### Scenario: The normal attack strikes with both sides

- **GIVEN** a 元素劍士 with physical damage 100 to 100 and magic damage 80 to 80
- **WHEN** its normal attack is resolved
- **THEN** the attack event has one physical part and one magic part

#### Scenario: Mastery is reached at proficiency level 5

- **WHEN** a character reaches proficiency level 5 in `job-18`
- **THEN** the character has the mastery skill `skill-613` 元素共鳴

### Requirement: 元素斬

`skill-791` 元素斬 SHALL be an active attack skill with timing `BeforeAttack`, 10 levels, the condition `Chance` 100, a `SkillPoints` cost, and one strike entry of 1 hit of source `BothDamage` whose `physicalPercent` and `magicPercent` are both the level's percent. From level 5 the level SHALL have an `ElementAdvantage` effect of 20 percent with `rounds` 0. At level 10 the entry SHALL have the adjustment `TrueDamageShare` with `percent` 30.

#### Scenario: 元素斬 by level

##### Example: values

| Level | Money | SP cost | Cooldown | Physical and magic percent | Element advantage | True damage share |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 5000 | 16 | 5 | 90 | — | — |
| 2 | 15000 | 17 | 5 | 94 | — | — |
| 3 | 40000 | 19 | 5 | 99 | — | — |
| 4 | 90000 | 20 | 5 | 103 | — | — |
| 5 | 180000 | 21 | 5 | 108 | 20 | — |
| 6 | 320000 | 23 | 4 | 112 | 20 | — |
| 7 | 520000 | 24 | 4 | 117 | 20 | — |
| 8 | 800000 | 25 | 4 | 121 | 20 | — |
| 9 | 1200000 | 27 | 4 | 126 | 20 | — |
| 10 | 1800000 | 28 | 4 | 130 | 20 | 30 |

- **WHEN** the released content is loaded
- **THEN** each level of `skill-791` has the values of its row

#### Scenario: One hit with a physical and a magic part

- **GIVEN** a 元素劍士 with physical damage 200 to 200 and magic damage 100 to 100 using `skill-791` at level 1, with no element effect in force, and both parts land without a critical
- **WHEN** the skill is activated
- **THEN** one attack event is recorded whose physical part is 180 before armor and whose magic part is 90 before armor, and the normal attack of that action is not thrown

#### Scenario: The element advantage is raised from level 5

##### Example: level 5, physical damage 200 to 200, magic damage 100 to 100, no critical

| The caster's attack element against the monster | Physical part before armor | Magic part before armor |
| --- | --- | --- |
| none | 216 | 108 |
| at an advantage | 311 | 156 |
| at a disadvantage | 173 | 86 |

- **WHEN** `skill-791` at level 5 is activated with the attack element of a row
- **THEN** the parts before armor are those of the row

#### Scenario: Level 10 turns part of each part into true damage

- **GIVEN** a 元素劍士 with physical damage 200 to 200 and magic damage 100 to 100 using `skill-791` at level 10 with no element effect in force, and a monster whose physical armor reduces a physical amount of 182 to 91, with magic armor 0, no magic resistance and no damage reduction
- **WHEN** both parts land without a critical
- **THEN** the physical part is 169 and the magic part is 130

### Requirement: 元素汲取

`skill-792` 元素汲取 SHALL be an active support skill with timing `BeforeAttack`, 10 levels, the single condition `SkillPointsBelow` 50, no costs, and a `Restore` effect of resource `SkillPoints` with `percentOfMaximum` the level's percent. From level 5 the level SHALL also have a `NextHit` effect with `damagePercent` 30. At level 10 the `NextHit` SHALL also have `alwaysCritical` true.

#### Scenario: 元素汲取 by level

##### Example: values

| Level | Money | Cooldown | Restore % of maximum SP | Next hit |
| --- | --- | --- | --- | --- |
| 1 | 5000 | 6 | 10 | — |
| 2 | 15000 | 6 | 12 | — |
| 3 | 40000 | 6 | 13 | — |
| 4 | 90000 | 6 | 15 | — |
| 5 | 180000 | 6 | 17 | damage +30% |
| 6 | 320000 | 5 | 18 | damage +30% |
| 7 | 520000 | 5 | 20 | damage +30% |
| 8 | 800000 | 5 | 22 | damage +30% |
| 9 | 1200000 | 5 | 23 | damage +30% |
| 10 | 1800000 | 5 | 25 | damage +30%, always critical |

- **WHEN** the released content is loaded
- **THEN** each level of `skill-792` has the values of its row

#### Scenario: It is used only when SP is low

##### Example: level 1, maximum SP 200

| SP in the support phase | Result |
| --- | --- |
| 100 | not activated |
| 99 | activated, SP becomes 119 |
| 0 | activated, SP becomes 20 |

- **WHEN** the support phase of a round is reached with the SP of a row and the skill off cooldown
- **THEN** the result is as in the row

#### Scenario: Both parts of 元素斬 take the boost

- **GIVEN** a 元素劍士 with physical damage 100 to 100 and magic damage 100 to 100, `skill-792` at level 5 and `skill-791` at level 5, with no element effect in force
- **WHEN** `skill-792` is activated in the support phase and `skill-791` is activated in the same round, and both parts land without a critical
- **THEN** the physical part and the magic part are each 140 before armor, and the 元素劍士's normal attack in the next round is not boosted

#### Scenario: Level 10 makes the next hit critical

- **GIVEN** the same 元素劍士 with `skill-792` at level 10, physical critical damage 150 and magic critical damage 140, and a monster the 元素劍士 would never hit critically
- **WHEN** `skill-792` is activated and the 元素劍士 then makes a normal attack whose parts both land
- **THEN** the physical part is 195 before armor and the magic part is 182 before armor

### Requirement: 元素護體

`skill-793` 元素護體 SHALL be a passive support skill with timing `BeforeAttack`, 5 levels, no conditions, no costs, cooldown 0 and two effects with `rounds` 0: a `DefenseElement` with `element` `Random`, and a `DamageReduction` of attack kind `Any` of the level's percent. At level 5 the `DefenseElement` SHALL have `excludeDisadvantaged` true.

#### Scenario: 元素護體 by level

##### Example: values

| Level | Money | Damage reduction % | Excludes the disadvantaged element |
| --- | --- | --- | --- |
| 1 | 5000 | 5 | no |
| 2 | 40000 | 7 | no |
| 3 | 180000 | 9 | no |
| 4 | 520000 | 12 | no |
| 5 | 1200000 | 15 | yes |

- **WHEN** the released content is loaded
- **THEN** each level of `skill-793` has the values of its row

#### Scenario: The element of the round decides how hard the monster hits

##### Example: level 1, a monster of element 2 (水) whose physical hit is 100 before the element, the holder's physical armor 0

| Defense element rolled for the round | Damage taken |
| --- | --- |
| 3 (火) | 114 |
| 1 (地) | 76 |
| 5 (風) | 95 |

- **WHEN** the monster's hit lands in a round with the rolled element of a row
- **THEN** the holder takes the damage of the row

#### Scenario: Level 5 never takes the disadvantaged element

- **GIVEN** a holder of `skill-793` at level 5 and a monster of element 2 (水)
- **WHEN** a battle of many rounds is fought
- **THEN** the holder's defense element is never 3 (火), and no hit of the monster has an `elementMultiplier` above 1

### Requirement: 元素共鳴

`skill-613` 元素共鳴 SHALL be a passive support skill with 1 level, money 0, no conditions, no costs, cooldown 0 and three effects with `rounds` 0: an `AttackElement` with `element` `Random` and `excludeDisadvantaged` true, a `StatChange` on the caster's `PhysicalDamage` of +20 percent, and a `StatChange` on the caster's `MagicDamage` of +20 percent.

#### Scenario: Damage is raised and the attack takes an element

- **GIVEN** a character with physical damage 100 to 100, `skill-613` equipped, and a monster of element 2 (水)
- **WHEN** the attack element rolled for the round is 1 (地) and the character's physical hit lands without a critical
- **THEN** the hit is 144 before armor and its `elementMultiplier` is 1.2

#### Scenario: The disadvantaged element is never rolled

- **GIVEN** a character with `skill-613` equipped and a monster of element 2 (水)
- **WHEN** a battle of many rounds is fought
- **THEN** no hit of the character has an `elementMultiplier` below 1

#### Scenario: It works on any job

- **GIVEN** a 戰士 who mastered 元素劍士 and has `skill-613` equipped
- **WHEN** a battle is fought
- **THEN** the element roll and the damage increase apply as they do for a 元素劍士

### Requirement: The job pages and the skill pages name 元素劍士

The game frontend's job texts SHALL have an entry for `job-18` with the English name `Spellblade` and the description of the table, and the four skills SHALL have the `description` of the table in the released content. The job list, the job detail and the skill pages SHALL show them as they do for the other jobs and skills.

#### Scenario: Texts

##### Example: wording

| Id | Text |
| --- | --- |
| `job-18` English name | `Spellblade` |
| `job-18` description | `將元素魔力纏上劍鋒的雙修劍士，每一擊同時帶著斬擊與魔法。` |
| `skill-791` `description` | `劍鋒纏上元素魔力，斬擊與魔法在同一瞬間落下。` |
| `skill-792` `description` | `魔力見底時向四周的元素借力，順勢灌進下一劍。` |
| `skill-793` `description` | `讓元素在身邊流轉成一層護壁，每一刻的屬性都不相同。` |
| `skill-613` `description` | `與元素的呼吸合而為一，每一劍都帶著不同的屬性。` |

- **WHEN** the player opens 元素劍士's detail and the four skills
- **THEN** each text of the table is shown

#### Scenario: The detail lists both conditions

- **GIVEN** a character with 戰士 proficiency level 3 and 術士 proficiency level 0
- **WHEN** the player opens 元素劍士's detail
- **THEN** `轉職條件` shows ✓ `戰士熟練度 Lv 3` and ✕ `術士熟練度 Lv 3`, the button is disabled with `還有 1 項條件未達成`, and `前一階職業` shows 戰士's row

#### Scenario: 元素劍士 is on 戰士's advancement route only

- **WHEN** the player opens 戰士's detail and then 術士's detail
- **THEN** 戰士's `進階路線` has a row for 元素劍士 and 術士's has none

### Requirement: The elemental swordsman's images are imported when they arrive

The five job images of `job-18` — the portraits `portraits/job-18-male` and `portraits/job-18-female`, the job icon `job-icons/job-18`, the job scene `job-scenes/job-18` and the job background `job-backgrounds/job-18` — and the skill icons of `skill-791`, `skill-792`, `skill-793` and `skill-613` SHALL be content images of their categories in the `content-assets` capability: each SHALL be imported with the specification of its category when its source image is delivered, and the content manifest is not required to list any of them before that. As long as an image is not in the manifest, every screen SHALL show the placeholder of its category in its place and SHALL NOT report a load failure. `job-18` SHALL use the seal of `job-6` and SHALL NOT have a seal of its own.

#### Scenario: The job is shown before its images arrive

- **GIVEN** a manifest without any image of `job-18`
- **WHEN** the player opens the job list on the second tier and then the detail of 元素劍士
- **THEN** the row and the detail are shown with the placeholders, the seal of 戰士 is used, and no load failure is reported

#### Scenario: The skills are shown before their icons arrive

- **GIVEN** a manifest without an icon of `skill-791`, `skill-792`, `skill-793` and `skill-613`
- **WHEN** the player opens the skill pages of a 元素劍士
- **THEN** each of the four skills is shown with the skill placeholder and no load failure is reported

#### Scenario: A delivered image is imported with its category's specification

- **WHEN** a source image of one of the nine images is imported with `pnpm cli import` in `tools/assets`
- **THEN** `pnpm cli missing` no longer reports that image, and the images that were not delivered are still reported missing and still shown as placeholders
