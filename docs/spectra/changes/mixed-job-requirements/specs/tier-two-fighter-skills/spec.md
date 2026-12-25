## MODIFIED Requirements

### Requirement: job-15 is 格鬥家 and teaches three skills

The job `job-15` of the released content SHALL be named 格鬥家; its tier, parent, growth, damage settings, combat weights, bonuses, proficiency costs and proficiency level bonuses SHALL stay as they were. Its proficiency requirements SHALL be `job-8` (盜賊) at level 3 and then `job-6` (戰士) at level 3, in this order. The job text of the game for `job-15` SHALL have the English name `Fighter` and a one-sentence description that names 格鬥家 and does not contain 武術家. The job–skill relation SHALL pair `job-15` with exactly `skill-761`, `skill-762` and `skill-763`. Its mastery skill SHALL stay `skill-610`. The skills `skill-254`, `skill-261`, `skill-267`, `skill-273`, `skill-444`, `skill-464` and `skill-550` SHALL stay in the released content unchanged, SHALL stay usable by monsters that list them, and a character who learned one SHALL keep it and be able to upgrade and equip it. The old `skill-261` 流星拳 and `skill-227` 心眼 SHALL stay separate skills from the new `skill-761` 流星拳 and `skill-762` 心眼.

#### Scenario: The job list shows 格鬥家

- **WHEN** the player requests the job list with the released content
- **THEN** `job-15` is named 格鬥家, has the parent `job-8`, requires 盜賊 at proficiency level 3 and 戰士 at proficiency level 3, in this order, and lists the skills 流星拳, 心眼 and 鐵布衫 and the mastery skill 氣貫

#### Scenario: The job detail shows the new English name

- **WHEN** the game reads its job text for `job-15`
- **THEN** the English name is `Fighter` and the description contains 格鬥家

#### Scenario: Old skills stay learned

- **GIVEN** a character who learned `skill-261` at level 2 before this change
- **WHEN** the character opens the skill overview as 格鬥家
- **THEN** `skill-261` is listed among the other learned skills at level 2 and can be upgraded and equipped, and `skill-761` is listed as a skill of the job that is not learned yet
