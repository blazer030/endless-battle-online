## ADDED Requirements

### Requirement: Attack events name the skill that struck

Every attack event of an adventure response SHALL carry `skillId`: the id of the skill the strike belongs to, or null for a normal attack. A strike belongs to a skill when the attacker cast that skill, with `role` `Attack`, for the action the strike is part of — whether the skill replaces the normal attack with its own strikes or strengthens the normal attack of that action — and when the strike is one a skill adds or delays (a follow-up strike, a delayed strike landing at the start of a round). When the skill's own strike is delayed to a later round, the strike of the action it is cast in SHALL have `skillId` null and only the delayed strike SHALL carry the skill's id. The field SHALL be present for strikes of the player, the monster and the pet, and on `stunned` attack events, where it is null.

#### Scenario: Strikes of an attack skill

- **WHEN** a signed-in client advances an adventure in which the character casts an attack skill with three strikes
- **THEN** each of the three attack events that follow the skill event has that skill's id as `skillId`

#### Scenario: A normal attack

- **WHEN** a signed-in client advances an adventure in which the character casts no skill in a round and attacks
- **THEN** the attack event has `skillId` null

#### Scenario: A support skill does not mark the normal attack

- **WHEN** a signed-in client advances an adventure in which the character casts a skill whose `role` is `Support` and then attacks in the same round
- **THEN** the attack event has `skillId` null

#### Scenario: A skill whose strike lands later

- **WHEN** a signed-in client advances an adventure in which the character casts a skill whose strike is delayed by two rounds and attacks in the same action
- **THEN** the attack event of that action has `skillId` null, and the attack event of the delayed strike two rounds later has that skill's id as `skillId`

#### Scenario: A monster's skill strike

- **WHEN** a signed-in client advances an adventure in which the monster casts an attack skill and strikes
- **THEN** the attack event with `attacker` `Monster` has that skill's id as `skillId`

### Requirement: Encounter events carry the elements of the monster and the pet

Every encounter event of an adventure response SHALL carry `monsterElement`, the element of the monster as its content defines it (the same integer the game API already uses for elements), and `petElement`, the element of the carried pet's monster, or null when no pet is carried.

#### Scenario: Elements on an encounter

##### Example: encounters

| Monster's element | Carried pet's monster element | `monsterElement` | `petElement` |
| --- | --- | --- | --- |
| 3 | none carried | 3 | null |
| 0 | 5 | 0 | 5 |

- **WHEN** a signed-in client advances an adventure that meets that monster with that pet
- **THEN** the encounter event carries the two fields of the table
