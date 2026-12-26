## MODIFIED Requirements

### Requirement: A strike replaces the normal attack of that action

When an attack skill activates and its level has strikes, the attack of that action SHALL be those strikes instead of the normal attack: the entries SHALL be resolved in order, each entry SHALL make its `hits` hits, each hit SHALL have exactly one part resolved on its own with the source, percent, damage type and judged side of its own entry (a hit of an entry whose source is `NormalAttack` or `BothDamage` SHALL instead have the parts that source defines, inside the same hit), and every entry SHALL be resolved even when the defender reaches 0 HP on the way: the later hits SHALL be thrown at that same defender (capability `battle-turn-flow`, requirement "An action is thrown in full at the target it began with"). Each hit SHALL be its own attack event and all the hits of the level SHALL be spread evenly within one action, as the hits of a multi-hit are. An attack skill whose level has no strikes SHALL be followed by the normal attack with the skill's effects, as before. A level with `strikeDelayRounds` is the exception: its strikes SHALL NOT be thrown in that action, and the action SHALL go on as that of an attack skill whose level has no strikes (「A level's strikes can be delayed」). The rule SHALL be the same for the player, for pets, for monsters and for skills carried by weapons. Every hit of a monster's strikes SHALL be aimed at the monster's target at the moment the action began, the pet or the player, as the hits of its normal attack are (capability `pet-combat`).

#### Scenario: A strike of three hits

- **GIVEN** a player whose first attack skill has one entry with 3 hits and activates, against a monster that survives all of them
- **WHEN** the player acts
- **THEN** the round has the skill event followed by three attack events of one part each, and no normal attack is made in that action

#### Scenario: Entries of different settings

##### Example: two light hits, then a true hit

- **GIVEN** a player whose attack skill has the entries { PhysicalDamage, 80%, 2 hits, Physical } and { PhysicalDamage, 200%, True }, against a monster that survives
- **WHEN** the skill activates
- **THEN** the action has three attack events in that order: the first two with a part of damageType Physical computed at 80%, the third with a part of damageType True computed at 200%

#### Scenario: The hits go on after the defender falls

- **GIVEN** strikes of two entries whose first hit brings the monster to 0 HP
- **WHEN** the player acts
- **THEN** an attack event is recorded for every hit of both entries, the hits after the first leave the monster at 0 HP, and the monster's defeat is recorded after the last of them

#### Scenario: An attack skill without strikes keeps the normal attack

- **GIVEN** a 元素劍士 whose attack skill has a `BonusDamage` effect and no strikes
- **WHEN** the skill activates
- **THEN** the action is a normal attack with a physical part and a magic part and the bonus damage added

#### Scenario: A monster's strikes

- **GIVEN** a monster whose attack skill has one entry of 2 hits computed from magic damage
- **WHEN** the skill activates on the monster's action
- **THEN** the monster makes two hits of one part each and makes no normal attack in that action

### Requirement: A strike entry can count as a normal attack

A strike entry SHALL accept an optional `countsAsNormalAttack`, true or false, taken as false when it is absent. A hit of an entry with `countsAsNormalAttack` true SHALL stay a hit of an attack skill in every respect — its source, percent, adjustments and `onHit` effects, the level's effects with `when`, the `extension` trigger `AttackSkillHit` and the `stacking` trigger `AttackHit` — and SHALL in addition count as a normal attack of its caster. Right after each hit of the entry that lands (a two-sided hit lands when either part lands) and before the next hit of the action, the caster's effects with the trigger `NormalAttackHit` SHALL come into force as they do after a normal attack that lands, and then, whether or not the defender is still standing, the caster's skills of timing `AfterNormalAttackHit` SHALL be tried as they are after a normal attack that lands.

