## ADDED Requirements

### Requirement: Triggered skill events are shown as results only

A skill event whose `triggered` is true SHALL NOT be played or written as a new use of the skill: the stage SHALL NOT play the skill-use presentation for it, and the battle log SHALL NOT write the line that announces the skill (`你施展了…` or `<monster>施展了…`) nor a cost line. Its results SHALL be shown as the results of a skill use are: the numbers of its heal, damage and SP changes on the stage, and in the log one line per result with the same wording a skill use writes for that result. A skill event whose `triggered` is false SHALL be shown as before.

#### Scenario: A heal triggered by a hit

- **GIVEN** the player's attack event at 12.5 seconds followed by a skill event of the player with `triggered` true and heal 150
- **WHEN** the battle is played
- **THEN** the log has the attack line followed by `回復了 150 點 HP。` and no `你施展了` line for that event
- **AND** the stage plays no skill-use presentation for it

#### Scenario: A monster's triggered damage

- **GIVEN** a skill event of the monster with `triggered` true and damage 80
- **WHEN** the battle is played
- **THEN** the log has `你受到 80 點傷害。` and no `施展了` line for that event

#### Scenario: A skill use is unchanged

- **GIVEN** a skill event with `triggered` false
- **WHEN** the battle is played
- **THEN** it is played and logged as before this requirement existed
