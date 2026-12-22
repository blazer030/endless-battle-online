## ADDED Requirements

### Requirement: The console edits the liberation fields

The area form SHALL edit the area's `stars` star by star: the first star's two values SHALL be shown and SHALL NOT be editable, each further star SHALL edit `levelBonus` and `experienceMultiplier`, a star SHALL be addable while the area has fewer than five, and only the last star SHALL be removable. The encounters page SHALL show each row's `minimumStars` in its list and the encounter form SHALL edit it. The drop editors of the monster form and of the place form SHALL edit `minimumMonsterLevel` and `maximumMonsterLevel` of each drop, where an emptied field means no bound. An error the API reports for these fields SHALL be shown on the page.

#### Scenario: Adding a star to an area

- **GIVEN** an area with one star in the draft
- **WHEN** the developer adds a star with level bonus 12 and experience multiplier 1.2 and saves
- **THEN** the saved area has `stars` of two entries, (0, 1) and (12, 1.2)

#### Scenario: Stars are limited to five and removed from the end

- **GIVEN** an area with five stars
- **WHEN** the developer opens the area form
- **THEN** no star can be added, and only the fifth star offers removal

#### Scenario: Minimum stars of an encounter row

- **WHEN** the developer sets a row's minimum stars to 3 and saves
- **THEN** the saved row has `minimumStars` 3 and the encounters list shows 3 for that row

#### Scenario: Level bounds of a drop

- **WHEN** the developer sets the minimum monster level of a monster's drop to 15, leaves the maximum empty and saves
- **THEN** the saved drop has `minimumMonsterLevel` 15 and `maximumMonsterLevel` null

#### Scenario: The server rejects a broken star

- **WHEN** the developer saves an area and the API reports the draft as invalid, naming the area
- **THEN** the page shows that error