The hits thrown by such a follow-up skill SHALL be computed with the modifiers in force at that moment, which include the effects of the attack skill on its caster. They SHALL NOT count as hits of the attack skill: they SHALL NOT count for a later entry's `when` (`AllPreviousStrikesHit` or `AllPreviousStrikesCritical`), for the level's effects with `when`, or for an entry's `onHit` effects. When a follow-up leaves the attacker itself at 0 HP (a reflection of the follow-up hit can fell the attacker, and the attacker can be a pet), the remaining hits of the action SHALL NOT be thrown and no random number SHALL be used for them. When a follow-up leaves the defender — the hero, the monster or the pet — at 0 HP, the remaining hits of the action SHALL still be thrown at that defender, and each of them that lands SHALL be followed up as usual (capability `battle-turn-flow`, requirement "An action is thrown in full at the target it began with"). A `MultiHit` effect SHALL NOT change the number of hits of the entry; this rule is provisional until the interaction of `MultiHit` with such entries is decided (see the Open Questions of the design).

The flag SHALL behave the same in a monster's skill and in a pet's skill; the hits of a pet SHALL count for the pet's own effects and skills and not for its owner's. A follow-up entry of source `NormalAttack` thrown after a hit of a flagged entry SHALL use, for a character, the sides of the job's normal attack, and for a monster or a pet the side of the part of that hit that landed (the first part that landed when the hit has two), with no roll for the side. Content loading and the draft check SHALL fail, naming the skill and the level, when `countsAsNormalAttack` is neither true nor false, is true on an entry of a skill of timing `AfterNormalAttackHit`, or is true on an entry of a level with `strikeDelayRounds`: delayed strikes are not an action and never count as a normal attack (「A level's strikes can be delayed」). The strike line of the effect summary SHALL write `視為普通攻擊` first inside the parentheses of the entry, before its adjustments.

#### Scenario: Each hit that lands is followed

- **GIVEN** a caster whose normal attack is physical with physical damage 100 to 100, an always-on skill of timing `AfterNormalAttackHit` with one strike of source `NormalAttack` at 20%, and an attack skill with one entry of 3 hits of `PhysicalDamage` 50% `Physical` with `countsAsNormalAttack` true
- **WHEN** the attack skill is activated, every hit lands without a critical and the defender stays standing
- **THEN** after the skill event the events are, three times in a row: an attack event of 50 before defense, a skill event with `triggerKind` `FollowUp`, and an attack event of 20 before defense

#### Scenario: A hit that misses is not followed

- **GIVEN** the same caster and skills
- **WHEN** the second of the three hits misses
- **THEN** two skill events with `triggerKind` `FollowUp` are recorded, after the first and the third hit, and no random number is used for the follow-up skill after the second

#### Scenario: Only the flagged entry counts

- **GIVEN** the same caster with an attack skill of two entries of 1 hit each, the first without the flag and the second with `countsAsNormalAttack` true
- **WHEN** both hits land
- **THEN** one skill event with `triggerKind` `FollowUp` is recorded, after the second hit

#### Scenario: The follow-up hit starts nothing more

- **WHEN** a follow-up hit thrown after a hit of a flagged entry lands
- **THEN** no further follow-up skill is tried for it and no effect with the trigger `NormalAttackHit` comes into force for it

#### Scenario: The follow-up hits do not count for the skill's own conditions

- **GIVEN** an attack skill whose first entry is 2 hits with `countsAsNormalAttack` true and whose second entry has `when` `AllPreviousStrikesHit`, and a follow-up skill of the caster
- **WHEN** both hits of the first entry land and a follow-up hit thrown between them misses
- **THEN** the second entry is thrown

#### Scenario: A follow-up that fells the defender does not end the action

- **GIVEN** an attack skill with one entry of 5 hits with `countsAsNormalAttack` true and a follow-up skill of the caster
- **WHEN** the follow-up hit after the second hit leaves the monster at 0 HP
- **THEN** the third, fourth and fifth hits are thrown at the monster, which stays at 0 HP, and its defeat is recorded after the fifth

#### Scenario: The follow-up hits do not count for a wait on criticals either

- **GIVEN** an attack skill whose first entry is 2 hits with `countsAsNormalAttack` true and whose second entry has `when` `AllPreviousStrikesCritical`, and a follow-up skill of the caster
- **WHEN** both hits of the first entry land as criticals and a follow-up hit thrown between them lands without a critical
- **THEN** the second entry is thrown

#### Scenario: The follow-up is thrown under the skill's own effects

