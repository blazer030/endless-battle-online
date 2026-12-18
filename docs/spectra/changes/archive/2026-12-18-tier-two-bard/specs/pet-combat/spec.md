## MODIFIED Requirements

### Requirement: Effects stay with the combatant they belong to

Each of the three combatants SHALL keep its own effects. An effect whose target is the caster SHALL change that caster only: a self effect cast by the hero SHALL NOT change the pet and one cast by the pet SHALL NOT change the hero. The one exception SHALL be a `StatChange` whose target is `OwnSide` (see `skill-effects`): while it is in force on its caster it SHALL also change the caster's companion, the pet on the field for the hero and the hero for the pet; no other effect of the hero SHALL reach the pet, and no other effect of the pet SHALL reach the hero. Everything the hero and the pet put on the opponent SHALL fall on the monster: their stat changes on the opponent SHALL both apply to the monster, for hits of either of them. Every other part of a caster's skills — strike adjustments, damage multipliers, layers, extensions, guaranteed strikes, executions, reflections, damage caps, endurance — SHALL act on that caster's own hits and on hits that caster takes.

A stun chance the hero or the pet has in force SHALL be rolled against the monster's action, the hero's first and the pet's only when the hero's did not stun. A silence cast by the pet SHALL silence the monster. Damage over time cast by the pet SHALL be settled after the hero's and before the monster's, and its restores over rounds likewise.

#### Scenario: The hero's buff does not reach the pet

- **GIVEN** a hero with a skill raising the caster's physical damage by 50% in force and a pet with physical damage 100 to 100
- **WHEN** the pet's normal attack lands on a monster with physical armor 0
- **THEN** the monster loses 100 HP

#### Scenario: Armor broken by the pet helps the hero

- **GIVEN** a pet's skill lowering the opponent's physical armor by 50% in force on a monster with physical armor 100
- **WHEN** the hero's physical hit of 200 before armor lands
- **THEN** the hit is resolved against physical armor 50

#### Scenario: The pet's stun is rolled only when the hero's did not stun

- **GIVEN** a hero and a pet that each have a `Stun` of chance 100 in force on a monster whose status resistance reduces nothing
- **WHEN** the monster's turn to act comes
- **THEN** the hero's stun roll stuns the monster and no roll is made for the pet's

#### Scenario: The hero's effect on its own side reaches the pet

- **GIVEN** a hero with a skill raising the physical damage of `OwnSide` by 50% in force and a pet with physical damage 100 to 100
- **WHEN** the pet's normal attack lands on a monster with physical armor 0
- **THEN** the monster loses 150 HP
