## Purpose

The second-tier job 咒術師 (`job-19`): its job record and job change conditions, the skills it teaches, its mastery skill, its texts, and the images of the job and of its skills.

## ADDED Requirements

### Requirement: job-19 is 咒術師 and requires 術士 and 盜賊

The released content SHALL define the job `job-19` named 咒術師 with the values of the table below. Its `proficiencyRequirements` SHALL be exactly two entries in this order: `job-7` at level 3 and `job-8` at level 3. A character SHALL be able to change to `job-19` only when both entries are met, by the rules of the `job-change` capability. Every other job of the released content SHALL keep its values.

#### Scenario: The job record

##### Example: values of job-19

| Field | Value |
| --- | --- |
| `name`, `tier`, `parentId` | 咒術師, 2, `job-7` |
| `mainStat` | `Intelligence` |
| `growth` | strength 0–1, intelligence 3–4, agility 2–3, spirit 1–2, HP 30–50, SP 8–13 |
| `damage` | weights intelligence 1.2 and agility 0.4, physical multiplier 0.5, magic multiplier 1, stability 70, normal attack `Magic` |
| `combatWeights` ratings | hit agility 1, evasion agility 1, physical critical agility 1, magic critical intelligence 1, physical critical resistance strength 1, magic critical resistance spirit 1, magic resistance spirit 1, status resistance spirit 1 |
| `combatWeights` armor | physical armor agility 0.1; magic armor intelligence 0.15 and spirit 0.1 |
| `criticalDamage` | physical 150, magic 140 |
| `bonuses` | `Intelligence` `Percent` 10; `Agility` `Percent` 5 |
| `statRequirements` | none |
| `proficiencyLevelCosts` | 4000, 6000, 9000, 13000, 18000 |
| `proficiencyRequirements` | `job-7` level 3; `job-8` level 3 |
| `proficiencyLevelBonuses` | five entries, each `Intelligence` `Flat` 15 |
| `masterySkillId` | `skill-614` |

- **WHEN** the released content is loaded
- **THEN** `job-19` has the values of the table, and every job the content had before still has the values it had

#### Scenario: Both jobs are needed

##### Example: a 術士 requesting the change to job-19

| 術士 proficiency level | 盜賊 proficiency level | Response |
| --- | --- | --- |
| 3 | 3 | 200, the character's job is 咒術師 |
| 3 | 2 | 400 with `reasons` `PROFICIENCY_LEVEL_TOO_LOW:job-8` |
| 2 | 5 | 400 with `reasons` `PROFICIENCY_LEVEL_TOO_LOW:job-7` |
| 0 | 0 | 400 with `reasons` `PROFICIENCY_LEVEL_TOO_LOW:job-7`, `PROFICIENCY_LEVEL_TOO_LOW:job-8` |

- **WHEN** the character of a row sends `POST /api/jobs/change` for `job-19`
- **THEN** the response is as the row says, and a rejected character keeps its job

#### Scenario: The job list shows both conditions

- **GIVEN** a character with 術士 at proficiency level 3 and 盜賊 at proficiency level 1
- **WHEN** the player requests the job list
- **THEN** `job-19` is listed as not eligible with two proficiency requirements, 術士 level 3 met with current level 3 and 盜賊 level 3 not met with current level 1, and its parent is `job-7`

### Requirement: job-19 teaches three skills

The job–skill relation SHALL pair `job-19` with exactly `skill-801`, `skill-802` and `skill-803`, and no other job with them. The three skills SHALL have no prerequisite skill. The older skill `skill-434`, also named 施毒, SHALL be removed from the released content: `skill-801` is the only skill named 施毒. The monster `monster-470`, the only monster that listed `skill-434`, SHALL list `skill-801` in its place at the same level 10 and rate 8, and nothing else in the released content SHALL name `skill-434`. A migration SHALL delete every character's learned record of `skill-434` and every skill slot that holds it; the money spent on its levels is not refunded.

#### Scenario: The job list shows the skills

- **WHEN** the player requests the job list with the released content
- **THEN** `job-19` lists the skills 施毒, 虛弱印記 and 厄運 with the ids `skill-801`, `skill-802` and `skill-803`, and the mastery skill 蝕骨

#### Scenario: The old 施毒 is gone

- **WHEN** the released content is loaded
- **THEN** it has no `skill-434`, exactly one skill is named 施毒, and `monster-470` lists `skill-801` at level 10 with rate 8

#### Scenario: A character who learned the old 施毒 loses it

- **GIVEN** a character who learned `skill-434` at level 2 and holds it in skill slot 1, and another skill in slot 2
- **WHEN** the migration has run and the character opens the skill overview
- **THEN** `skill-434` is not among the learned skills, slot 1 is empty, slot 2 is as it was, and the character's next battle runs

### Requirement: 施毒 (skill-801)

