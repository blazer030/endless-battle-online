## MODIFIED Requirements

### Requirement: A strike entry can wait for the earlier entries

An entry of a level's `strikes` list SHALL accept an optional `when` whose value is `AllPreviousStrikesHit` or `AllPreviousStrikesCritical`. An entry with `AllPreviousStrikesHit` SHALL be thrown only when every hit of every earlier entry thrown in the same activation landed. An entry with `AllPreviousStrikesCritical` SHALL be thrown only when every hit of every earlier entry thrown in the same activation landed as a critical hit; a hit of two parts SHALL count as a critical hit when at least one part that landed is a critical. Otherwise the entry SHALL be skipped: no hit roll, no miss, no event. A skipped entry SHALL NOT count for a level effect's `when` (`AllStrikesHit` considers only the hits thrown). Content loading SHALL fail with a `GameContentException` that names the skill and the level for any other value and for a `when` on the first entry. The strike line of the effect summary SHALL write an entry with `AllPreviousStrikesHit` as `全部命中後再造成 <its usual phrase>` and an entry with `AllPreviousStrikesCritical` as `全部暴擊後再造成 <its usual phrase>`. Both values SHALL behave the same in a monster's skill and in the skill a pet carries.

#### Scenario: Thrown or skipped

##### Example: two entries of 1 hit, then a third with `when`

| First | Second | Third |
| --- | --- | --- |
| hit | hit | thrown |
| hit | miss | skipped |
| miss | hit | skipped |

- **WHEN** the skill is activated with the outcomes of a row
- **THEN** the third entry is thrown or skipped as in the row

#### Scenario: A skipped entry does not break AllStrikesHit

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

When a level with `strikeDelayRounds` N is activated in round R, the skill event SHALL be recorded, the costs paid and the cooldown started as for any attack skill, and the strikes SHALL NOT be thrown in that action: as an exception to 「A strike replaces the normal attack of that action」, the action SHALL go on as the action of an attack skill whose level has no strikes, so the caster makes its normal attack, and the level's effects without `when` SHALL come into force at the activation as those of a level without strikes do. The caster SHALL act as usual in the rounds that follow.

The strikes SHALL be thrown at the beginning of round R + N, in step 2 of the round order (capability `battle-turn-flow`) after the restores over rounds and before the countdown of step 3: the player's pending strikes first, then the pet's, then the monster's; several pending skills of one combatant SHALL be thrown in the order they were activated. Every entry and every hit SHALL be resolved as a hit of a skill's strike is resolved in an action — source, judged side, hit and critical, adjustments, `when` of an entry, defense, magic resistance, `DamageReduction`, `DamageCap`, `onHit` effects, skills that follow a magic hit, `stacking`, `extension`, `Reflect`, `Execute` and `Endure` — with the values both combatants have at that moment. A `DamagePerSkillPointSpent` adjustment SHALL use the SP paid at the activation. The battle SHALL end at once when a side is brought to 0 HP, as in any step of the round.

The delayed strikes are not an action: they SHALL be thrown also when the caster is stunned or silenced at that moment, SHALL NOT count as a normal attack, SHALL NOT be followed by a skill that follows a normal attack, and a `GuaranteedStrike` in force SHALL neither apply to them nor be used up by them. The level's effects with `when` SHALL be decided after the last delayed hit thrown, not at the activation.

The player's and the pet's delayed strikes SHALL be thrown at the monster. A monster's delayed strikes SHALL be thrown at the combatant that was its target in the round of the activation; when that was the pet and the pet has left the fight, they SHALL be thrown at the player. A pet that leaves the fight SHALL lose its pending strikes. Pending strikes SHALL be dropped when the battle ends before they are due.

The landing SHALL be recorded as a skill event of the skill with `triggered` true and `triggerKind` `Delayed`, followed by one attack event for each hit thrown, and SHALL take one action of battle time.

Content loading SHALL fail with a `GameContentException` that names the skill and the level when `strikeDelayRounds` is below 1 or above 10, is on a level without strikes, is on a skill whose timing is `AfterNormalAttackHit`, or is greater than the level's cooldown. The strike line of the effect summary SHALL begin with `<N> 回合後` for such a level.

