## ADDED Requirements

### Requirement: A skill can wait for low skill points

A condition of kind `SkillPointsBelow` SHALL have `percent`, a whole number from 1 to 100, and no other field. It SHALL hold when the caster's SP at the moment the skill is tried, before the skill's own costs are taken, × 100 is below `percent` × the caster's maximum SP. It SHALL be checked without a roll, together with the other conditions that need no roll and before any `Chance` condition is rolled: when it does not hold, the skill SHALL NOT be activated and no random number SHALL be consumed for it. A level whose only condition is `SkillPointsBelow` SHALL be a level with conditions, not an always-on level. The condition SHALL work for a player, a monster and a pet alike.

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

An effect of kind `NextHit` SHALL have at least one of `damagePercent`, a number above 0 and at most 1000, and `alwaysCritical` with the value true, and SHALL NOT have `rounds`. It SHALL come into force when its skill is activated and SHALL stay in force until its holder throws its next hit: a hit of the holder's normal attack, or a hit of a strike of the holder's attack skill. It SHALL apply to that one hit and stop with it, whether the hit lands or not. A hit with a physical and a magic part SHALL count as one hit, and both parts SHALL take the effect. Of an action of several hits — a skill of several hits, or a normal attack given several hits by a `MultiHit` effect — only the first hit thrown SHALL take it.

With `damagePercent`, the hit's damage SHALL be multiplied by (1 + `damagePercent` ÷ 100). For a normal attack, the minimum and maximum of each part SHALL be multiplied and rounded half away from zero before the roll, and `BonusDamage` SHALL NOT be multiplied. For a hit of a strike entry, the factor SHALL be multiplied together with the entry's `DamageMultiplier` and `DamagePerSkillPointSpent` adjustments and applied where and how those are applied for the entry's source. With `alwaysCritical`, each part of that hit SHALL be treated as with the strike adjustment `AlwaysCritical`: a part that lands is a critical, not limited by the critical chance cap or the opponent's critical resistance.

An action in which the holder is stunned throws no hit and SHALL leave the effect in force. A silence on the holder SHALL NOT stop the effect: the normal attack the silenced holder throws SHALL take it. A follow-up strike, a pet's hit, reflected damage and damage over time SHALL neither take the effect nor stop it. Activating the skill again while its effect is still in force SHALL replace the effect, not add to it. When `NextHit` effects of several skills are in force on one holder, all SHALL apply to the same hit — their `damagePercent` values added together — and all SHALL stop with it. The effect SHALL NOT count as a lasting effect of its skill: the skill SHALL be activated again as soon as its cooldown and conditions allow, a `BuffAmplify` SHALL NOT change the effect, and a skill whose only effects are `NextHit` SHALL NOT be counted among the lasting skills of the `Amplifying buffs` requirement. An effect still in force when the battle ends SHALL be dropped.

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
| a normal attack of 2 hits from a `MultiHit` effect | stopped; the first hit is 130 before armor and the second 100 |
| the holder is stunned | still in force; the first hit of the action after it is boosted |
| the holder is silenced and makes a normal attack | stopped; that hit was boosted |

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

#### Scenario: The boost multiplies with the strike's own adjustments

##### Example: a holder with physical damage 100 to 100, a `NextHit` of `damagePercent` 30 in force, no critical

| The hit | Damage before armor |
| --- | --- |
| a normal attack | 130 |
| a normal attack with a `BonusDamage` of 20 | 150 |
| a strike of 100 percent of the physical damage with `DamageMultiplier` 150 | 195 |
| a strike of 100 percent of the physical damage with `DamagePerSkillPointSpent` 2 after spending 10 SP | 156 |
| a strike of source `NormalAttack` with percent 50 | 65 |

- **WHEN** the hit of a row lands
- **THEN** its damage before armor is that of the row

#### Scenario: A guaranteed critical