- **GIVEN** a caster with hit rating 1000 whose attack skill has a `StatChange` on its own `HitRating` of −30 percent with `rounds` 1 and an entry with `countsAsNormalAttack` true, and a follow-up skill
- **WHEN** a hit of the entry lands and the follow-up hit is judged
- **THEN** the follow-up hit is judged with hit rating 700

#### Scenario: It is still a hit of an attack skill

- **GIVEN** a caster with a lasting effect that has `extension` with trigger `AttackSkillHit`, rounds 1 and maximum 2, in force
- **WHEN** a hit of an entry with `countsAsNormalAttack` true lands
- **THEN** the effect's remaining rounds go up by 1

#### Scenario: A monster's follow-up that fells the pet stays on the pet

- **GIVEN** a monster whose target of the round is the pet, with an always-on skill of timing `AfterNormalAttackHit` and an attack skill with one entry of 3 hits with `countsAsNormalAttack` true
- **WHEN** the follow-up hit after the first hit leaves the pet at 0 HP
- **THEN** the second and third hits are thrown at the pet, the hero's HP does not change, and the pet-defeat event is recorded after the third hit

#### Scenario: An attacker felled in its follow-up throws nothing more

- **GIVEN** a pet whose attack skill has one entry of 3 hits with `countsAsNormalAttack` true and which has an always-on skill of timing `AfterNormalAttackHit`, and a monster with a `Reflect` effect in force
- **WHEN** the reflection of the follow-up hit after the first hit leaves the pet at 0 HP
- **THEN** the second and third hits are not thrown and no random number is used for them

#### Scenario: A monster's follow-up uses the side that landed

- **GIVEN** a monster with an always-on skill of timing `AfterNormalAttackHit` whose strike has the source `NormalAttack`, and an attack skill with one entry of 1 hit of `PhysicalDamage` with `countsAsNormalAttack` true
- **WHEN** the hit lands on a defender that stays standing
- **THEN** the follow-up hit has one physical part, and no random number is used to choose its side

#### Scenario: The number of hits stays the entry's (provisional)

- **GIVEN** a caster with a `MultiHit` effect of 3 physical hits in force and an attack skill with one entry of 2 hits with `countsAsNormalAttack` true
- **WHEN** the attack skill is activated
- **THEN** 2 hits are thrown

#### Scenario: A monster's flagged hits are followed

- **GIVEN** a monster with an always-on skill of timing `AfterNormalAttackHit` and an attack skill with one entry of 2 hits with `countsAsNormalAttack` true
- **WHEN** the monster activates the attack skill and both hits land on a character that stays standing
- **THEN** two skill events of the monster with `triggerKind` `FollowUp` are recorded

#### Scenario: A pet's flagged hits count for the pet only

- **GIVEN** a pet whose attack skill has an entry with `countsAsNormalAttack` true, and an owner with an always-on skill of timing `AfterNormalAttackHit`
- **WHEN** the pet's hit lands
- **THEN** the owner's follow-up skill is not tried

#### Scenario: Where the flag is accepted

##### Example: entries

| Entry | Result |
| --- | --- |
| an entry of an attack skill with `countsAsNormalAttack` true | loads |
| an entry of an attack skill with `countsAsNormalAttack` false | loads, and behaves as an entry without the field |
| an entry of a skill of timing `AfterNormalAttackHit` with `countsAsNormalAttack` true | refused |
| an entry of a skill of timing `AfterNormalAttackHit` with `countsAsNormalAttack` false | loads |
| an entry of a level with `strikeDelayRounds` 2 with `countsAsNormalAttack` true | refused |
| an entry of a level with `strikeDelayRounds` 2 with `countsAsNormalAttack` false | loads |
| an entry with `countsAsNormalAttack` 1 | refused |

- **WHEN** the content is loaded with the entry of a row
- **THEN** the result is as the row says

#### Scenario: The strike line names the flag

##### Example: wording

| Entries | Strike line |
| --- | --- |
| 5 hits of `PhysicalDamage` 40% with `countsAsNormalAttack` true | `造成 5 次 40% 物理傷害（視為普通攻擊）` |
| 2 hits of `PhysicalDamage` 100% with `countsAsNormalAttack` true and `AlwaysHit` | `造成 2 次 100% 物理傷害（視為普通攻擊、必定命中）` |
| 5 hits of `PhysicalDamage` 64% and then 1 hit of 150% with `when` `AllPreviousStrikesHit`, both with `countsAsNormalAttack` true | `造成 5 次 64% 物理傷害（視為普通攻擊），全部命中後再造成 150% 物理傷害（視為普通攻擊）` |

