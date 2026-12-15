## MODIFIED Requirements

### Requirement: Jobs define five level bonuses and an optional mastery skill

Every job in the content SHALL define `proficiencyLevelBonuses`: exactly five entries, the n-th entry being the bonus of proficiency level n. Each entry SHALL carry `target`, `kind` and `value` with the same targets (the four base stats, the eight battle ratings, physical armor and magic armor) and kinds (`Percent`, `Flat`) as a job bonus in the `job-bonuses` capability. Two entries of one job MAY name the same target. A job MAY define `masterySkillId`, the id of its mastery skill. A mastery skill SHALL be a skill of the skill content with exactly one level whose money cost is 0, SHALL NOT be taught by any job in `job-skills.json`, and SHALL be the mastery skill of at most one job. Content that breaks any of these rules SHALL be rejected when it is loaded, with a message naming the job. In the official content every job SHALL define five level bonuses and a mastery skill.

#### Scenario: Official content

- **WHEN** the official content is loaded
- **THEN** 戰士 (`job-6`) has five level bonuses, each `Strength` `Flat` 10, and a mastery skill that is a passive skill with one level, and every job of the content has five level bonuses and a mastery skill

##### Example: rejected job content

| Job content | Result |
| --- | --- |
| `proficiencyLevelBonuses` with four entries | rejected, names the job |
| `proficiencyLevelBonuses` missing | rejected, names the job |
| an entry with `value` 0 | rejected, names the job |
| an entry with `kind` `Percent` and `value` −101 | rejected, names the job |
| an entry with a target that is not one of the 14 | rejected, names the job |
| `masterySkillId` naming a skill that does not exist | rejected, names the job |
| `masterySkillId` naming a skill with two levels | rejected, names the job |
| `masterySkillId` naming a skill whose level costs 100 money | rejected, names the job |
| `masterySkillId` naming a skill that `job-skills.json` lists for a job | rejected, names the job |
| two jobs naming the same `masterySkillId` | rejected, names the second job |
| no `masterySkillId` | accepted, the job has no mastery skill |
