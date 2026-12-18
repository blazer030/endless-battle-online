## ADDED Requirements

### Requirement: A stat change can reach the caster's whole side

A `StatChange` effect SHALL accept the `target` value `OwnSide`. For its caster it SHALL act as a `StatChange` whose target is the caster, in every rule of this capability, the amplifying of buffs included. While it is in force on its caster it SHALL also change the same stat of the caster's companion by the same value, combined with the companion's own changes of that stat as changes from several skills combine. The companion of the hero SHALL be the pet while the pet is on the field, the companion of the pet SHALL be the hero, and a monster SHALL have no companion, so that for a monster `OwnSide` equals the caster.

The rounds of the effect SHALL be counted for the caster only. A pet that enters the field while the effect is in force SHALL be changed from its entry for the rounds that are left. A pet leaving the field SHALL NOT end the effect on the hero. An effect cast by the pet SHALL stop changing the hero when the pet leaves the field. The value the companion receives SHALL be the value in force on the caster, with what the caster's amplifying effects add to it; the companion's own amplifying effects SHALL NOT change it and SHALL NOT count the skill.

Such an effect SHALL have `percent` or `amount` and SHALL NOT have `scaling`. It SHALL be accepted only in a skill whose role is `Support`, in the effect list of a level with conditions and of a level without conditions; a skill whose role is `Attack` SHALL NOT have it anywhere. In a level with conditions a `chance` of its own SHALL be accepted and SHALL be rolled once at the activation, as the chance of any stat change is: on a miss neither the caster nor the companion SHALL be changed during that activation. In a level without conditions it SHALL NOT have a `chance`, as no always-on effect has.

#### Scenario: The pet strikes harder while the hero's effect lasts

- **GIVEN** a hero whose support skill has a `StatChange` of `OwnSide` `PhysicalDamage` +50% for 3 rounds, activated in round 2, and a pet on the field with physical damage 100 to 100

##### Example: the pet's physical damage before armor

| Round | Pet's damage |
| --- | --- |
| 1 | 100 |
| 2 | 150 |
| 4 | 150 |
| 5 | 100 |

- **WHEN** the pet's normal attack lands in the round of a row
- **THEN** its damage before armor is the value of the row

#### Scenario: The caster is changed as by its own effect

- **GIVEN** the same hero with physical damage 200 to 200
- **WHEN** the hero's normal attack lands in round 3
- **THEN** its physical damage before armor is 300

#### Scenario: A pet that enters later gets the rounds that are left

- **GIVEN** the same skill activated in round 2 and a pet that enters the field in round 4
- **WHEN** the pet's normal attacks land in rounds 4 and 5
- **THEN** the damage before armor is 150 in round 4 and 100 in round 5

#### Scenario: The hero keeps the effect when the pet leaves

- **GIVEN** the same skill in force and a pet that falls to 0 HP in round 3
- **WHEN** the hero's normal attack lands in round 4
- **THEN** its physical damage before armor is 300

#### Scenario: A missed chance leaves both unchanged

- **GIVEN** a hero whose support skill has a `StatChange` of `OwnSide` `PhysicalDamage` +50% for 3 rounds with `chance` 30 whose roll fails at the activation, a hero with physical damage 200 to 200 and a pet on the field with physical damage 100 to 100
- **WHEN** each makes a normal attack that lands while the skill lasts
- **THEN** the physical damage before armor is 200 for the hero and 100 for the pet

#### Scenario: The caster's amplifying carries to the companion

- **GIVEN** a hero with an always-on `BuffAmplify` of 10 and the same skill as its only lasting support skill, and a pet with physical damage 100 to 100
- **WHEN** the pet's normal attack lands while the skill lasts
- **THEN** its damage before armor is 155

### Requirement: A restore over rounds can wait for a buff

A `RestoreOverTime` effect in a level without conditions SHALL accept an optional `whileBuffed`; `false` SHALL equal leaving it out. With `whileBuffed` true the effect SHALL restore, in the restore step of a round, only when its holder is buffed, and SHALL otherwise follow the rules of an always-on restore over rounds.