- **WHEN** the summary is generated for the entries of a row
- **THEN** the strike line is the text of the row

### Requirement: A level's strikes can be delayed

A level that has strikes SHALL accept an optional `strikeDelayRounds`, an integer from 1 to 10. A level without the field SHALL behave as before this requirement existed.

When a level with `strikeDelayRounds` N is activated in round R, the skill event SHALL be recorded, the costs paid and the cooldown started as for any attack skill, and the strikes SHALL NOT be thrown in that action: as an exception to 「A strike replaces the normal attack of that action」, the action SHALL go on as the action of an attack skill whose level has no strikes, so the caster makes the attack of its normal attack, and the level's effects without `when` SHALL come into force at the activation as those of a level without strikes do. That attack belongs to an action in which an attack skill activated: as with any attack skill whose level has no strikes, its hits SHALL NOT count as a normal attack — no skill of timing `AfterNormalAttackHit` is tried and no effect with `trigger` `NormalAttackHit` comes into force — and no other attack skill SHALL be tried in that action. The caster SHALL act as usual in the rounds that follow.

While the strikes of an activation are waiting to land, the same skill SHALL NOT activate again: when it is tried it SHALL be skipped as a skill on cooldown is — no condition checked, no random number drawn, no cost paid — and the next attack skill SHALL be tried.

The strikes SHALL be thrown at the beginning of round R + N, in step 2 of the round order (capability `battle-turn-flow`) after the restores over rounds and before the countdown of step 3: the player's pending strikes first, then the pet's, then the monster's; pending strikes of several skills of one combatant SHALL be thrown in the order the skills were activated. Every entry and every hit SHALL be resolved as a hit of a skill's strike is resolved in an action — source, judged side, hit and critical, adjustments, `when` of an entry, defense, magic resistance, `DamageReduction`, `DamageCap`, `onHit` effects, skills that follow a magic hit, `stacking`, `extension`, `Reflect`, `Execute`, `Endure` and the `Rescue` check after each hit (capability `skill-effects`, 「Restoring once when HP falls low」) — with the values both combatants have at that moment. Because the landing comes before the countdown, an effect of either side whose last round was round R + N − 1 SHALL still apply to the delayed hits and SHALL NOT apply to the hits made later in round R + N. A `DamagePerSkillPointSpent` adjustment SHALL use the SP paid at the activation. The strikes of one skill that are landing SHALL be thrown in full at their target even when it is brought to 0 HP on the way (capability `battle-turn-flow`, requirement "An action is thrown in full at the target it began with"); when the player or the monster is at 0 HP after them the battle SHALL end, and the pending strikes of other skills SHALL NOT be thrown. The battle SHALL end at once when a `Reflect` brings the caster to 0 HP. A pet brought to 0 HP by a monster's delayed strikes SHALL take the remaining hits of those strikes and SHALL then leave the fight without ending the battle, as it does under damage over time; the monster's other pending strikes that were waiting for the pet SHALL be thrown at the player.

The delayed strikes are not an action: they SHALL be thrown also when the caster is stunned or silenced at that moment, SHALL NOT count as a normal attack, SHALL NOT be followed by a skill that follows a normal attack, and a `GuaranteedStrike` in force SHALL neither apply to them nor be used up by them.

As an exception to 「Level effects can wait for the strikes」 and 「An effect can keep the skill off cooldown」, the level's effects with `when` — `ResetCooldown` and `ShortenCooldown` included — SHALL be decided after the last delayed hit thrown, not after the action of the activation, and a `Restore` by percentage of damage SHALL use the sum of the damage of the delayed hits that landed. An effect that comes into force at the landing, from an `onHit` list or from a `when`, SHALL last for its `rounds` counted from the round of the landing, as 「Triggered effects last their rounds」 counts them from the current round. From the landing on, the level SHALL count as lasting as a level activated in the round of the landing does (the largest `rounds` among its effects with `when` and its `onHit` effects, whether or not they were triggered, and at least 1), so the skill SHALL NOT activate again in the round of the landing.

