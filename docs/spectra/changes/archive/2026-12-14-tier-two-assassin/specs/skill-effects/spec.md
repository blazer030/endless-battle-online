## MODIFIED Requirements

### Requirement: An effect can start when the caster evades

A `StatChange` effect whose target is the caster, in a level without conditions, SHALL accept an optional `trigger` with the value `Evaded`; a `GuaranteedStrike` effect SHALL always have it. Such an effect SHALL NOT be in force when the battle starts. It SHALL come into force when a hit judged as physical against the caster misses, and SHALL stay in force until the caster's next action has ended; an action in which the caster is stunned SHALL count as that action. Evading again while it is in force SHALL change nothing, and it SHALL come into force again at the next evasion after it has stopped. A hit that a pet takes for the player SHALL NOT count as an evasion.

A `GuaranteedStrike` with `trigger` `Evaded` SHALL be accepted in a level without conditions, and also in a level with conditions of a skill of role `Support` when that level has at least one other effect that lasts 1 round or more. In a level with conditions an evasion SHALL count only while that activation is lasting, that is while another effect of the same activation is still in force; an evasion before the activation or after it has stopped lasting SHALL start nothing. Once the effect has come into force it SHALL stay in force until the caster's next action has ended, also when the activation stops lasting before that action.

Content loading SHALL fail with a `GameContentException` that names the skill and the level for a value of `trigger` that this capability does not define, for `Evaded` on an effect of another kind or target, on a `StatChange` in a level with conditions, on a `GuaranteedStrike` in a level with conditions whose skill is not of role `Support` or that has no other effect lasting 1 round or more, in an `onHit` list, together with `when`, or with `rounds` other than 0.

#### Scenario: The bonus covers the next action only

- **GIVEN** a caster with an always-on `StatChange` of `HitRate` +20 on itself with `trigger` `Evaded`
- **WHEN** the opponent acts first in round 1 and its physical hit misses, the caster acts in round 1 and again in round 2
- **THEN** the caster's hit rate is 20 percentage points higher for its action in round 1 and not for its action in round 2

#### Scenario: Evading after acting carries to the next round

- **GIVEN** the same caster
- **WHEN** the caster acts first in round 1, then the opponent's physical hit misses, and the caster acts in round 2
- **THEN** the caster's hit rate is 20 percentage points higher for its action in round 2

#### Scenario: A hit that lands starts nothing

- **WHEN** every hit against the caster lands
- **THEN** the effect is never in force

#### Scenario: Inside a lasting support skill only evasions during the skill count

- **GIVEN** a caster whose support skill has a `StatChange` on its own `EvasionRating` for 3 rounds and a `GuaranteedStrike` with `trigger` `Evaded`, activated in round 2

##### Example: when the opponent's physical hit misses

| The miss happens | The caster's next action |
| --- | --- |
| in round 1, before the activation | judged as usual |
| in round 3, while the skill is lasting | guaranteed |
| in round 4, the last lasting round, after the caster has acted | guaranteed in round 5, although the skill has stopped lasting |
| in round 5, after the skill has stopped lasting | judged as usual |

- **WHEN** the battle is fought with the miss of a row
- **THEN** the caster's next action is as the row says

## ADDED Requirements

### Requirement: Effects limited to the opening rounds

A `StatChange` effect on either target and a `Stun` effect, in a level without conditions, SHALL accept an optional `openingRounds`, a whole number of at least 1. Such an effect SHALL be in force from the first round of the battle through round `openingRounds`, and SHALL NOT be in force in any later round. Its `rounds` SHALL be 0. A `Stun` with `openingRounds` SHALL be accepted in a level without conditions, and in the rounds it is in force it SHALL be rolled before each of the opponent's actions as a lasting `Stun` is: its chance × (1 − the opponent's status resistance rate). A `Stun` in a level without conditions SHALL have `openingRounds`: loading SHALL refuse one without it, which no skill of the released content has.

#### Scenario: A change on the opponent ends after the opening rounds

- **GIVEN** a caster with an always-on `StatChange` on the opponent's `HitRating` of −15 percent with `openingRounds` 3, and an opponent with hit rating 1000
- **WHEN** a battle of 4 rounds is fought
- **THEN** the opponent's hit rating is 850 in rounds 1, 2 and 3 and 1000 in round 4

