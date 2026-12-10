## MODIFIED Requirements

### Requirement: Skills are assembled from conditions, costs and effects

Every skill SHALL have basic data: name, optional icon, description, slot type (Active or Passive), timing (BeforeAttack, AfterHit or RoundEnd), role (`Attack` or `Support`, see `battle-turn-flow`), `maxLevel` and an optional prerequisite. Every level SHALL list zero or more conditions, zero or more costs and one or more effects, and each of them SHALL have a kind and values. Apart from the role, skills SHALL NOT have a category; categories SHALL only group effect kinds. Every level of a skill SHALL list the same kinds of conditions, costs and effects in the same order.

#### Scenario: A skill combines several effects

- **GIVEN** a skill level with effects `BonusDamage` physical strength × 45% and `StatChange` caster hitRate −70
- **WHEN** the skill activates for a player with strength 100
- **THEN** that attack deals 45 extra damage and the player's hit rate is lowered by 70 for that round

#### Scenario: A buff raises attack by its level's percent

- **GIVEN** the skill `skill-1` 爆氣 whose level 3 effect is `StatChange` caster attack percent 3 for 3 rounds
- **WHEN** a player with attack 200 activates level 3 of it
- **THEN** the player's attack is 206 in that round and the next two rounds
