## MODIFIED Requirements

### Requirement: Report comparison

The admin console SHALL show one report for the selected skill-level option and the selected stat profile, offering the stat profiles the report lists, with the job matchups as one row per place and one column per job for a single selected metric, and the stat sensitivity as one row per job and one column per base stat for a single selected metric. When a valid draft exists the report SHALL show the draft values; when no draft exists it SHALL show the official report.

The developer SHALL be able to choose what the shown report is compared with: the official content or the baseline. Compared with the official content, every cell whose draft value differs from the official value SHALL be marked and show the official value followed by the draft value. Compared with the baseline, every cell whose shown value differs from the value in the baseline for the same skill-level option and stat profile SHALL be marked and show the baseline value followed by the shown value. When no baseline exists for that skill-level option and stat profile, the baseline choice SHALL be unavailable.

The admin console SHALL offer an action that saves the official content's report as the baseline after the developer confirms, and SHALL show the baseline's save time when a baseline exists.

#### Scenario: Draft report is shown

- **WHEN** a valid draft exists and the developer opens the report page
- **THEN** the page shows the draft report's values

#### Scenario: Changed cell is marked

- **GIVEN** the official report gives warrior a wear level of 8 for one shop level and the draft report gives 10, and all other cells are equal
- **WHEN** the developer opens the report page
- **THEN** that cell shows "8 → 10" and is marked, and no other cell is marked

#### Scenario: Choose a stat profile

- **WHEN** the developer chooses the strength stat profile
- **THEN** the console requests the report and the baseline with the strength profile and shows that report

#### Scenario: Compare with the baseline

- **GIVEN** the baseline gives warrior a win rate of 60% in one place and the shown report gives 75%
- **WHEN** the developer chooses to compare with the baseline and views the win rate metric
- **THEN** that cell shows "60% → 75%" and is marked

#### Scenario: No baseline saved

- **WHEN** no baseline has been saved and the developer opens the report page
- **THEN** the baseline choice is unavailable and the page shows no error

#### Scenario: Save the baseline

- **WHEN** the developer confirms the save-baseline action
- **THEN** the console requests `PUT /admin/reports/baseline`, and afterwards the baseline choice is available and the save time is shown
