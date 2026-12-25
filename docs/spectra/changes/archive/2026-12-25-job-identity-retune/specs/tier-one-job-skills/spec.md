## MODIFIED Requirements

### Requirement: 樂手 skills

`skill-707` 祝福之曲 SHALL be an active support skill with timing `BeforeAttack`, the condition `AllyHitPointsBelow` 80, a `SkillPoints` cost, cooldown 7 and one `RestoreOverTime` effect of resource `HitPoints` with `target` `Ally`, scaled by `Spirit`. `skill-708` 迴響 SHALL be a passive support skill with timing `AfterNormalAttackHit`, no conditions, no costs, cooldown 0, no effects and one strike entry of source `NormalAttack` and 1 hit; at level 5 the entry SHALL have the `onHit` effect `Stun` with chance 50 and rounds 1. The values of each level SHALL be those of the tables.

#### Scenario: 祝福之曲 at level 1

- **GIVEN** a 樂手 with spirit 100, 500 of 1000 HP and `skill-707` at level 1 equipped
- **WHEN** the skill is activated in round 2 and the battle lasts to round 6
- **THEN** the 樂手 is restored 150 HP at the start of each of rounds 3, 4 and 5 and nothing at the start of round 6

#### Scenario: 祝福之曲 is not used at high HP

- **WHEN** a 樂手 at 80% HP or more reaches the support phase with `skill-707` ready
- **THEN** the skill is not activated and no SP is spent

#### Scenario: 祝福之曲 restores the pet when the pet is lower

- **GIVEN** a 樂手 with spirit 100 at 1000 of 1000 HP whose pet is on the field at 400 of 1000 HP, with `skill-707` at level 1 equipped
- **WHEN** the skill is activated in round 2 and the battle lasts to round 6
- **THEN** the pet is restored 150 HP at the start of each of rounds 3, 4 and 5 and the 樂手 is restored nothing

#### Scenario: 迴響 at level 1

- **GIVEN** a 樂手 with `skill-708` at level 1 equipped
- **WHEN** the normal attack of the 樂手 lands
- **THEN** one more hit is made as a normal attack at 20% of its damage, with its own hit and critical rolls

##### Example: 祝福之曲 by level

| Level | SP cost | Cooldown | HP restored each round | Rounds |
| --- | --- | --- | --- | --- |
| 1 | 15 | 7 | spirit × 1.50 | 3 |
| 2 | 17 | 7 | spirit × 1.75 | 3 |
| 3 | 19 | 7 | spirit × 2.00 | 3 |
| 4 | 21 | 7 | spirit × 2.25 | 3 |
| 5 | 24 | 7 | spirit × 2.50 | 4 |

##### Example: 迴響 by level

| Level | Percent of the normal attack | On hit |
| --- | --- | --- |
| 1 | 20 | none |
| 2 | 22 | none |
| 3 | 24 | none |
| 4 | 26 | none |
| 5 | 30 | `Stun` chance 50, rounds 1 |

### Requirement: Mastery skills of the tier-one jobs

`skill-601` 不屈 SHALL be a passive support skill with no conditions, no costs and one `Endure` effect with `uses` 1. `skill-602` 魔力奔流 SHALL be an active support skill with timing `BeforeAttack`, the condition `Chance` 100, no costs, cooldown 10 and one `FreeSkillPoints` effect of 3 rounds. `skill-603` 先機 SHALL be a passive support skill with no conditions, no costs and one `ActsFirst` effect. `skill-604` SHALL be named 合奏 and SHALL be a passive support skill with no conditions, no costs and one `BuffAmplify` effect of percent 10. None of the four SHALL keep an effect it had before this change.

#### Scenario: 不屈 saves the 戰士 once

- **GIVEN** a character with `skill-601` equipped and 50 HP
- **WHEN** a hit of 300 damage lands on the character, and later in the same battle a hit of 300 damage lands again
- **THEN** the character has 1 HP after the first hit and 0 HP after the second

#### Scenario: 魔力奔流 makes skills free

- **GIVEN** a character with `skill-602` and `skill-701` equipped
- **WHEN** `skill-602` is activated in round 1 and `skill-701` is activated in round 2
- **THEN** activating `skill-701` spends 0 SP

#### Scenario: 先機 acts first

- **WHEN** a character with `skill-603` equipped fights a monster without `ActsFirst`
- **THEN** the character acts first in every round

#### Scenario: 合奏 strengthens 祝福之曲

- **GIVEN** a 樂手 with spirit 100, `skill-604` and `skill-707` at level 1 equipped
- **WHEN** 祝福之曲 is lasting and no other activated support skill is
- **THEN** each round restores 165 HP
