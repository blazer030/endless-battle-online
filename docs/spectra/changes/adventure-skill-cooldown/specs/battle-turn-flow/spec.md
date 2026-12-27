## ADDED Requirements

### Requirement: Battle events report the player's skill cooldowns

Every round event SHALL carry `skillCooldowns`: one entry for each of the player's equipped skills that cannot be activated in that round because it is on cooldown, in slot order, each with `slot` (1 to 5), `remainingRounds` and `totalRounds`. `remainingRounds` SHALL be the number of rounds, counting that round, in which the skill stays on cooldown if nothing changes it — the cooldown as it stands after that round's countdown (step 3 of "A round runs in a fixed order"). `totalRounds` SHALL be the cooldown of the skill's equipped level. A skill that can be activated in that round SHALL have no entry, and the list SHALL be empty when none is on cooldown. The round event SHALL keep its place as the first event of the round. The pet's and the monster's cooldowns SHALL NOT be reported.

A skill event that records a new activation by the player SHALL carry `slot`, the slot of the activated skill, and `cooldownRounds`, the cooldown of its equipped level, 0 when the level has none. Skill events of the pet and of the monster, and the player's skill events with `lasting` or `triggered` true, SHALL carry null for both.

Cooldown rules do not change: this requirement only reports them.

#### Scenario: A cooldown counts down over the rounds

- **GIVEN** the player's slot 2 holds a skill whose level has a cooldown of 3, always activating, and no other skill
- **WHEN** the skill is activated in round 1 and the battle runs to round 5
- **THEN** the skill event of round 1 has `slot` 2 and `cooldownRounds` 3, and the round events carry the cooldowns of the example

##### Example: what each round event carries

| Round | `skillCooldowns` | The skill in that round |
| --- | --- | --- |
| 1 | empty | activated |
| 2 | `slot` 2, `remainingRounds` 3, `totalRounds` 3 | not activated |
| 3 | `slot` 2, `remainingRounds` 2, `totalRounds` 3 | not activated |
| 4 | `slot` 2, `remainingRounds` 1, `totalRounds` 3 | not activated |
| 5 | empty | activated again |

#### Scenario: A shortened cooldown shows in the next round

- **GIVEN** the player's slot 1 holds a skill with a cooldown of 6 and a `ShortenCooldown` of 50 percent that takes effect in the activation
- **WHEN** the skill is activated in round 1
- **THEN** its skill event has `cooldownRounds` 6, and the round event of round 2 has `slot` 1 with `remainingRounds` 3 and `totalRounds` 6

#### Scenario: Events that are not a new activation by the player

- **WHEN** the monster activates a skill, the pet activates a skill, and a damage over time of the player's skill is settled
- **THEN** each of those skill events has null `slot` and null `cooldownRounds`

#### Scenario: Several skills on cooldown

- **GIVEN** the player's slots 1 and 3 on cooldown with 2 and 4 rounds remaining and slot 2 ready
- **WHEN** the round event is recorded
- **THEN** `skillCooldowns` has the entry of slot 1 and then the entry of slot 3, and none for slot 2
