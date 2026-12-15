## MODIFIED Requirements

### Requirement: Triggered effects last their rounds

An effect that comes into force from an entry's `onHit` or from a level effect with `when` SHALL last for its `rounds`, counted as for an effect of a support skill activated in the current round (rounds 0 and 1 both last to the end of the current round). It SHALL NOT end when the action ends, even when it acts on the caster, and the load check that limits an attack skill's effects on the caster to rounds 0 or 1 SHALL NOT apply to it. A skill SHALL NOT activate again while it would still be lasting: the rounds a level lasts SHALL be the largest rounds among its `effects` (with or without `when`) and the `onHit` effects of its entries, whether or not they were triggered, and at least 1. A layered damage over time in an `onHit` list (capability `skill-effects`, "Damage over time can build up in layers") SHALL NOT be counted among them: it keeps its own rounds on the combatant it afflicts and SHALL NOT keep its skill lasting.

#### Scenario: A buff from an attack skill outlives the action

- **GIVEN** a level with one strike and a `StatChange` on the caster, physical damage +50% for 3 rounds, `when` `AnyStrikeHit`, activated in round 1 by the side that acts first, its hit landing
- **WHEN** the battle goes on
- **THEN** the caster's attacks of rounds 2 and 3 have the +50% and its attack of round 4 does not

#### Scenario: An armor break lasts its rounds

- **GIVEN** an entry whose `onHit` lowers the opponent's physical armor by 20% for 2 rounds, triggered in round 1
- **WHEN** the battle goes on
- **THEN** the opponent's armor is lowered in rounds 1 and 2 and back in round 3

#### Scenario: A lasting attack skill loads

- **WHEN** an attack skill has a level effect on the caster with rounds 3 and `when` `AnyStrikeHit`, and an entry whose `onHit` has a `DamageReduction` with rounds 2
- **THEN** it loads

#### Scenario: Not activated again while lasting

- **GIVEN** an attack skill with cooldown 1 whose entry has an `onHit` effect of 3 rounds, activated in round 1 with every hit missing
- **WHEN** rounds 2 and 3 come
- **THEN** the skill is not activated in rounds 2 and 3 and can be activated in round 4

#### Scenario: A layered damage over time is not counted

##### Example: when the skill can activate again

| Level, activated in round 1 | Next round it can activate |
| --- | --- |
| cooldown 1, one entry whose `onHit` is a layered `DamageOverTime` of 4 rounds | 3 |
| cooldown 1, one entry whose `onHit` is a `DamageOverTime` of 4 rounds without `layers` | 5 |
| cooldown 1, one entry whose `onHit` has a layered `DamageOverTime` of 4 rounds and a `StatChange` on the opponent of 3 rounds | 4 |

- **WHEN** the battle goes on after the activation of a row
- **THEN** the skill is not activated before the round of the row and can be activated in it
