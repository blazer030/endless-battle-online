## ADDED Requirements

### Requirement: A skill can wait for low skill points

A condition of kind `SkillPointsBelow` SHALL have `percent`, a whole number from 1 to 100, and no other field. It SHALL hold when the caster's SP at the moment the skill is tried, before the skill's own costs are taken, × 100 is below `percent` × the caster's maximum SP. It SHALL be checked without a roll, together with the other conditions that need no roll and before any `Chance` condition is rolled: when it does not hold, the skill SHALL NOT be activated and no random number SHALL be consumed for it. The condition SHALL work for a player, a monster and a pet alike.

#### Scenario: The skill waits until SP is low

##### Example: `SkillPointsBelow` 50, maximum SP 200

| SP when the skill is tried | Holds |
| --- | --- |
| 200 | no |
| 100 | no |
| 99 | yes |
| 0 | yes |

- **WHEN** a skill with the condition is tried with the SP of a row
- **THEN** the condition holds as the row says

#### Scenario: A failed condition rolls nothing

- **GIVEN** a skill with the conditions `SkillPointsBelow` 50 and `Chance` 50, and a caster at full SP
- **WHEN** the skill is tried
- **THEN** it is not activated and the battle consumes the same random numbers as without the skill

#### Scenario: A combatant without SP never meets it

- **GIVEN** a monster with maximum SP 0 and a skill with `SkillPointsBelow` 50
- **WHEN** the skill is tried
- **THEN** the condition does not hold

### Requirement: Strengthening the next hit

An effect of kind `NextHit` SHALL have at least one of `damagePercent`, a number above 0 and at most 1000, and `alwaysCritical` with the value true, and SHALL have `rounds` 0. It SHALL come into force when its skill is activated and SHALL stay in force until its holder throws its next hit: a hit of the holder's normal attack, or a hit of a strike of the holder's attack skill. It SHALL apply to that one hit and stop with it, whether the hit lands or not. A hit with a physical and a magic part SHALL count as one hit, and both parts SHALL take the effect. Of a skill of several hits only the first hit thrown SHALL take it.

With `damagePercent`, the minimum and maximum of each part of that hit — after the strike entry's percent and its `DamageMultiplier` adjustment — SHALL be multiplied by (1 + `damagePercent` ÷ 100) and rounded half away from zero; `BonusDamage` SHALL NOT be multiplied. With `alwaysCritical`, each part of that hit SHALL be treated as with the strike adjustment `AlwaysCritical`: a part that lands is a critical, not limited by the critical chance cap or the opponent's critical resistance.

An action in which the holder is stunned throws no hit and SHALL leave the effect in force. A follow-up strike, a pet's hit, reflected damage and damage over time SHALL neither take the effect nor stop it. Activating the skill again while its effect is still in force SHALL replace the effect, not add to it. When `NextHit` effects of several skills are in force on one holder, all SHALL apply to the same hit — their `damagePercent` values added together — and all SHALL stop with it. The effect SHALL NOT count as a lasting effect of its skill: the skill SHALL be activated again as soon as its cooldown and conditions allow. An effect still in force when the battle ends SHALL be dropped.

#### Scenario: Only the next hit is stronger

- **GIVEN** a holder with physical damage 100 to 100 whose support skill has a `NextHit` with `damagePercent` 30, activated in the support phase of round 1
- **WHEN** the holder's normal attack lands in rounds 1 and 2 without a critical
- **THEN** the hit is 130 before armor in round 1 and 100 before armor in round 2

#### Scenario: Both parts of a two-sided hit take it

- **GIVEN** a holder with physical damage 100 to 100, magic damage 80 to 80 and a normal attack of both sides, with a `NextHit` of `damagePercent` 30 in force
- **WHEN** the holder's normal attack lands with both parts and without a critical
- **THEN** the physical part is 130 before armor and the magic part is 104 before armor

#### Scenario: What uses the effect up

##### Example: a `NextHit` with `damagePercent` 30 in force

| The holder's next action | The effect afterwards |
| --- | --- |
| a normal attack that lands | stopped; that hit was boosted |
| a normal attack that misses | stopped |
| an attack skill of 3 hits | stopped; only the first hit was boosted |
| the holder is stunned | still in force; the first hit of the action after it is boosted |

- **WHEN** the holder's next action is that of a row
- **THEN** the effect is as the row says

#### Scenario: Other damage does not take it

##### Example: with the effect in force

| Damage | Boosted | Stops the effect |
| --- | --- | --- |
| a follow-up strike after the holder's normal attack | no | no (the normal attack before it did) |
| a hit of the holder's pet | no | no |
| damage reflected by the holder | no | no |
| a tick of the holder's damage over time | no | no |

