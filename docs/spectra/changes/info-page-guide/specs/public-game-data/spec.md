## ADDED Requirements

### Requirement: Public rule data for the information page

`GET /api/public/info/guide` SHALL return, without a token, the numbers of the guide section of the information page (capability `info-page`) that come from the game content:

- `areaStars`: one entry per public area in content order (public as defined for the monster data) with `areaId`, `areaName` and `stars`, one entry per star level with `stars`, `levelBonus`, `experienceMultiplier` (the star level's own multiplier, not multiplied by the area's) and `liberationKills` — the total number of kills its liberation mission asks for, null for a star level without one;
- `inn`: `seconds`, how long one stay lasts, and `rooms` in content order, each with `name`, `kind`, `multiplier` and `pricePerLevel` — the inn's price per level times the room's price rate;
- `mercenaries`: every mercenary in content order with `name`, `fights`, `experiencePercent`, `moneyPercent`, `dropPercent` and `deathCost`;
- `proficiencyLevelTotals`: the cumulative proficiency needed for each of the five proficiency levels when every job has the same level costs, and null otherwise.

#### Scenario: Readable without a token

- **WHEN** a client without a token requests `GET /api/public/info/guide`
- **THEN** the response is 200 with `areaStars`, `inn`, `mercenaries` and `proficiencyLevelTotals`

#### Scenario: Star levels of the public areas

- **GIVEN** content with the areas `central` and `restricted`, where the star levels of `central` are level bonus 0 with experience multiplier 1 and no liberation, and level bonus 12 with experience multiplier 1.2 and a liberation mission of 30 kills of one monster and 5 of another, and `central` itself has an experience multiplier of 2
- **WHEN** a client requests `GET /api/public/info/guide`
- **THEN** `areaStars` has one entry, for `central`, whose stars are `{ stars: 1, levelBonus: 0, experienceMultiplier: 1, liberationKills: null }` and `{ stars: 2, levelBonus: 12, experienceMultiplier: 1.2, liberationKills: 35 }`

#### Scenario: Inn rooms carry the price per level

- **GIVEN** an inn whose stay lasts 28800 seconds and whose price per level is 100, with a room 學徒閣樓 of kind experience, multiplier 1.1 and price rate 1 and a room 鬥士通鋪 of kind attack, multiplier 1.05 and price rate 0.5
- **WHEN** a client requests `GET /api/public/info/guide`
- **THEN** `inn.seconds` is 28800 and the rooms carry `pricePerLevel` 100 and 50 in that order

#### Scenario: Mercenaries

- **GIVEN** a mercenary F級傭兵 with 850 fights, experience 65, money 30, drops 30 and a death cost of 5
- **WHEN** a client requests `GET /api/public/info/guide`
- **THEN** `mercenaries` holds F級傭兵 with those six values

#### Scenario: Proficiency totals

- **WHEN** a client requests `GET /api/public/info/guide` for the job contents of the example
- **THEN** `proficiencyLevelTotals` is as in the example

##### Example: totals from level costs

| Level costs of the jobs | proficiencyLevelTotals |
| --- | --- |
| every job 100, 200, 400, 800, 1600 | 100, 300, 700, 1500, 3100 |
| one job 100, 200, 400, 800, 1600 and another 100, 200, 400, 800, 2000 | null |
