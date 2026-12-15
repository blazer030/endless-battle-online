## MODIFIED Requirements

### Requirement: Rebirth changes nothing else

Apart from the settlement that precedes it (see "Rebirth settles the adventure first") and the rest it ends (see "Rebirth ends a rest in progress"), a rebirth SHALL leave unchanged the character's job, money, place and sub-place, adventure settings and bag expansions, and SHALL leave unchanged every job's proficiency, learned skills and their levels, skill slots, equipped items (including the supply slot), the bag, pets, mercenaries, missions and honours. Equipment whose requirements are no longer met SHALL stay equipped and inactive, as defined by the `job-bonuses` capability.

#### Scenario: Job, proficiency and skills stay

- **GIVEN** a level 180 劍士 with 戰士 proficiency level 5 and 爆氣 at level 6 in skill slot 1
- **WHEN** it rebirths
- **THEN** it is still a 劍士, 戰士 proficiency is still level 5, and 爆氣 is still level 6 in slot 1

#### Scenario: Money, items and place stay

- **GIVEN** a character with 50,000 money, a full bag and standing in place 12
- **WHEN** it rebirths
- **THEN** its money, bag and place are the same

#### Scenario: Equipment stays on but turns inactive

- **GIVEN** a character wearing a sword that requires strength 127 whose strength after rebirth is 73
- **WHEN** it rebirths
- **THEN** the sword is still equipped and is reported inactive
