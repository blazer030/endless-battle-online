## MODIFIED Requirements

### Requirement: job-17 is 馴獸師 and teaches three skills

The job `job-17` of the released content SHALL be named 馴獸師; its tier, parent (`job-9`), combat weights and proficiency costs SHALL stay as they were. Its damage settings SHALL be the ones capability `combat-formulas` lists for it and its job bonuses SHALL be agility +10% and spirit +15%. Its proficiency requirements SHALL be `job-9` (樂手) at level 3 and then `job-8` (盜賊) at level 3, in this order, as capability `job-proficiency-levels` says of a second-tier job reached from two first-tier jobs. A character who already is 馴獸師 SHALL stay 馴獸師 whatever its 盜賊 proficiency: the requirements are checked only when a job is changed. The job–skill relation SHALL pair `job-17` with exactly `skill-781`, `skill-782` and `skill-783`. Its mastery skill SHALL stay `skill-612`. The skills `skill-314`, `skill-500` and `skill-588` SHALL stay in the released content unchanged, `skill-314` SHALL stay usable by the weapons that list it, and a character who learned one of the three SHALL keep it and be able to upgrade and equip it. Every effect of `skill-781`, `skill-782`, `skill-783` and `skill-612` SHALL be written with its `rounds`, 0 for the parts that do not last (`PetAssist`, `PetEntry`, `PetRestore`, `PetRevive`).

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
