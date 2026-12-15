## MODIFIED Requirements

### Requirement: A strike replaces the normal attack of that action

When an attack skill activates and its level has strikes, the attack of that action SHALL be those strikes instead of the normal attack: the entries SHALL be resolved in order, each entry SHALL make its `hits` hits, each hit SHALL have exactly one part resolved on its own with the source, percent, damage type and judged side of its own entry (a hit of an entry whose source is `NormalAttack` or `BothDamage` SHALL instead have the parts that source defines, inside the same hit), and the hits SHALL stop as soon as the defender has 0 HP, leaving any later entries unresolved. Each hit SHALL be its own attack event and all the hits of the level SHALL be spread evenly within one action, as the hits of a multi-hit are. An attack skill whose level has no strikes SHALL be followed by the normal attack with the skill's effects, as before. The rule SHALL be the same for the player, for pets, for monsters and for skills carried by weapons. A hit of a monster's strikes SHALL be aimed at the pet or at the player as a hit of its normal attack is (capability `pet-combat`).

#### Scenario: A strike of three hits

- **GIVEN** a player whose first attack skill has one entry with 3 hits and activates, against a monster that survives all of them
- **WHEN** the player acts
- **THEN** the round has the skill event followed by three attack events of one part each, and no normal attack is made in that action

#### Scenario: Entries of different settings

##### Example: two light hits, then a true hit

- **GIVEN** a player whose attack skill has the entries { PhysicalDamage, 80%, 2 hits, Physical } and { PhysicalDamage, 200%, True }, against a monster that survives
- **WHEN** the skill activates
- **THEN** the action has three attack events in that order: the first two with a part of damageType Physical computed at 80%, the third with a part of damageType True computed at 200%

#### Scenario: The hits stop when the defender falls

- **GIVEN** strikes of two entries whose first hit brings the monster to 0 HP
- **WHEN** the player acts
- **THEN** one attack event is recorded and the battle ends

#### Scenario: An attack skill without strikes keeps the normal attack

- **GIVEN** a 舞者 whose attack skill has a `BonusDamage` effect and no strikes
- **WHEN** the skill activates
- **THEN** the action is a normal attack with a physical part and a magic part and the bonus damage added

#### Scenario: A monster's strikes

- **GIVEN** a monster whose attack skill has one entry of 2 hits computed from magic damage
- **WHEN** the skill activates on the monster's action
- **THEN** the monster makes two hits of one part each and makes no normal attack in that action

### Requirement: Strike entries can carry effects on hit

An entry of a level's `strikes` list SHALL accept an optional `onHit` list of effects. Each element SHALL be an effect of any kind allowed in a level's `effects` except `MultiHit`, written with the same fields, and SHALL NOT have `when`. An omitted `onHit` and an empty list SHALL mean the same. Content loading SHALL apply to each element the checks it applies to an effect of a level, and SHALL fail with a `GameContentException` that names the skill and the level for a `MultiHit`, a `when`, a `null` element or an effect that fails those checks.

The effects of an entry's `onHit` SHALL be triggered once per activation, by the first hit of that entry that lands; later hits of the entry SHALL NOT trigger them again, and an entry of which no hit lands SHALL NOT trigger them. A hit lands when it hits, whether it was resolved against the player or against the player's pet. The trigger SHALL happen right after the attack event of that hit and before any after-hit skill of that hit, also when that hit defeats the defender.

When triggered, each effect SHALL come into force at once: an effect with its own chance SHALL be rolled then, `Silence` SHALL be rolled then, and effects resolved once (`Restore`, `PercentDamage`, `ReduceSkillPoints`) SHALL be resolved then; a `Restore` by percentage of damage SHALL use the damage of the triggering hit. Effects in force SHALL count for the later hits of the same action. An `onHit` effect of a monster's entry that acts on the opponent SHALL fall on the target of the triggering hit, which is the monster's target of that round, the player or the player's pet, and on that one only (capability `pet-combat`): for the later hits of the action it SHALL count for those resolved against the same target, and SHALL NOT count for the hits resolved against the player after the pet fell.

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

#### Scenario: Armor broken on the pet does not count for a hit on the player

- **GIVEN** a monster's entry of 3 hits whose `onHit` lowers the opponent's physical armor by 20% for 3 rounds, a pet that acts this round and a player with physical armor 100 each, the first hit landing on the pet and the second bringing the pet to 0 HP
- **WHEN** the action is resolved
- **THEN** the first hit is reduced by armor 100, the second by armor 80, and the third is resolved against the player and reduced by armor 100

#### Scenario: Each entry triggers its own effects

