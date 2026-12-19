## Purpose

The second-tier job 魔導師 (`job-12`): the skills it teaches, its mastery skill and their icons.

## ADDED Requirements

### Requirement: job-12 is 魔導師 and teaches three skills

The job `job-12` of the released content SHALL stay named 魔導師; its tier, parents, growth, damage settings, combat weights, critical damage, bonuses, proficiency costs, level bonuses and requirements SHALL stay as they were. The job–skill relation SHALL pair `job-12` with exactly `skill-741`, `skill-742` and `skill-743`. Its mastery skill SHALL stay `skill-607`. The skills `skill-165`, `skill-171`, `skill-176`, `skill-183`, `skill-340`, `skill-374`, `skill-404` and `skill-474` SHALL stay in the released content unchanged, SHALL stay usable by monsters and weapons that list them, and a character who learned one SHALL keep it and be able to upgrade and equip it.

#### Scenario: The job list shows the new skills

- **WHEN** the player requests the job list with the released content
- **THEN** `job-12` is named 魔導師, requires 術士 at proficiency level 3, and lists the skills 魔法連擊, 魔力盾 and 專注 and the mastery skill 隕星

#### Scenario: Old skills stay learned

- **GIVEN** a character who learned `skill-165` at level 3 and `skill-183` at level 2 before this change
- **WHEN** the character opens the skill overview as 魔導師
- **THEN** `skill-183` is listed among the other learned skills at level 2 and can be upgraded and equipped

#### Scenario: Monsters and weapons keep the old skills

- **WHEN** the released content is loaded
- **THEN** `monster-skills.json` still lists `skill-165`, `skill-171`, `skill-176`, `skill-183`, `skill-340`, `skill-374` and `skill-404`, and the weapons whose `weaponSkill` is `skill-176` or `skill-340` keep it

### Requirement: 魔法連擊

`skill-741` 魔法連擊 SHALL be an active attack skill with timing `BeforeAttack`, 10 levels, the condition `Chance` 100, a `SkillPoints` cost and a strike entry of 4 hits of source `MagicDamage` at the level's percent with damage type `Magic`. From level 5 the level SHALL have a `StatChange` effect on the caster's `MagicCriticalRating` of 25 percent with `rounds` 1, which SHALL count for the hits of this skill only. At level 10 the level SHALL have a second strike entry of 1 hit of source `MagicDamage` at 75 percent with damage type `Magic` and `when` `AllPreviousStrikesCritical`.

#### Scenario: 魔法連擊 by level

##### Example: values

| Level | Money | SP cost | Cooldown | Damage % per hit | Own magic critical rating % | Second entry |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 5000 | 20 | 5 | 50 | — | — |
| 2 | 15000 | 22 | 5 | 53 | — | — |
| 3 | 40000 | 24 | 5 | 56 | — | — |
| 4 | 90000 | 26 | 5 | 58 | — | — |
| 5 | 180000 | 28 | 5 | 61 | +25 | — |
| 6 | 320000 | 30 | 5 | 64 | +25 | — |
| 7 | 520000 | 32 | 4 | 67 | +25 | — |
| 8 | 800000 | 34 | 4 | 69 | +25 | — |
| 9 | 1200000 | 36 | 4 | 72 | +25 | — |
| 10 | 1800000 | 38 | 4 | 75 | +25 | 1 hit of 75% when all four hits are critical |

- **WHEN** the released content is loaded
- **THEN** each level of `skill-741` has the values of its row

#### Scenario: Four hits of magic damage

- **GIVEN** a 魔導師 with magic damage 100 to 100 using `skill-741` at level 1 against a monster with magic armor 0, and no hit is a critical or resisted
- **WHEN** the skill is activated
- **THEN** four attack events of 50 damage each are recorded and no hit roll is made

#### Scenario: The critical rating is raised for this skill only

- **GIVEN** a 魔導師 with magic critical rating 1000 using `skill-741` at level 5
- **WHEN** the skill is activated in round 1 and the 魔導師 makes a normal attack in round 2
- **THEN** each hit of the skill is judged with magic critical rating 1250 and the normal attack with magic critical rating 1000

#### Scenario: Level 10 adds a fifth hit after four criticals

- **GIVEN** a 魔導師 using `skill-741` at level 10

##### Example: hits thrown

| The four hits | Hits thrown in the action |
| --- | --- |
| all four are critical | 5 |
| three are critical, one is not | 4 |
| none is critical | 4 |

- **WHEN** the skill is activated with the outcomes of a row
- **THEN** the action throws the number of hits of the row

### Requirement: 魔力盾

`skill-742` 魔力盾 SHALL be an active support skill with timing `BeforeAttack`, 10 levels, the condition `Chance` 100, a `SkillPoints` cost and an `ArmorSubstitution` effect with `damageType` `Physical`, `armor` `MagicArmor` and `rounds` 4. Levels 1 to 9 SHALL have a `StatChange` effect on the caster's `MagicArmor` of the level's negative percent with `rounds` 4. From level 5 the level SHALL also have a `DamageReduction` of attack kind `Magic` of 10 percent with `rounds` 4. At level 10 the level SHALL also have a `DamageToSkillPoints` effect of 50 percent with `rounds` 4.

#### Scenario: 魔力盾 by level

##### Example: values

