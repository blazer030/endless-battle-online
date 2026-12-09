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

- **WHEN** the developer changes a new item's category from weapon to key, chooses a place, and saves
- **THEN** the form shows the key's place and duration instead of bonus, requirements, and holes
- **AND** the saved item has a key section and no bonus or requirements

#### Scenario: Only a weapon has a weapon skill

- **WHEN** the developer edits a body armor
- **THEN** the form has no element or weapon skill fields

#### Scenario: Edit a job's HP growth and main stat

- **WHEN** the developer sets 戰士's HP growth to minimum 45 and maximum 65, chooses 敏捷 as its main stat and saves
- **THEN** the saved job's growth has maxHealthPoints `{ "minimum": 45, "maximum": 65 }` and its main stat is `Agility`

#### Scenario: Stat inputs list four stats

- **WHEN** the developer edits an item's stat bonuses and requirements
- **THEN** the stat inputs are 力量, 智力, 敏捷 and 精神, and there is no input for 生命, 體質, 魅力 or 信仰

---

#### Scenario: Edit a job's proficiency requirements

- **WHEN** the developer opens 狂戰士, adds a requirement row choosing 術士 and level 2, and saves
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