`skill-801` 施毒 SHALL be an active attack skill with timing `BeforeAttack`, 10 levels, the condition `Chance` 100, cooldown 1, a `SkillPoints` cost of the level, no level effects, and one strike entry of 1 hit of source `MagicDamage` at 70 percent with damage type `Magic`. The entry's `onHit` SHALL be one `DamageOverTime` with `scaling` `MagicDamage` × 0.1, `rounds` 4 and the `layers` of the level.

#### Scenario: 施毒 by level

##### Example: values

| Level | Money | SP cost | Cooldown | Damage % | Layers per application | Maximum layers |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 5000 | 14 | 1 | 70 | 1 | 5 |
| 2 | 15000 | 13 | 1 | 70 | 1 | 5 |
| 3 | 40000 | 12 | 1 | 70 | 1 | 5 |
| 4 | 90000 | 11 | 1 | 70 | 1 | 5 |
| 5 | 180000 | 10 | 1 | 70 | 2 | 5 |
| 6 | 320000 | 9 | 1 | 70 | 2 | 5 |
| 7 | 520000 | 8 | 1 | 70 | 2 | 5 |
| 8 | 800000 | 7 | 1 | 70 | 2 | 5 |
| 9 | 1200000 | 6 | 1 | 70 | 2 | 5 |
| 10 | 1800000 | 5 | 1 | 70 | 2 | 10 |

- **WHEN** the released content is loaded
- **THEN** each level of `skill-801` has the values of its row

#### Scenario: It is cast every second round and the poison builds up

- **GIVEN** a 咒術師 with magic damage 200 to 200 and enough SP, using `skill-801` at level 1 as the only skill, against a monster with status resistance rate 0
- **WHEN** a battle of 6 rounds is fought
- **THEN** the skill is activated in rounds 1, 3 and 5, and the lasting skill events of `skill-801` at the start of rounds 2 to 6 carry the damage 20, 20, 40, 40 and 60 with 1, 1, 2, 2 and 3 layers

#### Scenario: Level 10 stacks to ten layers

- **GIVEN** the same 咒術師 using `skill-801` at level 10 against a monster with status resistance rate 0 and enough HP
- **WHEN** the skill has been activated five times
- **THEN** the monster carries 10 layers and each tick deals 200, and a sixth activation leaves it at 10 layers

### Requirement: 虛弱印記

`skill-802` 虛弱印記 SHALL be an active support skill with timing `BeforeAttack`, 10 levels, the condition `Chance` 100, a `SkillPoints` cost and two `StatChange` effects on the opponent, `PhysicalDamage` and `MagicDamage`, each lowered by the level's percent for the level's rounds. From level 5 it SHALL also have a `StatChange` on the opponent's `HitRating` of −30 percent for the same rounds. At level 10 it SHALL also have a `StatChange` on the opponent's `SkillActivationChance` of −50 percent for the same rounds.

#### Scenario: 虛弱印記 by level

##### Example: values

| Level | Money | SP cost | Cooldown | Opponent's physical and magic damage % | Rounds | Opponent's hit rating % | Opponent's skill activation chance % |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 5000 | 22 | 8 | −10 | 3 | — | — |
| 2 | 15000 | 24 | 8 | −12 | 3 | — | — |
| 3 | 40000 | 25 | 8 | −13 | 3 | — | — |
| 4 | 90000 | 27 | 8 | −15 | 4 | — | — |
| 5 | 180000 | 28 | 8 | −17 | 4 | −30 | — |
| 6 | 320000 | 30 | 7 | −18 | 4 | −30 | — |
| 7 | 520000 | 31 | 7 | −20 | 4 | −30 | — |
| 8 | 800000 | 33 | 7 | −22 | 5 | −30 | — |
| 9 | 1200000 | 34 | 7 | −23 | 5 | −30 | — |
| 10 | 1800000 | 36 | 7 | −25 | 5 | −30 | −50 |

- **WHEN** the released content is loaded
- **THEN** each level of `skill-802` has the values of its row

#### Scenario: The monster hits weaker while the mark lasts

- **GIVEN** a 咒術師 with `skill-802` at level 1 activated in round 1 and a monster with physical damage 100 to 100
- **WHEN** the monster's physical hits land in rounds 1 to 4 without a critical
- **THEN** the damage before armor is 90 in rounds 1, 2 and 3 and 100 in round 4

#### Scenario: Level 10 halves the monster's skill chance

- **GIVEN** a 咒術師 with `skill-802` at level 10 in force and a monster whose skill has activation rate 40
- **WHEN** the monster's skill is rolled
- **THEN** it activates on a roll of 1 to 20 and not on a roll of 21 to 100

### Requirement: 厄運

`skill-803` 厄運 SHALL be a passive support skill with timing `BeforeAttack`, 5 levels, no conditions, no costs, cooldown 0 and a `StatChange` effect on the opponent's `StatusResistanceRating` of the level's negative percent with `rounds` 0. At level 5 it SHALL also have a `DamageOverTimeBoost` with `percent` 15 and `rounds` 0.

#### Scenario: 厄運 by level

##### Example: values