- **GIVEN** a holder with physical damage 100 to 100 and physical critical damage 150, with a `NextHit` of `damagePercent` 30 and `alwaysCritical` true in force, and an opponent the holder would never hit critically
- **WHEN** the holder's normal attack lands
- **THEN** the hit is a critical of 195 before armor

#### Scenario: Activating again does not stack

- **GIVEN** a holder who is stunned for two rounds and whose skill with a `NextHit` of `damagePercent` 30 is activated in both rounds
- **WHEN** the holder's normal attack lands in the third round
- **THEN** the hit is boosted by 30 percent, not by 60

#### Scenario: Amplifying buffs leaves it alone

- **GIVEN** a holder with physical damage 100 to 100, an always-on `BuffAmplify` of 50 percent, and one support skill with conditions whose only effect is a `NextHit` with `damagePercent` 30, activated this round
- **WHEN** the holder's normal attack lands without a critical
- **THEN** the hit is 130 before armor, and the number of lasting skills counted by the `BuffAmplify` is 0

### Requirement: Element effects can roll a random element each round

The `element` of an `AttackElement` or `DefenseElement` effect SHALL accept the value `Random`, and an effect with `element` `Random` SHALL accept `excludeDisadvantaged`, true or false, false when left out. An effect with `element` `Random` SHALL be allowed only in a level without conditions of a skill with timing `BeforeAttack`, SHALL have `rounds` 0, and SHALL NOT have `when`, `trigger`, `whileHitPointsBelow`, `extension` or `openingRounds`. An effect with a fixed element SHALL NOT have `excludeDisadvantaged`.

For every such effect of an equipped skill, one element SHALL be rolled in each round, the first round included, after the pet step and before the support phase of the round order of the `battle-turn-flow` capability, in the order player, pet on the field, monster, and for one combatant its `AttackElement` effects before its `DefenseElement` effects, each in the combatant's skill order. A pet that is not on the field at that moment SHALL NOT roll. A silence on the holder SHALL NOT stop the roll or the element, as for any always-on level. The rolled element SHALL be the holder's attack element or defense element from that roll until the effect's next roll (so for the rest of that round and for the steps of the next round that come before its roll), used exactly as the element of a fixed `AttackElement` or `DefenseElement` effect is, and SHALL stay for the round even when the combatant it was rolled against falls during the round.

The candidates SHALL be the six elements 1 to 6. With `excludeDisadvantaged` true, one element SHALL be left out when the opponent has an element: for an `AttackElement`, the element whose multiplier attacking the opponent's element is the disadvantage multiplier; for a `DefenseElement`, the element against which the opponent's element has the advantage multiplier. The opponent SHALL be the monster for a player and a pet, and the monster's target of the round, decided in the pet step, for the monster. The opponent's element SHALL be the element it entered the battle with — the element of its definition for a monster, the element of its species for a pet, none for a player — and SHALL NOT be an element given by a skill effect. When the opponent has no element, no candidate SHALL be left out. The roll SHALL pick one candidate with equal chance from the battle's random source: with the candidates in ascending order of element number, a roll of k from 1 to the number of candidates picks the k-th.

When several `AttackElement` effects, or several `DefenseElement` effects, are in force on one combatant, the one later in the combatant's skill order SHALL give the element, whether it is fixed or `Random`; every `Random` effect SHALL still make its roll. A battle in which no combatant has such an effect SHALL consume the same random numbers and record the same events as before this capability had the value. No event SHALL be recorded for a roll.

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

- **GIVEN** a monster with an always-on `AttackElement` `Random` with `excludeDisadvantaged` true, fighting a player with no element effect and no pet on the field
- **WHEN** the element is rolled
- **THEN** there are six candidates, and every hit of the monster has `elementMultiplier` 1

#### Scenario: The monster's candidates follow its target of the round

##### Example: a monster with an always-on `AttackElement` `Random` with `excludeDisadvantaged` true

