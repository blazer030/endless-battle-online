## Purpose

The second-tier job 馴獸師 (`job-17`): its name, the skills it teaches, its mastery skill and their icons.

## ADDED Requirements

### Requirement: job-17 is 馴獸師 and teaches three skills

The job `job-17` of the released content SHALL be named 馴獸師; its tier, parent (`job-9`), growth, damage settings, combat weights, bonuses and proficiency costs SHALL stay as they were. Its proficiency requirements SHALL be `job-9` (樂手) at level 3 and then `job-8` (盜賊) at level 3, in this order, as capability `job-proficiency-levels` says of a second-tier job reached from two first-tier jobs. A character who already is 馴獸師 SHALL stay 馴獸師 whatever its 盜賊 proficiency: the requirements are checked only when a job is changed. The job–skill relation SHALL pair `job-17` with exactly `skill-781`, `skill-782` and `skill-783`. Its mastery skill SHALL stay `skill-612`. The skills `skill-314`, `skill-500` and `skill-588` SHALL stay in the released content unchanged, `skill-314` SHALL stay usable by the weapons that list it, and a character who learned one of the three SHALL keep it and be able to upgrade and equip it. Every effect of `skill-781`, `skill-782`, `skill-783` and `skill-612` SHALL be written with its `rounds`, 0 for the parts that do not last (`PetAssist`, `PetEntry`, `PetRestore`, `PetRevive`).

#### Scenario: The job list shows 馴獸師

- **WHEN** the player requests the job list with the released content
- **THEN** `job-17` is named 馴獸師, requires 樂手 at proficiency level 3 and 盜賊 at proficiency level 3, in this order, and lists the skills 夾擊, 呼喚 and 默契 and the mastery skill 不離不棄

#### Scenario: 樂手 alone is not enough

##### Example: changing to 馴獸師

| 樂手 proficiency level | 盜賊 proficiency level | Result |
| --- | --- | --- |
| 3 | 2 | refused, the 盜賊 requirement is not met |
| 2 | 3 | refused, the 樂手 requirement is not met |
| 3 | 3 | changed |

- **WHEN** a character with the levels of a row changes job to `job-17`
- **THEN** the result is as the row says

#### Scenario: 馴獸師 is on the advancement routes of 樂手 and 盜賊

- **WHEN** the player opens 樂手's detail and then 盜賊's detail
- **THEN** each `進階路線` has one row for 馴獸師, and 馴獸師's own detail shows 樂手's row under `前一階職業`

#### Scenario: A 馴獸師 from before the change stays

- **GIVEN** a character who is 馴獸師 with 盜賊 at proficiency level 0
- **WHEN** the character fights and gains proficiency after this change
- **THEN** the character is still 馴獸師 and gains 馴獸師 proficiency as before

#### Scenario: Old skills stay learned

- **GIVEN** a character who learned `skill-588` at level 2 before this change
- **WHEN** the character opens the skill overview as 馴獸師
- **THEN** `skill-588` is listed among the other learned skills at level 2 and can be upgraded and equipped

### Requirement: 夾擊

`skill-781` 夾擊 SHALL be an active attack skill with timing `BeforeAttack`, 10 levels, the condition `Chance` 100, a `SkillPoints` cost, one strike entry of 1 hit of source `PhysicalDamage` at the level's percent with damage type `Physical`, a `PetAssist` effect at the level's percent, and a `PetEntry` effect with `rolled` true and `when` `AnyStrikeHit`. From level 5 the `PetAssist` SHALL have `alwaysHit` true. At level 10 the `PetAssist` SHALL have `bonus` with `petHitPointsAbove` 50 and `percent` 30.

#### Scenario: 夾擊 by level

##### Example: values

| Level | Money | SP cost | Cooldown | Strike % | Pet assist % | Pet assist extras |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 5000 | 12 | 5 | 90 | 80 | — |
| 2 | 15000 | 13 | 5 | 94 | 84 | — |
| 3 | 40000 | 14 | 5 | 99 | 89 | — |
| 4 | 90000 | 15 | 5 | 103 | 93 | — |
| 5 | 180000 | 16 | 5 | 108 | 98 | always hits |
| 6 | 320000 | 17 | 4 | 112 | 102 | always hits |
| 7 | 520000 | 18 | 4 | 117 | 107 | always hits |
| 8 | 800000 | 19 | 4 | 121 | 111 | always hits |
| 9 | 1200000 | 20 | 4 | 126 | 116 | always hits |
| 10 | 1800000 | 21 | 4 | 130 | 120 | always hits; bonus above 50 of 30 percent |

