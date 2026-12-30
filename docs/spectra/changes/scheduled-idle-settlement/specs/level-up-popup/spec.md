## MODIFIED Requirements

### Requirement: Responses that gain levels carry a level-up report

The responses of `POST /api/adventure/advance`, `POST /api/adventure/offline`, `POST /api/adventure/catch-up`, `POST /api/inventory/use` and `POST /api/missions/complete` SHALL carry `levelUp`. It SHALL be null when the response reports no level — neither the request itself nor a pending away report it delivers (see the `adventure-catch-up` capability, "Gains settled between reports are kept for the next report") gained one — and otherwise an object with:

| Field | Meaning |
| --- | --- |
| `levelBefore` | the character's level before the first level gained |
| `levelAfter` | the character's level after the last level gained |
| `growth` | `strength`, `intelligence`, `agility`, `spirit`: the base stat points added by those levels, summed |
| `maxHealthPointsGrowth`, `maxManaPointsGrowth` | the base HP and SP maximum added by those levels, summed |
| `jobId`, `jobName` | the job that received the proficiency: the character's current job |
| `proficiency` | the proficiency points those levels added to that job after the limit (see the `job-proficiency-levels` capability); 0 when the job was already at its total |
| `proficiencyLevelBefore`, `proficiencyLevelAfter` | that job's proficiency level (0 to 5) before the first and after the last of those levels |
| `masterySkillName` | the name of that job's mastery skill when `proficiencyLevelAfter` is 5, `proficiencyLevelBefore` is below 5 and the job has a mastery skill (see the `job-mastery-rewards` capability); otherwise null |

A job change is a request of its own and never happens inside one of these requests, so every level one request gains belongs to one job. For the adventure responses the report SHALL cover every level gained in the whole settlement, including levels gained in battles outside the reported events and levels gained through mercenary battles, and every level of the pending away report the response delivers. When the character changed job while that report was pending, `levelBefore`, `levelAfter` and the growth SHALL cover all of those levels, and the job and proficiency fields SHALL describe the character's current job only, with `proficiency` counting only what that job received. For `POST /api/inventory/use` the top-level `levelUp` SHALL cover only the levels the item itself gave; the levels of the settlement before the use are in `offline.levelUp`. Every field SHALL be computed in the Domain from the same level-up results that changed the character; the Api SHALL only copy them.

#### Scenario: No level gained

- **WHEN** an advance settles 3 battles and the character gains no level
- **THEN** `levelUp` is null

#### Scenario: Three levels in one offline settlement

- **GIVEN** a level 9 戰士 whose proficiency is 3,500 (level 0, the first level costs 4,000), with no active bonus
- **WHEN** the offline settlement gains three levels, two of them in battles older than the reported events
- **THEN** `levelUp` has `levelBefore` 9, `levelAfter` 12, `jobName` 戰士, `proficiency` 1,200, `proficiencyLevelBefore` 0, `proficiencyLevelAfter` 1, `masterySkillName` null, and `growth`, `maxHealthPointsGrowth` and `maxManaPointsGrowth` equal to the difference between the character's base values before and after the settlement

#### Scenario: A capsule after unsettled battles

- **GIVEN** a level 10 character whose unsettled battles gain one level
- **WHEN** the player uses an experience capsule that gains two more levels
- **THEN** `offline.levelUp` has `levelBefore` 10 and `levelAfter` 11, and the top-level `levelUp` has `levelBefore` 11, `levelAfter` 13 and `proficiency` 800

#### Scenario: A mission reward at the total

- **GIVEN** a character whose current job is at its total
- **WHEN** completing a mission raises the character from level 49 to 50
- **THEN** `levelUp` has `levelBefore` 49, `levelAfter` 50, `proficiency` 0, `proficiencyLevelBefore` 5, `proficiencyLevelAfter` 5 and `masterySkillName` null

#### Scenario: The level that fills the job

- **GIVEN** a 戰士 300 points below its total whose mastery skill is 不屈
- **WHEN** a settlement gains one level
- **THEN** `levelUp` has `proficiency` 300, `proficiencyLevelBefore` 4, `proficiencyLevelAfter` 5 and `masterySkillName` 不屈

#### Scenario: Levels the schedule settled are reported on return

- **GIVEN** a level 9 character for whom the schedule settled two levels while the player was away
- **WHEN** the player returns and the catch-up response with `caughtUp` true gains no further level
- **THEN** `levelUp` has `levelBefore` 9 and `levelAfter` 11

#### Scenario: A job change while the report was pending

- **GIVEN** a pending away report with one level gained as 戰士, after which the player changed job to 騎士 and gained no further level
- **WHEN** the report is delivered
- **THEN** `levelUp` covers that level and its growth, `jobName` is 騎士 and `proficiency` is 0

