## MODIFIED Requirements

### Requirement: Attack skill levels can define a strike

A skill level in the content SHALL accept an optional `strikes` list of one or more entries, resolved in the order they are written. Each entry SHALL have `source` (`PhysicalDamage`, `MagicDamage`, `BothDamage`, `NormalAttack`, `Strength`, `Intelligence`, `Agility` or `Spirit`), `percent` (a number greater than 0 and at most 10000, decimals allowed), `damageType` (`Physical`, `Magic` or `True`), `judgedAs` (`Physical` or `Magic`) and an optional `hits` (an integer of 1 or more; 1 when omitted). The hits of a level SHALL be the sum of the hits of its entries and SHALL be at most 20. The judged side of an entry SHALL be the side of its source when the source is `PhysicalDamage` (physical) or `MagicDamage` (magic), and `judgedAs` when the source is a base stat. An entry whose source is `NormalAttack` SHALL have neither `damageType` nor `judgedAs`: its damage type and judged side SHALL be those of the caster's normal attack. An entry whose source is `BothDamage` SHALL have `physicalPercent` and `magicPercent` (each a number greater than 0 and at most 10000, decimals allowed) instead of `percent`, and neither `damageType` nor `judgedAs`: each of its hits SHALL have a physical part and a magic part. An entry of any other source SHALL have neither `physicalPercent` nor `magicPercent`. A level without `strikes` SHALL behave as before this capability existed. The skills imported from the original game SHALL NOT define strikes; the skills of the `tier-one-job-skills` capability MAY.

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
- **THEN** the skills `skill-607`, `skill-701`, `skill-703`, `skill-705`, `skill-708`, `skill-711`, `skill-721`, `skill-731`, `skill-741`, `skill-751` and `skill-771` have strikes at every level and no other skill has strikes

#### Scenario: A two-sided source is loaded with its two percentages

- **WHEN** the content has an attack skill whose level 1 has `"strikes": [{ "source": "BothDamage", "physicalPercent": 90, "magicPercent": 120 }]`
- **THEN** the loaded level has one entry of source `BothDamage` with physical percent 90 and magic percent 120, one hit

### Requirement: A strike entry can wait for the earlier entries

An entry of a level's `strikes` list SHALL accept an optional `when` whose value is `AllPreviousStrikesHit` or `AllPreviousStrikesCritical`. An entry with `AllPreviousStrikesHit` SHALL be thrown only when every hit of every earlier entry thrown in the same activation landed. An entry with `AllPreviousStrikesCritical` SHALL be thrown only when every hit of every earlier entry thrown in the same activation landed as a critical hit; a hit of two parts SHALL count as a critical hit when at least one part that landed is a critical. Otherwise the entry SHALL be skipped: no hit roll, no miss, no event. A skipped entry SHALL NOT count as a miss, and it SHALL keep a level effect's `AllStrikesHit` from holding: `AllStrikesHit` holds only when every hit of the level's list was thrown and landed (「Level effects can wait for the strikes」), whichever value skipped the entry; `AnyStrikeHit` and `AnyStrikeCritical` SHALL be decided on the hits that were thrown. Content loading SHALL fail with a `GameContentException` that names the skill and the level for any other value and for a `when` on the first entry. The strike line of the effect summary SHALL write an entry with `AllPreviousStrikesHit` as `全部命中後再造成 <its usual phrase>` and an entry with `AllPreviousStrikesCritical` as `全部暴擊後再造成 <its usual phrase>`. Both values SHALL behave the same in a monster's skill and in the skill a pet carries.

#### Scenario: Thrown or skipped

##### Example: two entries of 1 hit, then a third with `when`

| First | Second | Third |
| --- | --- | --- |
| hit | hit | thrown |
| hit | miss | skipped |
| miss | hit | skipped |

- **WHEN** the skill is activated with the outcomes of a row
- **THEN** the third entry is thrown or skipped as in the row

#### Scenario: AllStrikesHit with an entry skipped after a miss

- **GIVEN** a level with two entries, the second with `when` `AllPreviousStrikesHit`, and a level effect with `when` `AllStrikesHit`
- **WHEN** the first entry misses
- **THEN** the second is skipped and the level effect does not come into force
- **AND** when the first and the second both land, the level effect comes into force

#### Scenario: Load check

- **WHEN** the first entry of a level has `when` `AllPreviousStrikesHit`
- **THEN** loading throws a `GameContentException` that names the skill and the level

#### Scenario: Summary line

- **WHEN** the summary is generated for entries `PhysicalDamage` 150% 1 hit, `PhysicalDamage` 150% 1 hit, and `PhysicalDamage` 75% 1 hit with `when` `AllPreviousStrikesHit`
- **THEN** the strike line is `造成 150% 物理傷害，再造成 150% 物理傷害，全部命中後再造成 75% 物理傷害`

#### Scenario: Thrown or skipped by critical hits

##### Example: an entry of 4 hits, then a second entry with `when` `AllPreviousStrikesCritical`

