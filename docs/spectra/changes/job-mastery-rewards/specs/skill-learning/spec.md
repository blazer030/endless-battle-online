## ADDED Requirements

### Requirement: Skill overview includes mastered mastery skills

In addition to the skills the other requirements of this capability list, the skill overview (from `GET /api/skills` and `POST /api/skills/learn`) SHALL list each mastered mastery skill (see the `job-mastery-rewards` capability) as the last entry of `skills` in the `jobs` entry of the job it belongs to, with `level` 1, `maxLevel` 1, `rows` of its single level, a null `prerequisite`, a null `next` and `mastery` true. A job whose mastery skill is mastered SHALL have a `jobs` entry even when the character has learned none of the skills it teaches. Every other skill of the overview SHALL carry `mastery` false. A mastery skill that is not mastered SHALL NOT appear in the overview. `slots` SHALL report a slotted mastery skill like any other slotted skill.

#### Scenario: Mastered job that is not the current job

- **GIVEN** a 術士 with 50,000 戰士 proficiency points who has learned 爆氣 (taught by 戰士)
- **WHEN** the client requests `GET /api/skills`
- **THEN** the 戰士 entry of `jobs` lists 爆氣 and then the 戰士 mastery skill with `level` 1, `maxLevel` 1, `next` null and `mastery` true

#### Scenario: Not mastered

- **GIVEN** a 戰士 with 49,999 戰士 proficiency points
- **WHEN** the client requests `GET /api/skills`
- **THEN** no entry of the overview is the 戰士 mastery skill and every listed skill has `mastery` false