| Level | Money | SP cost | Cooldown | Own magic armor % | Magic damage reduction % | Damage taken from SP % |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 5000 | 30 | 8 | −30 | — | — |
| 2 | 15000 | 32 | 8 | −27 | — | — |
| 3 | 40000 | 34 | 8 | −24 | — | — |
| 4 | 90000 | 36 | 8 | −21 | — | — |
| 5 | 180000 | 38 | 6 | −18 | 10 | — |
| 6 | 320000 | 40 | 6 | −14 | 10 | — |
| 7 | 520000 | 42 | 6 | −10 | 10 | — |
| 8 | 800000 | 44 | 6 | −6 | 10 | — |
| 9 | 1200000 | 46 | 6 | −3 | 10 | — |
| 10 | 1800000 | 48 | 6 | — | 10 | 50 |

- **WHEN** the released content is loaded
- **THEN** each level of `skill-742` has the values of its row, and every effect of every level has `rounds` 4

#### Scenario: Physical hits meet the lowered magic armor

- **GIVEN** a 魔導師 with physical armor 0 and magic armor 1000 with `skill-742` at level 1 in force
- **WHEN** a monster's physical hit lands
- **THEN** the hit is reduced as by an armor of 700, no magic resistance check is made, and a magic hit of the monster is reduced by the same armor of 700

#### Scenario: Level 5 reduces magic damage only

- **GIVEN** a 魔導師 with `skill-742` at level 5 in force
- **WHEN** a monster's physical hit and a monster's magic hit land
- **THEN** the magic hit is reduced by 10 percent after armor and the physical hit is not

#### Scenario: Level 10 takes half of the damage from SP

- **GIVEN** a 魔導師 with `skill-742` at level 10 in force

##### Example: a hit of 300 after armor and reduction

| SP before the hit | HP lost | SP lost |
| --- | --- | --- |
| 200 | 150 | 150 |
| 40 | 260 | 40 |
| 0 | 300 | 0 |

- **WHEN** the hit lands on the 魔導師 with the SP of a row
- **THEN** the 魔導師 loses the HP and the SP of the row

#### Scenario: The shield ends after four rounds

- **GIVEN** a 魔導師 who activates `skill-742` at level 1 in round 1
- **WHEN** a monster's physical hit lands in round 5
- **THEN** the hit is reduced by the physical armor of the 魔導師 and the magic armor is no longer lowered

### Requirement: 專注

`skill-743` 專注 SHALL be a passive support skill with timing `BeforeAttack`, 5 levels, no conditions, no costs, cooldown 0 and a `StatChange` effect on the caster's `MagicCriticalRating` of the level's percent with `rounds` 0. At level 5 it SHALL also have a `StatChange` effect on the caster's `MagicCriticalDamage` with `amount` 15 and `rounds` 0.

#### Scenario: 專注 by level

##### Example: values

| Level | Money | Magic critical rating % | Magic critical damage points |
| --- | --- | --- | --- |
| 1 | 5000 | +10 | — |
| 2 | 40000 | +12 | — |
| 3 | 180000 | +14 | — |
| 4 | 520000 | +16 | — |
| 5 | 1200000 | +20 | +15 |

- **WHEN** the released content is loaded
- **THEN** each level of `skill-743` has the values of its row

#### Scenario: The bonus counts from the first round

- **GIVEN** a 魔導師 with magic critical rating 1000 and magic critical damage 150 with `skill-743` equipped

##### Example: values in battle

| Level | Magic critical rating | Magic critical damage |
| --- | --- | --- |
| 1 | 1100 | 150 |
| 5 | 1200 | 165 |

- **WHEN** a battle is fought with the skill at the level of a row
- **THEN** from round 1 on every magic-judged hit of the 魔導師 is judged with the values of the row

### Requirement: 隕星

`skill-607` SHALL be named 隕星 and SHALL be an active attack skill with timing `BeforeAttack`, 1 level, money 0, the condition `Chance` 100, a `SkillPoints` cost of 60, cooldown 10, `strikeDelayRounds` 2, one strike entry of 1 hit of source `MagicDamage` at 400 percent with damage type `Magic`, and one effect: `ShortenCooldown` with `percent` 50 and `when` `AnyStrikeCritical`.

#### Scenario: The meteor falls two rounds later

- **GIVEN** a character with magic damage 100 to 100 and `skill-607` equipped, and a monster with magic armor 0 that survives
- **WHEN** the skill is activated in round 1
- **THEN** the character attacks in round 1 right after the skill event of the activation — an attack that does not count as a normal attack for skills that follow one — and makes a normal attack in round 2, and at the beginning of round 3 a skill event of `skill-607` with `triggerKind` `Delayed` is followed by an attack event of 400 damage when the hit is neither critical nor resisted

#### Scenario: A critical fall halves the cooldown

- **GIVEN** a character with enough SP who activates `skill-607` in round 1, with no other attack skill

##### Example: next activation

| The hit that falls in round 3 | Next round in which `skill-607` activates |
| --- | --- |
| critical | 7 |
| not critical | 12 |

- **WHEN** the battle runs on
- **THEN** the skill activates again in the round of the row

#### Scenario: It works on any job

- **GIVEN** a 戰士 who mastered 魔導師 and has `skill-607` equipped
- **WHEN** a battle is fought
- **THEN** the meteor falls as it does for a 魔導師, with the damage worked out from the magic damage of the 戰士

### Requirement: The four mage skills have icons

The content manifest SHALL have a skill icon for `skill-741`, `skill-742`, `skill-743` and `skill-607`, imported with the skill icon specification of the `content-assets` capability.

#### Scenario: Icons are listed

- **WHEN** `pnpm cli missing skills` is run in `tools/assets` after the import
- **THEN** none of the four skills is reported missing