| The four hits | Second entry |
| --- | --- |
| all four land as critical hits | thrown |
| three land as critical hits, one lands without a critical | skipped |
| three land as critical hits, one misses | skipped |
| none is a critical hit | skipped |

- **WHEN** the skill is activated with the outcomes of a row
- **THEN** the second entry is thrown or skipped as in the row, and a skipped entry draws no random number and records no event

#### Scenario: An entry skipped for want of critical hits keeps AllStrikesHit from holding

- **GIVEN** a level whose first entry has 4 hits and whose second entry has `when` `AllPreviousStrikesCritical`, and a level effect with `when` `AllStrikesHit`

##### Example: the four hits all land

| The four hits | Second entry | Level effect with `AllStrikesHit` |
| --- | --- | --- |
| all four are critical, and the fifth hit lands | thrown | comes into force |
| all four are critical, and the fifth hit misses | thrown | does not come into force |
| three are critical, one lands without a critical | skipped | does not come into force |

- **WHEN** the skill is activated with the outcomes of a row
- **THEN** the second entry and the level effect are as in the row, and a level effect with `when` `AnyStrikeHit` comes into force in every row

#### Scenario: A two-sided hit counts with one critical part

- **GIVEN** a level whose first entry is of source `BothDamage` with 1 hit and whose second entry has `when` `AllPreviousStrikesCritical`
- **WHEN** the physical part lands without a critical and the magic part lands as a critical
- **THEN** the second entry is thrown

#### Scenario: Summary line for the critical condition

- **WHEN** the summary is generated for entries `MagicDamage` 75% of 4 hits and `MagicDamage` 75% of 1 hit with `when` `AllPreviousStrikesCritical`
- **THEN** the strike line is `造成 4 次 75% 魔法傷害，全部暴擊後再造成 75% 魔法傷害`

#### Scenario: A monster's entry waits for critical hits

- **GIVEN** a monster whose attack skill has an entry of 2 hits and a second entry with `when` `AllPreviousStrikesCritical`
- **WHEN** both hits land on the player as critical hits
- **THEN** the second entry is thrown at the player

## ADDED Requirements

### Requirement: A level's strikes can be delayed

A level that has strikes SHALL accept an optional `strikeDelayRounds`, an integer from 1 to 10. A level without the field SHALL behave as before this requirement existed.

When a level with `strikeDelayRounds` N is activated in round R, the skill event SHALL be recorded, the costs paid and the cooldown started as for any attack skill, and the strikes SHALL NOT be thrown in that action: as an exception to 「A strike replaces the normal attack of that action」, the action SHALL go on as the action of an attack skill whose level has no strikes, so the caster makes the attack of its normal attack, and the level's effects without `when` SHALL come into force at the activation as those of a level without strikes do. That attack belongs to an action in which an attack skill activated: as with any attack skill whose level has no strikes, its hits SHALL NOT count as a normal attack — no skill of timing `AfterNormalAttackHit` is tried and no effect with `trigger` `NormalAttackHit` comes into force — and no other attack skill SHALL be tried in that action. The caster SHALL act as usual in the rounds that follow.

While the strikes of an activation are waiting to land, the same skill SHALL NOT activate again: when it is tried it SHALL be skipped as a skill on cooldown is — no condition checked, no random number drawn, no cost paid — and the next attack skill SHALL be tried.

The strikes SHALL be thrown at the beginning of round R + N, in step 2 of the round order (capability `battle-turn-flow`) after the restores over rounds and before the countdown of step 3: the player's pending strikes first, then the pet's, then the monster's; pending strikes of several skills of one combatant SHALL be thrown in the order the skills were activated. Every entry and every hit SHALL be resolved as a hit of a skill's strike is resolved in an action — source, judged side, hit and critical, adjustments, `when` of an entry, defense, magic resistance, `DamageReduction`, `DamageCap`, `onHit` effects, skills that follow a magic hit, `stacking`, `extension`, `Reflect`, `Execute`, `Endure` and the `Rescue` check after each hit (capability `skill-effects`, 「Restoring once when HP falls low」) — with the values both combatants have at that moment. Because the landing comes before the countdown, an effect of either side whose last round was round R + N − 1 SHALL still apply to the delayed hits and SHALL NOT apply to the hits made later in round R + N. A `DamagePerSkillPointSpent` adjustment SHALL use the SP paid at the activation. The battle SHALL end at once when the player or the monster is brought to 0 HP, also when a `Reflect` brings the caster to 0 HP. A pet brought to 0 HP by a monster's delayed strikes SHALL leave the fight without ending the battle, as it does under damage over time, and the hits not yet thrown SHALL be thrown at the player.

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
- **THEN** the pet's defeat is recorded, the battle goes on, the second hit is thrown at the player, and the later steps of the round run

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

### Requirement: An effect can shorten the skill's cooldown