#### Scenario: A change on the caster ends after the opening rounds

- **GIVEN** a caster with physical damage 100 to 100 and an always-on `StatChange` on its own `PhysicalDamage` of +20 percent with `openingRounds` 2
- **WHEN** the caster's normal attack lands in rounds 1, 2 and 3 without a critical
- **THEN** the damage before armor is 120 in rounds 1 and 2 and 100 in round 3

#### Scenario: An opening stun is rolled against the resistance

- **GIVEN** a caster with an always-on `Stun` of chance 100 with `openingRounds` 1

##### Example: the opponent's status resistance rate

| Resistance rate | Round 1 | Round 2 |
| --- | --- | --- |
| 0% | the opponent cannot act | no roll, the opponent acts |
| 40% | rolled at 60 percent before the opponent's action | no roll, the opponent acts |

- **WHEN** the battle is fought against the opponent of a row
- **THEN** the stun is rolled as the row says

### Requirement: Guaranteeing the hits of the next action

An effect of kind `GuaranteedStrike` SHALL have both `alwaysHit` and `alwaysCritical` written out as true or false, at least one of them true, `rounds` 0 and the `trigger` `Evaded`. While it is in force, every hit of its holder's action — normal attack, skill strike, and a follow-up strike made in the same action — SHALL be treated as a hit with the strike adjustment `AlwaysHit` when `alwaysHit` is true and with the strike adjustment `AlwaysCritical` when `alwaysCritical` is true: a hit judged as physical always lands, and a critical is not limited by the critical chance cap or the opponent's critical resistance. A pet's hit SHALL NOT be changed.

#### Scenario: The next action cannot miss and is critical

- **GIVEN** a holder of an always-on `GuaranteedStrike` with both values true, and an opponent the holder's physical hits would always miss and never hit critically
- **WHEN** the opponent's physical hit misses the holder and the holder then makes a normal attack, and makes another in the next round
- **THEN** the first normal attack lands as a critical and the second misses

#### Scenario: Only the critical is guaranteed

- **GIVEN** a holder of an always-on `GuaranteedStrike` with `alwaysHit` false and `alwaysCritical` true, and an opponent the holder's physical hits would always miss
- **WHEN** the opponent's physical hit misses the holder and the holder then makes a normal attack
- **THEN** the normal attack misses

#### Scenario: Every strike of the action is covered

- **GIVEN** a holder with the effect in force who activates an attack skill of 2 strikes
- **WHEN** the action is resolved
- **THEN** both strikes land as criticals, and the effect is not in force for the holder's next action

#### Scenario: A stunned action uses it up

- **GIVEN** a holder with the effect in force
- **WHEN** the holder is stunned for its next action and acts in the round after
- **THEN** the action after the stun is judged as usual

### Requirement: Executing a weakened opponent on a critical hit

The effect field `trigger` SHALL accept the value `CriticalHit` on an effect of kind `Execute` in a level without conditions. An `Execute` effect SHALL have `opponentHitPointsBelow`, a number from 1 to 99, and `rounds` 0. After a hit of its holder — a normal attack or a skill strike, follow-up strikes included — has landed as a critical and its damage has been applied, when the defender is still alive and the defender's HP × 100 is below `opponentHitPointsBelow` × its maximum HP, the rest of the defender's HP SHALL be removed. A hit with a physical and a magic part SHALL count as a critical when either part is one.

The removed amount SHALL NOT pass armor, magic resistance or damage reduction, SHALL NOT be limited by a `DamageCap`, SHALL NOT be reflected, and SHALL NOT count as a hit: it starts no on-hit effect, layer, extension or follow-up. An `Endure` of the defender SHALL hold against it as against any damage. A hit whose own damage the defender endured — the hit alone would have left it at 0 HP — SHALL NOT execute: the effects of one hit are settled together, the hit was lethal by itself, and the `Endure` answers it. The execution SHALL be checked before the hit is reflected: a defender left at 0 HP by it SHALL NOT reflect the hit, and a defender that endures SHALL reflect the hit as usual. When the defender is left at 0 HP, the strikes left in the same action SHALL NOT be thrown. A hit that a pet takes for the player, a pet's hit, damage over time and reflected damage SHALL NOT execute. While the holder is silenced the effect SHALL NOT come into force. Each execution SHALL be recorded as a skill event of the skill with `triggered` true and `triggerKind` `Executed`, carrying the HP removed as its damage and the defender's remaining HP.

