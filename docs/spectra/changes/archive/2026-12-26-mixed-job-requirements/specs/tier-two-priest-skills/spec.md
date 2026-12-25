## MODIFIED Requirements

### Requirement: job-13 is 祈禱師 and teaches three skills

The job `job-13` of the released content SHALL be named 祈禱師; its tier, parent (`job-7`), damage settings, combat weights, critical damage, bonuses, proficiency level bonuses and proficiency costs SHALL stay as they were. Its proficiency requirements SHALL be `job-7` (術士) at level 3 and then `job-9` (樂手) at level 3, in this order. The job–skill relation SHALL pair `job-13` with exactly `skill-771`, `skill-772` and `skill-773`. Its mastery skill SHALL stay `skill-608`. The skills `skill-191` to `skill-203`, `skill-209`, `skill-215`, `skill-221`, `skill-348` and `skill-560` SHALL stay in the released content unchanged, SHALL stay usable by monsters and weapons that list them, and a character who learned one SHALL keep it and be able to upgrade and equip it.

#### Scenario: The job list shows 祈禱師

- **WHEN** the player requests the job list with the released content
- **THEN** `job-13` is named 祈禱師, requires 術士 at proficiency level 3 and 樂手 at proficiency level 3, in this order, and lists the skills 聖光, 治癒術 and 默禱 and the mastery skill 神恩

#### Scenario: Old skills stay learned

- **GIVEN** a character who learned `skill-203` at level 2 before this change
- **WHEN** the character opens the skill overview as 祈禱師
- **THEN** `skill-203` is listed among the other learned skills at level 2 and can be upgraded and equipped

#### Scenario: Old skills stay with monsters and weapons

- **WHEN** the released content is loaded
- **THEN** `skill-192` is still in `skills.json`, no monster lists it since `monster-364` left the content (capability `restricted-zone-monsters`), and `item-1831` still has the weapon skill `skill-209`
