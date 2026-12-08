## ADDED Requirements

### Requirement: The report fights with the combat formulas

The balance report SHALL build each reference character's battle values from its job's damage settings and the place's stat table as the combat formulas define, with no equipment, and SHALL run every fight with the same rules as the game. The report SHALL NOT take an attack method. The baseline saved under the earlier formulas SHALL stay readable and SHALL NOT be replaced by this change, so that the report page can compare it with the current report.

#### Scenario: Jobs differ on the same stat table

- **GIVEN** a place whose reference stat table gives every job strength 25, intelligence 25, agility 25 and spirit 25
- **WHEN** the report builds the reference characters of 戰士 and 術士
- **THEN** 戰士 has physical damage 40 and no magic strike, and 術士 has magic damage 40 and no physical strike

#### Scenario: The earlier baseline still reads

- **WHEN** the baseline file was saved before this change and the admin requests `GET /admin/reports/baseline`
- **THEN** the response contains the saved report and its save time

#### Scenario: Reference characters carry the battle ratings

- **GIVEN** a place whose reference stat table gives every job agility 25 and spirit 25
- **WHEN** the report builds a reference character
- **THEN** each of its eight battle ratings is 250
