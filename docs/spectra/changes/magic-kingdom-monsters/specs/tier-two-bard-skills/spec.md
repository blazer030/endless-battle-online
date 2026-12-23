## MODIFIED Requirements

### Requirement: job-16 is 吟遊詩人 and teaches three skills

The job `job-16` of the released content SHALL be named 吟遊詩人; its tier, parent, growth, damage settings, combat weights, bonuses, proficiency costs and requirements SHALL stay as they were. The job–skill relation SHALL pair `job-16` with exactly `skill-751`, `skill-752` and `skill-753`. Its mastery skill SHALL stay `skill-611`. The skills `skill-278`, `skill-286`, `skill-294`, `skill-302`, `skill-384`, `skill-482` and `skill-492` SHALL stay in the released content unchanged, SHALL stay usable by monsters and weapons that list them, and a character who learned one SHALL keep it and be able to upgrade and equip it. The job texts of the game client SHALL give `job-16` the English name `Minstrel` and a one-sentence description that does not use the name 舞者.

#### Scenario: The job list shows the new name and skills

- **WHEN** the player requests the job list with the released content
- **THEN** `job-16` is named 吟遊詩人, requires 樂手 at proficiency level 3, and lists the skills 葬心, 戰歌 and 和聲 and the mastery skill 安可

#### Scenario: Old skills stay learned

- **GIVEN** a character who learned `skill-384` at level 2 before this change
- **WHEN** the character opens the skill overview as 吟遊詩人
- **THEN** `skill-384` is listed among the other learned skills at level 2 and can be upgraded and equipped

#### Scenario: Monsters and weapons keep the old skills

- **WHEN** the released content is loaded
- **THEN** `item-1832` still has `skill-294` and `skill-384` is still in the content; no monster lists `skill-384` since `monster-471`, the only one that did, left the content with the `magic-kingdom-monsters` capability

#### Scenario: The job page shows the English name

- **WHEN** the job page shows `job-16`
- **THEN** its English name is `Minstrel`