An effect of kind `ShortenCooldown` SHALL have `percent`, an integer from 1 to 99, and a `when`, and SHALL be allowed only in the `effects` list of a level that has strikes and a cooldown of 1 or more; it SHALL have no other field than `kind`, `percent` and `when`. The shortened cooldown SHALL be the level's cooldown × (100 − `percent`) ÷ 100, rounded half away from zero. When the effect's `when` holds after the hits it waits for — the hits of the action, or the delayed hits of a level with `strikeDelayRounds` — the remaining cooldown of the skill SHALL go down by the level's cooldown minus the shortened cooldown, not below 0, at which the skill is off cooldown. With no other change to its cooldown, a skill activated in round R SHALL therefore be able to activate again from round R + the shortened cooldown + 1. What a `ReduceCooldown` took off the remaining cooldown before, and what it takes off afterwards, SHALL be kept. When the `when` does not hold, the cooldown SHALL count as usual. A `ResetCooldown` or a `ShortenCooldown` in a level with `strikeDelayRounds` SHALL be decided at the landing (「A level's strikes can be delayed」), and the skill SHALL NOT activate again in the round of the landing. The effect SHALL behave the same in a monster's skill and in the skill a pet carries.

Content loading SHALL fail with a `GameContentException` that names the skill and the level when a `ShortenCooldown` has no `when`, has a `percent` below 1 or above 99, is in an `onHit` list, is in a level without strikes or with cooldown 0, has `rounds`, `chance`, `trigger`, `whileHitPointsBelow`, `extension` or `openingRounds`, or is in a level that also has a `ResetCooldown`. Saving a draft in the admin and the admin's effect preview SHALL apply the same checks. The effect summary SHALL write it as `冷卻縮短 <percent>%` after the prefix of its `when`.

#### Scenario: A critical hit shortens the cooldown

##### Example: activated in round 1 with `ShortenCooldown` and `when` `AnyStrikeCritical`

| Cooldown | `percent` | `strikeDelayRounds` | The hit | Next round in which it can be chosen |
| --- | --- | --- | --- | --- |
| 4 | 50 | — | critical in round 1 | 4 |
| 4 | 50 | — | not critical | 6 |
| 5 | 50 | — | critical in round 1 | 5 |
| 10 | 50 | 2 | critical in round 3 | 7 |
| 10 | 50 | 2 | not critical in round 3 | 12 |
| 6 | 75 | 2 | critical in round 3 | 4 |

- **WHEN** the battle runs on from the activation of a row
- **THEN** the skill can be chosen again from the round of the row

#### Scenario: Other cooldown reductions are kept

- **GIVEN** a caster with an always-on `ReduceCooldown` `Attack` 1 on `NormalAttackHit` and an attack skill with `Chance` 100, cooldown 10, `strikeDelayRounds` 2 and `ShortenCooldown` 50 with `when` `AnyStrikeCritical`, activated in round 1, whose normal attack lands in every round from round 2 on

##### Example: next activation

| The hit that lands in round 3 | Round in which the skill activates again |
| --- | --- |
| critical | 5 |
| not critical | 7 |

- **WHEN** the battle runs on
- **THEN** the skill activates again in the round of the row

#### Scenario: A reset decided at the landing

- **GIVEN** an attack skill with `Chance` 100, cooldown 4, `strikeDelayRounds` 2 and `ResetCooldown` with `when` `AnyStrikeCritical`, activated in round 1

##### Example: next activation

| The hit that lands in round 3 | Round in which the skill activates again |
| --- | --- |
| critical | 4 |
| not critical | 6 |

- **WHEN** the battle runs on
- **THEN** the skill activates again in the round of the row

#### Scenario: Load checks

##### Example: placements

| Effect | Result |
| --- | --- |
| `ShortenCooldown` 50 with `when` `AnyStrikeCritical` in a level with strikes and cooldown 10 | loads |
| `ShortenCooldown` 50 with `when` `AnyStrikeCritical` in a level with strikes, cooldown 10 and `strikeDelayRounds` 2 | loads |
| `ShortenCooldown` 50 without `when` | refused |
| `ShortenCooldown` 0 with `when` `AnyStrikeHit` | refused |
| `ShortenCooldown` 100 with `when` `AnyStrikeHit` | refused |
| `ShortenCooldown` 50 in an `onHit` list | refused |
| `ShortenCooldown` 50 with `when` in a level without strikes | refused |
| `ShortenCooldown` 50 with `when` and `rounds` 2 | refused |
| `ShortenCooldown` 50 with `when` in a level that also has `ResetCooldown` | refused |

- **WHEN** the content is loaded with the effect of a row
- **THEN** the result is as the row says, and a refusal names the skill and the level

#### Scenario: Summary line

- **WHEN** the summary is generated for a level with `strikeDelayRounds` 2, one entry `MagicDamage` 400% `Magic` and `ShortenCooldown` 50 with `when` `AnyStrikeCritical`
- **THEN** the effect text is `2 回合後造成 400% 魔法傷害、任一下暴擊後 冷卻縮短 50%`
