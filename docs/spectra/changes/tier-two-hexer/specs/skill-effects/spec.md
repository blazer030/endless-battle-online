## ADDED Requirements

### Requirement: Damage over time can build up in layers

A `DamageOverTime` effect in the `onHit` list of a strike entry SHALL accept an optional `layers` object with `perApplication` and `maximum`, whole numbers with `perApplication` at least 1 and `maximum` from `perApplication` to 99; with it the effect is a layered damage over time and its `rounds` SHALL be at least 1. A layered damage over time SHALL have no `chance` of its own. A level SHALL have at most one layered damage over time, and a level that has one SHALL have no `DamageOverTime` without `layers`, neither in its effects nor in an `onHit` list.

Each time the effect starts — the first hit of its entry that lands in an activation — it SHALL be rolled once at 100 × (1 − the afflicted combatant's status resistance rate against the caster). When the roll passes, the layers this skill has on that combatant SHALL grow by `perApplication`, to at most `maximum`, and the effect SHALL tick at the start of each of the next `rounds` rounds, counted anew from this application. When the roll fails, the layers and the rounds left SHALL stay as they were. The application roll SHALL be made after the rolls the other effects of the same `onHit` list make when they start (each effect's own `chance`, then `Silence`), and SHALL be made whatever those rolls gave. A passing application SHALL be reported as an `onHit` effect on the opponent that came into force is reported — a skill event with `triggered` true and `opponent` set, without an amount; a resisted application SHALL count as an effect that did not come into force and SHALL by itself record no event.

When the rounds run out, every layer SHALL be removed together, in the countdown step of the round of the last tick. An application that passes later in that same round SHALL start from no layers.

A tick SHALL be settled in the damage-over-time step of the round as any tick of damage over time is: its amount SHALL be the effect's `scaling` amount × the layers, multiplied before any rounding, then multiplied by (1 − the afflicted combatant's status resistance rate), rounded half away from zero and at least 1, as true damage, limited by a `DamageCap` and held by an `Endure` of that combatant. Its skill event SHALL have `lasting` true and SHALL carry the layers in `layers`.

A layered damage over time SHALL NOT keep its skill lasting: the skill SHALL be able to activate again as soon as its cooldown and its other effects allow, also while layers are in force. Layers and rounds left SHALL be kept per skill and per afflicted combatant. A `DamageOverTime` without `layers` SHALL behave as before this requirement.

#### Scenario: Layers build up and the rounds start over

- **GIVEN** a caster whose attack skill's strike entry has an `onHit` `DamageOverTime` of 20 per layer with `rounds` 4 and `layers` of 2 per application and maximum 5, an opponent with status resistance rate 0, and the entry landing in rounds 1, 3 and 5 only

##### Example: the tick at the start of each round

| Round | Layers | Tick |
| --- | --- | --- |
| 2 | 2 | 40 |
| 3 | 2 | 40 |
| 4 | 4 | 80 |
| 5 | 4 | 80 |
| 6 to 9 | 5 | 100 |
| 10 | none | no tick |

- **WHEN** the battle runs through round 10
- **THEN** the lasting skill events carry the layers and the damage of the rows

#### Scenario: A resisted application changes nothing

- **GIVEN** the same skill with 1 layer per application, whose application passes in round 1 and is resisted in round 3, and no later activation
- **WHEN** the battle runs through round 6
- **THEN** the ticks at the start of rounds 2, 3, 4 and 5 each deal 20 with 1 layer, and there is no tick in round 6

#### Scenario: An application in the round of the last tick starts from no layers

- **GIVEN** the same skill with 1 layer per application, whose application passes in round 1, is resisted in round 3 and passes in round 5
- **WHEN** the battle runs through round 10
- **THEN** the ticks at the start of rounds 2, 3, 4 and 5 each deal 20 with 1 layer, the ticks at the start of rounds 6, 7, 8 and 9 each deal 20 with 1 layer, and there is no tick in round 10

#### Scenario: Applications are reported as other on-hit effects are

##### Example: the skill event of the application

| Application | Other effects in the `onHit` list | Skill event with `triggered` true at the hit |
| --- | --- | --- |
| passes | none | one, with `opponent` set and no amount |
| resisted | none | none |
| resisted | a `StatChange` on the opponent that comes into force | one, for the `StatChange` |

- **WHEN** the entry of a row lands
- **THEN** the skill events are as the row says, and the battle log writes no line for the application