The player's and the pet's delayed strikes SHALL be thrown at the monster. A monster's delayed strikes SHALL be thrown at the combatant that was its target in the round of the activation; when that was the pet and the pet has left the fight, they SHALL be thrown at the player. A pet that leaves the fight SHALL lose its pending strikes. Pending strikes SHALL be dropped when the battle ends before they are due.

The landing SHALL be recorded as a skill event of the skill with `triggered` true and `triggerKind` `Delayed`, followed by one attack event for each hit thrown, and SHALL take one action of battle time.

Content loading SHALL fail with a `GameContentException` that names the skill and the level when `strikeDelayRounds` is below 1 or above 10, is on a level without strikes, is on a skill whose timing is `AfterNormalAttackHit`, or is greater than the level's cooldown. Content loading SHALL accept a `ResetCooldown` or a `ShortenCooldown` effect in a level with `strikeDelayRounds`. Saving a draft in the admin and the admin's effect preview SHALL apply the same checks. The strike line of the effect summary SHALL begin with `<N> 回合後` for such a level.

#### Scenario: The strikes land two rounds later

- **GIVEN** a player with magic damage 100 to 100 whose attack skill has `Chance` 100, cooldown 10, `strikeDelayRounds` 2 and one entry `MagicDamage` 400% `Magic`, and a monster with magic armor 0 that survives
- **WHEN** rounds 1 to 3 run and the delayed hit is neither critical nor resisted
- **THEN** round 1 has the skill event of the activation followed by the player's attack, round 2 has the player's normal attack and no event of the skill, and round 3 has, right after the round event and before any potion, a skill event with `triggerKind` `Delayed` followed by an attack event of 400 damage, and later the player's normal attack

#### Scenario: The attack of the activation is not a normal attack

- **GIVEN** a player with an always-on skill of timing `AfterNormalAttackHit` and an attack skill with `strikeDelayRounds` 2 and `Chance` 100 in slot 1, and a second attack skill with `Chance` 100 in slot 2
- **WHEN** the delayed skill activates in round 1 and the player's attack lands in rounds 1 and 2
- **THEN** round 1 has no skill event with `triggerKind` `FollowUp` and no event of the slot 2 skill, and round 2 has the slot 2 skill's event

#### Scenario: The same skill waits for its strikes to land

- **GIVEN** a player with an always-on `ReduceCooldown` `Attack` 5 on `NormalAttackHit` and one attack skill with `Chance` 100, cooldown 3 and `strikeDelayRounds` 3, activated in round 1, whose normal attack lands in round 2
- **WHEN** rounds 3 and 4 run
- **THEN** in round 3 the skill does not activate, pays no cost, and the player makes a normal attack; the strikes land at the beginning of round 4; and the skill activates again at the player's action of round 5

#### Scenario: Order at the beginning of the round

- **GIVEN** a player's damage over time and restore over rounds in force, and the player's delayed strikes due in this round
- **WHEN** the round begins
- **THEN** the damage-over-time skill event is recorded first, the restore's skill event second and the `Delayed` skill event third

#### Scenario: Two skills due in the same round

- **GIVEN** a player whose slot 1 attack skill with `strikeDelayRounds` 2 failed its `Chance` roll in round 1 and activated in round 2, and whose slot 2 attack skill with `strikeDelayRounds` 3 activated in round 1
- **WHEN** round 4 begins
- **THEN** the `Delayed` skill event of the slot 2 skill and its attack events are recorded before those of the slot 1 skill

#### Scenario: The landing can end the battle

- **GIVEN** a monster with 300 HP and the player's delayed hit of 400 after armor due in this round
- **WHEN** the round begins
- **THEN** the monster's defeat is recorded after the attack event and no later step of the round runs

#### Scenario: A reflection of the landing can fell the caster

- **GIVEN** a player at 50 HP with physical armor 0 whose delayed physical hit of 400 before armor is due in this round, and a monster with 1000 HP and a `Reflect` of 100 percent in force
- **WHEN** the round begins
- **THEN** the attack event is followed by the monster's `Reflected` skill event, the player's defeat is recorded and no later step of the round runs

