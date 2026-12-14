## MODIFIED Requirements

### Requirement: Stable

The stable SHALL show every pet the character has, up to ten, each with its name and a `攜帶` tag when carried, and SHALL mark the selected pet; places for pets the character does not have SHALL appear empty. The pet's image SHALL be the content image `monsters/<monster id>`, or the shared pet silhouette when that image is missing or fails to load. For the selected pet the stable SHALL show its name, species and age as `<species>・<age> 歲`, its personality together with the bonus that personality gives, its level, its experience toward the next level as a bar (full when the pet is level 200), the four bonuses as percentages with one decimal (total points divided by 10), and bars for satiety (out of 100), intimacy (out of 100) and activation (out of 100%), each capped at full.

#### Scenario: Bars for a pet

- **WHEN** a pet has satiety 72, intimacy 100 and activation 44
- **THEN** the satiety bar is 72% full, the intimacy bar is full and the activation bar is 44% full

#### Scenario: Growth values of the selected pet

- **WHEN** the selected pet is level 8 with 300 of 800 experience and a magic damage bonus of 140 points
- **THEN** the stable shows level 8, an experience bar about 38% full and a magic damage bonus of 14.0%

#### Scenario: More than three pets

- **WHEN** the character has 7 pets
- **THEN** all 7 can be reached and selected in the stable and 3 places appear empty

### Requirement: Feeding from the fruit trough

The trough SHALL show the eight fruits with the bonus each raises and its price. A fruit SHALL be disabled while the selected pet's next feed time has not come (with a 10-second countdown line), when its satiety is 100 or more, or when the money is below the price, which SHALL then be marked insufficient. A successful feeding SHALL update the pet and the money, make the pet hop and float the bonus gained and the intimacy gained above it, and say nothing; a part that did not rise because it is already full SHALL be left out of the floating text.

#### Scenario: Feeding a fruit

- **WHEN** a pet with intimacy 88 and 30 vigor points is fed a medium vigor fruit and comes back with intimacy 90 and 32 vigor points
- **THEN** the floating text shows the physical damage bonus rising by 0.2% and intimacy rising by 2, and the money drops by 50

#### Scenario: Fruits disabled

- **WHEN** the selected pet has satiety 100
- **THEN** all eight fruits are disabled

## ADDED Requirements

### Requirement: Feeding a pet to the selected pet

The stable SHALL let the player feed another pet to the selected pet. It SHALL list the character's other pets as candidates, each with its name, level and the experience it gives; the carried pet SHALL appear disabled, and the whole action SHALL be disabled while the selected pet is level 200 or the character has no other pet. Choosing a candidate SHALL show the level and experience the selected pet would have afterwards and SHALL ask for confirmation before anything is sent, because the fed pet cannot be recovered. After a confirmed feeding the fed pet SHALL be gone from the stable and the selected pet SHALL show its new level and experience. The stable SHALL add no instruction text for this action.

#### Scenario: Preview before confirming

- **WHEN** the selected pet is level 1 with 0 experience and the player chooses a level 5 Uncommon candidate worth 1000
- **THEN** the confirmation shows that the selected pet becomes level 5 with 0 experience, and nothing is sent until the player confirms

#### Scenario: The carried pet cannot be chosen

- **WHEN** the candidates include the carried pet
- **THEN** that candidate is disabled

#### Scenario: After feeding

- **WHEN** the player confirms feeding one of 4 pets to the selected pet
- **THEN** the stable holds 3 pets and the selected pet shows its new level