The holder SHALL be buffed in the restore step of a round when, at the end of the round before (that is, at the restore step, before the effects that end in this round are ended), at least one positive effect on the holder was in force. The effects that count SHALL be judged one by one and SHALL be exactly these:

- an effect of one of the holder's own skills with conditions, of either role, that is in force at that moment — within its own `rounds` and any extension, not missed by its own `chance`, and, when it has `whileHitPointsBelow`, with the holder's HP at the restore step below that share — and that is a `StatChange` on the caster or on `OwnSide` with a positive value, a `DamageReduction`, a `RestoreOverTime` or a `Reflect`. An effect that came into force from an `onHit` list or with a `when` SHALL count like any other while it is in force;
- a positive `StatChange` on `OwnSide` cast by the holder's companion that is changing the holder at that moment.

Nothing else SHALL make the holder buffed: not a skill that is still lasting when its counting effects have ended, not the effects on the caster of an attack skill that act for its own strikes only (they are no longer in force once that action is over), not effects of any other kind (`FreeSkillPoints`, `GuaranteedStrike`, `BonusDamage`, `MultiHit`, element effects and the rest), not always-on skills, not effects on the opponent, not negative changes and not elixirs. No holder SHALL be buffed in the restore step of round 1.

#### Scenario: The restore follows the buff

- **GIVEN** a holder with maximum HP 1000 at 500 HP, an always-on `RestoreOverTime` of `HitPoints` with `percentOfMaximum` 1.5, `rounds` 0 and `whileBuffed` true, and a support skill raising the caster's physical damage by 15% for 3 rounds that is activated in round 2

##### Example: the restore step of each round

| Round | Restored | Skill event |
| --- | --- | --- |
| 1 | 0 | none |
| 2 | 0 | none |
| 3 | 15 | `lasting` true, heal 15 |
| 4 | 15 | `lasting` true, heal 15 |
| 5 | 15 | `lasting` true, heal 15 |
| 6 | 0 | none |

- **WHEN** the round of a row starts
- **THEN** the holder is restored the amount of the row and the event is as the row says

#### Scenario: What counts as a buff

- **GIVEN** the same holder, and in the round before one thing of the table was true

##### Example: the state at the end of the round before

| State | Restored |
| --- | --- |
| a lasting support skill with `DamageReduction` 10% | 15 |
| a lasting support skill with `RestoreOverTime` | 15 |
| a lasting support skill with `Reflect` | 15 |
| a lasting support skill with a `StatChange` of `OwnSide` `MagicDamage` +15% | 15 |
| the pet's `StatChange` of `OwnSide` `PhysicalDamage` +10% changing the holder | 15 |
| a lasting support skill that only lowers the opponent's armor | 0 |
| a lasting skill that lowers the caster's hit rating and nothing else | 0 |
| a support skill still lasting for its 5-round weakening of the opponent, whose 2-round raise of the caster's physical damage ended two rounds ago | 0 |
| a lasting support skill whose only raise of the caster's physical damage has `chance` 30 and missed at the activation | 0 |
| an attack skill used in the round before whose level raises the caster's physical damage for that strike (`rounds` 1) | 0 |
| an attack skill whose `onHit` raised the caster's physical damage by 10% for 3 rounds one round ago | 15 |
| a lasting support skill with `FreeSkillPoints` and nothing else | 0 |
| a lasting support skill with `DamageReduction` 10% and `whileHitPointsBelow` 30, the holder at 500 of 1000 HP | 0 |
| an always-on `StatChange` of the caster's physical damage +10% | 0 |
| an elixir raising strength | 0 |

- **WHEN** the round starts
- **THEN** the holder is restored the amount of the row

#### Scenario: Buff amplifying leaves it alone

- **GIVEN** the same holder with an always-on `BuffAmplify` of 10 and one lasting support skill
- **WHEN** the round starts
- **THEN** the holder is restored 15

### Requirement: A silence can be likelier against a healthy opponent

