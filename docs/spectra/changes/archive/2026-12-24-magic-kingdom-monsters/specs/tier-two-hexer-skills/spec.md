## MODIFIED Requirements

### Requirement: job-19 teaches three skills

The job–skill relation SHALL pair `job-19` with exactly `skill-801`, `skill-802` and `skill-803`, and no other job with them. The three skills SHALL have no prerequisite skill. The older skill `skill-434`, also named 施毒, SHALL be removed from the released content: `skill-801` is the only skill named 施毒. Nothing in the released content SHALL name `skill-434`. The monster `monster-470`, the only monster that listed `skill-434` and was given `skill-801` in its place, is no longer in the content (capability `magic-kingdom-monsters`), so no monster lists `skill-801`. A migration SHALL delete every character's learned record of `skill-434` and every skill slot that holds it; the money spent on its levels is not refunded.

#### Scenario: The job list shows the skills

- **WHEN** the player requests the job list with the released content
- **THEN** `job-19` lists the skills 施毒, 虛弱印記 and 厄運 with the ids `skill-801`, `skill-802` and `skill-803`, and the mastery skill 蝕骨

#### Scenario: The old 施毒 is gone

- **WHEN** the released content is loaded
- **THEN** it has no `skill-434`, exactly one skill is named 施毒, and no monster lists `skill-801`

#### Scenario: A character who learned the old 施毒 loses it

- **GIVEN** a character who learned `skill-434` at level 2 and holds it in skill slot 1, and another skill in slot 2
- **WHEN** the migration has run and the character opens the skill overview
- **THEN** `skill-434` is not among the learned skills, slot 1 is empty, slot 2 is as it was, and the character's next battle runs