#### Scenario: The threshold is read after the critical's damage

- **GIVEN** a holder of an always-on `Execute` with `opponentHitPointsBelow` 15 and a defender with maximum HP 1000 and 300 HP

##### Example: the holder's hit

| Hit | Damage after armor | HP after the hit | Result |
| --- | --- | --- | --- |
| critical | 160 | 140 | executed: 140 more HP removed, defender at 0 |
| critical | 150 | 150 | not executed, defender at 150 |
| not critical | 200 | 100 | not executed, defender at 100 |

- **WHEN** the hit of a row lands
- **THEN** the result is as the row says, and only the executed row records a skill event with `triggerKind` `Executed`

#### Scenario: Enduring holds against the execution

- **GIVEN** the same holder, and a defender with maximum HP 1000, 300 HP and an always-on `Endure` with `uses` 1
- **WHEN** the holder's critical hit of 160 after armor lands, and later another critical hit of 1 after armor lands
- **THEN** after the first hit the defender has 1 HP and the `Executed` skill event carries damage 139, and after the second hit the defender is at 0 HP

#### Scenario: A lethal critical that is endured does not execute

- **GIVEN** the same holder, and a defender with maximum HP 1000, 100 HP and an always-on `Endure` with `uses` 1
- **WHEN** the holder's critical hit of 200 after armor lands
- **THEN** the defender has 1 HP, its `Endure` has no use left, and no skill event with `triggerKind` `Executed` is recorded

#### Scenario: A damage cap limits the hit, not the execution

- **GIVEN** the same holder, and a defender with maximum HP 1000 and an always-on `DamageCap` 10

##### Example: the holder's critical hit of 160 after armor

| Defender HP before | Lost to the hit | HP after the hit | Result |
| --- | --- | --- | --- |
| 300 | 100 | 200 | not executed |
| 240 | 100 | 140 | executed: the remaining 140 HP removed |

- **WHEN** the hit lands on the defender of a row
- **THEN** the result is as the row says

#### Scenario: An executed defender does not reflect

- **GIVEN** the same holder, and a defender with maximum HP 1000, 300 HP and a `Reflect` of 100 percent in force
- **WHEN** the holder's critical hit of 160 after armor lands
- **THEN** the defender is at 0 HP and no skill event with `triggerKind` `Reflected` is recorded

#### Scenario: What does not execute

##### Example: sources

| Source | Result |
| --- | --- |
| a critical hit of the holder's pet that leaves the defender at 100 of 1000 HP | not executed |
| a critical hit of the holder that the defender's pet takes | not executed |
| a tick of damage over time that leaves the defender at 100 of 1000 HP | not executed |
| a critical hit of a silenced holder that leaves the defender at 100 of 1000 HP | not executed |

- **WHEN** the source of a row leaves the defender below the threshold
- **THEN** the defender keeps its HP and no `Executed` skill event is recorded

#### Scenario: The rest of the action is not thrown

- **GIVEN** the same holder activating an attack skill of 3 strikes
- **WHEN** the first strike lands as a critical and the defender is executed
- **THEN** the second and third strikes are not thrown and the battle ends as after a lethal hit

### Requirement: The assassin parts work for both sides

`openingRounds`, `GuaranteedStrike` and `Execute` SHALL behave the same for a monster's skill as for a character's.

#### Scenario: A monster's opening effect

- **GIVEN** a monster with an always-on `StatChange` on the opponent's `EvasionRating` of −20 percent with `openingRounds` 2, and a character with evasion rating 500
- **WHEN** a battle of 3 rounds is fought
- **THEN** the character's evasion rating is 400 in rounds 1 and 2 and 500 in round 3

#### Scenario: A monster's guaranteed action

- **GIVEN** a monster with an always-on `GuaranteedStrike` with both values true
- **WHEN** the character's physical hit misses the monster and the monster then acts
- **THEN** every hit of that action of the monster lands as a critical

#### Scenario: A monster executes the character