- **WHEN** the damage of a row happens
- **THEN** it is as the row says

#### Scenario: A guaranteed critical

- **GIVEN** a holder with physical damage 100 to 100 and physical critical damage 150, with a `NextHit` of `damagePercent` 30 and `alwaysCritical` true in force, and an opponent the holder would never hit critically
- **WHEN** the holder's normal attack lands
- **THEN** the hit is a critical of 195 before armor

#### Scenario: Activating again does not stack

- **GIVEN** a holder who is stunned for two rounds and whose skill with a `NextHit` of `damagePercent` 30 is activated in both rounds
- **WHEN** the holder's normal attack lands in the third round
- **THEN** the hit is boosted by 30 percent, not by 60

### Requirement: Element effects can roll a random element each round

The `element` of an `AttackElement` or `DefenseElement` effect SHALL accept the value `Random`, and such an effect SHALL accept `excludeDisadvantaged`, true or false, false when left out. An effect with `element` `Random` SHALL be allowed only in a level without conditions and SHALL have `rounds` 0.

For every such effect in force, one element SHALL be rolled in each round, the first round included, after the pet step and before the support phase of the round order of the `battle-turn-flow` capability, in the order player, pet on the field, monster, and for one combatant its `AttackElement` effects before its `DefenseElement` effects, each in the combatant's skill order. The rolled element SHALL be the holder's attack element or defense element for the whole of that round, used exactly as the element of a fixed `AttackElement` or `DefenseElement` effect is.

The candidates SHALL be the six elements 1 to 6. With `excludeDisadvantaged` true, one element SHALL be left out when the opponent has an element: for an `AttackElement`, the element whose multiplier attacking the opponent's element is the disadvantage multiplier; for a `DefenseElement`, the element against which the opponent's element has the advantage multiplier. The opponent SHALL be the monster for a player and a pet, and the monster's target of the round for the monster. The opponent's element SHALL be the element it entered the battle with — the element of its definition for a monster, none for a player — and SHALL NOT be an element given by a skill effect. When the opponent has no element, no candidate SHALL be left out. The roll SHALL pick one candidate with equal chance from the battle's random source: with the candidates in ascending order of element number, a roll of k from 1 to the number of candidates picks the k-th.

A battle in which no such effect is in force SHALL consume the same random numbers and record the same events as before this capability had the value. No event SHALL be recorded for a roll. When a fixed-element effect and a `Random` effect of the same kind are in force on one combatant, the precedence SHALL be that of two fixed-element effects.

#### Scenario: The defense element changes every round

- **GIVEN** a holder of an always-on `DefenseElement` with `element` `Random`, a monster of element 2 (水), and a random source whose element rolls are 3 in round 1 and 1 in round 2
- **WHEN** the monster's hit lands in both rounds
- **THEN** the attack event of round 1 has `elementMultiplier` 1.2 and that of round 2 has `elementMultiplier` 0.8

#### Scenario: Leaving out the disadvantaged element

##### Example: the opponent is a monster of element 2 (水)

| Effect | Candidates | Never rolled |
| --- | --- | --- |
| `DefenseElement` `Random` | 1, 2, 3, 4, 5, 6 | — |
| `DefenseElement` `Random`, `excludeDisadvantaged` | 1, 2, 4, 5, 6 | 3 (火), which 水 beats |
| `AttackElement` `Random` | 1, 2, 3, 4, 5, 6 | — |
| `AttackElement` `Random`, `excludeDisadvantaged` | 1, 2, 4, 5, 6 | 3 (火), which is weak against 水 |

- **WHEN** the effect of a row is rolled
- **THEN** the candidates are those of the row, and a roll of 3 among five candidates picks element 4

#### Scenario: An opponent without an element

- **GIVEN** a monster with an always-on `AttackElement` `Random` with `excludeDisadvantaged` true, fighting a player with no element effect
- **WHEN** the element is rolled
- **THEN** there are six candidates, and every hit of the monster has `elementMultiplier` 1

#### Scenario: Battles without the effect are unchanged

- **GIVEN** a scripted random source and two sides whose skills have no `Random` element effect
- **WHEN** the battle runs
- **THEN** its events and the random numbers it consumes are the same as before this change

#### Scenario: One roll a round for each effect

- **GIVEN** a player with an always-on `AttackElement` `Random` and an always-on `DefenseElement` `Random`
- **WHEN** a round begins
- **THEN** two element rolls are made after the pet step and before the support phase, the attack element first

### Requirement: The elemental swordsman parts work for both sides

