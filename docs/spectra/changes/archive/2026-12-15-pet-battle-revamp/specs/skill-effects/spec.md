## MODIFIED Requirements

### Requirement: Reflecting damage back

An effect of kind `Reflect` SHALL have `percent`, greater than 0 and at most 300, and `rounds` of 1 or more, and MAY have `restore` with `percentOfMaximumHitPoints`, greater than 0 and at most 100. While the effect is in force on a side (the holder), every hit of the opponent's normal attack or of a strike of the opponent's skill, follow-up strikes included, that lands on the holder SHALL be reflected once, after the hit's own damage is applied and its attack event is recorded, and after an `Endured` event of the holder when there is one. A hit that leaves the holder at 0 HP SHALL NOT be reflected.

The reflected damage SHALL be worked out per part of the hit: the part's damage before armor × `percent` ÷ 100, rounded half away from zero, of the part's damage type, then reduced by the attacker's armor of that type as a part that ignores no armor, by the attacker's `DamageReduction` effects for that kind and by the attacker's `DamageCap`; a true-damage part SHALL skip armor and reduction. The parts SHALL be added into one amount and taken from the attacker's HP. The reflected damage SHALL NOT be rolled for hit, evasion, critical or magic resistance, SHALL NOT use an element multiplier, SHALL NOT be reflected again, and SHALL NOT count as a hit for any strike `onHit`, `stacking`, `extension`, `NormalAttackHit` trigger or follow-up skill. It SHALL be damage of any source for the attacker's `Endure`. When it leaves the attacker at 0 HP, the attacker SHALL fall and the rest of its action SHALL NOT be thrown.

With `restore`, after each reflection the holder SHALL regain its maximum HP × `percentOfMaximumHitPoints` ÷ 100, rounded half away from zero, up to its maximum HP.

Each reflection SHALL be recorded as a skill event of the holder's skill with `triggered` true, `triggerKind` `Reflected`, `damage` the amount taken from the attacker, `opponentHealthPointsAfter` the attacker's HP after it, `trueDamage` true when every reflected part is true damage, and `heal` the HP actually regained. When several `Reflect` effects are in force on the holder, each SHALL reflect on its own in the order they came into force, and a later one SHALL NOT reflect when the attacker has already fallen.

Damage over time, a skill's damage to current HP and reflected damage SHALL NOT be reflected. A reflection SHALL belong to the combatant that holds it: a hit aimed at the holder's pet SHALL NOT be reflected by the holder's `Reflect`, only by a `Reflect` the pet itself has in force, and a hit thrown by a pet SHALL be reflected onto that pet (capability `pet-combat`). A reflection whose amount works out to 0 SHALL NOT be recorded and SHALL NOT restore.

#### Scenario: A share of the damage before armor comes back

- **GIVEN** a character with a `Reflect` of 30 percent in force and physical armor that halves a physical part, and a monster with physical armor 0 and 1000 HP
- **WHEN** the monster's physical hit of 200 before armor lands
- **THEN** the character loses 100 HP, and a skill event with `triggerKind` `Reflected` and `damage` 60 follows the attack event, leaving the monster at 940 HP

#### Scenario: The attacker's armor reduces it

- **GIVEN** the same character, and a monster whose physical armor reduces a physical part of 60 to 45
- **WHEN** the monster's physical hit of 200 before armor lands
- **THEN** the reflected damage is 45

#### Scenario: What is not reflected

##### Example: sources

| Damage to the holder | Reflected |
| --- | --- |
| a normal attack that lands | yes |
| each landing hit of a skill of 3 hits | yes, three times |
| a follow-up strike that lands | yes |
| a hit that misses or is evaded | no |
| a tick of damage over time | no |
| a hit aimed at the holder's pet | no |
| a reflection from the opponent's own `Reflect` | no |
| a hit that brings the holder to 0 HP | no |
| a hit the holder survives at 1 HP by `Endure` | yes |

- **WHEN** the damage of a row happens while a `Reflect` is in force
- **THEN** it is reflected as the row says

#### Scenario: Both parts of a hit

- **GIVEN** a holder with a `Reflect` of 50 percent and an attacker with physical armor 0 and magic armor 0
- **WHEN** a hit with a physical part of 100 and a magic part of 60 before armor lands
- **THEN** one skill event with `damage` 80 is recorded

#### Scenario: A reflection can end the fight

- **GIVEN** a monster with 30 HP and physical armor 0 whose skill has 3 hits, and a character with a `Reflect` of 50 percent
- **WHEN** the first hit of 100 before armor lands and the character survives
- **THEN** the monster falls after the reflection of 50 and its other two hits are not thrown

#### Scenario: Restoring on each reflection

- **GIVEN** a holder with maximum HP 1000, 500 HP after the hit, and a `Reflect` with `restore` 3
- **WHEN** a hit is reflected
- **THEN** the holder has 530 HP and the skill event has `heal` 30

#### Scenario: A reflection of nothing is not recorded

