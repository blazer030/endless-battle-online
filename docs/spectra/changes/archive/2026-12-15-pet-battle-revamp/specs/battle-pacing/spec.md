## MODIFIED Requirements

### Requirement: Actions in a fight happen one after another

Within one fight the encounter event SHALL be at second 0 and the first round SHALL begin 1 second later. From then on every action SHALL take 0.5 seconds: an action's event time SHALL be the end of the previous action, across round boundaries as well, so a round with more actions lasts longer. A round event SHALL carry the time at which its round begins and SHALL take no time.

Each of these SHALL be one action: a supply potion drunk at the start of a round; a successful escape; every skill event of the support phase or of the end of the round, for either side; the skill event of an attack skill, recorded just before the attack it is used for; every damage-over-time skill event, recorded at the start of a round; one attack, whether it lands one hit or several, and an attack lost to a stun; a pet entering the field. A pet's skill events and attacks SHALL be actions on the same terms as the player's and the monster's.

The hits of a multi-hit attack SHALL be spread evenly within its 0.5 seconds, the first at the start of the action.

These SHALL take no time and SHALL carry the time of the action they follow: a skill event triggered by a hit, the pet-defeat event, and the defeat event. A pet-idle event SHALL take no time, whether the pet failed its vigor roll or was already stunned, and SHALL carry the time at which the next action begins. A pet's attack lost to a stun SHALL be one action, as the player's and the monster's is. A damage-over-time skill event SHALL be one action whichever combatant takes the damage. A timeout event SHALL carry the time at which the last action ends.

#### Scenario: Actions of two rounds

- **WHEN** the pet enters in round 1 and passes its vigor roll in round 2, and in each round the player casts one skill before attacking, the player strikes first, the pet strikes after the player and the monster strikes last, and nobody falls in the first round
- **THEN** the event times are as listed

##### Example: event times

| Event | Seconds |
| --- | --- |
| encounter | 0 |
| round 1 | 1.0 |
| pet enter | 1.0 |
| player skill | 1.5 |
| player attack | 2.0 |
| pet attack | 2.5 |
| monster attack | 3.0 |
| round 2 | 3.5 |
| player skill | 3.5 |
| player attack | 4.0 |
| pet attack | 4.5 |

#### Scenario: The monster falls to the first hit

- **WHEN** the player strikes first in round 1 and that hit defeats the monster
- **THEN** the attack and the defeat are at second 1.0, the monster never attacks, and the fight lasts 1.5 seconds

#### Scenario: A multi-hit attack

- **WHEN** the player's attack has three hits and strikes first at second 1.0
- **THEN** the three hits are spread evenly within that action, at 1.0, 1.167 and 1.333 (rounded to three decimals), and the monster's attack is at 1.5

#### Scenario: A hit-triggered skill takes no time

- **WHEN** the player's physical hit at second 1.5 triggers a skill
- **THEN** that skill event is at 1.5 and the next action is at 2.0

#### Scenario: An attack skill and its attack are two actions

- **WHEN** the player strikes first at second 1.0 with an attack skill and no support skill was cast
- **THEN** the skill event is at 1.0, the player's attack at 1.5 and the monster's attack at 2.0

#### Scenario: Damage over time at the start of a round

- **WHEN** round 2 begins at second 3.0 with one damage-over-time effect on the monster and the player then casts one support skill
- **THEN** the damage-over-time event is at 3.0 and the support skill event at 3.5

#### Scenario: A skipped pet takes no time

- **WHEN** round 2 begins at second 3.5, the pet's vigor roll fails and the player then casts one support skill
- **THEN** the pet-idle event and the support skill event are both at 3.5