| The monster's target of the round | Candidates |
| --- | --- |
| the player | 1, 2, 3, 4, 5, 6 |
| a pet of element 2 (水) | 1, 2, 4, 5, 6 |
| the player, in the round after that pet fell | 1, 2, 3, 4, 5, 6 |

- **WHEN** the monster's element is rolled in a round with the target of a row
- **THEN** the candidates are those of the row

#### Scenario: The rolled element stays when the target falls

- **GIVEN** a monster whose attack element of the round was rolled against a pet, and the pet falls before the monster's follow-up strike of that round
- **WHEN** the follow-up strike lands on the player
- **THEN** the monster attacks with the element rolled for the round

#### Scenario: The later skill gives the element

##### Example: a player with two always-on skills, a monster of element 2 (水)

| Earlier skill | Later skill | Attack element of the round | Element rolls made |
| --- | --- | --- | --- |
| `AttackElement` 地 | `AttackElement` `Random`, rolled 3 | 3 (火) | 1 |
| `AttackElement` `Random`, rolled 3 | `AttackElement` 地 | 1 (地) | 1 |
| `AttackElement` `Random`, rolled 3 | `AttackElement` `Random`, rolled 5 | 5 (風) | 2 |

- **WHEN** the round of a row is resolved
- **THEN** the attack element and the number of rolls are those of the row

#### Scenario: A silenced holder still rolls

- **GIVEN** a silenced holder of an always-on `DefenseElement` `Random`, a monster of element 2 (水) and an element roll of 3
- **WHEN** the monster's hit lands in that round
- **THEN** the attack event has `elementMultiplier` 1.2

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

#### Scenario: A pet rolls against the monster

- **GIVEN** a pet on the field with an always-on `DefenseElement` `Random` with `excludeDisadvantaged` true, and a monster of element 2 (水)
- **WHEN** the pet's element is rolled
- **THEN** the candidates are 1, 2, 4, 5 and 6, and the roll is made after the player's rolls and before the monster's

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
| `SkillPointsBelow` with `percent` 12.5 | refused |
| `SkillPointsBelow` with `percent` 100 | accepted |
| `NextHit` with neither `damagePercent` nor `alwaysCritical` | refused |
| `NextHit` with `alwaysCritical` false and no `damagePercent` | refused |
| `NextHit` with `damagePercent` 0 | refused |
| `NextHit` with `damagePercent` 1001 | refused |
| `NextHit` with `rounds` | refused |
| `NextHit` in a level without conditions | refused |
| `NextHit` in a skill of role `Attack` | refused |
| `NextHit` in an `onHit` list | refused |
| `NextHit` with `when` | refused |
| `NextHit` with `trigger` | refused |
| `NextHit` with `whileHitPointsBelow` | refused |
| `NextHit` with `extension` | refused |
| `NextHit` with `openingRounds` | refused |
| `NextHit` with `chance` | refused |
| `NextHit` with `stacking` | refused |
| `NextHit` with `target` | refused |
| `NextHit` with `damagePercent` 30 in a level with conditions of a `Support` skill | accepted |
| `NextHit` with only `alwaysCritical` true in a level with conditions of a `Support` skill | accepted |
| `DefenseElement` with `element` `Random` in a level with conditions | refused |
| `AttackElement` with `element` `Random` and `rounds` 3 | refused |
| `AttackElement` with `element` `Random` in an `onHit` list | refused |
| `DefenseElement` with `element` `Random` and `when` | refused |
| `DefenseElement` with `element` `Random` and `trigger` | refused |
| `DefenseElement` with `element` `Random` and `whileHitPointsBelow` | refused |
| `DefenseElement` with `element` `Random` and `extension` | refused |
| `DefenseElement` with `element` `Random` and `openingRounds` | refused |
| `AttackElement` with `element` `Random` in a level without conditions of a skill with timing `AfterNormalAttackHit` | refused |
| `DefenseElement` with `element` 地 and `excludeDisadvantaged` true | refused |
| `DefenseElement` with `element` 地 and `excludeDisadvantaged` false | refused |
| `DefenseElement` with an `element` that is neither one of the six element names nor `Random` | refused |
| `DefenseElement` with `element` `Random` and `rounds` 0 in a level without conditions | accepted |
| `AttackElement` with `element` `Random`, `excludeDisadvantaged` true and `rounds` 0 in a level without conditions | accepted |

