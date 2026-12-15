## MODIFIED Requirements

### Requirement: Job list carries each job's skills

Each job in `GET /api/jobs` SHALL carry `skills`, the skills the job teaches in the skills content order. Each skill SHALL have its id, name, description, slot type, icon (null when the content has none), maximum level, `level` (the character's current level of that skill, 0 when not learned), its prerequisite (skill id, name and required level, or null) and `levels`, one entry per level from 1 to the maximum, each with that level's detail rows (kind `Trigger`, `Cost`, `Effect` or `Cooldown` and text) exactly as the skill overview builds them (see the `skill-learning` capability). The job list SHALL NOT carry reason codes.

#### Scenario: Skills of 戰士

- **GIVEN** a character with 重斬 at level 3 and 鐵壁 not learned
- **WHEN** the client requests `GET /api/jobs`
- **THEN** 戰士's skills are 重斬 with `maxLevel` 5, `level` 3 and 5 `levels`, and 鐵壁 with `level` 0 and a null prerequisite

#### Scenario: A skill with a prerequisite

- **GIVEN** the test content (`backend/EndlessBattle.Tests/TestContent`), where 測試狂戰士 (`berserker`) teaches 狂暴爆氣 (`advanced-burst`, prerequisite 爆氣 `burst` level 3)
- **WHEN** the client requests `GET /api/jobs`
- **THEN** 測試狂戰士's skills include 狂暴爆氣 with the prerequisite skill id `burst`, name 爆氣 and level 3

#### Scenario: A job never held still lists its skills

- **WHEN** a character who never was a 盜賊 requests `GET /api/jobs`
- **THEN** 盜賊 lists every skill it teaches, each with `level` 0 unless the character learned it
