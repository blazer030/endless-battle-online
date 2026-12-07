## MODIFIED Requirements

### Requirement: Adventure results per place

For every place that has monsters and every job of every tier, the report SHALL contain one matchup entry for a reference character of that job. The entry SHALL report four numbers: win rate, damage per second, rounds survived, and experience per hour.

Win rate, damage per second, and rounds survived SHALL be measured with duels: the reference character fights each monster that can be encountered in the place's first sub-place (every monster of the place when it has no sub-places) a fixed number of times, each duel starting from full health points and full mana points, with the job's skills equipped, with no supply, no pet, and no escape, using a fixed random seed. Win rate SHALL be duels won divided by duels fought. Damage per second SHALL be total damage dealt to monsters divided by total battle seconds. Rounds survived SHALL be the reference character's maximum health points divided by the average health points lost per round, and SHALL be reported as absent when no health points were lost.

Experience per hour SHALL be measured by simulating an adventure with the domain adventure simulator, with the job's skills equipped, using a fixed random seed and fixed duration.

The report SHALL NOT contain results without skills, fight counts, loss counts, timeout counts, money per hour, levels gained, or hours needed for the next shop tier.

#### Scenario: Reference character for a place

- **WHEN** the report simulates place P whose recommended level range starts at level L
- **THEN** the reference character is level L, has expected base stats for that level, and wears the highest shop-level equipment it meets the requirements for in every slot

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

### Requirement: Skills in the report

Every matchup entry and every stat sensitivity entry SHALL be computed with the job's skills equipped: the job's active skills in active slots and passive skills in passive slots, in content order, up to the slot limits of the domain skill loadout. The skill level SHALL be chosen per request as either level 1 or each skill's maximum level, defaulting to maximum.

#### Scenario: Skill change shows in the report

- **WHEN** the admin raises a warrior skill's chance in the draft and reports the draft
- **THEN** the warrior's matchup entries differ from the official report while the entries of jobs without that skill are the same

#### Scenario: Skill level option changes the results

- **WHEN** the admin requests the same report once with skill level 1 and once with maximum skill level, for a job whose skills grow with level
- **THEN** that job's matchup entries differ between the two reports

## ADDED Requirements

### Requirement: Stat sensitivity

For every job and every base stat defined by the domain, the report SHALL contain one sensitivity entry. The entry SHALL be computed by raising that one base stat of the job's reference character by 10 percent, rounded up and at least 1, keeping the equipment chosen before the raise, re-running the duels of every place, and comparing with the results before the raise. The entry SHALL report the average relative change of damage per second, the average relative change of rounds survived, and the average difference of win rate, each averaged over the places where the value can be computed. A value SHALL be reported as absent when it cannot be computed for any place.

The set of base stats SHALL be taken from the domain's base stat definition, so that adding or removing a base stat changes the report without changing the report code.

#### Scenario: One entry per job and base stat

- **WHEN** the content has 12 jobs and the domain defines 7 base stats
- **THEN** the report contains 84 sensitivity entries, one for each job and base stat

#### Scenario: A stat the battle rules do not use for a job

- **WHEN** raising a base stat changes none of a job's duel results in any place
- **THEN** that entry's damage per second change is 0, its rounds survived change is 0 or absent, and its win rate change is 0

##### Example: relative change averaged over places

- **GIVEN** a job whose damage per second is 100 in place A and 50 in place B, and after raising strength is 110 in place A and 60 in place B
- **WHEN** the report is built
- **THEN** the job's strength entry reports a damage per second change of 0.15

### Requirement: Report baseline

The system SHALL keep at most one report baseline in a file inside the repository. `PUT /admin/reports/baseline` SHALL compute the official content's report for both skill-level options, replace the baseline with them, record the save time in UTC, and return the save time. `GET /admin/reports/baseline` SHALL return the save time and the baseline report for the requested skill-level option, and SHALL return 404 Not Found when no baseline has been saved. The draft SHALL NOT be saved as a baseline.

#### Scenario: Save then read the baseline

- **WHEN** the admin requests `PUT /admin/reports/baseline` and then `GET /admin/reports/baseline` for the maximum skill level
- **THEN** the GET response contains the save time and a report equal to the official report for the maximum skill level

#### Scenario: No baseline saved

- **WHEN** no baseline file exists and the admin requests `GET /admin/reports/baseline`
- **THEN** the response is 404 Not Found

#### Scenario: Baseline stays when content changes

- **WHEN** a baseline has been saved and the official content changes afterwards
- **THEN** `GET /admin/reports/baseline` still returns the report that was saved
