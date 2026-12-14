## ADDED Requirements

### Requirement: A damage adjustment can depend on the opponent's HP

A `DamageMultiplier` modifier SHALL accept an optional `opponentHitPointsBelow`, a number from 1 to 99. Such a modifier SHALL apply to a hit only when, just before that hit is resolved, the opposing combatant's HP × 100 is below `opponentHitPointsBelow` × its maximum HP; each hit of an entry with several hits SHALL be judged on its own. When a pet takes the hit for the player, the player's HP SHALL still be the one that is read. The modifier SHALL behave the same in a monster's skill. Content loading SHALL fail with a `GameContentException` that names the skill and the level when `opponentHitPointsBelow` is below 1 or above 99, is on a modifier of another kind, or is on a modifier that also has `chance`. The strike line of the effect summary SHALL write such a modifier as `對手 HP 低於 <value>% 時傷害 ×<percent ÷ 100>`.

#### Scenario: The multiplier counts only below the threshold

- **GIVEN** a caster with physical damage 100 to 100 whose skill has one entry `PhysicalDamage` 200% `Physical` with `DamageMultiplier` 130 and `opponentHitPointsBelow` 30, and the hit lands without a critical

##### Example: damage before armor

| Opponent HP / maximum HP | Damage |
| --- | --- |
| 300 / 1000 | 200 |
| 299 / 1000 | 260 |
| 1000 / 1000 | 200 |

- **WHEN** the skill is activated against the opponent of a row
- **THEN** the hit's damage before armor is the value of the row

#### Scenario: Each hit is judged on its own

- **GIVEN** the same caster with an entry `PhysicalDamage` 100% `Physical` of 2 hits with `DamageMultiplier` 150 and `opponentHitPointsBelow` 50, an opponent with armor 0, maximum HP 1000 and 550 HP, and both hits land without a critical
- **WHEN** the skill is activated
- **THEN** the first hit deals 100 and the second 150

#### Scenario: Placements that are refused

##### Example: modifiers

| Modifier | Result |
| --- | --- |
| `DamageMultiplier` 130 with `opponentHitPointsBelow` 0 | refused |
| `DamageMultiplier` 130 with `opponentHitPointsBelow` 100 | refused |
| `DamageMultiplier` 130 with `opponentHitPointsBelow` 30 and `chance` 50 | refused |
| `IgnoreArmor` 30 with `opponentHitPointsBelow` 30 | refused |
| `DamageMultiplier` 130 with `opponentHitPointsBelow` 30 | loads |

- **WHEN** the content is loaded with the modifier of a row
- **THEN** the result is as the row says

#### Scenario: The strike line names the condition

- **WHEN** the summary is generated for an entry `PhysicalDamage` 210% with `AlwaysCritical` and `DamageMultiplier` 130 with `opponentHitPointsBelow` 30
- **THEN** the strike line is `造成 210% 物理傷害（必定暴擊、對手 HP 低於 30% 時傷害 ×1.3）`
