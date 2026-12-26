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

A strike entry SHALL accept an optional `countsAsNormalAttack`, true or false, taken as false when it is absent. A hit of an entry with `countsAsNormalAttack` true SHALL stay a hit of an attack skill in every respect — its source, percent, adjustments and `onHit` effects, the level's effects with `when`, the `extension` trigger `AttackSkillHit` and the `stacking` trigger `AttackHit` — and SHALL in addition count as a normal attack of its caster. Right after each hit of the entry that lands (a two-sided hit lands when either part lands) and before the next hit of the action, the caster's effects with the trigger `NormalAttackHit` SHALL come into force as they do after a normal attack that lands, and then, when the defender is still standing, the caster's skills of timing `AfterNormalAttackHit` SHALL be tried as they are after a normal attack that lands.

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

#### Scenario: A follow-up that fells the defender ends the action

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

#### Scenario: A monster's follow-up that fells the pet does not end the action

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
