## MODIFIED Requirements

### Requirement: Attack skill levels can define a strike

A skill level in the content SHALL accept an optional `strikes` list of one or more entries, resolved in the order they are written. Each entry SHALL have `source` (`PhysicalDamage`, `MagicDamage`, `NormalAttack`, `Strength`, `Intelligence`, `Agility` or `Spirit`), `percent` (a number greater than 0 and at most 10000, decimals allowed), `damageType` (`Physical`, `Magic` or `True`), `judgedAs` (`Physical` or `Magic`) and an optional `hits` (an integer of 1 or more; 1 when omitted). The hits of a level SHALL be the sum of the hits of its entries and SHALL be at most 20. The judged side of an entry SHALL be the side of its source when the source is `PhysicalDamage` (physical) or `MagicDamage` (magic), and `judgedAs` when the source is a base stat. An entry whose source is `NormalAttack` SHALL have neither `damageType` nor `judgedAs`: its damage type and judged side SHALL be those of the caster's normal attack. A level without `strikes` SHALL behave as before this capability existed. The skills imported from the original game SHALL NOT define strikes; the skills of the `tier-one-job-skills` capability MAY.

#### Scenario: A single strike is loaded with its values

- **WHEN** the content has an attack skill whose level 1 has `"strikes": [{ "source": "PhysicalDamage", "percent": 150, "damageType": "True" }]`
- **THEN** the loaded level has one entry computed from physical damage at 150%, one hit, true damage, judged as physical

#### Scenario: A stat source names its judged side

- **WHEN** the content has an attack skill whose level 1 has `"strikes": [{ "source": "Spirit", "percent": 200, "hits": 2, "damageType": "Magic", "judgedAs": "Magic" }]`
- **THEN** the loaded level has one entry computed from spirit at 200%, two hits, magic damage, judged as magic

#### Scenario: Entries keep their order and their own values

- **WHEN** the content has an attack skill whose level 1 has `"strikes": [{ "source": "PhysicalDamage", "percent": 80, "hits": 2, "damageType": "Physical" }, { "source": "PhysicalDamage", "percent": 200, "damageType": "True" }]`
- **THEN** the loaded level has two entries in that order, the first with two hits at 80% of physical type and the second with one hit at 200% of true type, three hits in all

#### Scenario: A normal-attack source is loaded without a type

- **WHEN** the content has a skill of timing `AfterNormalAttackHit` whose level 1 has `"strikes": [{ "source": "NormalAttack", "percent": 20 }]`
- **THEN** the loaded level has one entry computed from the caster's normal attack at 20%, one hit

#### Scenario: Only the new skills have strikes

- **WHEN** the official content is loaded
- **THEN** the skills `skill-701`, `skill-703`, `skill-705` and `skill-708` have strikes at every level and no other skill has strikes

### Requirement: Strike settings are checked at load

Content loading SHALL fail with a `GameContentException` that names the skill and the level when `strikes` is on a skill whose role is not `Attack` and whose timing is not `AfterNormalAttackHit`, when a skill whose timing is `AfterNormalAttackHit` has a level without `strikes`, when some levels of a skill have `strikes` and others do not, when `strikes` is an empty list, when a level has a `strike` key (the single-object form is not accepted), when an entry's `source`, `damageType` or `judgedAs` is not one of the allowed values, when its `percent` is not greater than 0 or is greater than 10000, when its `hits` is not an integer of 1 or more, when the hits of the level add up to more than 20, when an entry's source is a base stat and `judgedAs` is missing, when its source is `PhysicalDamage` or `MagicDamage` and `judgedAs` is present, when its source is `NormalAttack` and `damageType` or `judgedAs` is present, when its source is not `NormalAttack` and `damageType` is missing, or when the same level also has a `MultiHit` effect. The levels of a skill MAY differ in how many entries they have.

#### Scenario: Rejected strikes

##### Example: each line is a separate content file