The condition `SkillPointsBelow`, the effect `NextHit` and the `Random` value of `AttackElement` and `DefenseElement` SHALL work for a monster and for a pet as they do for a player, with the opponent in each rule being the combatant the rules of the `pet-combat` capability give it.

#### Scenario: A monster strengthens its next hit

- **GIVEN** a monster with physical damage 100 to 100 whose support skill has a `NextHit` with `damagePercent` 50
- **WHEN** the skill is activated and the monster's normal attack lands without a critical
- **THEN** the hit is 150 before armor

#### Scenario: A monster rolls its defense element against a player's fixed attack element

- **GIVEN** a monster of element 2 (水) with an always-on `DefenseElement` `Random`, a player with an `AttackElement` of element 1 (地) in force, and an element roll of 6
- **WHEN** the player's hit lands
- **THEN** the attack event has `elementMultiplier` 0.8

#### Scenario: A monster waits for low SP

- **GIVEN** a monster with maximum SP 100 and a support skill with `SkillPointsBelow` 30
- **WHEN** the monster has 30 SP in one round and 29 SP in the next
- **THEN** the skill is activated only in the second of the two rounds

#### Scenario: A pet's next hit

- **GIVEN** a pet on the field whose support skill has a `NextHit` with `damagePercent` 30, and a player without one
- **WHEN** the pet's skill is activated and the player and then the pet strike
- **THEN** the pet's hit is boosted and the player's hit is not

### Requirement: Effect text describes the elemental swordsman parts

The generated text of a skill level SHALL describe the new parts with these sentences, joined with the other parts as the existing text is.

#### Scenario: Text of each part

##### Example: sentences

| Part | Text |
| --- | --- |
| condition `SkillPointsBelow` 50 | `SP 低於 50%` |
| `NextHit` with `damagePercent` 30 | `下一擊傷害 +30%` |
| `NextHit` with `alwaysCritical` true | `下一擊必定暴擊` |
| `NextHit` with `damagePercent` 30 and `alwaysCritical` true | `下一擊傷害 +30%、必定暴擊` |
| `DefenseElement` `Random` | `每回合隨機換上一種防禦屬性` |
| `DefenseElement` `Random`, `excludeDisadvantaged` | `每回合隨機換上一種防禦屬性（不會是被對手剋制的屬性）` |
| `AttackElement` `Random` | `每回合隨機附上一種攻擊屬性` |
| `AttackElement` `Random`, `excludeDisadvantaged` | `每回合隨機附上一種攻擊屬性（不會是被對手剋制的屬性）` |

- **WHEN** the text of a level with the part of a row is generated
- **THEN** it contains the text of the row

#### Scenario: A fixed element keeps its text

- **WHEN** the text of a level with a `DefenseElement` of element 1 (地) is generated
- **THEN** it reads `防禦屬性轉為地` as before

### Requirement: The elemental swordsman parts are refused where they are not supported

Content loading SHALL fail with a `GameContentException` that names the skill and the level, and saving a skill in the admin SHALL be rejected by the same check, for each case of the table marked refused.

#### Scenario: Load rules

##### Example: cases

| Content | Result |
| --- | --- |
| `SkillPointsBelow` with `percent` 0 | refused |
| `SkillPointsBelow` with `percent` 101 | refused |
| `SkillPointsBelow` with `percent` 100 | accepted |
| `NextHit` with neither `damagePercent` nor `alwaysCritical` | refused |
| `NextHit` with `alwaysCritical` false and no `damagePercent` | refused |
| `NextHit` with `damagePercent` 0 | refused |
| `NextHit` with `damagePercent` 1001 | refused |
| `NextHit` with `rounds` 2 | refused |
| `NextHit` in a level without conditions | refused |
| `NextHit` in a skill of role `Attack` | refused |
| `NextHit` in an `onHit` list | refused |
| `NextHit` with `when`, `trigger`, `whileHitPointsBelow`, `extension` or `openingRounds` | refused |
| `NextHit` with `damagePercent` 30 in a level with conditions of a `Support` skill | accepted |
| `DefenseElement` with `element` `Random` in a level with conditions | refused |
| `AttackElement` with `element` `Random` and `rounds` 3 | refused |
| `AttackElement` with `element` `Random` in an `onHit` list | refused |
| `DefenseElement` with `element` 地 and `excludeDisadvantaged` true | refused |
| `DefenseElement` with `element` `Random` and `rounds` 0 in a level without conditions | accepted |
| `AttackElement` with `element` `Random`, `excludeDisadvantaged` true and `rounds` 0 in a level without conditions | accepted |
| `DefenseElement` with an `element` that is neither one of the six element names nor `Random` | refused |

- **WHEN** a skill with the content of a row is loaded
- **THEN** the result is as in the row