- **GIVEN** a holder with a `Reflect` of 30 percent with `restore` 3
- **WHEN** an attacker's physical hit of 1 before armor lands, so the reflected share rounds to 0
- **THEN** no skill event with `triggerKind` `Reflected` is recorded and the holder regains no HP

### Requirement: The knight parts work for both sides

`Reflect`, with or without `restore`, and `DamageCap` SHALL behave the same for a monster's skill as for a character's. A `DamageCap` of a monster SHALL also cap a hit thrown by the character's pet. A `DamageCap` of the character SHALL NOT cap a hit aimed at the character's pet: such a hit is limited only by a `DamageCap` the pet itself has (capability `pet-combat`).

#### Scenario: A monster reflects

- **GIVEN** a monster with a `Reflect` of 30 percent in force and a character with physical armor 0
- **WHEN** the character's physical hit of 200 before armor lands
- **THEN** the character loses 60 HP and a skill event of the monster with `triggerKind` `Reflected` is recorded

#### Scenario: A monster's cap

- **GIVEN** a monster with maximum HP 1000 and an always-on `DamageCap` 25
- **WHEN** the character's hit of 900 after armor lands, and then the pet's hit of 400
- **THEN** the monster loses 250 HP each time

#### Scenario: A hit on the pet is not capped by the character

- **GIVEN** a character with maximum HP 2000 and an always-on `DamageCap` 25, whose pet has 3000 HP and no `DamageCap`
- **WHEN** a monster's hit of 1800 after armor is aimed at the pet and lands
- **THEN** the pet loses 1800 HP

### Requirement: Executing a weakened opponent on a critical hit

The effect field `trigger` SHALL accept the value `CriticalHit` on an effect of kind `Execute` in a level without conditions. An `Execute` effect SHALL have `opponentHitPointsBelow`, a number from 1 to 99, and `rounds` 0. After a hit of its holder — a normal attack or a skill strike, follow-up strikes included — has landed as a critical and its damage has been applied, when the defender is still alive and the defender's HP × 100 is below `opponentHitPointsBelow` × its maximum HP, the rest of the defender's HP SHALL be removed. A hit with a physical and a magic part SHALL count as a critical when either part is one.

The removed amount SHALL NOT pass armor, magic resistance or damage reduction, SHALL NOT be limited by a `DamageCap`, SHALL NOT be reflected, and SHALL NOT count as a hit: it starts no on-hit effect, layer, extension or follow-up. An `Endure` of the defender SHALL hold against it as against any damage. A hit whose own damage the defender endured — the hit alone would have left it at 0 HP — SHALL NOT execute: the effects of one hit are settled together, the hit was lethal by itself, and the `Endure` answers it. The execution SHALL be checked before the hit is reflected: a defender left at 0 HP by it SHALL NOT reflect the hit, and a defender that endures SHALL reflect the hit as usual. When the defender is left at 0 HP, the strikes left in the same action SHALL NOT be thrown. Damage over time and reflected damage SHALL NOT execute. An execution SHALL belong to the combatant that holds it and SHALL read the HP of the combatant the hit was resolved against: the holder's effect SHALL NOT be used by the hits of the holder's pet, a pet that holds the effect SHALL execute with its own hits, and a monster's critical hit aimed at the pet SHALL be judged on the pet's HP and SHALL remove the pet's HP (capability `pet-combat`). While the holder is silenced the effect SHALL NOT come into force. Each execution SHALL be recorded as a skill event of the skill with `triggered` true and `triggerKind` `Executed`, carrying the HP removed as its damage and the defender's remaining HP.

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
| a critical hit of the holder's pet, which does not hold the effect, that leaves the defender at 100 of 1000 HP | not executed |
| a tick of damage over time that leaves the defender at 100 of 1000 HP | not executed |
| a critical hit of a silenced holder that leaves the defender at 100 of 1000 HP | not executed |

- **WHEN** the source of a row leaves the defender below the threshold
- **THEN** the defender keeps its HP and no `Executed` skill event is recorded

#### Scenario: The rest of the action is not thrown

- **GIVEN** the same holder activating an attack skill of 3 strikes
- **WHEN** the first strike lands as a critical and the defender is executed
- **THEN** the second and third strikes are not thrown and the battle ends as after a lethal hit

### Requirement: An effect can start when the caster evades

A `StatChange` effect whose target is the caster, in a level without conditions, SHALL accept an optional `trigger` with the value `Evaded`; a `GuaranteedStrike` effect SHALL always have it. Such an effect SHALL NOT be in force when the battle starts. It SHALL come into force when a hit judged as physical against the caster misses, and SHALL stay in force until the caster's next action has ended; an action in which the caster is stunned SHALL count as that action. Evading again while it is in force SHALL change nothing, and it SHALL come into force again at the next evasion after it has stopped. A hit aimed at the caster's pet SHALL NOT count as an evasion of the caster, whether it lands or misses; a miss against the pet counts for the pet's own effects of this kind (capability `pet-combat`).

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
