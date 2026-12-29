## MODIFIED Requirements

### Requirement: A fight against a chosen monster can be simulated

`POST /api/adventure/simulations` SHALL run one fight between the signed-in account's character and a chosen monster and return it without changing anything. The request SHALL carry `placeId`, `subPlace` and `monsterId`. The character SHALL fight as it would in an adventure fight started at that moment — equipment, skill loadout, chosen potions with the quantities in the bag, carried pet, escape setting, buffs in force and the money it holds for skills that cost money — except that its health points and skill points SHALL start at their maximum. The monster's level SHALL be rolled as an adventure encounter rolls it from the encounter row of that monster in that place and sub-place, with the level bonus of the star level the character has currently selected for the place's area. The request SHALL be accepted whatever the character is doing (travelling, resting, waiting or in a fight) and wherever it is, for any place of the content.

The response SHALL carry `placeId`, `subPlace`, `stars` (the star level used), `monster` (`id`, `name`, `level`), `winner`, `rounds`, `escaped`, `events` in the same form as the battle events of the adventure API, and the snapshots of the requirement "A simulation reports both sides after every event".

A request whose place does not exist, whose sub-place is not one of the place, or whose monster has no encounter row in that place and sub-place SHALL be refused with status 404 and the error code `ENCOUNTER_NOT_FOUND`.

#### Scenario: Simulating a monster of another place

- **GIVEN** a character adventuring in place 1 whose selected star level for the area of place 2 is 2, with a level bonus of 12, and an encounter row of the monster 草帽菇 in place 2, sub-place 香茅綠地, with levels 1 to 2
- **WHEN** the client posts a simulation for place 2, 香茅綠地 and that monster
- **THEN** the response has `stars` 2, a monster level of 13 or 14, and events of one whole fight, and the character is still adventuring in place 1

#### Scenario: The character starts full

- **GIVEN** a character with 120 of 1,240 health points and 30 of 310 skill points
- **WHEN** a simulation is run
- **THEN** the character's entry snapshot has 1,240 health points and 310 skill points

#### Scenario: A monster that is not met there

- **GIVEN** a monster with no encounter row in place 2, sub-place 香茅綠地
- **WHEN** the client posts a simulation for that place, sub-place and monster
- **THEN** the response is 404 with the error code `ENCOUNTER_NOT_FOUND`

### Requirement: A simulation changes nothing

A simulation SHALL NOT change any stored state: the character's health points, skill points, experience, level, money, proficiency, kill counts, mission and liberation progress, the bag with its potions, the pet's state and growth, the adventure's place, waiting time and battle report, and the random state of the adventure SHALL be the same after the request as before it. Potions SHALL be drunk in the simulated fight under the battle rules, and skills that cost money SHALL be paid in the simulated fight, without either being taken from the character.

#### Scenario: Winning gives nothing

- **GIVEN** a character with 500 experience, 2,000 money and 3 of its chosen health potion in the bag
- **WHEN** a simulation is won in which the character drinks 2 potions
- **THEN** the events show 2 potions drunk, and afterwards the character has 500 experience, 2,000 money, 3 of that potion in the bag, no new item in the bag and no new line in the battle report

#### Scenario: Losing costs nothing

- **GIVEN** a character with 1,240 of 1,240 health points
- **WHEN** a simulation is lost
- **THEN** afterwards the character has 1,240 health points and its adventure is as it was
