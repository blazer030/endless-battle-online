## Purpose

The second-tier job 劍士 (`job-10`): its name, the skills it teaches, its mastery skill and their icons.

## ADDED Requirements

### Requirement: job-10 is 劍士 and teaches three skills

The job `job-10` of the released content SHALL be named 劍士; its tier, parent, growth, damage settings, combat weights, bonuses, proficiency costs and requirements SHALL stay as they were. The job–skill relation SHALL pair `job-10` with exactly `skill-711`, `skill-712` and `skill-713`. Its mastery skill SHALL stay `skill-605`. The skills `skill-119`, `skill-126`, `skill-132`, `skill-137` and `skill-414` SHALL stay in the released content unchanged, SHALL stay usable by monsters and weapons that list them, and a character who learned one SHALL keep it and be able to upgrade and equip it.

#### Scenario: The job list shows 劍士

- **WHEN** the player requests the job list with the released content
- **THEN** `job-10` is named 劍士, requires 戰士 at proficiency level 3, and lists the skills 十字斬, 戰吼 and 斬鐵 and the mastery skill 劍意

#### Scenario: Old skills stay learned

- **GIVEN** a character who learned `skill-119` at level 2 before this change
- **WHEN** the character opens the skill overview as 劍士
- **THEN** `skill-119` is listed among the other learned skills at level 2 and can be upgraded and equipped

### Requirement: 十字斬

`skill-711` 十字斬 SHALL be an active attack skill with timing `BeforeAttack`, 10 levels, the condition `Chance` 100, a `SkillPoints` cost, and strikes of source `PhysicalDamage` and damage type `Physical` at the level's percent. Levels 1 to 4 SHALL have one entry of 2 hits. From level 5 the strikes SHALL be two entries of 1 hit each, the first with an `onHit` `StatChange` on the opponent's `PhysicalArmor` of −20 percent for 1 round. Level 10 SHALL add a third entry of 1 hit at 75 percent with `when` `AllPreviousStrikesHit`. An `onHit` effect of an entry SHALL be in force for the hits of the later entries of the same activation.

#### Scenario: 十字斬 by level

##### Example: values

| Level | Money | SP cost | Cooldown | Percent | Entries | First entry on hit | Third entry percent |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 5000 | 12 | 5 | 105 | 2 hits in one entry | — | — |
| 2 | 15000 | 13 | 5 | 110 | 2 hits in one entry | — | — |
| 3 | 40000 | 14 | 5 | 115 | 2 hits in one entry | — | — |
| 4 | 90000 | 15 | 5 | 120 | 2 hits in one entry | — | — |
| 5 | 180000 | 16 | 5 | 125 | two entries of 1 hit | −20%, 1 round | — |
| 6 | 320000 | 17 | 4 | 130 | two entries of 1 hit | −20%, 1 round | — |
| 7 | 520000 | 18 | 4 | 135 | two entries of 1 hit | −20%, 1 round | — |
| 8 | 800000 | 19 | 4 | 140 | two entries of 1 hit | −20%, 1 round | — |
| 9 | 1200000 | 20 | 4 | 145 | two entries of 1 hit | −20%, 1 round | — |
| 10 | 1800000 | 21 | 4 | 150 | two entries of 1 hit | −20%, 1 round | 75 |

- **WHEN** the released content is loaded
- **THEN** each level of `skill-711` has the values of its row

#### Scenario: The first hit lowers the armor for the second

- **GIVEN** a 劍士 with physical damage 100 to 100 using `skill-711` at level 5 against an opponent with physical armor 50, and both hits land without a critical
- **WHEN** the skill is activated
- **THEN** the first hit is reduced by armor 50 and the second by armor 40

#### Scenario: The first hit misses

- **GIVEN** the same skill and opponent, and the first hit misses
- **WHEN** the second hit lands
- **THEN** it is reduced by armor 50

#### Scenario: The third hit needs both

- **GIVEN** `skill-711` at level 10
- **WHEN** both hits land
- **THEN** a third hit of 75% physical damage is thrown in the same action
- **AND** when either of the first two misses, no third hit is thrown and no miss is recorded for it

### Requirement: 戰吼

