## MODIFIED Requirements

### Requirement: Learning rejections and their order

Learning SHALL fail with `400` and every unmet reason in this order: `WRONG_JOB` (the skill is not learned and the current job does not teach it), `PREREQUISITE` (the prerequisite skill's learned level is below the required level), `MAX_LEVEL` (the skill is at its maximum level) and `NOT_ENOUGH_MONEY` (the character's money is below the next level's money). At the maximum level the money reason SHALL NOT be reported. An unknown `skillId` SHALL fail with `SKILL_UNKNOWN`, and a request without `skillId` SHALL fail with `REQUEST_INVALID`. Learning SHALL NOT fail with `NOT_ENOUGH_PROFICIENCY`, `NOT_LEARNED` or `JOB_UNKNOWN`. A rejected request SHALL change nothing.

#### Scenario: Every reason in order

- **WHEN** a request breaks several conditions at once
- **THEN** the reasons are listed in the order above

##### Example: rejection reasons

Unless stated, the character is a 戰士 with 1,000,000 money, in content where 盜賊 teaches 連擊 (`skill-705`) and 急影 (`skill-706`) and 戰士 teaches 重斬, whose maximum level is 5.

| Situation | Reasons |
| --- | --- |
| learns 連擊 (`skill-705`, taught by 盜賊), not learned | `WRONG_JOB` |
| with the test content (`backend/EndlessBattle.Tests/TestContent`): is a 測試劍士 (`berserker`); learns 狂暴爆氣 (`advanced-burst`, prerequisite 爆氣 `burst` level 3) with 爆氣 at level 2 and 0 money | `PREREQUISITE`, `NOT_ENOUGH_MONEY` |
| learns 重斬 at level 5 (its maximum) with 0 money | `MAX_LEVEL` |
| was a 盜賊; learns 急影 (`skill-706`, not learned) | `WRONG_JOB` |
| learns 連擊 (not learned) with 0 money | `WRONG_JOB`, `NOT_ENOUGH_MONEY` |
| `skillId` `skill-9999` | `SKILL_UNKNOWN` |

#### Scenario: Rejection changes nothing

- **WHEN** learning fails for any reason
- **THEN** the character's money, every job's proficiency, and the learned skills are unchanged