#### Scenario: A monster's landing that fells the pet

- **GIVEN** a monster whose delayed strikes of 2 hits were activated while its target was the pet, and a pet that the first hit brings to 0 HP
- **WHEN** the round in which they are due begins
- **THEN** the second hit is thrown at the pet at 0 HP, the pet's defeat is recorded after it, the battle goes on, and the later steps of the round run

#### Scenario: A delayed hit sets off the opponent's rescue

- **GIVEN** a monster with maximum HP 1000 at 300 HP holding an always-on `Rescue` below 25 percent that restores 40 percent with `uses` 1, and a player's delayed strikes of 2 hits of 100 after armor each due in this round
- **WHEN** the round begins
- **THEN** the first attack event leaves the monster at 200 HP, the monster's `Rescued` skill event with heal 400 follows it, and the second attack event leaves the monster at 500 HP

#### Scenario: A battle that ends first drops the strikes

- **GIVEN** a player who activated the skill in round 1 and defeats the monster in round 2
- **WHEN** the next battle starts
- **THEN** no `Delayed` skill event is recorded in either battle

#### Scenario: A stunned or silenced caster's strikes still land

##### Example: the caster's state in the round the strikes are due

| State | Delayed strikes |
| --- | --- |
| stunned in that round | thrown |
| silenced in that round | thrown |
| neither | thrown |

- **WHEN** the round of a row begins
- **THEN** the strikes are thrown as the row says

#### Scenario: A guaranteed strike is neither applied nor used up

- **GIVEN** a player holding an always-on `GuaranteedStrike` with both values true, whose delayed hit judged as physical is due in round 3, against a monster the player's physical hits would always miss, and the monster's physical hit missed the player in round 2 after the player's action
- **WHEN** round 3 runs
- **THEN** the delayed hit misses, and the player's normal attack of round 3 lands as a critical

#### Scenario: No skill follows a delayed hit

- **GIVEN** a player with an always-on skill of timing `AfterNormalAttackHit` whose delayed hit lands at the beginning of round 3
- **WHEN** round 3 begins
- **THEN** no skill event with `triggerKind` `FollowUp` is recorded before the player's action of round 3

#### Scenario: Effects that wait are decided at the landing

- **GIVEN** a level with `strikeDelayRounds` 2, one entry and a `StatChange` on the opponent's physical armor of −20 percent with `rounds` 2 and `when` `AnyStrikeHit`, activated in round 1
- **WHEN** the delayed hit lands in round 3
- **THEN** the effect is not in force in rounds 1 and 2, is in force for the hits made later in round 3 and for those of round 4, and is not in force in round 5

#### Scenario: An effect on hit of a delayed entry

- **GIVEN** a level with `strikeDelayRounds` 2 and one entry of 2 hits whose `onHit` lowers the opponent's magic armor by 20 percent with `rounds` 1, activated in round 1
- **WHEN** both delayed hits land in round 3
- **THEN** the second delayed hit and the caster's attack of round 3 are computed against the lowered armor, and the caster's attack of round 4 is not

#### Scenario: The values of the landing round are used

- **GIVEN** a player with magic damage 100 to 100 who activates a level with `strikeDelayRounds` 2 and one entry `MagicDamage` 400% in round 1, and a support skill that raises the caster's magic damage by 50% for 3 rounds whose `Chance` roll fails in round 1 and passes in round 2
- **WHEN** the delayed hit lands in round 3 without a critical
- **THEN** its damage before armor is 600

#### Scenario: An effect in its last round still counts at the landing

- **GIVEN** a monster whose `DamageReduction` of 50 percent with `rounds` 2 was activated in round 1, and a player whose delayed hit of 400 after armor is due in round 3
- **WHEN** round 3 runs
- **THEN** the delayed hit deals 200, and the player's hit later in round 3 is not reduced

#### Scenario: The SP paid at the activation is used

- **GIVEN** a player with magic damage 100 to 100 whose level costs 50 SP and has `strikeDelayRounds` 2 and one entry `MagicDamage` 100% with `DamagePerSkillPointSpent` 1, activated in round 1, and whose SP changes in round 2
- **WHEN** the delayed hit lands in round 3 without a critical
- **THEN** its damage before armor is 150