- **GIVEN** a monster with an always-on `Execute` with `opponentHitPointsBelow` 15, and a character with maximum HP 1000 and 300 HP
- **WHEN** the monster's critical hit of 160 after armor lands on the character
- **THEN** the character is at 0 HP and a skill event of the monster with `triggerKind` `Executed` is recorded

### Requirement: Effect text describes the assassin parts

The effect text generated for a skill level SHALL describe the parts with the wording of the table, joined to the rest of the text by the existing rules. The prefix `開場 <n> 回合 ` SHALL come before the usual text of an effect with `openingRounds`.

#### Scenario: The parts are written out

##### Example: wording

| Part | Text |
| --- | --- |
| `StatChange` opponent `HitRating` −15 percent with `openingRounds` 3 | `開場 3 回合 對手命中 -15%` |
| `Stun` chance 100 with `openingRounds` 1 | `開場 1 回合 對手無法行動 機率 100%` |
| `GuaranteedStrike` with both values true | `迴避後下一次出手 必定命中、必定暴擊` |
| `GuaranteedStrike` with only `alwaysCritical` true | `迴避後下一次出手 必定暴擊` |
| `Execute` with `opponentHitPointsBelow` 15 | `暴擊後對手 HP 低於 15% 時直接擊倒` |

- **WHEN** the text is generated for a level with the part of a row
- **THEN** the text contains the text of the row

### Requirement: The assassin parts are refused where they are not supported

Loading the content, and checking a draft, SHALL refuse a skill when any of these holds: a `Stun` in a level without conditions has no `openingRounds`; an effect with `openingRounds` is not a `StatChange` or a `Stun`, is in a level with conditions, has an `openingRounds` below 1, a `rounds` other than 0, a `trigger`, a `when` or a `whileHitPointsBelow`, or is among a strike's `onHit`; a `GuaranteedStrike` lacks `alwaysHit` or `alwaysCritical`, has both false, has no `trigger`, has a `when`, or is among a strike's `onHit`; an `Execute` has an `opponentHitPointsBelow` below 1 or above 99, a `trigger` other than `CriticalHit`, a `rounds` other than 0 or a `when`, is among a strike's `onHit`, or is in a level that is not always-on; the `trigger` `CriticalHit` is on an effect that is not an `Execute`. The error SHALL be a `GameContentException` that names the skill and the level.

#### Scenario: Unsupported placements are refused

- **WHEN** the content is loaded with a skill that breaks one of the rules
- **THEN** loading is refused

##### Example: refused skills

| Skill level contains | Result |
| --- | --- |
| a `DamageReduction` with `openingRounds` 3 | refused |
| a `StatChange` with `openingRounds` 3 in a level with a `Chance` condition | refused |
| a `StatChange` with `openingRounds` 0 | refused |
| a `StatChange` on the caster with `openingRounds` 3 and `trigger` `Evaded` | refused |
| a strike whose `onHit` holds a `Stun` with `openingRounds` 1 | refused |
| an always-on `Stun` without `openingRounds` | refused |
| a `GuaranteedStrike` with both values false | refused |
| a `GuaranteedStrike` with `alwaysCritical` true and no `alwaysHit` key | refused |
| a `GuaranteedStrike` without `trigger` | refused |
| a `GuaranteedStrike` with `trigger` `Evaded` in an attack skill's level | refused |
| a `GuaranteedStrike` with `trigger` `Evaded` in an attack skill's level beside a `StatChange` on the caster for 3 rounds | refused |
| a `GuaranteedStrike` with `trigger` `Evaded` in a support skill's level that has no other lasting effect | refused |
| an `Execute` with `opponentHitPointsBelow` 0 | refused |
| an `Execute` with `opponentHitPointsBelow` 100 | refused |
| an `Execute` without `trigger` | refused |
| an `Execute` in a level with a `Chance` condition | refused |
| a `StatChange` with `trigger` `CriticalHit` | refused |
| an always-on `StatChange` with `openingRounds` 3 | loads |
| an always-on `Stun` of chance 100 with `openingRounds` 1 | loads |
| a `GuaranteedStrike` with `trigger` `Evaded` in an always-on level | loads |
| a `GuaranteedStrike` with `trigger` `Evaded` in a support skill's level beside a `StatChange` for 3 rounds | loads |
| an always-on `Execute` 15 with `trigger` `CriticalHit` | loads |
