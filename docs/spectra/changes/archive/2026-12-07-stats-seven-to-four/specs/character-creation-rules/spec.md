## ADDED Requirements

### Requirement: Creation choices

A new character SHALL choose a sex (1 男, 2 女), an element (1 地 to 6 毒), a birthplace (1 中央大陸 to 4 末日王城) and a first-tier job; any other value SHALL respond 400 with the reason `SEX_INVALID`, `ELEMENT_INVALID`, `BIRTH_INVALID`, `JOB_UNKNOWN` (no such job) or `JOB_NOT_FIRST_TIER` (a job whose tier is not 1). Creation SHALL NOT take a stat allocation, and the reasons `STAT_BELOW_ONE` and `POINTS_NOT_SPENT` SHALL NOT exist. An `allocation` field in the request SHALL be ignored.

#### Scenario: Created without an allocation

- **WHEN** a creation request gives a name, sex 1, element 4, birthplace 2 and the job `job-6`
- **THEN** the API responds 201

#### Scenario: Advanced job at creation

- **WHEN** a character is created with a job whose tier is not 1
- **THEN** the API responds 400 with the reason `JOB_NOT_FIRST_TIER`

## REMOVED Requirements

### Requirement: Creation choices and allocation

**Reason**: Stat points are no longer distributed at creation; the chosen job decides the starting stats.

**Migration**: Replaced by the requirement "Creation choices"; clients stop sending `allocation`.

## MODIFIED Requirements

### Requirement: Starting state

A new character SHALL start at level 1 with 0 experience, 1000 experience to the next level and 2000 money, at the content's starting place. Its base strength, intelligence, agility and spirit SHALL each be 10, except the chosen job's main stat, which SHALL be 15. Its base maximum HP and SP SHALL be the chosen job's starting values, and its HP and SP SHALL equal them.

#### Scenario: Base stats from the job

- **WHEN** a character is created as 術士 (`job-7`)
- **THEN** its base stats are strength 10, intelligence 15, agility 10 and spirit 10, and it starts at level 1 with 2000 money, 250 HP of 250 and 120 SP of 120 at the starting place

##### Example: starting values per job

| Job | Strength / Intelligence / Agility / Spirit | HP | SP |
| --- | --- | --- | --- |
| 戰士 | 15 / 10 / 10 / 10 | 350 | 60 |
| 術士 | 10 / 15 / 10 / 10 | 250 | 120 |
| 盜賊 | 10 / 10 / 15 / 10 | 300 | 70 |
| 樂手 | 10 / 10 / 10 / 15 | 300 | 100 |