#### Scenario: The monster's target

##### Example: a monster's delayed strikes activated while its target was the pet

| The pet when the strikes are due | Thrown at |
| --- | --- |
| still in the fight | the pet |
| has left the fight | the player |

- **WHEN** the strikes are due
- **THEN** they are thrown at the combatant of the row

#### Scenario: A pet that falls loses its pending strikes

- **GIVEN** a pet whose carried skill has `strikeDelayRounds` 2, activated in round 1
- **WHEN** the pet falls in round 2
- **THEN** no `Delayed` skill event of the pet is recorded in round 3

#### Scenario: Load checks

##### Example: levels

| Level | Result |
| --- | --- |
| strikes, cooldown 10, `strikeDelayRounds` 2 | loads |
| strikes, cooldown 2, `strikeDelayRounds` 2 | loads |
| strikes, cooldown 4, `strikeDelayRounds` 2 and `ResetCooldown` with `when` `AnyStrikeCritical` | loads |
| strikes, cooldown 1, `strikeDelayRounds` 2 | refused |
| strikes, `strikeDelayRounds` 0 | refused |
| strikes, `strikeDelayRounds` 11 | refused |
| no strikes, `strikeDelayRounds` 2 | refused |
| a skill with timing `AfterNormalAttackHit`, `strikeDelayRounds` 1 | refused |

- **WHEN** the content is loaded with the level of a row
- **THEN** the result is as the row says, and a refusal names the skill and the level

#### Scenario: Summary line

- **WHEN** the summary is generated for a level with `strikeDelayRounds` 2 and one entry `MagicDamage` 400% `Magic`
- **THEN** the strike line is `2 回合後造成 400% 魔法傷害`

### Requirement: Skills can follow the caster's normal attack

A skill SHALL accept the timing `AfterNormalAttackHit`. Such a skill SHALL have the role `Support` and strikes at every level. It SHALL be tried right after a normal attack of its caster lands, whether or not it leaves the defender standing (capability `battle-turn-flow`, requirement "An action is thrown in full at the target it began with"): a hit of an attack skill SHALL count as a normal attack only when its strike entry has `countsAsNormalAttack` true (see 「A strike entry can count as a normal attack」), a hit thrown by a skill of this timing SHALL NOT count as a normal attack, and a normal attack of the caster's pet SHALL count for the pet's own skills of this timing and not for the caster's. A skill without conditions SHALL always activate; a skill with conditions SHALL follow the activation rules of a skill with timing `AfterHit`. On activation a skill event of the skill with `triggered` true and `triggerKind` `FollowUp` SHALL be recorded at the time of the normal attack, and the hits of its strikes SHALL be thrown at once as hits of a skill's strikes are: each with its own hit and critical rolls, its entry's adjustments and `onHit` effects, and the level's effects with `when`. These hits SHALL try the caster's skills of timing `AfterHit` and `AfterMagicHit` as other hits do. An entry of source `NormalAttack` SHALL compute each hit as the caster's normal attack is computed, with the damage before defense multiplied by `percent` ÷ 100.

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

- **WHEN** the caster's action is an attack skill whose strike entries do not have `countsAsNormalAttack` true and its hits land
- **THEN** the skill is not tried

#### Scenario: The extra hit is not followed again

- **WHEN** the extra hit lands
- **THEN** no further extra hit is thrown in that action

#### Scenario: A stun from the extra hit

- **GIVEN** the strike has the `onHit` effect `Stun` with chance 50 for 1 round, the caster acts first and the extra hit lands
- **WHEN** the opponent comes to act in the same round
- **THEN** the opponent's stun roll is made at 50% before its action, as for any `Stun` effect in force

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

#### Scenario: Armor broken on the pet counts for the later hits on it

- **GIVEN** a monster's entry of 3 hits whose `onHit` lowers the opponent's physical armor by 20% for 3 rounds, a pet that acts this round and a player with physical armor 100 each, the first hit landing on the pet and the second bringing the pet to 0 HP
- **WHEN** the action is resolved
- **THEN** the first hit is reduced by armor 100, the second by armor 80, and the third is resolved against the pet at 0 HP and reduced by armor 80; the player's armor and HP do not change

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
