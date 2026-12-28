## ADDED Requirements

### Requirement: Job row

The kit SHALL have a job row: a pressable row with the job's scene image as its background at 55% opacity (75% while hovered, 85% while pressed), a bust of a job portrait in an 88-wide area at the left with the head centre at x 44 of that area, the job name, optional status tags after the name, a proficiency line (`熟練度 Lv N` and a progress bar; `Lv Max` and a full bar at level 5), and optional requirement tags below. It SHALL take a height (84 by default; the character screen will use 64), a dimmed state that darkens the bust and the scene (`brightness(.45) saturate(.6)`) and leaves every text as it is, and a selected state drawn as a 1.5 gold frame. When no portrait is given it SHALL show `立繪待補` alone in the bust area, without any image in its place. The row's accessible name SHALL be the job name followed by its tags.

#### Scenario: A dimmed row keeps its text

- **WHEN** a job row is drawn dimmed with the name 騎士 and the requirement tags `戰士 Lv 3` (met) and `樂手 Lv 3` (unmet)
- **THEN** the bust and the scene are darkened, the name and both tags keep their colours, and the row can be pressed

#### Scenario: A row without a portrait

- **WHEN** a job row is given no portrait
- **THEN** it shows `立繪待補` and no image in the bust area

### Requirement: Level slider

The kit SHALL have a level slider for a level from 1 to M without plus and minus buttons: a 6-high track, a 22 handle, a 44-high pressable area, one dot per level, and a larger dot at each level given as marked. It SHALL be moved by dragging, by pressing a position on it and by the arrow keys, and SHALL report the level it is on. It SHALL be exposed to assistive technology as a slider with its minimum, maximum and current level.

#### Scenario: Marked levels

- **WHEN** a level slider from 1 to 10 is given the marked levels 5 and 10
- **THEN** the dots at 5 and 10 are larger than the others

#### Scenario: Moving with the keyboard

- **WHEN** the slider is on level 4 and the right arrow key is pressed
- **THEN** it reports level 5

### Requirement: Success status tag and plain panel reason

`StatusTag` SHALL have a success tone (green, `success-700`) besides its existing tones. The panel's action bar SHALL be able to show its reason text in the plain text colour as well as in the error colour; the default SHALL stay the error colour.

#### Scenario: Plain reason

- **WHEN** a panel's action bar is given the reason `目前的職業` in the plain tone
- **THEN** the reason is shown in the plain text colour and the button is disabled as before