| Level | Money | Opponent's status resistance rating % | Own damage over time % |
| --- | --- | --- | --- |
| 1 | 5000 | −10 | — |
| 2 | 40000 | −15 | — |
| 3 | 180000 | −20 | — |
| 4 | 520000 | −25 | — |
| 5 | 1200000 | −30 | +15 |

- **WHEN** the released content is loaded
- **THEN** each level of `skill-803` has the values of its row

#### Scenario: The opponent resists less

- **GIVEN** a character with spirit 1000 and `skill-803` at level 5 equipped, and a monster with status resistance rating 1000
- **WHEN** a stun, a silence, a tick of damage over time or the application of a layered damage over time of the character is resolved against the monster
- **THEN** the monster's status resistance rating counts as 700 and its resistance rate is 700 ÷ 1700 × 60 percent

#### Scenario: Level 5 strengthens the poison

- **GIVEN** a 咒術師 with `skill-803` at level 5 equipped whose `skill-801` tick would deal 40 without it, against a monster with status resistance rate 0
- **WHEN** the tick is settled
- **THEN** it deals 46

### Requirement: 蝕骨

`skill-614` 蝕骨 SHALL be a passive support skill with 1 level, money 0, no conditions, no costs, cooldown 0 and one effect: `DamageOverTimeBoost` with `critical` true and `rounds` 0.

#### Scenario: A tick lands as a critical

- **GIVEN** a character with `skill-614` equipped, magic critical damage 140 and a magic critical chance of 100 percent against the monster, whose damage-over-time tick would deal 40 without it, and a monster with status resistance rate 0
- **WHEN** the tick is settled
- **THEN** it deals 56 and its skill event carries `critical` true

#### Scenario: It works on any job and on any damage over time

- **GIVEN** a 戰士 who mastered 咒術師 and has `skill-614` equipped beside a skill of his own whose `DamageOverTime` has no `layers`
- **WHEN** a tick of that skill is settled
- **THEN** the tick is rolled for a critical with the 戰士's magic critical chance

### Requirement: The job pages and the skill pages name the hexer

The game frontend's job texts SHALL have an entry for `job-19` with the English name `Hexer` and the description of the table, and the four skills SHALL have the `description` of the table in the released content. The job list, the job detail and the skill pages SHALL show them as they do for the other jobs and skills.

#### Scenario: Texts

##### Example: wording

| Id | Text |
| --- | --- |
| `job-19` English name | `Hexer` |
| `job-19` description | `用毒與詛咒磨垮對手的咒術師。` |
| `skill-801` `description` | `把調好的毒隨著咒語送進對手體內，一次比一次更深。` |
| `skill-802` `description` | `在對手身上烙下一道印記，力氣與魔力都從那裡一點一點流走。` |
| `skill-803` `description` | `咒術師走到哪裡，厄運就跟到哪裡，對手總是差那麼一點沒能撐住。` |
| `skill-614` `description` | `毒滲進骨頭裡，每一次發作都可能正中要害。` |

- **WHEN** the player opens 咒術師's detail and the four skills
- **THEN** each text of the table is shown

#### Scenario: 咒術師 is on the advancement routes of 術士 and 盜賊

- **WHEN** the player opens 術士's detail and then 盜賊's detail
- **THEN** each `進階路線` has one row for 咒術師, as the `character-screen` capability says of a job that names the job in a proficiency requirement, and 咒術師's own detail shows 術士's row under `前一階職業`

### Requirement: The hexer's images are imported when they arrive

The five job images of `job-19` — the portraits `portraits/job-19-male` and `portraits/job-19-female`, the job icon `job-icons/job-19`, the job scene `job-scenes/job-19` and the job background `job-backgrounds/job-19` — and the skill icons of `skill-801`, `skill-802`, `skill-803` and `skill-614` SHALL be content images of their categories in the `content-assets` capability: each SHALL be imported with the specification of its category when its source image is delivered, and the content manifest is not required to list any of them before that. As long as an image is not in the manifest, every screen SHALL show the placeholder of its category in its place and SHALL NOT report a load failure. `job-19` SHALL use the seal of `job-7` and SHALL NOT have a seal of its own.

#### Scenario: The job is shown before its images arrive

- **GIVEN** a manifest without any image of `job-19`
- **WHEN** the player opens the job list on the second tier and then the detail of 咒術師
- **THEN** the row and the detail are shown with the placeholders, the seal of 術士 is used, and no load failure is reported

#### Scenario: The skills are shown before their icons arrive

- **GIVEN** a manifest without an icon of `skill-801`, `skill-802`, `skill-803` and `skill-614`
- **WHEN** the player opens the skill pages of a 咒術師
- **THEN** each of the four skills is shown with the skill placeholder and no load failure is reported

#### Scenario: A delivered image is imported with its category's specification

- **WHEN** a source image of one of the nine images is imported with `pnpm cli import` in `tools/assets`
- **THEN** `pnpm cli missing` no longer reports that image, and the images that were not delivered are still reported missing and still shown as placeholders
