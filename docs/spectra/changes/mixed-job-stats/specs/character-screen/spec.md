## MODIFIED Requirements

### Requirement: Job list

The job list SHALL slide in from the right over the whole stage (0.35 seconds) and SHALL have a "角色" back button that slides it out to the character screen. It SHALL show `Job Class` tabs I to V; tiers above the highest tier in the content SHALL look dimmed and, when chosen, SHALL show a `敬請期待` card with the line `更高階的職業會在之後的版本開放` instead of rows. The list SHALL open on the current job's tier each time. Under the tabs a heading SHALL show `CLASS <roman>・<rank>` (ranks 見習、正式、精英、大師、傳奇 for I to V). Each job of the chosen tier SHALL be one row, in the content's order, with the job's scene image as its background, a bust of the job's portrait for the character's sex (or `立繪待補` alone, without any image in its place, when the manifest has no portrait), the English name, the job name, `熟練 Lv N` for the character's proficiency level in that job followed by one bar for the progress inside that level (filled as on the registration card, without numbers; `Lv Max` and a full gold bar at level 5; the level text has one fixed width so every row's bar starts at the same place), and chips. The current job's row SHALL carry the tag `現職` and a green frame. A job that is not current and not eligible SHALL be locked: its bust and scene SHALL be darkened, it SHALL carry the tag `條件未達`, and its chips SHALL be the first two unmet conditions in the order proficiency requirements then stat requirements: `<job name> Lv <required level>` for a proficiency requirement, without the character's own level, or the stat name. Other rows SHALL have the job's stat chips: the job's main stat first, then the stat chips of each job named in its proficiency requirements, in the content's order, each stat once and two chips at most. Pressing a row SHALL open that job's detail.

#### Scenario: Opens on the current tier

- **WHEN** a 劍士 presses "轉職"
- **THEN** the list shows `CLASS II・正式` with the eight Class II jobs and 劍士 tagged `現職`

#### Scenario: Locked Class II job

- **GIVEN** a 戰士 with 戰士 proficiency level 2
- **WHEN** the player chooses Class II
- **THEN** 劍士's row is darkened, tagged `條件未達`, with the chip `戰士 Lv 3`

#### Scenario: Two unmet proficiency requirements

- **GIVEN** a job that requires 術士 level 3 and 戰士 level 3, and a character below both
- **WHEN** the player sees that job's row
- **THEN** the row has the chips `術士 Lv 3` and `戰士 Lv 3`

#### Scenario: A row at level 5

- **WHEN** the character's 戰士 proficiency level is 5
- **THEN** 戰士's row shows `熟練 Lv Max` with a full gold bar

#### Scenario: Higher tiers are not open yet

- **WHEN** the player chooses Class III
- **THEN** the list shows the `敬請期待` card and no rows

##### Example: row tags and chips

| Character | Row | Tag | Chips |
| --- | --- | --- | --- |
| 戰士, 戰士 level 3 | 戰士 | `現職` | 力量 |
| 戰士, 戰士 level 3 | 劍士 | none | 力量 |
| 戰士, 戰士 level 3, 樂手 level 3 | 騎士 | none | 力量, 精神 |
| 樂手, 樂手 level 3, 盜賊 level 3 | 馴獸師 | none | 精神, 敏捷 |
| 術士, 戰士 level 0, 樂手 level 0 | 騎士 | `條件未達` | `戰士 Lv 3`, `樂手 Lv 3` |
| 戰士, 戰士 level 2 | 劍士 | `條件未達` | `戰士 Lv 3` |

#### Scenario: Row of a job without a portrait

- **GIVEN** a manifest without the 劍士 portrait for the character's sex
- **WHEN** the player opens the job list on the second tier
- **THEN** the 劍士 row shows `立繪待補` where the bust would be and no job icon