A `Silence` effect SHALL accept an optional `chanceBonus` with `opponentHitPointsAbove` (1 to 99) and `amount` (an integer from 1 to 100, in percentage points). When the silence is rolled and the HP of the side it would silence, times 100, is above `opponentHitPointsAbove` times that side's maximum HP, `amount` SHALL be added to the chance of the effect, to at most 100, before the opponent's status resistance is applied as for any silence. A silence in an `onHit` list SHALL read the HP that side has when the `onHit` effects are resolved: after the damage of the hit that triggers it and after whatever is settled with that hit before them (an execution, the restore of a reflection, a `Rescue` restore of that side). A silence in the effect list of a level SHALL read the HP that side has when the skill is activated, before any damage the same activation does to it (`PercentDamage`).

#### Scenario: The bonus applies above the threshold

- **GIVEN** a strike whose `onHit` holds a `Silence` of chance 27 with `chanceBonus` above 50, amount 15, and an opponent with maximum HP 1000

##### Example: the chance rolled

| Opponent's HP after the hit | Status resistance rate | Chance |
| --- | --- | --- |
| 501 | 0 | 42 |
| 500 | 0 | 27 |
| 501 | 0.5 | 21 |

- **WHEN** the hit lands and leaves the opponent at the HP of a row
- **THEN** the silence is rolled with the chance of the row

#### Scenario: The hit's own damage counts

- **GIVEN** the same strike and an opponent at 600 of 1000 HP with status resistance rate 0
- **WHEN** the hit lands for 150
- **THEN** the silence is rolled with chance 27

#### Scenario: A rescue settled with the hit counts

- **GIVEN** the same strike and an opponent with maximum HP 1000 at 300 HP, status resistance rate 0 and an always-on `Rescue` with `hitPointsBelow` 25, `percentOfMaximumHitPoints` 40 and `uses` 1
- **WHEN** the hit lands for 100, leaving the opponent at 200 HP, and the opponent is restored to 600 HP
- **THEN** the silence is rolled with chance 42

#### Scenario: A silence of the effect list reads the HP at the activation

- **GIVEN** a support skill with conditions whose effect list holds a `PercentDamage` of 20 and a `Silence` of chance 27 with `chanceBonus` above 50, amount 15, and an opponent at 600 of 1000 HP with status resistance rate 0
- **WHEN** the skill is activated
- **THEN** the silence is rolled with chance 42

#### Scenario: The chance stops at 100

- **GIVEN** a `Silence` of chance 90 with `chanceBonus` above 50, amount 15, and an opponent at full HP with status resistance rate 0
- **WHEN** the silence is rolled
- **THEN** the opponent is silenced

### Requirement: Amplifying a support skill when it is cast

An effect of kind `CastAmplify` SHALL have `chance` (an integer from 1 to 100) and `percent` (a number greater than 0), and SHALL be allowed only in a level without conditions, with `rounds` 0; the rule that an always-on effect has no chance SHALL NOT apply to this `chance`. When its holder activates a skill that has role `Support` and has conditions, whatever the timing of that skill, and the effect list of that level has at least one value named below on an effect without `when`, the `chance` SHALL be rolled once. The roll SHALL be the last roll of that activation: after the conditions have passed, the costs are paid, the effects' own chances are rolled and the silences are rolled. Values in an `onHit` list or on an effect with `when` SHALL NOT make an activation eligible. The roll SHALL be made whether or not the eligible effects missed their own chance. On success these values of that activation SHALL be multiplied by 1 + `percent` ÷ 100 for as long as that activation lasts: the `percent`, `amount` or scaled value of a `StatChange` on the caster or on `OwnSide` when it is positive; the `percent` of a `DamageReduction`; and the amount of each restore of a `RestoreOverTime`, before rounding. Rounds, chances, effects on the opponent, negative changes and restores given at the activation SHALL NOT be changed. The multiplier SHALL combine with the multiplier of `BuffAmplify` by multiplication. The multiplier SHALL apply to every such value of that activation, the same values `BuffAmplify` changes. When the holder has several `CastAmplify` effects each SHALL be rolled, in slot order and then in the order of the effect list, and the `percent` of those that succeed SHALL be added.

