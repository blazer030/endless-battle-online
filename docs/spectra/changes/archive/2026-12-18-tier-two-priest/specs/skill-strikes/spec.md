## ADDED Requirements

### Requirement: A damage adjustment can depend on the two sides' HP shares

A `DamageMultiplier` modifier SHALL accept an optional `opponentHitPointsShareAboveOwn`, whose only accepted value is true. Such a modifier SHALL apply to a hit only when, just before that hit is resolved, the opposing combatant's HP × the caster's maximum HP is greater than the caster's HP × the opposing combatant's maximum HP; equal shares SHALL NOT count. Each hit of an entry with several hits SHALL be judged on its own. The two combatants that are read SHALL be the one that throws the hit and the one the hit is aimed at, as `opponentHitPointsBelow` reads its opponent: for a monster's hit the opposing combatant SHALL be the monster's target of that hit, so the pet's HP and maximum HP SHALL be read when the hit is aimed at the pet (capability `pet-combat`); in a pet's skill the caster SHALL be the pet and the opposing combatant the monster, and the hero's HP SHALL NOT be read. The modifier SHALL behave the same in a monster's skill and in a pet's skill. Content loading SHALL fail with a `GameContentException` that names the skill and the level when `opponentHitPointsShareAboveOwn` is false, is on a modifier of another kind, or is on a modifier that also has `chance` or `opponentHitPointsBelow`. The strike line of the effect summary SHALL write such a modifier as `對手 HP 比例高於自己時傷害 ×<percent ÷ 100>`.

#### Scenario: The multiplier counts only against a healthier opponent

- **GIVEN** a caster with magic damage 100 to 100, maximum HP 1000 and 400 HP, whose skill has one entry `MagicDamage` 200% `Magic` with `DamageMultiplier` 125 and `opponentHitPointsShareAboveOwn` true, and the hit is not a critical

##### Example: damage before armor

| Opponent HP / maximum HP | Damage |
| --- | --- |
| 4000 / 10000 | 200 |
| 4001 / 10000 | 250 |
| 300 / 1000 | 200 |
| 1000 / 1000 | 250 |

- **WHEN** the skill is activated against the opponent of a row
- **THEN** the hit's damage before armor is the value of the row

#### Scenario: Each hit is judged on its own

- **GIVEN** a caster with physical damage 100 to 100 at 500 of 1000 HP, an entry `PhysicalDamage` 100% `Physical` of 2 hits with `DamageMultiplier` 150 and `opponentHitPointsShareAboveOwn` true, an opponent with armor 0, maximum HP 1000 and 600 HP, and both hits land without a critical
- **WHEN** the skill is activated
- **THEN** the first hit deals 150 and the second, against an opponent at 450 HP, deals 100

#### Scenario: A monster's skill uses the same rule

- **GIVEN** a monster at 500 of 1000 HP whose skill entry has `DamageMultiplier` 150 with `opponentHitPointsShareAboveOwn` true, and a character at 600 of 1000 HP
- **WHEN** the monster's skill hits the character
- **THEN** the multiplier applies to that hit

#### Scenario: A monster's hit reads the combatant it is aimed at

- **GIVEN** a monster at 500 of 1000 HP whose skill entry has `DamageMultiplier` 150 with `opponentHitPointsShareAboveOwn` true, a hero at 300 of 1000 HP and a pet on the field at 1000 of 1000 HP

##### Example: the monster's target of the round

| Target | The multiplier |
| --- | --- |
| the pet | applies |
| the hero | does not apply |

- **WHEN** the monster's skill hits the target of a row
- **THEN** the multiplier is as the row says

#### Scenario: A pet's skill compares the pet with the monster

- **GIVEN** a pet at 300 of 1000 HP whose skill entry has `DamageMultiplier` 150 with `opponentHitPointsShareAboveOwn` true, a hero at 900 of 1000 HP and a monster at 490 of 1000 HP
- **WHEN** the pet's skill hits the monster
- **THEN** the multiplier applies to that hit

#### Scenario: Placements that are refused

##### Example: modifiers

| Modifier | Result |
| --- | --- |
| `DamageMultiplier` 125 with `opponentHitPointsShareAboveOwn` false | refused |
| `DamageMultiplier` 125 with `opponentHitPointsShareAboveOwn` true and `chance` 50 | refused |
| `DamageMultiplier` 125 with `opponentHitPointsShareAboveOwn` true and `opponentHitPointsBelow` 30 | refused |
| `IgnoreArmor` 30 with `opponentHitPointsShareAboveOwn` true | refused |
| `DamageMultiplier` 125 with `opponentHitPointsShareAboveOwn` true | loads |

- **WHEN** the content is loaded with the modifier of a row
- **THEN** the result is as the row says

#### Scenario: The strike line names the condition

- **WHEN** the summary is generated for an entry `MagicDamage` 170% `Magic` with `DamageMultiplier` 125 and `opponentHitPointsShareAboveOwn` true
- **THEN** the strike line is `造成 170% 魔法傷害（對手 HP 比例高於自己時傷害 ×1.25）`
