## ADDED Requirements

### Requirement: Strike entries can carry adjustments

An entry of a level's `strikes` list SHALL accept an optional `modifiers` list. Each modifier SHALL have a `kind` and the fields of its kind, and MAY have `chance`, an integer from 1 to 100. An omitted `modifiers` and an empty list SHALL mean the same. Content loading SHALL fail with a `GameContentException` that names the skill and the level when a modifier breaks a rule of the table or of the list below it.

| `kind` | Fields | Allowed values |
| --- | --- | --- |
| `DamageMultiplier` | `percent` | greater than 0, at most 10000, decimals allowed |
| `HitRate` | `amount` | −100 to 100, not 0, decimals allowed |
| `CriticalChance` | `amount` | −100 to 100, not 0, decimals allowed |
| `AlwaysHit` | none | |
| `AlwaysCritical` | none | |
| `IgnoreArmor` | `percent` | 1 to 100, decimals allowed |

- A `kind` SHALL appear at most once in one entry.
- `HitRate` and `AlwaysHit` SHALL NOT be on an entry whose judged side is magic.
- `IgnoreArmor` SHALL NOT be on an entry whose damage type is `True`.
- An unknown `kind`, a missing or out-of-range field, a field of another kind, an unknown key and a `null` element SHALL be rejected.

#### Scenario: Modifiers are loaded in order

- **GIVEN** an entry `PhysicalDamage` 200% `Physical` with `modifiers` `AlwaysCritical` and then `DamageMultiplier` 150 with `chance` 50
- **WHEN** the content is loaded
- **THEN** the entry has those two modifiers in that order, the second with chance 50 and the first with none

#### Scenario: An entry without modifiers

- **WHEN** an entry has no `modifiers` key, or `"modifiers": []`
- **THEN** it loads with no modifiers

#### Scenario: Rejected modifiers

- **WHEN** the content holds an attack skill whose level 2 has the entry in the left column
- **THEN** loading fails and the message names the skill and level 2

##### Example: rejected entries

| Entry | Why |
| --- | --- |
| `modifiers` `[{ "kind": "Pierce" }]` | unknown kind |
| `DamageMultiplier` with `percent` 0 | percent must be greater than 0 |
| `DamageMultiplier` with `percent` 10001 | percent is at most 10000 |
| `DamageMultiplier` without `percent` | the field is required |
| `HitRate` with `amount` 0 | an amount of 0 changes nothing |
| `HitRate` with `amount` 101 | amount is at most 100 |
| `CriticalChance` with `amount` −101 | amount is at least −100 |
| `IgnoreArmor` with `percent` 0 | percent is at least 1 |
| `IgnoreArmor` with `percent` 101 | percent is at most 100 |
| `AlwaysHit` with `amount` 5 | a field of another kind |
| `AlwaysCritical` with `chance` 0 | chance is 1 to 100 |
| `AlwaysCritical` with `chance` 101 | chance is 1 to 100 |
| `AlwaysCritical` twice | a kind appears once |
| source `MagicDamage` with `HitRate` −10 | a magic-judged hit always lands |
| source `Spirit`, `judgedAs` `Magic`, with `AlwaysHit` | a magic-judged hit always lands |
| damage type `True` with `IgnoreArmor` 50 | true damage is not reduced by armor |
| `modifiers` `[null]` | null element |
| `{ "kind": "HitRate", "amont": -10 }` | unknown key |

#### Scenario: Accepted modifiers

##### Example: accepted entries

| Entry | Result |
| --- | --- |
| source `Strength`, `judgedAs` `Physical`, with `HitRate` −100 | loads |
| `DamageMultiplier` 10000, `IgnoreArmor` 100, `CriticalChance` 100, `AlwaysHit`, `AlwaysCritical` with `chance` 100, all on one physical entry | loads |
| source `PhysicalDamage`, damage type `True`, with `AlwaysHit` | loads |


### Requirement: Adjustments change the hits of their entry

Every hit of an entry SHALL be resolved with the modifiers of that entry and SHALL NOT be changed by the modifiers of another entry. Before a hit is resolved, each modifier of its entry that has a `chance` SHALL be rolled once, in list order, and SHALL apply to this hit only when the roll succeeds; a modifier without `chance` SHALL always apply and SHALL draw no random number. The rolls SHALL be drawn before the hit roll. A modifier that applies SHALL act as follows:

- `DamageMultiplier`: the minimum and the maximum of the hit (after the entry's `percent`) SHALL each be multiplied by `percent` ÷ 100 and rounded half away from zero. Bonus damage SHALL NOT be multiplied.
- `HitRate`: `amount` SHALL be added to the percentage points of the hit chance, which SHALL still be clamped to 20–100.
- `CriticalChance`: `amount` SHALL be added to the percentage points of the critical chance, which SHALL still be capped at 75.
- `AlwaysHit`: the hit SHALL land and no hit roll SHALL be drawn.
- `AlwaysCritical`: the hit, when it lands, SHALL be critical whatever the cap and the defender's critical resistance, and no critical roll SHALL be drawn.
- `IgnoreArmor`: when the defender's armor of the kind the damage type is reduced by is greater than 0, it SHALL be multiplied by (1 − `percent` ÷ 100) and rounded half away from zero before armor penetration is subtracted; an armor of 0 or less SHALL be unchanged.

A strike list in which no entry has modifiers SHALL be resolved exactly as before this requirement existed, drawing the same random numbers.

#### Scenario: A damage multiplier scales the range

- **GIVEN** a caster with physical damage 100 to 200 and an entry `PhysicalDamage` 80% with `DamageMultiplier` 150
- **WHEN** a hit is not critical
- **THEN** it is rolled between 120 and 240

#### Scenario: A modifier with a chance is rolled per hit

- **GIVEN** an entry of 2 hits with `DamageMultiplier` 150 and `chance` 50, and rolls where the first chance roll succeeds and the second fails
- **WHEN** the two hits are resolved
- **THEN** the first hit uses the multiplied range and the second the plain range
- **AND** each hit drew its chance roll before its hit roll

#### Scenario: Hit rate points

##### Example: hit chance of a physical-judged hit

| Chance without the modifier | `HitRate` amount | Chance of the hit |
| --- | --- | --- |
| 90 | −10 | 80 |
| 90 | −100 | 20 |
| 95 | 10 | 100 |

#### Scenario: Critical chance points

##### Example: critical chance of a hit

| Chance without the modifier | `CriticalChance` amount | Chance of the hit |
| --- | --- | --- |
| 26.4 | 10 | 36.4 |
| 70 | 10 | 75 |
| 26.4 | −100 | 0 |

#### Scenario: Always hit and always critical draw no roll

- **GIVEN** a physical-judged entry with `AlwaysHit` and `AlwaysCritical`, against a defender the caster would hit 20% of the time
- **WHEN** a hit is resolved
- **THEN** it lands and is critical
- **AND** the random numbers drawn are those of a hit without a hit roll and without a critical roll

#### Scenario: Always critical on a hit that misses

- **GIVEN** a physical-judged entry with `AlwaysCritical` and a hit roll that fails
- **WHEN** the hit is resolved
- **THEN** it misses and deals 0

#### Scenario: Ignoring armor

##### Example: the armor the hit is reduced by

| Defender's armor of that kind | `IgnoreArmor` percent | Armor used, before penetration |
| --- | --- | --- |
| 100 | 30 | 70 |
| 100 | 100 | 0 |
| 15 | 50 | 8 |
| 0 | 50 | 0 |
| −50 | 50 | −50 |

#### Scenario: Modifiers stay on their own entry

- **GIVEN** a list of two entries, the first with `AlwaysCritical`, the second without modifiers
- **WHEN** the action is resolved
- **THEN** the hits of the first entry are critical and the hits of the second roll their critical chance as usual

#### Scenario: A list without modifiers is unchanged

- **GIVEN** the strike list `PhysicalDamage` 80% 2 hits then `PhysicalDamage` 200% `True`, with no modifiers, and a fixed sequence of random numbers
- **WHEN** the action is resolved
- **THEN** the attack events and the random numbers drawn are the same as before this requirement existed


### Requirement: Strike entries can carry effects on hit

An entry of a level's `strikes` list SHALL accept an optional `onHit` list of effects. Each element SHALL be an effect of any kind allowed in a level's `effects` except `MultiHit`, written with the same fields, and SHALL NOT have `when`. An omitted `onHit` and an empty list SHALL mean the same. Content loading SHALL apply to each element the checks it applies to an effect of a level, and SHALL fail with a `GameContentException` that names the skill and the level for a `MultiHit`, a `when`, a `null` element or an effect that fails those checks.

The effects of an entry's `onHit` SHALL be triggered once per activation, by the first hit of that entry that lands; later hits of the entry SHALL NOT trigger them again, and an entry of which no hit lands SHALL NOT trigger them. A hit lands when it hits and is not taken by a guarding pet. The trigger SHALL happen right after the attack event of that hit and before any after-hit skill of that hit, also when that hit defeats the defender.

When triggered, each effect SHALL come into force at once: an effect with its own chance SHALL be rolled then, `Silence` SHALL be rolled then, and effects resolved once (`Restore`, `PercentDamage`, `ReduceSkillPoints`) SHALL be resolved then; a `Restore` by percentage of damage SHALL use the damage of the triggering hit. Effects in force SHALL count for the later hits of the same action.

#### Scenario: The first hit breaks armor for the later hits

- **GIVEN** an entry of 3 hits whose `onHit` lowers the opponent's physical armor by 20% for 3 rounds, an opponent with physical armor 100, and all three hits landing
- **WHEN** the action is resolved
- **THEN** the first hit is reduced by armor 100 and the second and third by armor 80

#### Scenario: Only the first landing hit triggers

- **GIVEN** an entry of 3 hits whose `onHit` restores 10 HP, a caster missing 100 HP, the first hit missing and the other two landing
- **WHEN** the action is resolved
- **THEN** the caster is restored 10 HP once, at the time of the second hit

#### Scenario: No hit lands

- **GIVEN** an entry whose `onHit` stuns the opponent, and every hit of the entry missing
- **WHEN** the action is resolved
- **THEN** the stun is not in force

#### Scenario: Each entry triggers its own effects

- **GIVEN** a list of two entries, each with an `onHit`, the hit of the first missing and the hit of the second landing
- **WHEN** the action is resolved
- **THEN** only the effects of the second entry are in force

#### Scenario: A guarded hit does not trigger

- **GIVEN** a monster's entry with an `onHit` and a hit that lands but is taken by the player's pet
- **WHEN** the action is resolved
- **THEN** the effects are not triggered by that hit

#### Scenario: Restore by damage uses the triggering hit

- **GIVEN** an entry whose `onHit` restores HP by 50% of damage, a caster missing 1000 HP, and a first landing hit of 300 damage
- **WHEN** the hit is resolved
- **THEN** the caster is restored 150 HP

#### Scenario: Rejected effects on hit

##### Example: rejected entries

| `onHit` | Why |
| --- | --- |
| `[{ "kind": "MultiHit", "attackKind": "Physical", "hits": 2, "rounds": 1 }]` | not allowed on hit |
| a `StatChange` with `"when": "AnyStrikeHit"` | `when` belongs to a level's effects |
| a `StatChange` with none of `percent`, `amount` and `scaling` | the effect's own check |
| `[null]` | null element |


### Requirement: Level effects can wait for the strikes

An effect in the `effects` list of a level that has strikes SHALL accept an optional `when`: `AnyStrikeHit` or `AllStrikesHit`. An effect without `when` SHALL behave as before this requirement existed. Content loading SHALL fail with a `GameContentException` that names the skill and the level for any other value of `when`, and for a `when` on a level without strikes.

An effect with `when` SHALL NOT be in force during the action that activates its skill: it SHALL NOT be rolled, resolved or counted at activation and SHALL NOT change any hit of that action. After the last hit thrown in that action — also when the action stopped because the defender fell — its condition SHALL be decided: `AnyStrikeHit` holds when at least one hit of the action landed; `AllStrikesHit` holds when every hit of the level's list was thrown and landed. When the condition holds the effect SHALL come into force as an `onHit` effect does when triggered; a `Restore` by percentage of damage SHALL use the sum of the damage of the hits that landed in the action. When it does not hold the effect SHALL do nothing.

#### Scenario: A buff after every hit landed

- **GIVEN** a level with strikes of 2 hits and a `StatChange` on the caster, physical damage +50% for 3 rounds, `when` `AllStrikesHit`

##### Example: outcomes

| Hits | Buff after the action |
| --- | --- |
| both land | in force |
| first lands, second misses | not in force |
| first defeats the defender | not in force |

#### Scenario: Any hit is enough

- **GIVEN** a level with strikes of 3 hits and a `StatChange` on the opponent with `when` `AnyStrikeHit`, the first two hits missing and the third landing
- **WHEN** the action is resolved
- **THEN** the effect is in force after the third hit

#### Scenario: No hit lands

- **GIVEN** a level with strikes of 2 hits and a `StatChange` on the opponent with `when` `AnyStrikeHit`, both hits missing
- **WHEN** the action is resolved
- **THEN** the effect is not in force and its chance is not rolled

#### Scenario: The effect's own chance is rolled after the hits

- **GIVEN** a level with one strike and a `StatChange` on the caster with `chance` 50 and `when` `AnyStrikeHit`, the hit landing and the chance roll succeeding
- **WHEN** the action is resolved
- **THEN** the effect is in force, and its chance roll was drawn after the hit was resolved

#### Scenario: The waiting effect does not count for its own action

- **GIVEN** a level with strikes of 2 hits and a `StatChange` on the caster, physical damage +50%, `when` `AnyStrikeHit`
- **WHEN** the two hits are resolved
- **THEN** both use the caster's damage without the +50%

#### Scenario: Restore by damage uses the whole action

- **GIVEN** a level with strikes of 3 hits and a `Restore` of HP by 10% of damage with `when` `AnyStrikeHit`, a caster missing 1000 HP, and hits of 200, miss and 300
- **WHEN** the action is resolved
- **THEN** the caster is restored 50 HP after the third hit

#### Scenario: Rejected timings

##### Example: rejected levels

| Level | Why |
| --- | --- |
| an effect with `"when": "OnCast"` | unknown value |
| an effect with `"when": "AfterStrikes"` | unknown value |
| a level without strikes with an effect `"when": "AllStrikesHit"` | there are no strikes to wait for |
| a support skill with an effect `"when": "AnyStrikeHit"` | there are no strikes to wait for |


### Requirement: Triggered effects last their rounds

An effect that comes into force from an entry's `onHit` or from a level effect with `when` SHALL last for its `rounds`, counted as for an effect of a support skill activated in the current round (rounds 0 and 1 both last to the end of the current round). It SHALL NOT end when the action ends, even when it acts on the caster, and the load check that limits an attack skill's effects on the caster to rounds 0 or 1 SHALL NOT apply to it. A skill SHALL NOT activate again while it would still be lasting: the rounds a level lasts SHALL be the largest rounds among its `effects` (with or without `when`) and the `onHit` effects of its entries, whether or not they were triggered, and at least 1.

#### Scenario: A buff from an attack skill outlives the action

- **GIVEN** a level with one strike and a `StatChange` on the caster, physical damage +50% for 3 rounds, `when` `AnyStrikeHit`, activated in round 1 by the side that acts first, its hit landing
- **WHEN** the battle goes on
- **THEN** the caster's attacks of rounds 2 and 3 have the +50% and its attack of round 4 does not

#### Scenario: An armor break lasts its rounds

- **GIVEN** an entry whose `onHit` lowers the opponent's physical armor by 20% for 2 rounds, triggered in round 1
- **WHEN** the battle goes on
- **THEN** the opponent's armor is lowered in rounds 1 and 2 and back in round 3

#### Scenario: A lasting attack skill loads

- **WHEN** an attack skill has a level effect on the caster with rounds 3 and `when` `AnyStrikeHit`, and an entry whose `onHit` has a `DamageReduction` with rounds 2
- **THEN** it loads

#### Scenario: Not activated again while lasting

- **GIVEN** an attack skill with cooldown 1 whose entry has an `onHit` effect of 3 rounds, activated in round 1 with every hit missing
- **WHEN** rounds 2 and 3 come
- **THEN** the skill is not activated in rounds 2 and 3 and can be activated in round 4


### Requirement: Triggered effects resolved at once are reported as skill events

When effects that come into force from an `onHit` or from a level effect with `when` restore HP or SP, damage the opponent or reduce the opponent's SP by an amount greater than 0, the battle SHALL record one skill event for that trigger, of the activated skill, at the time of the triggering hit (for `when`, of the last hit thrown) and taking no time of its own, with no costs and with `triggered` true. A trigger whose amounts are all 0 SHALL record no event. The skill event of the game API SHALL carry `triggered`, a boolean that is false for every other skill event.

#### Scenario: A heal on hit is reported

- **GIVEN** an entry whose `onHit` restores 150 HP to a caster missing 1000 HP, triggered by a hit at 12.5 seconds
- **WHEN** the events of the battle are read
- **THEN** after the attack event of that hit there is a skill event of the skill at 12.5 seconds with heal 150, costs 0 and `triggered` true

#### Scenario: Nothing to restore

- **GIVEN** an entry whose `onHit` restores HP to a caster at full HP
- **WHEN** the hit lands
- **THEN** no skill event is recorded for the trigger

#### Scenario: Activation events are not triggered

- **WHEN** a skill is activated
- **THEN** the skill event of its activation has `triggered` false


### Requirement: Effect text describes adjustments and triggered effects

The strike line of the effect summary SHALL write the modifiers of an entry after that entry's phrase, inside full-width parentheses, in list order, joined by `、`: `傷害 ×<percent ÷ 100>`, `命中率 <signed amount>%`, `暴擊率 <signed amount>%`, `必定命中`, `必定暴擊`, `無視 <percent>% 護甲` (`無視護甲` when the percent is 100); a modifier with a chance SHALL be followed by `（機率 <chance>%）`. Numbers SHALL be written without trailing zeros and signed amounts as the summary writes other signed values. An entry without modifiers SHALL be written as before.

The summary SHALL then list, after the strike line and before the level's other effects, one part per `onHit` effect in entry order and list order: the effect's usual text prefixed with `命中後 ` when the list has one entry and with `第 <n> 筆命中後 ` (n counted from 1) when it has more. A level effect with `when` SHALL be written in its usual place as its usual text prefixed with `任一下命中後 ` (`AnyStrikeHit`) or `全部命中後 ` (`AllStrikesHit`).

#### Scenario: Lines with adjustments

##### Example: strike lines

| Strikes | Line |
| --- | --- |
| `PhysicalDamage` 150% with `AlwaysCritical` | `造成 150% 物理傷害（必定暴擊）` |
| `PhysicalDamage` 80% 2 hits with `HitRate` −10 | `造成 2 次 80% 物理傷害（命中率 -10%）` |
| `MagicDamage` 100% with `DamageMultiplier` 150 chance 50 | `造成 100% 魔法傷害（傷害 ×1.5（機率 50%））` |
| `PhysicalDamage` 100% with `IgnoreArmor` 30 and `CriticalChance` 10 | `造成 100% 物理傷害（無視 30% 護甲、暴擊率 +10%）` |
| `PhysicalDamage` 100% with `IgnoreArmor` 100 and `AlwaysHit` | `造成 100% 物理傷害（無視護甲、必定命中）` |
| `PhysicalDamage` 80% 2 hits with `HitRate` −10, then `PhysicalDamage` 200% with `AlwaysCritical` | `造成 2 次 80% 物理傷害（命中率 -10%），再造成 200% 物理傷害（必定暴擊）` |

#### Scenario: Effects on hit and waiting effects

- **GIVEN** a level whose only entry is `PhysicalDamage` 100% with an `onHit` `StatChange` on the opponent, physical armor −20% for 3 rounds, and whose effects are a `StatChange` on the caster, physical damage +50% for 3 rounds with `chance` 50 and `when` `AllStrikesHit`
- **WHEN** the summary is generated
- **THEN** its effect parts are, in order, `造成 100% 物理傷害`, `命中後 對手物理護甲 -20%，3 回合` and `全部命中後 自己物理傷害 +50%（機率 50%），3 回合`, the last two built from the text the summary already writes for those effects

#### Scenario: Effects on hit of several entries

- **GIVEN** a list of two entries where only the second has an `onHit` effect
- **WHEN** the summary is generated
- **THEN** that effect's part begins with `第 2 筆命中後 `
