## ADDED Requirements

### Requirement: The console edits the liberation fields

The area form SHALL edit the area's `stars` star by star: the first star's two values SHALL be shown and SHALL NOT be editable, each further star SHALL edit `levelBonus` and `experienceMultiplier`, a star SHALL be addable while the area has fewer than five, and only the last star SHALL be removable. For each star after the first the form SHALL also edit its liberation mission: the `title`, the kill targets (each a monster chosen from the content's monsters that are not mission monsters, a `count`, and a `minimumMonsterLevel` where an emptied field means none) and the deliveries (each an item chosen from the content's items and a `quantity`), with targets and deliveries addable and removable; the first star SHALL offer no liberation mission. The encounters page SHALL show each row's `minimumStars` in its list and the encounter form SHALL edit it. The drop editors of the monster form and of the place form SHALL edit `minimumMonsterLevel` and `maximumMonsterLevel` of each drop, where an emptied field means no bound. The places page SHALL have no restricted checkbox, filter or tag, and the balance report page SHALL NOT mark a place as 禁區. An error the API reports for these fields SHALL be shown on the page.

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

#### Scenario: Editing the liberation mission of a star

- **GIVEN** an area with two stars in the draft
- **WHEN** the developer sets the second star's title to "解放中央大陸・2 星", adds a kill target of `monster-1` with count 30 and minimum monster level 15, adds a delivery of `item-10` with quantity 5 and saves
- **THEN** the saved area's second star has `liberation` with that `title`, `kills` of one entry (`monster-1`, 30, `minimumMonsterLevel` 15) and `deliver` of one entry (`item-10`, 5)

#### Scenario: The first star has no liberation mission

- **WHEN** the developer opens the area form
- **THEN** the first star shows no title, kill target or delivery fields

#### Scenario: The places page has no restricted setting

- **WHEN** the developer opens the places page and the form of 廢棄洞窟
- **THEN** neither the list nor the form shows a restricted checkbox, filter or 禁區 tag

## MODIFIED Requirements

### Requirement: Structured fields are edited item by item

Grouped values SHALL be edited as individual labelled inputs rather than as text: job growth as a minimum and maximum for each of the four base stats and for HP and SP, a job's main stat as a choice among the four base stats, a first-tier job's starting HP and SP as two inputs (hidden for higher tiers), an item's stat bonuses and stat requirements as one input per stat, a job's stat requirements as a list of rows that each choose a stat and its minimum, a job's proficiency level costs as five number inputs labelled Lv 1 to Lv 5, and a job's proficiency requirements as a list of rows that each choose a job and a level from 1 to 5. The job form SHALL NOT have unlock level or required proficiency inputs. A skill's form SHALL set the maximum level first and then edit each level's learning cost, cooldown, conditions, costs, and effects, without a required proficiency or skill-point input; each condition, cost, and effect SHALL choose a kind and show only that kind's fields. An item's form SHALL show only the fields that belong to its category and consumable kind, and saving SHALL send only those fields. A monster marked as an NPC SHALL show only the fields an NPC uses. The monster form SHALL NOT have a job experience input.

#### Scenario: Edit job growth

- **WHEN** the developer sets warrior's 力量 growth to minimum 2 and maximum 4 and saves
- **THEN** the saved job's growth has strength `{ "minimum": 2, "maximum": 4 }` and the other stats unchanged

#### Scenario: Raising a skill's maximum level

- **WHEN** the developer raises a skill's maximum level from 10 to 11
- **THEN** the form has a new level 11 starting with level 10's values, and the saved skill has 11 levels

#### Scenario: Effect fields follow the kind

- **WHEN** the developer changes an effect's kind from `StatChange` to `Silence`
- **THEN** the form shows chance and rounds instead of target and stat
- **AND** the saved effect has only `kind`, `chance`, and `rounds`

#### Scenario: A skill with no conditions

- **WHEN** the developer removes every condition from a skill level and saves
- **THEN** the saved level has an empty `conditions` list

#### Scenario: Marking a monster as an NPC

- **WHEN** the developer marks a monster as an NPC and saves
- **THEN** the form shows name, place, sub-places, exclusive mission, encounter rate, and message
- **AND** the saved monster has zero combat stats and no drops or skills

#### Scenario: Item fields follow the category

- **WHEN** the developer changes a new item's category from weapon to key and saves
- **THEN** the form shows no bonus, requirements, holes, place or duration fields
- **AND** the saved item has no `key` section and no bonus or requirements

#### Scenario: Only a weapon has a weapon skill

- **WHEN** the developer edits a body armor
- **THEN** the form has no element or weapon skill fields

#### Scenario: Edit a job's HP growth and main stat

- **WHEN** the developer sets 戰士's HP growth to minimum 45 and maximum 65, chooses 敏捷 as its main stat and saves
- **THEN** the saved job's growth has maxHealthPoints `{ "minimum": 45, "maximum": 65 }` and its main stat is `Agility`

#### Scenario: Stat inputs list four stats

- **WHEN** the developer edits an item's stat bonuses and requirements
- **THEN** the stat inputs are 力量, 智力, 敏捷 and 精神, and there is no input for 生命, 體質, 魅力 or 信仰

#### Scenario: Edit a job's proficiency requirements

- **WHEN** the developer opens 劍士, adds a requirement row choosing 術士 and level 2, and saves
- **THEN** the saved job's `proficiencyRequirements` are `job-6` level 3 and `job-7` level 2

#### Scenario: Edit a job's level costs

- **WHEN** the developer sets 戰士's Lv 1 cost to 3,000 and saves
- **THEN** the saved job's `proficiencyLevelCosts` are 3000, 6000, 9000, 13000 and 18000

#### Scenario: Skill level without a skill-point cost

- **WHEN** the developer edits a skill's level 2 and saves
- **THEN** the level's inputs are the learning cost, the cooldown, the conditions, the costs and the effects, and the saved level has no `proficiency`

#### Scenario: Monster without job experience

- **WHEN** the developer opens a monster's form and saves
- **THEN** the form has no job experience input and the saved monster has no `jobExperience`