- **WHEN** the released content is loaded
- **THEN** each level of `skill-781` has the values of its row

#### Scenario: The hero and the pet both hit

- **GIVEN** a 馴獸師 with physical damage 100 to 100 using `skill-781` at level 1, a pet on the field with physical damage 100 to 100 and no magic damage, and a monster with physical armor 0
- **WHEN** the skill activates and both hits land without a critical
- **THEN** the monster loses 90 HP to the hero's strike and then 80 HP to the pet's extra hit

#### Scenario: Level 10 with a healthy pet

- **GIVEN** `skill-781` at level 10 and a pet at 600 of 1000 HP with physical damage 100 to 100
- **WHEN** the pet's extra hit is resolved without a critical
- **THEN** its damage before armor is 156, and it lands whatever the monster's evasion

#### Scenario: A pet off the field is rolled in by the hit

- **GIVEN** a scripted random source, a pet off the field with an entry chance of 26% and `skill-781` at level 1
- **WHEN** the hero's strike lands and the entry roll succeeds
- **THEN** a pet-enter event follows the hero's attack event, no extra hit is thrown in that action, and the pet strikes right after the hero's action

#### Scenario: Without a carried pet

- **GIVEN** a 馴獸師 without a carried pet using `skill-781` at level 1
- **WHEN** the skill activates
- **THEN** the SP cost of 12 is paid, the hero's strike of 90 percent is resolved, the cooldown of 5 starts, and no event of a pet is recorded

### Requirement: 呼喚

`skill-782` 呼喚 SHALL be an active support skill with timing `BeforeAttack`, 10 levels, the single condition `PetAbsentOrHitPointsBelow` 50, a `SkillPoints` cost, a `PetRestore` effect at the level's percent and a `PetEntry` effect with `rolled` false. From level 5 it SHALL also have a `PetAlwaysActs` effect for 3 rounds. At level 10 it SHALL also have two `StatChange` effects with target `Pet`, `PhysicalDamage` and `MagicDamage`, each +25 percent for 1 round.

#### Scenario: 呼喚 by level

##### Example: values

| Level | Money | SP cost | Cooldown | Restore % of the pet's maximum HP | Pet always acts | Pet damage % |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 5000 | 18 | 6 | 15 | — | — |
| 2 | 15000 | 19 | 6 | 17 | — | — |
| 3 | 40000 | 21 | 6 | 18 | — | — |
| 4 | 90000 | 22 | 6 | 20 | — | — |
| 5 | 180000 | 23 | 6 | 22 | 3 rounds | — |
| 6 | 320000 | 25 | 5 | 23 | 3 rounds | — |
| 7 | 520000 | 26 | 5 | 25 | 3 rounds | — |
| 8 | 800000 | 27 | 5 | 27 | 3 rounds | — |
| 9 | 1200000 | 29 | 5 | 28 | 3 rounds | — |
| 10 | 1800000 | 30 | 5 | 30 | 3 rounds | +25, 1 round |

- **WHEN** the released content is loaded
- **THEN** each level of `skill-782` has the values of its row

#### Scenario: The pet is called in

- **GIVEN** a 馴獸師 with `skill-782` at level 1 and a pet off the field whose entry roll failed in this round's pet step and whose entry chance is above 0
- **WHEN** the support phase runs
- **THEN** the skill activates, 18 SP is paid, a pet-enter event with the pet's full HP is recorded, and the pet acts in this round

#### Scenario: A pet on the field is healed

- **GIVEN** `skill-782` at level 1 and a pet on the field at 400 of 1000 HP
- **WHEN** the skill activates
- **THEN** the pet is at 550 HP and a skill event with `caster` `Pet` and `heal` 150 is recorded

#### Scenario: When it does not activate

##### Example: `skill-782` off cooldown with SP to spare