| Strikes or skill | Loading |
| --- | --- |
| a `Support` skill of timing `BeforeAttack` with strikes | fails, names the skill |
| a skill of timing `AfterNormalAttackHit` with a level without strikes | fails, names the skill |
| an entry with `"source": "NormalAttack"` and `"damageType": "Physical"` | fails, names the skill and level |
| level 1 has strikes, level 2 has none | fails, names the skill |
| `"strikes": []` | fails, names the skill and level |
| `"strike": { ... }` instead of `strikes` | fails, names the skill and level |
| an entry with `"source": "Luck"` | fails, names the skill and level |
| an entry with `"percent": 0` | fails, names the skill and level |
| an entry with `"percent": 10001` | fails, names the skill and level |
| an entry with `"hits": 0` | fails, names the skill and level |
| two entries with `"hits": 20` and `"hits": 1` | fails, names the skill and level |
| an entry with `"source": "Spirit"` without `judgedAs` | fails, names the skill and level |
| an entry with `"source": "MagicDamage"` and `"judgedAs": "Physical"` | fails, names the skill and level |
| a level with strikes and a `MultiHit` effect | fails, names the skill and level |

#### Scenario: Accepted strikes

##### Example: each line is a separate content file

| Strikes | Loading |
| --- | --- |
| one entry with `"hits": 20` | succeeds |
| level 1 has one entry, level 2 has three entries | succeeds |
| a `Support` skill of timing `AfterNormalAttackHit` with one entry of source `NormalAttack` at every level | succeeds |

### Requirement: Level effects can wait for the strikes

An effect in the `effects` list of a level that has strikes SHALL accept an optional `when`: `AnyStrikeHit`, `AllStrikesHit` or `AnyStrikeCritical`. An effect without `when` SHALL behave as before this requirement existed. Content loading SHALL fail with a `GameContentException` that names the skill and the level for any other value of `when`, and for a `when` on a level without strikes.

An effect with `when` SHALL NOT be in force during the action that activates its skill: it SHALL NOT be rolled, resolved or counted at activation and SHALL NOT change any hit of that action. After the last hit thrown in that action — also when the action stopped because the defender fell — its condition SHALL be decided: `AnyStrikeHit` holds when at least one hit of the action landed; `AllStrikesHit` holds when every hit of the level's list was thrown and landed; `AnyStrikeCritical` holds when at least one hit of the action landed as a critical hit. When the condition holds the effect SHALL come into force as an `onHit` effect does when triggered; a `Restore` by percentage of damage SHALL use the sum of the damage of the hits that landed in the action. When it does not hold the effect SHALL do nothing.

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

#### Scenario: A critical hit is needed

- **GIVEN** a level with strikes of 2 hits and a `StatChange` on the caster with `when` `AnyStrikeCritical`

##### Example: outcomes

| Hits | Effect after the action |
| --- | --- |
| first lands without a critical, second lands as a critical | in force |
| both land without a critical | not in force |
| both miss | not in force |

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

## ADDED Requirements

### Requirement: An effect can keep the skill off cooldown

An effect of kind `ResetCooldown` SHALL be allowed only in the `effects` list of a level that has strikes and a cooldown of 1 or more, and SHALL have a `when`; it SHALL have no other field than `kind` and `when`. When its `when` holds after the action, the cooldown that the activation started SHALL be cleared, so that the skill can be chosen at its caster's next action; when it does not hold, the cooldown SHALL count as usual. Content loading SHALL fail with a `GameContentException` that names the skill and the level when a `ResetCooldown` has no `when`, is in an `onHit` list, is in a level without strikes, has `rounds`, `chance`, `trigger` or `whileHitPointsBelow`, or is in a level where another effect, in `effects` or in an `onHit` list, has `rounds` of 2 or more (such a skill would stay lasting and could not be chosen again anyway).

#### Scenario: A critical hit keeps the skill ready

- **GIVEN** an attack skill with cooldown 4, strikes of 2 hits and `ResetCooldown` with `when` `AnyStrikeCritical`, activated in round 1