`skill-712` 戰吼 SHALL be an active support skill with timing `BeforeAttack`, 10 levels, the condition `Chance` 100, a `SkillPoints` cost, cooldown 8, and a `StatChange` on the caster's `PhysicalDamage` by the level's percent for 4 rounds. From level 5 it SHALL also have a `StatChange` on the caster's `HitRating` of +10 percent for 4 rounds. At level 10 both effects SHALL have the `extension` `AttackSkillHit`, 1 round, maximum 2.

#### Scenario: 戰吼 by level

##### Example: values

| Level | Money | SP cost | Cooldown | Physical damage +% | Hit rating +% | Extension |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 5000 | 18 | 8 | 20 | — | — |
| 2 | 15000 | 19 | 8 | 22 | — | — |
| 3 | 40000 | 21 | 8 | 24 | — | — |
| 4 | 90000 | 22 | 8 | 27 | — | — |
| 5 | 180000 | 23 | 8 | 29 | +10 | — |
| 6 | 320000 | 25 | 8 | 31 | +10 | — |
| 7 | 520000 | 26 | 8 | 33 | +10 | — |
| 8 | 800000 | 27 | 8 | 36 | +10 | — |
| 9 | 1200000 | 29 | 8 | 38 | +10 | — |
| 10 | 1800000 | 30 | 8 | 40 | +10 | 1 round per hit, at most 2 |

- **WHEN** the released content is loaded
- **THEN** each level of `skill-712` has the values of its row

#### Scenario: Attack skill hits extend 戰吼

- **GIVEN** a 劍士 with `skill-712` at level 10 in force with 2 rounds left and `skill-711` equipped
- **WHEN** three hits of `skill-711` land in one action
- **THEN** both effects of `skill-712` have 4 rounds left

### Requirement: 斬鐵

`skill-713` 斬鐵 SHALL be a passive support skill with timing `BeforeAttack`, 5 levels, no conditions, no costs, cooldown 0 and an `ArmorIgnore` effect of the level's percent. At level 5 it SHALL have a second `ArmorIgnore` effect of 2 percent with `stacking` on `AttackHit`, maximum 5.

#### Scenario: 斬鐵 by level

##### Example: values

| Level | Money | Armor ignored % | Stacking |
| --- | --- | --- | --- |
| 1 | 5000 | 15 | — |
| 2 | 40000 | 17 | — |
| 3 | 180000 | 19 | — |
| 4 | 520000 | 21 | — |
| 5 | 1200000 | 25 | 2 per layer, at most 5 layers |

- **WHEN** the released content is loaded
- **THEN** each level of `skill-713` has the values of its row

#### Scenario: 斬鐵 at level 5 grows with hits

- **GIVEN** a 劍士 with `skill-713` at level 5 equipped
- **WHEN** the 劍士 lands hits one after another in a battle

##### Example: armor ignored by hit

| Hit landed | Ignored on this hit |
| --- | --- |
| 1st | 25% |
| 2nd | 27% |
| 4th | 31% |
| 6th | 35% |
| 9th | 35% |

- **THEN** each hit ignores the share of its row

### Requirement: 劍意

`skill-605` SHALL be named 劍意 and be a passive support skill with 1 level, money 0, no conditions, no costs, cooldown 0 and one effect: `ReduceCooldown` of role `Attack`, amount 1, with `trigger` `NormalAttackHit`.

#### Scenario: A normal attack shortens 十字斬's cooldown

- **GIVEN** a 劍士 with `skill-605` and `skill-711` equipped, `skill-711` at level 1 with 5 actions of cooldown left after its use
- **WHEN** the 劍士's next two actions are normal attacks, the first landing and the second missing
- **THEN** the cooldown left is 3 after the first (1 for the action, 1 for 劍意) and 2 after the second

#### Scenario: Support skills are not shortened

- **GIVEN** the same 劍士 with `skill-712` on cooldown
- **WHEN** a normal attack lands
- **THEN** the cooldown of `skill-712` goes down only by the action

### Requirement: The four skills have icons

The content manifest SHALL have a skill icon for `skill-711`, `skill-712`, `skill-713` and `skill-605`, imported with the skill icon specification of the `content-assets` capability.

#### Scenario: Icons are listed

- **WHEN** `pnpm cli missing skills` is run in `tools/assets` after the import
- **THEN** none of the four skills is reported missing