- **WHEN** a skill with the content of a row is loaded
- **THEN** the result is as in the row

### Requirement: The elemental swordsman parts beside the priest, bard, mage and fighter parts

The parts of this change SHALL meet the parts of the priest, of the bard, of the mage and of the fighter as follows:

- Delayed strikes (capability `skill-strikes`, 「A level's strikes can be delayed」) and `NextHit`: the attack a caster makes in the action that activates a level with `strikeDelayRounds` is a hit thrown in an action, so it SHALL take a `NextHit` in force and stop it. The delayed hits themselves are not thrown in an action: they SHALL neither take a `NextHit` nor stop it, as a follow-up strike does not.
- Delayed strikes and a random element: an element rolled in a round SHALL stay its holder's element until the next roll of that effect, so a delayed hit thrown in step 2 of a round, before that round's roll, SHALL be resolved with the elements both combatants rolled in the round before.
- `countsAsNormalAttack` (capability `skill-strikes`, 「A strike entry can count as a normal attack」): a hit of a flagged entry is a hit of a strike and SHALL take a `NextHit` as any strike hit does — only the first hit thrown in the action; the follow-up hits thrown between the hits of the entry SHALL neither take it nor stop it.
- `stacking` (「Stacking a stat change on attack hits」): the hit that takes a `NextHit` SHALL add a layer when it lands and SHALL drop the layers of a `stacking` with `resetOnMiss` when no part of it lands, as any hit of the caster does; the `NextHit` factor SHALL multiply the damage computed with the layers before that hit.
- Being buffed (「A restore over rounds can wait for a buff」): a `NextHit` in force and an element effect with `element` `Random` are not among the effects that make their holder buffed and SHALL NOT make it so.
- `BuffAmplify` and `CastAmplify`: neither SHALL change the `damagePercent` of a `NextHit`, the `percent` of a `TrueDamageShare` or a rolled element. A support level whose effects are only a `NextHit` and restores given at the activation has none of the values `CastAmplify` rolls for, so no roll SHALL be made for it.
- `Cleanse` (「Removing harmful effects from the caster」): a `NextHit` and a rolled element are effects on their own holder and SHALL NOT be ended by anyone's `Cleanse`.
- `DamageToSkillPoints` (「Taking a share of damage from SP」): the damage of a hit with `TrueDamageShare` is the true share and the rest added together, and the split between the defender's SP and HP SHALL be made on that sum, as on any hit.
- `ArmorSubstitution` (「Taking damage on the other armor」): the rest of a part with `TrueDamageShare` SHALL be reduced with the substituted armor as the whole part would be; the true share passes no armor and SHALL NOT be affected.
- A `Restore` by percentage of damage in an `onHit` list SHALL use the damage of the hit with its true share included (the HP share under `DamageToSkillPoints`), as for any hit.
- `SkillPointsBelow` SHALL read the holder's SP as it stands when the skill is tried, whatever lowered or raised it (a cost, a `Restore`, a `ReduceSkillPoints` of the opponent, the SP share of a `DamageToSkillPoints`).

#### Scenario: A delayed landing leaves the next hit alone

- **GIVEN** a holder with physical damage 100 to 100 who has a `NextHit` of `damagePercent` 30 in force at the beginning of a round, and delayed strikes of one hit of 100 percent of the physical damage due in that round
- **WHEN** the delayed hit lands and then the holder's normal attack lands in its action, both without a critical
- **THEN** the delayed hit is 100 before armor and the normal attack is 130 before armor

#### Scenario: The attack of the action that starts a delayed skill takes it

- **GIVEN** a holder with physical damage 100 to 100 whose `NextHit` of `damagePercent` 30 is activated in the support phase of a round, and who activates an attack skill with `strikeDelayRounds` 2 in the same round
- **WHEN** the attack of that action lands without a critical and the delayed hit of 100 percent of the physical damage lands two rounds later
- **THEN** the attack of the action is 130 before armor and the delayed hit is 100 before armor

#### Scenario: A delayed hit uses the elements of the round before

- **GIVEN** a player with an always-on `AttackElement` `Random` whose element rolls are 1 (地) in round 2 and 3 (火) in round 3, delayed strikes due in round 3, and a monster of element 2 (水)
- **WHEN** the delayed hit lands in step 2 of round 3 and the player's hit of its action lands later in round 3
- **THEN** the attack event of the delayed hit has `elementMultiplier` 1.2 and that of the action's hit has `elementMultiplier` 0.8

#### Scenario: A flagged entry and its follow-ups

- **GIVEN** a holder with physical damage 100 to 100, a `NextHit` of `damagePercent` 30 in force, an attack skill with one entry of 2 hits of 100 percent of the physical damage with `countsAsNormalAttack` true, and a skill of timing `AfterNormalAttackHit` with a strike of source `NormalAttack` at 20 percent
- **WHEN** every hit lands without a critical
- **THEN** the first hit of the entry is 130 before armor, the follow-up hit after it is 20, the second hit of the entry is 100 and the follow-up hit after it is 20

#### Scenario: The boosted hit and the layers

##### Example: an always-on `StatChange` on the caster's `PhysicalDamage` of +5 percent with `stacking` of maximum 10 and `resetOnMiss` true, 2 layers, physical damage 100 to 100 without layers, a `NextHit` of `damagePercent` 30 in force

| The holder's normal attack | Damage before armor | Layers afterwards | The `NextHit` afterwards |
| --- | --- | --- | --- |
| lands without a critical | 143 | 3 | stopped |
| misses | — | 0 | stopped |

- **WHEN** the normal attack of a row is made
- **THEN** the damage, the layers and the effect are those of the row

#### Scenario: Neither part makes the holder buffed or is amplified

- **GIVEN** a holder with physical damage 100 to 100, an always-on `RestoreOverTime` with `whileBuffed` true, an always-on `AttackElement` `Random`, an always-on `CastAmplify` of chance 100 and percent 50, and a support skill with the condition `SkillPointsBelow` 50 whose effects are a `Restore` of 10 percent of the maximum SP and a `NextHit` with `damagePercent` 30
- **WHEN** the support skill is activated, the holder's normal attack lands without a critical, and the restore step of the next round comes
- **THEN** no roll is made for the `CastAmplify` and no event with `triggerKind` `Amplified` is recorded, the hit is 130 before armor, and the `RestoreOverTime` restores nothing

#### Scenario: A true share beside the mage's defenses

##### Example: a strike of 200 physical damage before armor with `TrueDamageShare` 30; the defender's physical armor reduces 140 to 70 and its magic armor reduces 140 to 100

| The defender has | HP lost | SP lost |
| --- | --- | --- |
| nothing else | 130 | 0 |
| a `DamageToSkillPoints` of 50 percent and SP enough | 65 | 65 |
| an `ArmorSubstitution` of `Physical` on `MagicArmor` | 160 | 0 |

- **WHEN** the hit lands on the defender of a row
- **THEN** the defender loses the HP and the SP of the row

## MODIFIED Requirements

### Requirement: Activation conditions are a list

Condition kinds SHALL be `Chance`, `HitPointsBelow`, `HitPointsBelowOpponent`, `StatAbove` and `SkillPointsBelow`. A skill SHALL activate only when all of its conditions hold, and all of its effects SHALL then apply. An effect kind whose catalogue entry has a `chance` value (`StatChange` on either side, `BonusDamage`, `Stun` and `Silence`) SHALL take effect only when its own roll succeeds, and this roll SHALL NOT affect the skill's other effects. `StatChange` and `BonusDamage` SHALL roll once after the skill activates; `Stun` SHALL roll before each of the opponent's actions while it lasts; `Silence` SHALL keep its chance for when monsters use skills. A level with no conditions SHALL be always on: it applies without a roll, and SHALL have no costs, zero effect rounds and zero cooldown. While any effect of an activated skill is still lasting, the skill SHALL NOT activate again, and no condition SHALL be checked or rolled for it. Checks SHALL run in this order: lasting or cooling down, conditions that need no roll, affordability of costs, then `Chance`; a failing check SHALL stop the rest, so no random number is drawn.

#### Scenario: Two conditions must both hold

- **GIVEN** a skill level with conditions `HitPointsBelow` 30 and `Chance` 30
- **WHEN** the player is at 50% HP
- **THEN** the skill does not activate and no random number is drawn for it

##### Example: combined conditions

| Player HP | Roll (1–100) | Activates |
| --------- | ------------ | --------- |
| 50% | not drawn | no |
| 20% | 25 | yes |
| 20% | 31 | no |

#### Scenario: Chance covers all effects

- **GIVEN** 施毒 with condition `Chance` 25 and effects `StatChange` opponent attack −8% and `DamageOverTime` intelligence × 10%
- **WHEN** the roll is 20
- **THEN** both effects apply

#### Scenario: An effect's own chance is rolled after activation

- **GIVEN** 斯巴達 with conditions `StatAbove` strength and `Chance` 40, and effects `StatChange` caster physicalCriticalChance +20 and `Stun` chance 12
- **WHEN** the player's strength is above the monster's, the activation roll is 30 and the stun roll is 50
- **THEN** the critical chance rises by 20 and the monster is not stunned

#### Scenario: A silenced side does not use skills

- **GIVEN** a combatant hit by `Silence` lasting 2 rounds, whose own skill has condition `Chance` 100
- **WHEN** the next two rounds are resolved
- **THEN** that combatant's skill does not activate and no random number is drawn for it, and it activates again in the round after

#### Scenario: A chance on an effect kind without chance support is rejected

- **WHEN** a `MultiHit` effect has a `chance` value
- **THEN** loading fails with a `GameContentException` that names the skill id and level

#### Scenario: No conditions means always on

- **GIVEN** a passive skill whose levels have no conditions
- **WHEN** the player enters a battle with it equipped
- **THEN** its effects apply from the first round without any roll

#### Scenario: A lasting skill does not activate again

- **GIVEN** a skill level with conditions `HitPointsBelow` 50 and `Chance` 100, and an effect lasting 3 rounds
- **WHEN** it activates in round 1 and the player's HP stays below 50% through round 4
- **THEN** it does not activate in rounds 2 and 3, no random number is drawn for it in those rounds, and it activates again in round 4

#### Scenario: A stat condition blocks the skill

- **GIVEN** 劍雨 with conditions `StatAbove` magicAttack and `Chance` 40
- **WHEN** the player's magic attack is 50 and the monster's magic attack is 60
- **THEN** the skill does not activate, no SP is spent, and no random number is drawn for it

#### Scenario: An always-on level cannot have costs

- **WHEN** a skill level lists no conditions and a `SkillPoints` cost of 3
- **THEN** loading fails with a `GameContentException` that names the skill id and level

#### Scenario: A stat change on the caster can have its own chance

- **GIVEN** a skill level with condition `Chance` 100 and the effect `StatChange` caster physicalDamage +50% for 3 rounds with `chance` 50
- **WHEN** the content is loaded
- **THEN** loading succeeds, and in a battle the effect is in force only when its own roll succeeds