On success a skill event of the skill that holds the `CastAmplify` SHALL be recorded right after the skill event of the activation, before any event the damage of that activation sets off (the opponent's `Rescued` restore), with `triggered` true and `triggerKind` `Amplified`, at the same time, with no cost and taking no battle time; when several succeed, one event SHALL be recorded for each skill that holds a successful one, in slot order. Without success nothing SHALL be recorded. An activation without any of the values named above SHALL NOT be rolled for.

#### Scenario: The values of that cast are doubled

- **GIVEN** a holder with an always-on `CastAmplify` of chance 100 and percent 100

##### Example: support skills activated by the holder

| Skill level | In force |
| --- | --- |
| caster's physical damage +20% for 3 rounds | +40% for 3 rounds |
| `OwnSide` magic damage +15% for 3 rounds | +30% for the caster and its companion, 3 rounds |
| `DamageReduction` 10% for 2 rounds | 20% for 2 rounds |
| `RestoreOverTime` of `Spirit` × 0.30 for 3 rounds, spirit 100 | 60 each round, 3 rounds |
| caster's physical damage +20% and caster's physical armor −10% | +40% and −10% |
| caster's physical damage +20% and a `Silence` of chance 30 | +40%, and the silence is rolled with chance 30 |

- **WHEN** the skill of a row is activated
- **THEN** the values in force are those of the row, and a skill event with `triggerKind` `Amplified` follows the skill event of the activation

#### Scenario: A failed roll changes nothing

- **GIVEN** a holder with an always-on `CastAmplify` of chance 25 and percent 100, and a roll that fails
- **WHEN** the holder activates a support skill raising its physical damage by 20%
- **THEN** the physical damage is raised by 20% and no skill event with `triggerKind` `Amplified` is recorded

#### Scenario: Only that activation is changed

- **GIVEN** a holder whose roll succeeds for the activation in round 2 of a skill raising its physical damage by 20% for 3 rounds with cooldown 4, and fails for the next activation
- **WHEN** the skill is activated again after its cooldown
- **THEN** the physical damage is raised by 40% in rounds 2 to 4 and by 20% during the second activation

#### Scenario: It multiplies with buff amplifying

- **GIVEN** a holder with an always-on `BuffAmplify` of 10 and a `CastAmplify` whose roll succeeds with percent 100, and one lasting support skill raising its physical damage by 20%
- **WHEN** the value in force is read
- **THEN** it is 44

#### Scenario: Skills it does not roll for

- **GIVEN** a holder with an always-on `CastAmplify` of chance 100

##### Example: activations

| Activation | Rolled |
| --- | --- |
| a support skill with conditions that only silences the opponent | no |
| a support skill with conditions that only restores HP at once | no |
| an attack skill with a `StatChange` on the caster | no |
| an always-on skill | no |
| a support skill with conditions raising the caster's evasion rating | yes |
| a support skill of timing `RoundEnd` with conditions raising the caster's physical damage | yes |
| a support skill of timing `AfterNormalAttackHit` with conditions whose only raise of the caster's physical damage is in an `onHit` list | no |
| a support skill with conditions whose only raise of the caster's physical damage has `chance` 30 and missed | yes |

- **WHEN** the activation of a row happens
- **THEN** a roll is made or not as the row says, and no `Amplified` event is recorded for a row without a roll

#### Scenario: The roll comes last

- **GIVEN** a holder with an always-on `CastAmplify` of chance 25 and a support skill with a `Chance` condition of 80, a `StatChange` on the caster with `chance` 50 and a `Silence` of chance 30
- **WHEN** the skill is activated
- **THEN** the rolls are made in this order: the condition, the stat change's own chance, the silence, the `CastAmplify`

#### Scenario: The opponent's rescue comes after the amplified event

- **GIVEN** a holder with an always-on `CastAmplify` of chance 100 and a support skill with conditions that has a `PercentDamage` of 20 and raises the caster's physical damage by 20%, and an opponent with maximum HP 1000 at 300 HP that has an always-on `Rescue` with `hitPointsBelow` 25, `percentOfMaximumHitPoints` 40 and `uses` 1
- **WHEN** the skill is activated
- **THEN** the events are, in this order and at the same time, the skill event of the activation, the holder's `Amplified` skill event and the opponent's `Rescued` skill event with heal 400

#### Scenario: Two holders of a successful roll

- **GIVEN** a holder with two always-on skills in slots 1 and 2, each with a `CastAmplify` of chance 100 and percent 50
- **WHEN** the holder activates a support skill raising its physical damage by 20%
- **THEN** the physical damage is raised by 40%, and two `Amplified` skill events follow the skill event of the activation, the one of slot 1 first

### Requirement: The bard parts work for both sides

A monster's skill and a pet's skill SHALL follow the same rules for `OwnSide`, `whileBuffed`, `chanceBonus` and `CastAmplify` as a character's skill.

#### Scenario: A monster's own side is itself

- **GIVEN** a monster with physical damage 100 to 100 whose skill has a `StatChange` of `OwnSide` `PhysicalDamage` +50% for 3 rounds
- **WHEN** the skill is in force and the monster's normal attack lands
- **THEN** its physical damage before armor is 150, and neither the character nor the pet is changed

#### Scenario: A pet's effect reaches the hero

- **GIVEN** a pet whose skill has a `StatChange` of `OwnSide` `PhysicalDamage` +50% for 3 rounds in force and a hero with physical damage 200 to 200
- **WHEN** the hero's normal attack lands, and again after the pet has fallen to 0 HP
- **THEN** the hero's physical damage before armor is 300 the first time and 200 the second

#### Scenario: A monster restores while buffed

- **GIVEN** a monster with maximum HP 1000 at 500 HP, an always-on `RestoreOverTime` of `HitPoints` with `percentOfMaximum` 2 and `whileBuffed` true, and a support skill raising its physical damage that was lasting at the end of round 2
- **WHEN** round 3 starts
- **THEN** the monster is restored 20 HP

#### Scenario: A monster silences a healthy character more often

- **GIVEN** a monster's strike whose `onHit` holds a `Silence` of chance 20 with `chanceBonus` above 50, amount 15, and a character left at 800 of 1000 HP by the hit, with status resistance rate 0
- **WHEN** the silence is rolled
- **THEN** it is rolled with chance 35

#### Scenario: A monster's cast is amplified

- **GIVEN** a monster with an always-on `CastAmplify` of chance 100 and percent 100
- **WHEN** it activates a support skill with conditions raising its physical damage by 20%
- **THEN** its physical damage is raised by 40% and a skill event of the monster with `triggerKind` `Amplified` is recorded

### Requirement: Effect text describes the bard parts

The effect text generated for a skill level SHALL describe the parts with the wording of the table, joined to the rest of the text by the existing rules. A `StatChange` on `OwnSide` SHALL be written as one on the caster with `自己與寵物` in place of `自己`; the wording SHALL be the same whoever carries the skill, a monster or a pet included. The text of `chanceBonus` SHALL come in full-width brackets right after the chance of its `Silence`. A `RestoreOverTime` with `whileBuffed` SHALL have the prefix `有增益時 `.

#### Scenario: The parts are written out

##### Example: wording

| Part | Text |
| --- | --- |
| `StatChange` `OwnSide` `PhysicalDamage` +15% for 3 rounds | `自己與寵物物理傷害 +15%，3 回合` |
| always-on `StatChange` `OwnSide` `MagicDamage` +10% | `自己與寵物魔法傷害 +10%` |
| `onHit` `Silence` of chance 27 for 2 rounds with `chanceBonus` above 50, amount 15 | `命中後 封鎖對手技能 機率 27%（對手 HP 高於 50% 時 +15），2 回合` |
| always-on `RestoreOverTime` `HitPoints` with `percentOfMaximum` 1.5 and `whileBuffed` | `有增益時 每回合回復 HP 最大值×1.5%` |
| always-on `RestoreOverTime` `SkillPoints` with `percentOfMaximum` 2 and `whileBuffed` | `有增益時 每回合回復 SP 最大值×2%` |
| `CastAmplify` with chance 25 and percent 100 | `施放輔助技能時 25% 機率，這次的增益效果 +100%` |

- **WHEN** the text is generated for a level with the part of a row
- **THEN** the text contains the text of the row

### Requirement: The bard parts are refused where they are not supported

Loading the content, and checking a draft, SHALL refuse a skill, with a `GameContentException` that names the skill and the level, when any of these holds: a `StatChange` on `OwnSide` has `scaling`, is in a skill whose role is `Attack`, is in an `onHit` list, or has `trigger`, `when`, `whileHitPointsBelow`, `openingRounds` or `extension`, or has `chance` in a level without conditions; the `target` value `OwnSide` is on an effect that is not a `StatChange`; `whileBuffed` is true on an effect that is not a `RestoreOverTime` or in a level with conditions; a `chanceBonus` is on an effect that is not a `Silence`, lacks `opponentHitPointsAbove` or `amount`, has an `opponentHitPointsAbove` under 1 or above 99, or has an `amount` under 1 or above 100; a `CastAmplify` has a `chance` under 1 or above 100, has a `percent` of 0 or less, is in a level with conditions, has `rounds` other than 0, is in an `onHit` list, or has `when`, `trigger`, `whileHitPointsBelow` or `openingRounds`.

#### Scenario: Unsupported placements are refused

- **WHEN** the content is loaded with a skill that breaks one of the rules
- **THEN** loading is refused

##### Example: refused skills

| Skill level contains | Result |
| --- | --- |
| a `StatChange` on `OwnSide` with `scaling` | refused |
| a strike whose `onHit` holds a `StatChange` on `OwnSide` | refused |
| a `StatChange` on `OwnSide` with `trigger` `Evaded` | refused |
| a `StatChange` on `OwnSide` with `whileHitPointsBelow` 30 | refused |
| a `StatChange` on `OwnSide` with `openingRounds` 3 | refused |
| a `StatChange` on `OwnSide` with `extension` | refused |
| a `StatChange` on `OwnSide` with `when` | refused |
| an attack skill whose level holds a `StatChange` on `OwnSide` | refused |
| an always-on `StatChange` on `OwnSide` with `chance` 30 | refused |
| a `DamageReduction` with `target` `OwnSide` | refused |
| a `RestoreOverTime` with `whileBuffed` true in a level with a `Chance` condition | refused |
| a `Restore` with `whileBuffed` true | refused |
| a `Stun` with `chanceBonus` | refused |
| a `Silence` with `chanceBonus` above 0, amount 15 | refused |
| a `Silence` with `chanceBonus` above 100, amount 15 | refused |
| a `Silence` with `chanceBonus` above 50, amount 0 | refused |
| a `Silence` with `chanceBonus` above 50 and no `amount` | refused |
| a `CastAmplify` with chance 0 | refused |
| a `CastAmplify` with chance 101 | refused |
| a `CastAmplify` with percent 0 | refused |
| a `CastAmplify` in a level with a `Chance` condition | refused |
| a `CastAmplify` with `rounds` 2 | refused |
| a strike whose `onHit` holds a `CastAmplify` | refused |
| a `StatChange` on `OwnSide` with `percent` 15 for 3 rounds in a support skill's level with a `Chance` condition | loads |
| an always-on `StatChange` on `OwnSide` with `amount` 10 | loads |
| a `StatChange` on `OwnSide` with `percent` 15 for 3 rounds and `chance` 30 in a support skill's level with a `Chance` condition | loads |
| a strike whose `onHit` holds a `Silence` with `chanceBonus` above 50, amount 15 | loads |
| a level with conditions holding a `Silence` with `chanceBonus` above 50, amount 15 | loads |
| an always-on `RestoreOverTime` with `percentOfMaximum` 1 and `whileBuffed` true | loads |
| an always-on `CastAmplify` with chance 25 and percent 100 | loads |
