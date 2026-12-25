## MODIFIED Requirements

### Requirement: job-11 is 騎士 and teaches three skills

The job `job-11` of the released content SHALL stay named 騎士; its tier, parent (`job-6`), damage settings, combat weights, bonuses and proficiency costs SHALL stay as they were. Its proficiency requirements SHALL be `job-6` (戰士) at level 3 and then `job-9` (樂手) at level 3, in this order. The job–skill relation SHALL pair `job-11` with exactly `skill-721`, `skill-722` and `skill-723`. Its mastery skill SHALL stay `skill-606`. The skills `skill-142`, `skill-147`, `skill-153`, `skill-159`, `skill-424`, `skill-454` and `skill-510` SHALL stay in the released content unchanged, SHALL stay usable by monsters and weapons that list them, and a character who learned one SHALL keep it and be able to upgrade and equip it.

#### Scenario: The job list shows the new skills

- **WHEN** the player requests the job list with the released content
- **THEN** `job-11` is named 騎士, requires 戰士 at proficiency level 3 and 樂手 at proficiency level 3, in this order, and lists the skills 盾擊, 反擊 and 凜然 and the mastery skill 聖盾

#### Scenario: Old skills stay learned

- **GIVEN** a character who learned `skill-153` at level 2 before this change
- **WHEN** the character opens the skill overview as 騎士
- **THEN** `skill-153` is listed among the other learned skills at level 2 and can be upgraded and equipped