##### Example: when the skill can be chosen again

| Hits in round 1 | Next round in which it can be chosen |
| --- | --- |
| one lands as a critical hit | 2 |
| both land without a critical hit | 6 |
| both miss | 6 |

### Requirement: Damage can grow with the skill points spent

A strike entry SHALL accept an adjustment of kind `DamagePerSkillPointSpent` with `percent` (a number greater than 0) and no `chance`. The damage of each hit of that entry SHALL be multiplied by 1 + S × `percent` ÷ 100, where S is the sum of the amounts of the `SkillPoints` costs computed for this activation; S SHALL be the computed amount also when the costs were not deducted because of `FreeSkillPoints`, and SHALL be 0 when the skill has no `SkillPoints` cost, as when a weapon carries it. The multiplier SHALL combine with other `DamageMultiplier` adjustments by multiplication. Content loading SHALL fail with a `GameContentException` that names the skill and the level when `percent` is not greater than 0 or the adjustment has `chance` or `amount`.

#### Scenario: The hit grows with the cost

##### Example: magic damage 200 to 200, percent 1.4, cost 10% of the current SP with a maximum of 50

| SP at activation | SP spent | Multiplier | Damage before defense |
| --- | --- | --- | --- |
| 430 | 43 | 1.602 | 320 |
| 800 | 50 | 1.7 | 340 |
| 15 | 2 | 1.028 | 206 |

#### Scenario: A weapon's copy has nothing to spend

- **WHEN** the skill is activated as a weapon's skill, which has no SP cost
- **THEN** the multiplier is 1

### Requirement: Skills can follow the caster's normal attack

A skill SHALL accept the timing `AfterNormalAttackHit`. Such a skill SHALL have the role `Support` and strikes at every level. It SHALL be tried right after a normal attack of its caster lands and leaves the defender standing: a hit of an attack skill, a hit thrown by a skill of this timing and a pet's strike SHALL NOT count as a normal attack. A skill without conditions SHALL always activate; a skill with conditions SHALL follow the activation rules of a skill with timing `AfterHit`. On activation a skill event of the skill with `triggered` true and `triggerKind` `FollowUp` SHALL be recorded at the time of the normal attack, and the hits of its strikes SHALL be thrown at once as hits of a skill's strikes are: each with its own hit and critical rolls, its entry's adjustments and `onHit` effects, and the level's effects with `when`. These hits SHALL try the caster's skills of timing `AfterHit` and `AfterMagicHit` as other hits do. An entry of source `NormalAttack` SHALL compute each hit as the caster's normal attack is computed, with the damage before defense multiplied by `percent` ÷ 100.

#### Scenario: One extra hit after a normal attack that lands

- **GIVEN** a caster whose normal attack is physical with physical damage 100 to 100, and an always-on skill of timing `AfterNormalAttackHit` with one strike of source `NormalAttack` at 20%
- **WHEN** the caster's normal attack lands and the extra hit lands without a critical
- **THEN** a skill event with `triggerKind` `FollowUp` follows the attack event, and then an attack event of 20 physical damage before defense

#### Scenario: A miss starts nothing

- **WHEN** the caster's normal attack misses
- **THEN** the skill is not tried and no random number is used for it

#### Scenario: The extra hit rolls for itself

- **WHEN** the caster's normal attack lands as a critical hit and the extra hit's own critical roll fails
- **THEN** the extra hit is not critical

#### Scenario: An attack skill is not followed

- **WHEN** the caster's action is an attack skill and its hits land
- **THEN** the skill is not tried

#### Scenario: The extra hit is not followed again

- **WHEN** the extra hit lands
- **THEN** no further extra hit is thrown in that action

#### Scenario: A stun from the extra hit

- **GIVEN** the strike has the `onHit` effect `Stun` with chance 50 for 1 round, the caster acts first and the extra hit lands
- **WHEN** the opponent comes to act in the same round
- **THEN** the opponent's stun roll is made at 50% before its action, as for any `Stun` effect in force