- **GIVEN** a list of two entries, each with an `onHit`, the hit of the first missing and the hit of the second landing
- **WHEN** the action is resolved
- **THEN** only the effects of the second entry are in force

#### Scenario: A hit on the pet triggers

- **GIVEN** a monster's entry with an `onHit` and a hit that is resolved against the player's pet and lands
- **WHEN** the action is resolved
- **THEN** the effects are triggered by that hit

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

### Requirement: Skills can follow the caster's normal attack

A skill SHALL accept the timing `AfterNormalAttackHit`. Such a skill SHALL have the role `Support` and strikes at every level. It SHALL be tried right after a normal attack of its caster lands and leaves the defender standing: a hit of an attack skill and a hit thrown by a skill of this timing SHALL NOT count as a normal attack, and a normal attack of the caster's pet SHALL count for the pet's own skills of this timing and not for the caster's. A skill without conditions SHALL always activate; a skill with conditions SHALL follow the activation rules of a skill with timing `AfterHit`. On activation a skill event of the skill with `triggered` true and `triggerKind` `FollowUp` SHALL be recorded at the time of the normal attack, and the hits of its strikes SHALL be thrown at once as hits of a skill's strikes are: each with its own hit and critical rolls, its entry's adjustments and `onHit` effects, and the level's effects with `when`. These hits SHALL try the caster's skills of timing `AfterHit` and `AfterMagicHit` as other hits do. An entry of source `NormalAttack` SHALL compute each hit as the caster's normal attack is computed, with the damage before defense multiplied by `percent` ÷ 100.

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

### Requirement: A damage adjustment can depend on the opponent's HP

A `DamageMultiplier` modifier SHALL accept an optional `opponentHitPointsBelow`, a number from 1 to 99. Such a modifier SHALL apply to a hit only when, just before that hit is resolved, the opposing combatant's HP × 100 is below `opponentHitPointsBelow` × its maximum HP; each hit of an entry with several hits SHALL be judged on its own. For a monster's hit the opposing combatant SHALL be the one the hit is aimed at: the pet's HP SHALL be read when the hit is aimed at the pet (capability `pet-combat`). The modifier SHALL behave the same in a monster's skill. Content loading SHALL fail with a `GameContentException` that names the skill and the level when `opponentHitPointsBelow` is below 1 or above 99, is on a modifier of another kind, or is on a modifier that also has `chance`. The strike line of the effect summary SHALL write such a modifier as `對手 HP 低於 <value>% 時傷害 ×<percent ÷ 100>`.

#### Scenario: The multiplier counts only below the threshold

- **GIVEN** a caster with physical damage 100 to 100 whose skill has one entry `PhysicalDamage` 200% `Physical` with `DamageMultiplier` 130 and `opponentHitPointsBelow` 30, and the hit lands without a critical

##### Example: damage before armor

| Opponent HP / maximum HP | Damage |
| --- | --- |
| 300 / 1000 | 200 |
| 299 / 1000 | 260 |
| 1000 / 1000 | 200 |

- **WHEN** the skill is activated against the opponent of a row
- **THEN** the hit's damage before armor is the value of the row

#### Scenario: Each hit is judged on its own

- **GIVEN** the same caster with an entry `PhysicalDamage` 100% `Physical` of 2 hits with `DamageMultiplier` 150 and `opponentHitPointsBelow` 50, an opponent with armor 0, maximum HP 1000 and 550 HP, and both hits land without a critical
- **WHEN** the skill is activated
- **THEN** the first hit deals 100 and the second 150

#### Scenario: Placements that are refused

##### Example: modifiers

| Modifier | Result |
| --- | --- |
| `DamageMultiplier` 130 with `opponentHitPointsBelow` 0 | refused |
| `DamageMultiplier` 130 with `opponentHitPointsBelow` 100 | refused |
| `DamageMultiplier` 130 with `opponentHitPointsBelow` 30 and `chance` 50 | refused |
| `IgnoreArmor` 30 with `opponentHitPointsBelow` 30 | refused |
| `DamageMultiplier` 130 with `opponentHitPointsBelow` 30 | loads |

- **WHEN** the content is loaded with the modifier of a row
- **THEN** the result is as the row says

#### Scenario: The strike line names the condition

- **WHEN** the summary is generated for an entry `PhysicalDamage` 210% with `AlwaysCritical` and `DamageMultiplier` 130 with `opponentHitPointsBelow` 30
- **THEN** the strike line is `造成 210% 物理傷害（必定暴擊、對手 HP 低於 30% 時傷害 ×1.3）`
