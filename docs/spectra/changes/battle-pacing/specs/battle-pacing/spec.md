## Purpose

How long a fight and the pauses around it take: each action in a fight, the delay after an encounter, and the time between fights, for both live play and offline settlement.

## ADDED Requirements

### Requirement: Actions in a fight happen one after another

Within one fight the encounter event SHALL be at second 0 and the first round SHALL begin 1 second later. From then on every action SHALL take 0.5 seconds: an action's event time SHALL be the end of the previous action, across round boundaries as well, so a round with more actions lasts longer. A round event SHALL carry the time at which its round begins and SHALL take no time.

Each of these SHALL be one action: a supply potion drunk at the start of a round; a successful escape; every skill event recorded before the attacks or at the end of the round, for either side; every damage-over-time skill event; one attack, whether it lands one hit or several, and an attack lost to a stun; a pet guard, which stands for the monster hit it blocks; a pet attack.

The hits of a multi-hit attack SHALL be spread evenly within its 0.5 seconds, the first at the start of the action.

These SHALL take no time and SHALL carry the time of the action they follow: a skill event triggered by a hit, and the defeat event. A timeout event SHALL carry the time at which the last action ends.

The rolls, their order and every value other than the event times SHALL be unchanged.

#### Scenario: Actions of two rounds

- **WHEN** in each round the player casts one skill before attacking, the player strikes first, the monster strikes second and the pet attacks, and nobody falls in the first round
- **THEN** the event times are as listed

##### Example: event times

| Event | Seconds |
| --- | --- |
| encounter | 0 |
| round 1 | 1.0 |
| player skill | 1.0 |
| player attack | 1.5 |
| monster attack | 2.0 |
| pet attack | 2.5 |
| round 2 | 3.0 |
| player skill | 3.0 |
| player attack | 3.5 |

#### Scenario: The monster falls to the first hit

- **WHEN** the player strikes first in round 1 and that hit defeats the monster
- **THEN** the attack and the defeat are at second 1.0, the monster never attacks, and the fight lasts 1.5 seconds

#### Scenario: A multi-hit attack

- **WHEN** the player's attack has three hits and strikes first at second 1.0
- **THEN** the three hits are spread evenly within that action, at 1.0, 1.167 and 1.333 (rounded to three decimals), and the monster's attack is at 1.5

#### Scenario: A hit-triggered skill takes no time

- **WHEN** the player's physical hit at second 1.5 triggers a skill
- **THEN** that skill event is at 1.5 and the next action is at 2.0

#### Scenario: Results do not depend on the timing

- **WHEN** the same fight is run with the same random seed before and after this change
- **THEN** the winner, the number of rounds and every event's kind, order and values are the same, and only the event times differ

### Requirement: Time between fights

During adventure settlement a fight SHALL occupy the time from its encounter to the end of its last action, and the next fight, rest or NPC encounter SHALL begin 5 seconds after that. An NPC encounter SHALL be followed by the same 5 seconds. Reward, level-up, mission and capture events SHALL carry the time of the fight's last battle event.

#### Scenario: The next encounter after a one-hit fight

- **WHEN** a fight that starts at second 0 ends with the first hit at second 1.0
- **THEN** the next encounter is at second 6.5

#### Scenario: A stand-off

- **WHEN** a fight reaches 40 rounds with one player attack and one monster attack in every round and no other action
- **THEN** the timeout event is at second 41 and the next encounter is at second 46

### Requirement: Offline settlement uses the same timing

The offline settlement and the advance settlement SHALL place fights on the same timeline: every fight occupies its opening delay plus 0.5 seconds per action, followed by the 5 seconds between fights, and every rest occupies its 10 or 20 seconds. The number of fights reported for a period away SHALL be the number of fights that start within that period on this timeline, however long the period is.

#### Scenario: Fights in a period away

- **WHEN** a character who defeats every monster with the first hit and never rests is away for 65 seconds
- **THEN** the encounters are at seconds 0, 6.5, 13, 19.5, 26, 32.5, 39, 45.5, 52 and 58.5, and the offline report counts 10 fights

#### Scenario: Offline and advance agree

- **WHEN** the same character state, random seed and elapsed time are settled once through the offline settlement and once through the advance settlement
- **THEN** both report the same number of fights and the same totals

### Requirement: The adventure screen plays one action at a time

On the adventure screen the animations that show one action — the hero's and the monster's lunge, the flash and shake of the one being hit, the damage number, the skill card and the glow of the cast skill's seal — SHALL last 0.5 seconds. After a monster appears, nothing SHALL hit it or be hit by it for 1 second.

#### Scenario: A monster defeated by the first hit is seen first

- **WHEN** an encounter is played and its first hit, 1 second later, defeats the monster
- **THEN** the monster and its name plate are shown for that second before the hit, and only then does the monster fade out
