## MODIFIED Requirements

### Requirement: 樂手 skills

`skill-707` 祝福之曲 SHALL be an active support skill with timing `BeforeAttack`, the condition `AllyHitPointsBelow` 80, a `SkillPoints` cost, cooldown 7 and one `RestoreOverTime` effect of resource `HitPoints` with `target` `Ally`, scaled by `Spirit`. `skill-708` 迴響 SHALL be a passive support skill with timing `AfterNormalAttackHit`, no conditions, no costs, cooldown 0, no effects and one strike entry of source `NormalAttack` and 1 hit; at level 5 the entry SHALL have the `onHit` effect `Stun` with chance 50 and rounds 1. The values of each level SHALL be those of the tables.

#### Scenario: 祝福之曲 at level 1

- **GIVEN** a 樂手 with spirit 100, 500 of 1000 HP and `skill-707` at level 1 equipped
- **WHEN** the skill is activated in round 2 and the battle lasts to round 6
- **THEN** the 樂手 is restored 30 HP at the start of each of rounds 3, 4 and 5 and nothing at the start of round 6

#### Scenario: 祝福之曲 is not used at high HP

- **WHEN** a 樂手 at 80% HP or more reaches the support phase with `skill-707` ready
- **THEN** the skill is not activated and no SP is spent

#### Scenario: 祝福之曲 restores the pet when the pet is lower

- **GIVEN** a 樂手 with spirit 100 at 1000 of 1000 HP whose pet is on the field at 700 of 1000 HP, with `skill-707` at level 1 equipped
- **WHEN** the skill is activated in round 2 and the battle lasts to round 6
- **THEN** the pet is restored 30 HP at the start of each of rounds 3, 4 and 5 and the 樂手 is restored nothing

#### Scenario: 迴響 at level 1

- **GIVEN** a 樂手 with `skill-708` at level 1 equipped
- **WHEN** the normal attack of the 樂手 lands
- **THEN** one more hit is made as a normal attack at 20% of its damage, with its own hit and critical rolls

##### Example: 祝福之曲 by level

| Level | SP cost | Cooldown | HP restored each round | Rounds |
| --- | --- | --- | --- | --- |
| 1 | 15 | 7 | spirit × 0.30 | 3 |
| 2 | 17 | 7 | spirit × 0.38 | 3 |
| 3 | 19 | 7 | spirit × 0.45 | 3 |
| 4 | 21 | 7 | spirit × 0.53 | 3 |
| 5 | 24 | 7 | spirit × 0.65 | 4 |

##### Example: 迴響 by level

| Level | Percent of the normal attack | On hit |
| --- | --- | --- |
| 1 | 20 | none |
| 2 | 22 | none |
| 3 | 24 | none |
| 4 | 26 | none |
| 5 | 30 | `Stun` chance 50, rounds 1 |
---
