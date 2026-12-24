## MODIFIED Requirements

### Requirement: job-12 is 魔導師 and teaches three skills

The job `job-12` of the released content SHALL stay named 魔導師; its tier, parents, growth, damage settings, combat weights, critical damage, bonuses, proficiency costs, level bonuses and requirements SHALL stay as they were. The job–skill relation SHALL pair `job-12` with exactly `skill-741`, `skill-742` and `skill-743`. Its mastery skill SHALL stay `skill-607`. The skills `skill-165`, `skill-171`, `skill-176`, `skill-183`, `skill-340`, `skill-374`, `skill-404` and `skill-474` SHALL stay in the released content unchanged, SHALL stay usable by monsters and weapons that list them, and a character who learned one SHALL keep it and be able to upgrade and equip it.

#### Scenario: The job list shows the new skills

- **WHEN** the player requests the job list with the released content
- **THEN** `job-12` is named 魔導師, requires 術士 at proficiency level 3, and lists the skills 魔法連擊, 魔力盾 and 專注 and the mastery skill 隕星

#### Scenario: Old skills stay learned

- **GIVEN** a character who learned `skill-165` at level 3 and `skill-183` at level 2 before this change
- **WHEN** the character opens the skill overview as 魔導師
- **THEN** `skill-183` is listed among the other learned skills at level 2 and can be upgraded and equipped

#### Scenario: Monsters and weapons keep the old skills

- **WHEN** the released content is loaded
- **THEN** the eight old skills are still in the content, the weapons whose `weaponSkill` is `skill-176` or `skill-340` keep it, and no monster lists `skill-404` since `monster-471`, the only one that did, left the content with the `magic-kingdom-monsters` capability
