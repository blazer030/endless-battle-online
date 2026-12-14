## MODIFIED Requirements

### Requirement: Stable

The stable SHALL show three stalls; each pet SHALL appear in a stall with its name plate and a `攜帶` tag when carried, empty stalls SHALL show an empty plate, and the selected pet's stall SHALL be lit. The pet's image SHALL be the content image `monsters/<monster id>`, or the shared pet silhouette when that image is missing or fails to load. The counter SHALL show the selected pet's name, its level as `Lv <level>`, species and age as `<species>・<age> 歲`, personality, its computed abilities — maximum HP, physical damage, magic damage, physical armor, magic armor, agility and spirit — and bars for satiety (out of 100), intimacy (out of 100) and entry chance (`activationPercent` out of 40%), each capped at full. The counter SHALL NOT show attack, magic, defense or spirit numbers of the former model.

#### Scenario: Bars for a pet

- **WHEN** a pet has satiety 72, intimacy 100 and `activationPercent` 20
- **THEN** the satiety bar is 72% full, the intimacy bar is full and the entry chance bar is half full

#### Scenario: Level and abilities

- **WHEN** the selected pet is listed with level 11, maximum HP 228 and physical damage 46
- **THEN** the counter shows `Lv 11`, 228 for HP and 46 for physical damage

### Requirement: Feeding from the fruit trough

The trough SHALL show the eight fruits with their effect (`♥+1` for a small fruit, `♥+2` for a medium one) and price. A fruit SHALL be disabled while the selected pet's next feed time has not come (with a 10-second countdown line), when its satiety is 100 or more, or when the money is below the price, which SHALL then be marked insufficient. A successful feeding SHALL update the pet and the money, make the pet hop, float `♥ +<intimacy gained>` above its stall when the intimacy rose, and say nothing.

#### Scenario: Feeding a fruit

- **WHEN** a pet with intimacy 88 is fed a small vigor fruit and comes back with intimacy 89
- **THEN** `♥ +1` floats above its stall and the money drops by 20

#### Scenario: Feeding at full intimacy

- **WHEN** a pet with intimacy 100 and satiety 40 is fed a small fruit
- **THEN** the pet hops, nothing floats above its stall and the money drops by 20

#### Scenario: Fruits disabled

- **WHEN** the selected pet has satiety 100
- **THEN** all eight fruits are disabled