#### Scenario: The strikes land two rounds later

- **GIVEN** a player with magic damage 100 to 100 whose attack skill has `Chance` 100, cooldown 10, `strikeDelayRounds` 2 and one entry `MagicDamage` 400% `Magic`, and a monster with magic armor 0 that survives
- **WHEN** rounds 1 to 3 run and the delayed hit is neither critical nor resisted
- **THEN** round 1 has the skill event of the activation followed by the player's normal attack, round 2 has the player's normal attack and no event of the skill, and round 3 has, right after the round event and before any potion, a skill event with `triggerKind` `Delayed` followed by an attack event of 400 damage, and later the player's normal attack

#### Scenario: Order at the beginning of the round

- **GIVEN** a player's damage over time and restore over rounds in force, and the player's delayed strikes due in this round
- **WHEN** the round begins
- **THEN** the damage-over-time skill event is recorded first, the restore's skill event second and the `Delayed` skill event third

#### Scenario: The landing can end the battle

- **GIVEN** a monster with 300 HP and the player's delayed hit of 400 after armor due in this round
- **WHEN** the round begins
- **THEN** the monster's defeat is recorded after the attack event and no later step of the round runs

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

#### Scenario: Effects that wait are decided at the landing

- **GIVEN** a level with `strikeDelayRounds` 2, one entry and a `StatChange` on the opponent with `when` `AnyStrikeHit`, activated in round 1
- **WHEN** the delayed hit lands in round 3
- **THEN** the effect is not in force in rounds 1 and 2 and comes into force after the hit in round 3

#### Scenario: The values of the landing round are used

- **GIVEN** a player with magic damage 100 to 100 who activates a level with `strikeDelayRounds` 2 and one entry `MagicDamage` 400% in round 1, and a support skill that raises the caster's magic damage by 50% for 3 rounds activated in round 2
- **WHEN** the delayed hit lands in round 3 without a critical
- **THEN** its damage before armor is 600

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

An effect of kind `ShortenCooldown` SHALL have `percent`, an integer from 1 to 99, and a `when`, and SHALL be allowed only in the `effects` list of a level that has strikes and a cooldown of 1 or more; it SHALL have no other field than `kind`, `percent` and `when`. When its `when` holds after the hits it waits for — the hits of the action, or the delayed hits of a level with `strikeDelayRounds` — the cooldown that the activation started SHALL be counted as the level's cooldown × (100 − `percent`) ÷ 100, rounded half away from zero, in place of the level's cooldown: a skill activated in round R SHALL be able to activate again from round R + that value + 1, and at its caster's next action when that round has already come. When the `when` does not hold, the cooldown SHALL count as usual. The effect SHALL behave the same in a monster's skill and in the skill a pet carries.

Content loading SHALL fail with a `GameContentException` that names the skill and the level when a `ShortenCooldown` has no `when`, has a `percent` below 1 or above 99, is in an `onHit` list, is in a level without strikes or with cooldown 0, has `rounds`, `chance`, `trigger`, `whileHitPointsBelow`, `extension` or `openingRounds`, or is in a level that also has a `ResetCooldown`. The effect summary SHALL write it as `冷卻縮短 <percent>%` after the prefix of its `when`.

#### Scenario: A critical hit shortens the cooldown

##### Example: activated in round 1 with `ShortenCooldown` and `when` `AnyStrikeCritical`

| Cooldown | `percent` | `strikeDelayRounds` | The hit | Next round in which it can be chosen |
| --- | --- | --- | --- | --- |
| 4 | 50 | — | critical in round 1 | 4 |
| 4 | 50 | — | not critical | 6 |
| 5 | 50 | — | critical in round 1 | 5 |
| 10 | 50 | 2 | critical in round 3 | 7 |
| 10 | 50 | 2 | not critical in round 3 | 12 |
| 4 | 75 | 2 | critical in round 3 | 3, at the caster's action of that round |

- **WHEN** the battle runs on from the activation of a row
- **THEN** the skill can be chosen again from the round of the row

#### Scenario: Load checks

##### Example: placements

| Effect | Result |
| --- | --- |
| `ShortenCooldown` 50 with `when` `AnyStrikeCritical` in a level with strikes and cooldown 10 | loads |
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
