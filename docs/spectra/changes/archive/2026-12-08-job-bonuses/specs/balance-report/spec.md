## ADDED Requirements

### Requirement: Reference characters apply job bonuses

The balance report SHALL compute every reference character's values with its job's bonuses as the `job-bonuses` capability defines. Because the reference character wears no equipment, a percent bonus on armor SHALL leave its armor at 0. The stat sensitivity SHALL raise the character's own base stat before the job bonus is applied.

#### Scenario: A job bonus changes that job's entries only

- **WHEN** the admin adds strength +10% to 戰士 in the draft and reports the draft
- **THEN** the matchup entries of 戰士 differ from the official report and the entries of jobs whose bonuses did not change are the same

##### Example: reference character with a stat bonus

- **GIVEN** a place whose reference stat table gives every job strength 25, and a job with strength +10%
- **WHEN** the report builds that job's reference character
- **THEN** its adjusted strength is 28 (27.5 rounds away from zero)