#### Scenario: The application is rolled last

- **GIVEN** an `onHit` list with a `Silence` of chance 50 and a layered damage over time, and an opponent with status resistance rate 0
- **WHEN** the entry lands
- **THEN** the silence roll is made first and the application roll second, and the application roll is made whether or not the silence passed

#### Scenario: The skill is not held back by its own poison

- **GIVEN** an attack skill with cooldown 1 whose only effect is a layered damage over time of 4 rounds in `onHit`
- **WHEN** it activates in round 1
- **THEN** it activates again in round 3

#### Scenario: A tick is one amount

##### Example: rounding and resistance

| Per layer | Layers | Status resistance rate | Tick |
| --- | --- | --- | --- |
| 12.5 | 3 | 0% | 38 |
| 20 | 2 | 30% | 28 |
| 20 | 5 | 0%, afflicted combatant with maximum HP 500 and a `DamageCap` 10 | 50 |

- **WHEN** the tick of a row is settled
- **THEN** it deals the damage of the row in one skill event

### Requirement: Strengthening damage over time

An effect of kind `DamageOverTimeBoost` SHALL have `rounds` 0 and at least one of `percent`, a number greater than 0, and `critical` true, and SHALL be allowed only in a level without conditions. While its holder has it in force, every tick of damage over time dealt by the holder's own skills, layered or not, SHALL be changed: with `percent` the tick SHALL be multiplied by 1 + (the sum of the `percent` of all such effects of the holder ÷ 100); with `critical` the tick SHALL be rolled once for a critical, with the chance and the critical damage percent that a hit of the holder judged as magic uses against the afflicted combatant, and a critical tick SHALL be multiplied by that critical damage percent ÷ 100. These factors SHALL be applied before the status resistance rate and before the rounding of the tick. For a layered damage over time the amount they multiply SHALL be the unrounded amount × layers; for a damage over time without `layers` it SHALL be the scaled amount as it was rounded before this requirement, so that a tick without any boost is unchanged. The critical roll SHALL be made when the tick is settled, one roll per tick, and only for a holder that has `critical`. Nothing else SHALL make a tick critical: an `AlwaysCritical` adjustment, a guaranteed critical after an evasion and any other effect that makes a hit critical SHALL NOT apply to a tick. A critical tick SHALL carry `critical` true in its skill event.

A critical tick SHALL NOT count as a hit or as a critical hit: it SHALL start no `Execute`, no on-hit effect, layer, extension or follow-up. The effect SHALL stay in force while its holder is silenced. It SHALL NOT change the ticks of another combatant's skills: a hero's boost SHALL NOT change the pet's damage over time, nor the pet's the hero's. A battle in which no combatant has the effect SHALL consume the same random numbers as before this requirement.

#### Scenario: Ticks are raised and can be critical

- **GIVEN** a holder whose tick would deal 100 without the effect

##### Example: the tick with the effect

| Effects of the holder | Critical roll | Status resistance rate | Tick |
| --- | --- | --- | --- |
| `percent` 15 | — | 0% | 115 |
| `percent` 15 in one skill and `percent` 10 in another | — | 0% | 125 |
| `critical` true, magic critical damage 150 | passes | 0% | 150 |
| `critical` true, magic critical damage 150 | fails | 0% | 100 |
| `percent` 15 and `critical` true, magic critical damage 150 | passes | 0% | 173 |
| `percent` 15 and `critical` true, magic critical damage 150 | passes | 30% | 121 |

- **WHEN** the tick of a row is settled
- **THEN** it deals the damage of the row, and its skill event carries `critical` true only in the rows whose roll passes

#### Scenario: Rounding with and without layers

##### Example: `percent` 15, status resistance rate 0

| Damage over time | Scaled amount | Tick |
| --- | --- | --- |
| without `layers` | 12.6, rounded to 13 before the boost | 15 |
| layered, 1 layer | 12.6 per layer, not rounded before the boost | 14 |
| layered, 3 layers | 12.6 per layer | 43 |

- **WHEN** the tick of a row is settled
- **THEN** it deals the damage of the row

#### Scenario: A guaranteed critical does not reach a tick

- **GIVEN** a holder with a `DamageOverTimeBoost` with `critical` true and a magic critical chance of 0 against the opponent, who in the same round has a guaranteed critical after an evasion
- **WHEN** a tick of the holder's damage over time is settled
- **THEN** the tick is not a critical, and the holder's hits of that round are critical exactly as they would be without the tick

