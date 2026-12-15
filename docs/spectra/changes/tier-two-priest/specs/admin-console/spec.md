## ADDED Requirements

### Requirement: The skill form edits the priest parts

The skill form SHALL let the developer set or clear `lowHitPoints` (`below` and `multiplier`) on a `Restore` effect, choose between `scaling` and `percentOfMaximum` on a `RestoreOverTime` effect, choose the effect kinds `Cleanse` and `Rescue` with their fields, and set or clear `opponentHitPointsShareAboveOwn` on a `DamageMultiplier` modifier. The effect preview of the form SHALL show the generated text of these parts.

#### Scenario: Change the low-HP heal of 聖光

- **WHEN** the developer opens `skill-771` at level 5, changes the `multiplier` of the `lowHitPoints` of the `onHit` `Restore` from 2 to 3 and saves
- **THEN** the saved effect has `"lowHitPoints": { "below": 50, "multiplier": 3 }` and the preview shows `回復 HP 傷害×22%（HP 低於 50% 時 ×3）`

#### Scenario: Clear the condition of 聖光

- **WHEN** the developer opens `skill-771` at level 10, clears `opponentHitPointsShareAboveOwn` on the `DamageMultiplier` modifier and saves
- **THEN** the saved modifier is `{ "kind": "DamageMultiplier", "percent": 125 }` and the preview shows `傷害 ×1.25`

#### Scenario: Change the share of 默禱

- **WHEN** the developer opens `skill-773` at level 1, changes `percentOfMaximum` from 2 to 3 and saves
- **THEN** the saved effect is `{ "kind": "RestoreOverTime", "resource": "SkillPoints", "percentOfMaximum": 3, "rounds": 0 }` and the preview shows `每回合回復 SP 最大值×3%`

#### Scenario: Add a rescue

- **WHEN** the developer adds a `Rescue` effect with 25, 40 and 1 use to an always-on level
- **THEN** the saved effect is `{ "kind": "Rescue", "hitPointsBelow": 25, "percentOfMaximumHitPoints": 40, "uses": 1, "rounds": 0 }` and the preview shows `HP 低於 25% 時回復最大 HP 的 40%（每場 1 次）`

#### Scenario: Add a cleanse

- **WHEN** the developer adds a `Cleanse` effect with count 2 to a level with conditions
- **THEN** the saved effect is `{ "kind": "Cleanse", "count": 2, "rounds": 0 }` and the preview shows `解除自己身上 2 個減益`

## MODIFIED Requirements

### Requirement: Related records are chosen, not typed

Fields that refer to other content SHALL be chosen from a list showing the related record's name, and SHALL save the related record's id. The choices SHALL come from the admin API so records added in the same draft are available. An encounter row's sub-place SHALL be chosen from the sub-place names of the row's selected place.

#### Scenario: Choose an encounter row's place, sub-place and monster

- **WHEN** the developer adds an encounter row choosing place 中央平原, sub-place 綠風草地 and monster 史萊姆
- **THEN** the saved row has the id of 中央平原 as `placeId`, that sub-place's index as `subPlace`, and `monster-1` as `monsterId`

##### Example: sub-places follow the place

- **GIVEN** place 1 中央平原 has sub-places 香茅綠地, 綠風草地, 白沙海灣, 眠獸洞穴 and the row being edited has 綠風草地 chosen
- **WHEN** the developer changes the row's place to another place
- **THEN** the sub-place choices show the new place's sub-place names and none is chosen

#### Scenario: Choose drops and an exclusive mission

- **WHEN** the developer adds a drop by choosing the item 錢包 with drop rarity 90 and chooses the mission 打敗米列 as the exclusive mission
- **THEN** the saved monster has a drop with `item-204` and rarity 90, and `mission-2` as `exclusiveMissionId`

#### Scenario: Daily missions are not offered

- **WHEN** the developer opens a monster's exclusive mission choices
- **THEN** the choices list regular missions and no daily mission

#### Scenario: Choose the skills a monster can use

- **WHEN** the developer adds a skill to a monster by choosing 爆氣 with level 2 and activation rate 10
- **THEN** the saved monster has a skill with `skill-1`, level 2, and activation rate 10

#### Scenario: The server rejects a skill that no longer exists

- **WHEN** the developer saves a monster and the API responds 400 naming `skills[0].skillId`
- **THEN** the dialog stays open and shows that error

#### Scenario: Long choice lists can be searched

- **WHEN** the developer types 錢包 into a monster's drop item choices
- **THEN** the choices narrow to items whose name or id contains 錢包

#### Scenario: Choose a parent job

- **WHEN** the developer edits job 劍士
- **THEN** the parent job choices list every other job by name and not 劍士 itself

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
