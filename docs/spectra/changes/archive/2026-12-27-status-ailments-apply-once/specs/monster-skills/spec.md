## MODIFIED Requirements

### Requirement: The activation rate replaces the Chance condition

A monster's activation rate SHALL replace every `Chance` condition of its skill. The skill's other conditions SHALL still apply. A skill with no conditions SHALL activate only when the rate roll succeeds. A monster SHALL pay `SkillPoints` and `HitPoints` costs and SHALL NOT pay `Money` costs. A chance belonging to an effect SHALL still be rolled after activation, so the effect's real chance is the rate multiplied by that chance.

#### Scenario: The rate decides activation

##### Example: 爆氣 level 2 has Chance 50, the monster's rate is 10

| Activation roll | Result |
| --- | --- |
| 10 | activates |
| 11 | does not activate |

- **WHEN** the monster tries the skill with enough SP
- **THEN** the skill activates only as in the table

#### Scenario: Not enough SP means no roll

- **GIVEN** a monster with 3 SP and a skill costing 4 SP
- **WHEN** the monster tries the skill
- **THEN** the skill does not activate and no random number is consumed

#### Scenario: Other conditions still apply

- **GIVEN** a skill with conditions `HitPointsBelow` 50 and `Chance` 40, and a monster rate of 100
- **WHEN** the monster has 60% HP
- **THEN** the skill does not activate

#### Scenario: An always-on skill rolls the rate

- **GIVEN** 燃燒魔力, which has no conditions, on a monster with rate 12
- **WHEN** the activation roll is 13
- **THEN** the skill does not activate and the player loses no SP

#### Scenario: An effect's own chance is rolled after activation

- **GIVEN** 暈擊 level 2 with `Stun` chance 6 on a monster with rate 10
- **WHEN** the activation roll is 10 and the stun roll made at the activation, against a player with status resistance rate 0, is 7
- **THEN** the skill activates and the player still attacks

#### Scenario: Money is not paid

- **GIVEN** a monster skill with a `Money` cost of 500
- **WHEN** it activates
- **THEN** it activates and the battle's money spent is 0