#### Scenario: A critical tick executes nothing

- **GIVEN** a holder with a `DamageOverTimeBoost` with `critical` true and an always-on `Execute` with `opponentHitPointsBelow` 15
- **WHEN** a critical tick leaves the opponent at 100 of 1000 HP
- **THEN** the opponent stays at 100 HP and no skill event with `triggerKind` `Executed` is recorded

#### Scenario: Plain damage over time is strengthened too

- **GIVEN** a holder with `percent` 15 whose support skill has a `DamageOverTime` without `layers` of 100
- **WHEN** a tick is settled against an opponent with status resistance rate 0
- **THEN** it deals 115

### Requirement: Changing the activation chance of skills

A `StatChange` effect SHALL accept the stat `SkillActivationChance` on either target, with `percent` only. While such effects are in force on a combatant, the chance of every `Chance` condition of that combatant's skills — a monster's activation rate and a weapon skill's rate included — SHALL be the condition's percent × (1 + percent ÷ 100), with percents of one skill added together and those of different skills multiplied, and the result kept between 0 and 100. The condition SHALL still be rolled, with a roll from 1 to 100 passing when it is at most the changed chance. The change SHALL apply from the moment the effect comes into force, also to skills rolled later in the same round. An effect's own `chance`, the chance of a `Stun` or a `Silence`, and skills without a `Chance` condition SHALL NOT be changed. A change on the caster itself SHALL be a `StatChange` on the caster like any other: a positive one in a lasting support skill SHALL be amplified by `BuffAmplify`. A change on the opponent SHALL NOT be allowed in a level without conditions.

#### Scenario: The chance is scaled

##### Example: the rolls that pass

| `Chance` condition | Changes in force | Passing rolls |
| --- | --- | --- |
| 100 | −50 | 1 to 50 |
| 25 | −50 | 1 to 12 |
| 100 | −50 from one skill and −50 from another | 1 to 25 |
| 100 | −30 and −20 in the same skill | 1 to 50 |
| 60 | +100 on the caster itself | 1 to 100 |
| 40 | −100 | none |

- **WHEN** a skill with the condition of a row is rolled
- **THEN** it activates only on the rolls of the row

#### Scenario: A raise on the caster is amplified like any buff

- **GIVEN** a caster with `BuffAmplify` 10 and one lasting support skill whose only effect is a `SkillActivationChance` change of +20 percent on the caster, and another skill of the caster with `Chance` 50
- **WHEN** the other skill is rolled while the support skill lasts
- **THEN** the change counts as +22 percent and the skill activates on a roll of 1 to 61 only

#### Scenario: Always-on skills and effect chances are untouched

