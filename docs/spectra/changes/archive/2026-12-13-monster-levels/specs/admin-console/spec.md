## ADDED Requirements

### Requirement: The console edits encounters and the new level fields

The console SHALL have an encounters page listing the rows of `encounters.json` with the place name, sub-place name, monster name and the two levels, filterable by place, where the developer can add, edit and delete a row. The monster form SHALL NOT offer a place, sub-places or a level, and SHALL edit `money`. The place form SHALL edit the place's `drops` item by item like a monster's drops. The area form SHALL edit `experienceMultiplier`.

#### Scenario: Filter and edit rows

- **GIVEN** the draft has encounter rows in 中央平原 and in 黑暗沼澤
- **WHEN** the developer filters the encounters page by 中央平原 and changes one row's levels to 2 and 4
- **THEN** only the rows of 中央平原 are listed and the saved row has `minimumLevel` 2 and `maximumLevel` 4

#### Scenario: Delete a row

- **WHEN** the developer deletes an encounter row and confirms
- **THEN** the row is gone from the list and from the draft

#### Scenario: The server rejects a broken row

- **WHEN** the developer saves a row and the API reports the draft as invalid, naming the row
- **THEN** the page shows that error

#### Scenario: New fields on the monster, place and area forms

- **WHEN** the developer sets a monster's money to 40, adds the drop 錢包 with drop rarity 90 to a place, and sets an area's experience multiplier to 1.5
- **THEN** the saved monster has `money` 40, the saved place has a drop of `item-204` with rarity 90, and the saved area has `experienceMultiplier` 1.5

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

- **WHEN** the developer edits job 狂戰士
- **THEN** the parent job choices list every other job by name and not 狂戰士 itself
