## MODIFIED Requirements

### Requirement: Registration card and portrait

The registration card SHALL show the character's name; the current job's name and `Lv N`; a "轉職" button; `熟練度 Lv N` for the current job's proficiency level with `inLevel / forNextLevel` on the right and one bar below, taken from the current job's entry in `GET /api/jobs` (`proficiencyLevel`, `proficiencyInLevel`, `proficiencyForNextLevel`); the bar SHALL show only the progress inside the current level, filled to `proficiencyInLevel` ÷ `proficiencyForNextLevel` as a percent rounded down; at level 5 the level SHALL read `Lv Max`, the right side SHALL be empty, and the bar SHALL be full and gold; the sex and birth names from the public settings; `HP current / maximum`, `SP current / maximum` and `EXP N%` (experience divided by the next level's experience, rounded down), each with a bar. Numbers SHALL use thousands separators. The portrait SHALL be the current job's portrait for the character's sex (the female portrait for sex 2, the male portrait otherwise). When the content manifest has no portrait for that job and sex, the portrait area SHALL show `立繪待補` instead, without any image. The card SHALL NOT show a job icon. The "轉職" button SHALL open the temple's job list (see the `temple-jobs` capability, "Arriving from the character screen"); the character screen SHALL have no job list, job detail or job change of its own. The card SHALL NOT show an element.

#### Scenario: Card values

- **GIVEN** a level 162 戰士 named 收尾者 with 12,450 戰士 proficiency points (level 2, 2,450 of 9,000 inside the level), 6,212 of 9,640 HP, 980 of 1,205 SP and 42,000 of 100,000 experience
- **WHEN** the character screen has loaded
- **THEN** the card shows 收尾者, 戰士, `Lv 162`, `熟練度 Lv 2`, `2,450 / 9,000` with the bar filled to 27%, `HP 6,212 / 9,640`, `SP 980 / 1,205` and `EXP 42%`

#### Scenario: Proficiency at level 5

- **WHEN** the current job's proficiency level is 5
- **THEN** the card shows `熟練度 Lv Max`, no numbers beside it, and a full gold bar

#### Scenario: Proficiency at level 0

- **WHEN** the current job has 1,260 proficiency points
- **THEN** the card shows `熟練度 Lv 0`, `1,260 / 4,000` and the bar filled to 31%

#### Scenario: Portrait by sex

- **WHEN** a female 術士 opens the character screen
- **THEN** the portrait is the 術士 female portrait

#### Scenario: Job without a portrait

- **WHEN** a 劍士 (`job-10`) opens the character screen and the manifest has no 劍士 portrait
- **THEN** the portrait area shows `立繪待補` and no image

#### Scenario: Job change button

- **WHEN** the player presses "轉職" on the card
- **THEN** the job list slides in over the character screen and the old tabbed screen is not opened

#### Scenario: No element on the card

- **WHEN** the character screen has loaded
- **THEN** the card shows the sex and birth names and no 屬性 entry

#### Scenario: No job icon beside the job name

- **WHEN** a 戰士 (`job-6`) opens the character screen
- **THEN** the card shows the job name 戰士 as text and contains no job icon image

#### Scenario: The job change button leads to the temple

- **WHEN** the player presses "轉職" on the registration card
- **THEN** the temple's job list is shown with the back button "角色", and pressing it shows the character screen again


## REMOVED Requirements

### Requirement: Job list

**Reason**: The job list moves to the temple.

**Migration**: See the `temple-jobs` capability.

### Requirement: Job detail

**Reason**: The job detail moves to the temple.

**Migration**: See the `temple-jobs` capability.

### Requirement: Job change from the job detail

**Reason**: Changing job moves to the temple, where it is always confirmed in the talk layer.

**Migration**: See the `temple-jobs` capability.

### Requirement: Job detail shows proficiency rewards and the mastery skill

**Reason**: The job detail moves to the temple.

**Migration**: See the `temple-jobs` capability.