- **GIVEN** a combatant under a `SkillActivationChance` change of −50 with an always-on skill and an active skill whose `Stun` has chance 40
- **WHEN** the battle is fought
- **THEN** the always-on skill is in force as usual and the stun is rolled at 40 × (1 − the opponent's status resistance rate)

### Requirement: The hexer parts work for both sides

Layered damage over time, `DamageOverTimeBoost` and the stat `SkillActivationChance` SHALL work the same for a player, a pet and a monster. A monster's layered damage over time SHALL fall on its target of the round at the moment of the application (capability `pet-combat`): the hero and the pet SHALL each carry their own layers and rounds left of the same skill, and an application on one SHALL NOT change the other's. When the pet falls, the layers on it and the layers its own skills put on the monster SHALL be removed at once. A `SkillActivationChance` change a monster puts on the opponent SHALL change the skills of the afflicted combatant only.

#### Scenario: A monster's poison is kept per target

- **GIVEN** a monster whose skill applies 1 layer of 20 with `rounds` 4, whose application lands on the hero in round 1 and on the pet in round 3, both with status resistance rate 0
- **WHEN** round 4 begins
- **THEN** the hero takes a tick of 20 with 1 layer, the pet takes a tick of 20 with 1 layer, and the hero's tick in round 5 is its last

#### Scenario: The pet falling clears its layers

- **GIVEN** a pet carrying 2 layers of a monster's skill, and 3 layers of the pet's own skill on the monster
- **WHEN** the pet's HP reaches 0
- **THEN** from the next round on there is no tick of either, and the hero's layers on the monster keep ticking

#### Scenario: A monster strengthens its damage over time

- **GIVEN** a monster with an always-on `DamageOverTimeBoost` with `percent` 50 whose damage over time would deal 20 to the player
- **WHEN** a tick is settled against a player with status resistance rate 0
- **THEN** it deals 30

#### Scenario: A monster lowers the player's skill chance

- **GIVEN** a monster's `SkillActivationChance` change of −50 in force on the hero, a hero's skill with `Chance` 100 and a pet's skill with `Chance` 100
- **WHEN** both skills are rolled
- **THEN** the hero's skill activates on a roll of 1 to 50 only and the pet's on every roll

### Requirement: Effect text describes the hexer parts

The generated effect text SHALL describe the new parts with these sentences, in the format the other parts use; a `DamageOverTime` without `layers` SHALL keep its sentence.

#### Scenario: Sentences

##### Example: wording

| Part | Text |
| --- | --- |
| `onHit` `DamageOverTime` of `MagicDamage` × 0.1, `rounds` 4, `layers` 1 per application and maximum 5, in a level with one strike entry | `命中後 每層每回合造成 魔法傷害×10% 傷害，4 回合（每次 1 層，最多 5 層）` |
| the same with 2 per application and maximum 10 | `命中後 每層每回合造成 魔法傷害×10% 傷害，4 回合（每次 2 層，最多 10 層）` |
| `DamageOverTimeBoost` with `percent` 15 | `持續傷害 +15%` |
| `DamageOverTimeBoost` with `critical` true | `持續傷害可以暴擊` |
| `DamageOverTimeBoost` with `percent` 15 and `critical` true | `持續傷害 +15%、持續傷害可以暴擊` |
| `StatChange` on the opponent's `SkillActivationChance` of −50 percent for 5 rounds | `對手技能發動機率 -50%，5 回合` |
| `StatChange` on the caster's `SkillActivationChance` of +20 percent for 3 rounds | `自己技能發動機率 +20%，3 回合` |

- **WHEN** the text of a level with the part of a row is generated
- **THEN** it contains the text of the row

### Requirement: The hexer parts are refused where they are not supported

Content loading SHALL fail with a `GameContentException` that names the skill and the level for each refused row below, and SHALL accept the accepted rows. Saving a draft in the admin SHALL apply the same rules.

#### Scenario: Load rules

##### Example: parts and results

| Part | Result |
| --- | --- |
| `layers` on a `DamageOverTime` in the effects list of a level | refused |
| `layers` on an effect of another kind | refused |
| `layers` with `perApplication` 0 | refused |
| `layers` with `maximum` below `perApplication` | refused |
| `layers` with `maximum` 100 | refused |
| `layers` without `perApplication` or without `maximum`, or with another key | refused |
| a layered `DamageOverTime` with `rounds` 0 | refused |
| two layered `DamageOverTime` in one level | refused |
| a layered `DamageOverTime` with `chance` | refused |
| a level with a layered `DamageOverTime` in an `onHit` list and a `DamageOverTime` without `layers` in its effects or in an `onHit` list | refused |
| a level with a `ResetCooldown` and an `onHit` layered `DamageOverTime` with `rounds` 2 or more | refused, as any `onHit` effect of 2 or more rounds is |
| an `onHit` `DamageOverTime` with `rounds` 4 and `layers` 1 and 5 | accepted |
| an `onHit` `DamageOverTime` without `layers` | accepted, as before |
| `DamageOverTimeBoost` in a level with conditions | refused |
| `DamageOverTimeBoost` in an `onHit` list | refused |
| `DamageOverTimeBoost` with neither `percent` nor `critical` true | refused |
| `DamageOverTimeBoost` with `percent` 0 or below | refused |
| `DamageOverTimeBoost` with `rounds` other than 0 | refused |
| `DamageOverTimeBoost` with `trigger`, `when`, `openingRounds` or `whileHitPointsBelow` | refused |
| an always-on `DamageOverTimeBoost` with `percent` 15 | accepted |
| an always-on `DamageOverTimeBoost` with `critical` true | accepted |
| `StatChange` of `SkillActivationChance` with `amount` or `scaling` | refused |
| `StatChange` of `SkillActivationChance` with `percent` below −100 | refused |
| a `StatChange` of the opponent's `SkillActivationChance` in a level without conditions | refused |
| `StatChange` of the opponent's `SkillActivationChance` with `percent` −50 and `rounds` 5 | accepted |
| an always-on `StatChange` of the caster's `SkillActivationChance` with `percent` 20 | accepted |

- **WHEN** a skill with the part of a row is loaded
- **THEN** the result is as the row says