| The pet | Activates |
| --- | --- |
| none carried | no |
| fallen in this fight | no |
| off the field, entry chance 0% | no |
| on the field at 500 of 1000 HP | no |
| on the field at 499 of 1000 HP | yes |

- **WHEN** the skill does not activate
- **THEN** no SP is paid, no cooldown starts and no random number is drawn for it

#### Scenario: Level 5 keeps the pet acting for the two rounds that follow

- **GIVEN** `skill-782` at level 5 activated in round 2 for a pet on the field at 400 of 1000 HP
- **WHEN** rounds 3 and 4 run and the pet is not stunned
- **THEN** the pet acts in rounds 3 and 4 without a vigor roll

### Requirement: 默契

`skill-783` 默契 SHALL be a passive support skill with timing `BeforeAttack`, 5 levels, no conditions, no costs, cooldown 0 and two `StatChange` effects with target `Pet` and `rounds` 0: `PhysicalDamage` and `MagicDamage`, each raised by the level's percent. At level 5 it SHALL also have a `StatChange` with target `Pet` on `EntryRate` with amount 10 and `rounds` 0.

#### Scenario: 默契 by level

##### Example: values

| Level | Money | Pet physical and magic damage % | Entry rate |
| --- | --- | --- | --- |
| 1 | 5000 | +10 | — |
| 2 | 40000 | +15 | — |
| 3 | 180000 | +20 | — |
| 4 | 520000 | +25 | — |
| 5 | 1200000 | +30 | +10 points |

- **WHEN** the released content is loaded
- **THEN** each level of `skill-783` has the values of its row

#### Scenario: The pet hits harder for the whole battle

- **GIVEN** a character with `skill-783` at level 3 equipped and a pet on the field with physical damage 100 to 100
- **WHEN** the pet's normal attack lands without a critical on a monster with physical armor 0
- **THEN** the monster loses 120 HP

#### Scenario: Level 5 raises the entry chance

- **GIVEN** a character with `skill-783` at level 5 equipped and a pet of intimacy 35 no stronger than the character
- **WHEN** the pet step of round 1 runs
- **THEN** the entry roll is made at 36%

### Requirement: 不離不棄

`skill-612` 不離不棄 SHALL be a passive support skill with timing `BeforeAttack`, 1 level, money 0, no conditions, no costs, cooldown 0 and one effect: `PetRevive` with `uses` 1, `percentOfMaximumHitPoints` 30 and `rounds` 0.

#### Scenario: The pet comes back once

- **GIVEN** a character with `skill-612` equipped and a pet with maximum HP 1000
- **WHEN** the pet falls for the first time in a fight, and later falls again
- **THEN** the first time it returns to the field with 300 HP, and the second time it leaves the fight

#### Scenario: It works on any job

- **GIVEN** a 術士 who mastered 馴獸師 and has `skill-612` equipped
- **WHEN** the carried pet falls
- **THEN** it returns as it does for a 馴獸師

#### Scenario: Without a carried pet

- **GIVEN** a character with `skill-612` equipped and no carried pet
- **WHEN** a fight is fought
- **THEN** its events and the random numbers it consumes are the same as without the skill

### Requirement: The tamer's skill icons are imported when they arrive

The skill icons of `skill-781`, `skill-782`, `skill-783` and `skill-612` SHALL be content images of the skill icon category in the `content-assets` capability: each SHALL be imported with the specification of that category when its source image is delivered, and the content manifest is not required to list any of them before that. As long as an icon is not in the manifest, every screen SHALL show the skill placeholder in its place and SHALL NOT report a load failure.

#### Scenario: The skills are shown before their icons arrive

- **GIVEN** a manifest without an icon of `skill-781`, `skill-782`, `skill-783` and `skill-612`
- **WHEN** the player opens the skill pages of a 馴獸師
- **THEN** each of the four skills is shown with the skill placeholder and no load failure is reported

#### Scenario: A delivered icon is imported with the skill icon specification

- **WHEN** a source image of one of the four icons is imported with `pnpm cli import skills` in `tools/assets`
- **THEN** `pnpm cli missing skills` no longer reports that skill, and the icons that were not delivered are still reported missing and still shown as placeholders
