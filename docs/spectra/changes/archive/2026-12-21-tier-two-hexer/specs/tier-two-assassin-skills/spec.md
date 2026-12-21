## MODIFIED Requirements

### Requirement: job-14 is 刺客 and teaches three skills

The job `job-14` of the released content SHALL stay named 刺客; its tier, parents, growth, damage settings, combat weights, bonuses, proficiency costs and requirements SHALL stay as they were. The job–skill relation SHALL pair `job-14` with exactly `skill-731`, `skill-732` and `skill-733`. Its mastery skill SHALL stay `skill-609`. The skills `skill-227`, `skill-235`, `skill-242` and `skill-248` SHALL stay in the released content unchanged, SHALL stay usable by monsters and weapons that list them, and a character who learned one SHALL keep it and be able to upgrade and equip it.

#### Scenario: The job list shows the new skills

- **WHEN** the player requests the job list with the released content
- **THEN** `job-14` is named 刺客, requires 盜賊 at proficiency level 3, and lists the skills 要害狙擊, 煙霧彈 and 奇襲 and the mastery skill 致命暗殺

#### Scenario: Old skills stay learned

- **GIVEN** a character who learned `skill-242` at level 2 before this change
- **WHEN** the character opens the skill overview as 刺客
- **THEN** `skill-242` is listed among the other learned skills at level 2 and can be upgraded and equipped
---
