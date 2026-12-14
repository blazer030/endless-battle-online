## MODIFIED Requirements

### Requirement: Stable

The stable SHALL show every pet the character has, up to ten, each with its name and a `攜帶` tag when carried, and SHALL mark the selected pet; places for pets the character does not have SHALL appear empty. The pet's image SHALL be the content image `monsters/<monster id>`, or the shared pet silhouette when that image is missing or fails to load. For the selected pet the stable SHALL show its name, species and age as `<species>・<age> 歲`, its personality together with the bonus that personality gives, its level and level cap, its experience toward the next level as a bar (full when the pet is at its cap), its potential out of 50, the four bonuses as percentages with one decimal (total points divided by 10), and bars for satiety (out of 100), intimacy (out of 100) and activation (out of 100%), each capped at full.

#### Scenario: Bars for a pet

- **WHEN** a pet has satiety 72, intimacy 100 and activation 44
- **THEN** the satiety bar is 72% full, the intimacy bar is full and the activation bar is 44% full

#### Scenario: Growth values of the selected pet

- **WHEN** the selected pet is level 8 with level cap 17, 300 of 9024 experience, potential 12 and a magic damage bonus of 140 points
- **THEN** the stable shows level 8 of 17, an experience bar about 3% full, potential 12 of 50 and a magic damage bonus of 14.0%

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

### Requirement: Cultivating potential in the stable

The stable SHALL list the region eggs in the character's bag with their quantity and let the player feed one to the selected pet to raise its potential. An egg SHALL be disabled when the selected pet's potential is 50 or when the egg is of a place other than the one the selected pet's species is met in (a pet whose species is met in no place accepts every egg). A successful cultivation SHALL update the pet's potential and the egg's quantity and say nothing; a rejected one SHALL be spoken by the keeper like other stable errors.

#### Scenario: Cultivating with a matching egg

- **WHEN** the selected pet has potential 12 and the player feeds it a matching egg the bag holds 2 of
- **THEN** the stable shows potential 13 of 50 and 1 of that egg

#### Scenario: Eggs disabled

- **WHEN** the selected pet's potential is 50
- **THEN** every egg is disabled
