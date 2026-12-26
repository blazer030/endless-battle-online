## ADDED Requirements

### Requirement: An action is thrown in full at the target it began with

Every hit of one action — the hits of a normal attack, every entry and hit of an attack skill's strikes, the follow-up hits they start, a `PetAssist` hit of the hero's attack skill, and every hit of one set of delayed strikes when it lands — SHALL be thrown at the combatant the action was aimed at when it began. The target reaching 0 HP on the way SHALL NOT stop the action and SHALL NOT turn its remaining hits to another combatant; the rule SHALL be the same for the hero, the pet and the monster as attacker and as target.

A hit thrown at a target at 0 HP SHALL be resolved like any other hit: it SHALL be rolled for hit, evasion, critical and magic resistance, its damage SHALL be worked out as usual and recorded in its attack event, and the target's HP SHALL stay 0. Everything the hit gives its attacker SHALL work as on a standing target, from the damage of the hit and not from the HP the target had left: a restore of a share of the damage, `onHit` effects, layers, extensions, effects that wait for the strikes to be done, and follow-up skills.

A combatant at 0 HP SHALL do nothing further: it SHALL NOT reflect, endure, be rescued, or answer a hit in any way, and no effect SHALL execute it. Its effects that answer a hit SHALL NOT work either: a `DamageToSkillPoints` effect SHALL NOT move any of the damage to its SP, so the hit's damage is the whole amount, and its evade trigger SHALL NOT start on a miss.

The fall SHALL be settled when the action is over: the defeat event of the hero or the monster, or the pet-defeat event and what follows it (a `PetRevive`, capability `skill-effects`), SHALL be recorded after the last hit of the action, at that hit's battle time, and the fight SHALL end, or the monster's target SHALL change to the hero (capability `pet-combat`), only then.

An action SHALL still stop when its attacker reaches 0 HP — a reflection can fell it: its remaining hits SHALL NOT be thrown and no random number SHALL be used for them. Actions that had not begun when the target fell are not part of this rule: a monster's later action in the round is aimed at its target of that moment, and delayed strikes that were waiting for a pet that has since fallen land on the hero, as before.

#### Scenario: Three hits on a monster that falls to the first

- **GIVEN** a monster with 100 HP and a hero whose attack skill has one entry of 3 hits of 8000 each that all land
- **WHEN** the hero acts
- **THEN** three attack events are recorded with `targetHealthPointsAfter` 0, each with damage 8000, and the monster's defeat event follows the third at the third hit's battle time

#### Scenario: A restore reads the damage of the hit

- **GIVEN** the same hero with an effect that restores 10% of each hit's damage, and 5000 HP missing
- **WHEN** the three hits land
- **THEN** the hero is restored 800 by each hit, 2400 in all

#### Scenario: The hero falls to the first of three hits

- **GIVEN** a hero with 50 HP and a monster whose attack has three hits of 80 after armor
- **WHEN** the monster attacks and all three land
- **THEN** three attack events with `target` `Player` are recorded and the hero's defeat follows the third

#### Scenario: A fallen holder does not reflect

- **GIVEN** a hero with a `Reflect` in force and 50 HP, and a monster whose attack has three hits of 80 after armor
- **WHEN** the monster attacks
- **THEN** no hit is reflected: the first leaves the hero at 0 HP and the other two land on a hero at 0 HP

#### Scenario: A fallen target pays nothing with its SP

- **GIVEN** a monster with 100 HP and a `DamageToSkillPoints` of 50 percent in force, and a hero whose attack skill has 2 hits of 8000 each that land
- **WHEN** the hero acts
- **THEN** the second attack event has damage 8000 and the monster's SP does not change at that hit

#### Scenario: The attacker falls to a reflection

- **GIVEN** a monster with 30 HP whose skill has 3 hits, and a hero with a `Reflect` of 50 percent who survives a hit of 100 before armor
- **WHEN** the first hit lands
- **THEN** the monster falls to the reflection and its other two hits are not thrown

#### Scenario: The monster's next action goes to the hero

- **GIVEN** a pet with 30 HP that is the monster's target, and a monster that acts twice in the round with attacks of three hits of 80 after armor
- **WHEN** the first action's first hit brings the pet to 0 HP
- **THEN** all three hits of the first action have `target` `Pet`, the pet-defeat event follows the third, and the hits of the second action have `target` `Player`
