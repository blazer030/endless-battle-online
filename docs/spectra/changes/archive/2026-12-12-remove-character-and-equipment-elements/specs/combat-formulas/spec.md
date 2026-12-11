## ADDED Requirements

### Requirement: Players and equipment have no element

A player SHALL enter a battle with no element (element 0), whatever the character's job, equipment, gems or refinement. Item definitions SHALL NOT have an element, and content loading SHALL reject an item that has an `element` key with a `GameContentException` that names the item. A player SHALL take an element only while a skill effect gives one: an `AttackElement` effect for the player's attacks and a `DefenseElement` effect for attacks against the player. Monsters SHALL keep the element of their definition, and the element table SHALL stay as it is: an attack between an attacker and a defender of which either has no element SHALL have the element multiplier 1.

#### Scenario: A player without element skills attacks

- **WHEN** a player with no element effect in force hits a monster of any element
- **THEN** the `attack` event has `elementMultiplier` 1

#### Scenario: A monster attacks a player without element skills

- **WHEN** a monster of any element hits a player with no element effect in force
- **THEN** the `attack` event has `elementMultiplier` 1

#### Scenario: A skill gives the attack an element

- **WHEN** a player with an `AttackElement` effect of element 1 (地) in force hits a monster of element 2 (水)
- **THEN** the `attack` event has `elementMultiplier` 1.2

#### Scenario: An item with an element is refused

- **WHEN** the content has a weapon with `"element": 3`
- **THEN** content loading fails with a `GameContentException` that names the item

##### Example: multipliers for a player against each monster element

| Player effect | Monster element | Player attacks | Monster attacks |
| --- | --- | --- | --- |
| none | 0 (none) | 1 | 1 |
| none | 2 (水) | 1 | 1 |
| none | 6 (毒) | 1 | 1 |
| `AttackElement` 1 (地) | 2 (水) | 1.2 | 1 |
| `AttackElement` 1 (地) | 6 (毒) | 0.8 | 1 |
| `DefenseElement` 1 (地) | 6 (毒) | 1 | 1.2 |
| `DefenseElement` 1 (地) | 2 (水) | 1 | 0.8 |
