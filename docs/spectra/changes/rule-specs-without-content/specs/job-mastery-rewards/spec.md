## MODIFIED Requirements

### Requirement: Jobs define five level bonuses and an optional mastery skill

Every job in the content SHALL define `proficiencyLevelBonuses`, a list of entries that each carry `level` (an integer from 1 to 5), `target`, `kind` and `value`. Every level from 1 to 5 SHALL have at least one entry and MAY have several. The entries SHALL be listed in ascending order of `level`. `level` SHALL be written as a JSON number with an integer value (`1.0` counts as 1; a quoted `"1"` is refused); the game's content loading and the admin SHALL accept and refuse the same forms of `level`, and the message SHALL name the job, the entry and the field. Within one level a target SHALL appear at most once; entries of different levels MAY name the same target. `target`, `kind` and `value` SHALL follow the same rules as a job bonus in the requirement "Jobs define bonuses" of the `job-bonuses` capability, with the same 17 targets. A job MAY define `masterySkillId`, the id of its mastery skill. A mastery skill SHALL be a skill of the skill content with exactly one level whose money cost is 0, SHALL NOT be taught by any job in `job-skills.json`, and SHALL be the mastery skill of at most one job. Content that breaks any of these rules SHALL be rejected when it is loaded, with a message naming the job.

#### Scenario: Two bonuses in one level

- **WHEN** a job's `proficiencyLevelBonuses` has one entry for each of the levels 1 to 4 and, for level 5, `Strength` `Percent` 2 and `Intelligence` `Percent` 2
- **THEN** the content loads and level 5 of that job has both bonuses

##### Example: rejected job content

| Job content | Result |
| --- | --- |
| entries for the levels 1 to 4 only | rejected, names the job |
| `proficiencyLevelBonuses` missing | rejected, names the job |
| an entry with `level` 0, `level` 6 or `level` 1.5 | rejected, names the job |
| an entry of level 2 listed before an entry of level 1 | rejected, names the job |
| two entries of level 5 with target `Strength` | rejected, names the job |
| an entry with `value` 0 | rejected, names the job |
| an entry with `kind` `Percent` and `value` −101 | rejected, names the job |
| an entry with `kind` `Percent` and `value` 1.25 | rejected, names the job |
| an entry with target `MagicCriticalDamage` and `kind` `Percent` | rejected, names the job |
| an entry with a target that is not one of the 17 | rejected, names the job |
| `masterySkillId` naming a skill that does not exist | rejected, names the job |
| `masterySkillId` naming a skill with two levels | rejected, names the job |
| `masterySkillId` naming a skill whose level costs 100 money | rejected, names the job |
| `masterySkillId` naming a skill that `job-skills.json` lists for a job | rejected, names the job |
| two jobs naming the same `masterySkillId` | rejected, names the second job |
| no `masterySkillId` | accepted, the job has no mastery skill |
