## MODIFIED Requirements

### Requirement: Job list reports every job with its proficiency

`GET /api/jobs` SHALL list every job in the content's order with its id, name, tier, parent id and name, `unlockLevel`, `proficiencyRequired`, stat requirements, `mainStat`, growth ranges for the four base stats and for maximum HP and SP, the starting HP and SP (null above the first tier), the condition status described by the `game-api-contract` capability (`current`, `levelMet`, `parentProficiencyMet`, `met` per stat requirement, `eligible`), `proficiencyPercent`, and `proficiency`, the character's proficiency value for that job (0 for a job the character never held).

#### Scenario: Proficiency value and percent

- **GIVEN** a 戰士 with 2,450 戰士 proficiency who never was a 術士
- **WHEN** the client requests `GET /api/jobs`
- **THEN** 戰士 has `proficiency` 2,450 and `proficiencyPercent` 70, and 術士 has `proficiency` 0 and `proficiencyPercent` 0

#### Scenario: Growth and main stat

- **WHEN** the client requests `GET /api/jobs` with the official content
- **THEN** 術士 has `mainStat` `intelligence` and growth `maxManaPoints` 8–12, and no job's growth has `life`, `vitality`, `charisma` or `faith`
