## MODIFIED Requirements

### Requirement: Adventure results per place

For every place that has monsters and every job of every tier, the report SHALL contain one matchup entry for a reference character of that job. The entry SHALL report four numbers: win rate, damage per second, rounds survived, and experience per hour.

The reference character SHALL wear no equipment, and within one place every job's reference character SHALL have identical base stats, so that the entries of one place differ only by what the job itself contributes. The base stats SHALL be built from a stat total and a stat profile. The stat total of a place SHALL be the average, over all jobs, of the sum of the base stats a character of that job is expected to have at the first level of the place's recommended level range, rounded to the nearest integer; each entry SHALL report this stat total. The stat profile SHALL be chosen per request and default to balanced. The balanced profile SHALL divide the stat total evenly over every base stat defined by the domain, giving the remainder one point at a time to the earliest base stats. For each base stat there SHALL be one profile that gives half of the stat total, rounded down, to that base stat and divides the rest evenly over the other base stats. A request naming a profile that does not exist SHALL be rejected with 400 Bad Request.

The reference character's base maximum health points and mana points SHALL be its own job's: the starting value of the job's first-tier ancestor plus the midpoint of the job's growth range, (minimum + maximum) ÷ 2, times (the first level of the place's recommended level range − 1), rounded down. They SHALL NOT depend on the stat profile.

Win rate, damage per second, and rounds survived SHALL be measured with duels: the reference character fights each monster that can be encountered in the place's first sub-place (every monster of the place when it has no sub-places) a fixed number of times, each duel starting from full health points and full mana points, with the job's skills equipped, with no supply, no pet, and no escape, using a fixed random seed. Win rate SHALL be duels won divided by duels fought. Damage per second SHALL be total damage dealt to monsters divided by total battle seconds. Rounds survived SHALL be the reference character's maximum health points divided by the average health points lost per round, and SHALL be reported as absent when no health points were lost.

Experience per hour SHALL be measured by simulating an adventure with the domain adventure simulator, with the job's skills equipped, using a fixed random seed and fixed duration.

The report SHALL NOT contain results without skills, fight counts, loss counts, timeout counts, money per hour, levels gained, or hours needed for the next shop tier.

#### Scenario: Reference character for a place

- **WHEN** the report simulates place P for two different jobs with the same stat profile
- **THEN** both reference characters have the same base stats, both wear no equipment, and both entries report the same stat total

##### Example: maximum health points of the reference character

- **GIVEN** a place whose recommended level range starts at 20, and the official jobs
- **WHEN** the report builds the reference characters of 戰士 and 狂戰士
- **THEN** 戰士 has 1,300 maximum health points (350 + 50 × 19) and 狂戰士 has 1,442 (350 + 57.5 × 19, rounded down)

##### Example: balanced profile

- **GIVEN** a place whose stat total is 100 and a domain with 7 base stats
- **WHEN** the report is requested with the balanced profile
- **THEN** the reference character's first two base stats are 15 and the other five are 14

##### Example: profile weighted to one base stat

- **GIVEN** a place whose stat total is 100 and a domain with 7 base stats
- **WHEN** the report is requested with the strength profile
- **THEN** the reference character's strength is 50, the next two base stats are 9, and the remaining four are 8

#### Scenario: Equipment content does not change the entries

- **WHEN** the admin changes the bonus of a shop equipment item in the draft and reports the draft
- **THEN** every matchup entry equals the official report's entry

#### Scenario: Unknown stat profile

- **WHEN** the admin requests a report with a stat profile that is neither balanced nor a base stat code
- **THEN** the response is 400 Bad Request

#### Scenario: Every job has an entry for every place

- **WHEN** the content has starting-tier jobs and advanced-tier jobs, and place P has monsters
- **THEN** the report contains exactly one matchup entry for P for each of those jobs, including the advanced-tier jobs

#### Scenario: Duel metrics against a monster that cannot hurt the character

- **WHEN** every monster in place P's first sub-place deals no damage to the reference character and is always defeated
- **THEN** the entry's win rate is 1, its damage per second is greater than 0, and its rounds survived is absent

##### Example: damage per second

- **GIVEN** the duels of one entry dealt 12,000 damage in total and lasted 300 battle seconds in total
- **WHEN** the report is built
- **THEN** the entry's damage per second is 40

##### Example: rounds survived

- **GIVEN** a reference character with 500 maximum health points whose duels lost 2,000 health points over 80 rounds in total
- **WHEN** the report is built
- **THEN** the entry's rounds survived is 20

### Requirement: Report baseline

The system SHALL keep at most one report baseline in a file inside the repository. `PUT /admin/reports/baseline` SHALL compute the official content's report for every combination of skill-level option and stat profile, replace the baseline with them, record the save time in UTC, and return the save time. `GET /admin/reports/baseline` SHALL return the save time and the baseline report for the requested skill-level option and stat profile, the profile defaulting to balanced, and SHALL return 404 Not Found when no baseline has been saved or the baseline holds no report for that profile. The draft SHALL NOT be saved as a baseline.

#### Scenario: Save then read the baseline

- **WHEN** the admin requests `PUT /admin/reports/baseline` and then `GET /admin/reports/baseline` for the maximum skill level
- **THEN** the GET response contains the save time and a report equal to the official report for the maximum skill level

#### Scenario: No baseline saved

- **WHEN** no baseline file exists and the admin requests `GET /admin/reports/baseline`
- **THEN** the response is 404 Not Found

#### Scenario: Baseline per stat profile

- **WHEN** a baseline has been saved and the admin requests `GET /admin/reports/baseline` with the strength profile
- **THEN** the response contains the official report that was computed with the strength profile

#### Scenario: Baseline stays when content changes

- **WHEN** a baseline has been saved and the official content changes afterwards
- **THEN** `GET /admin/reports/baseline` still returns the report that was saved

#### Scenario: A baseline saved under the seven stats still reads

- **WHEN** the baseline file was saved while the domain defined seven base stats, and the admin requests `GET /admin/reports/baseline` for the balanced profile
- **THEN** the response contains that saved report, including its sensitivity entries for stats that no longer exist
