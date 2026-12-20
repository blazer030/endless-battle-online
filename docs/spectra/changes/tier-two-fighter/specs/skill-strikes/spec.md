## ADDED Requirements

### Requirement: A strike entry can count as a normal attack

A strike entry SHALL accept an optional `countsAsNormalAttack`, true or false, taken as false when it is absent. A hit of an entry with `countsAsNormalAttack` true SHALL stay a hit of an attack skill in every respect — its source, percent, adjustments and `onHit` effects, the level's effects with `when`, the `extension` trigger `AttackSkillHit` and the `stacking` trigger `AttackHit` — and SHALL in addition count as a normal attack of its caster. Right after each hit of the entry that lands (a two-sided hit lands when either part lands) and before the next hit of the action, the caster's effects with the trigger `NormalAttackHit` SHALL come into force as they do after a normal attack that lands, and then, when the defender is still standing, the caster's skills of timing `AfterNormalAttackHit` SHALL be tried as they are after a normal attack that lands.

The hits thrown by such a follow-up skill SHALL be computed with the modifiers in force at that moment, which include the effects of the attack skill on its caster. They SHALL NOT count as hits of the attack skill: they SHALL NOT count for a later entry's `when` (`AllPreviousStrikesHit` or `AllPreviousStrikesCritical`), for the level's effects with `when`, or for an entry's `onHit` effects. When a follow-up leaves the hero or the monster at 0 HP, or leaves the attacker itself at 0 HP (a reflection of the follow-up hit can fell the attacker, and the attacker can be a pet), the remaining hits of the action SHALL NOT be thrown and no random number SHALL be used for them. When a follow-up of a monster leaves the pet at 0 HP, the fight goes on and the remaining hits of the action SHALL be aimed at the hero, as the remaining hits of a monster's strikes are when the pet falls (capability `pet-combat`). A `MultiHit` effect SHALL NOT change the number of hits of the entry; this rule is provisional until the interaction of `MultiHit` with such entries is decided (see the Open Questions of the design).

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
- **THEN** the third, fourth and fifth hits are not thrown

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
- **THEN** a pet-defeat event is recorded, and the second and third hits are thrown at the hero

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
- **THEN** the skills `skill-607`, `skill-701`, `skill-703`, `skill-705`, `skill-708`, `skill-711`, `skill-721`, `skill-731`, `skill-741`, `skill-751`, `skill-761` and `skill-771` have strikes at every level and no other skill has strikes

#### Scenario: A two-sided source is loaded with its two percentages

- **WHEN** the content has an attack skill whose level 1 has `"strikes": [{ "source": "BothDamage", "physicalPercent": 90, "magicPercent": 120 }]`
- **THEN** the loaded level has one entry of source `BothDamage` with physical percent 90 and magic percent 120, one hit
---


### Requirement: Skills can follow the caster's normal attack

A skill SHALL accept the timing `AfterNormalAttackHit`. Such a skill SHALL have the role `Support` and strikes at every level. It SHALL be tried right after a normal attack of its caster lands and leaves the defender standing: a hit of an attack skill SHALL count as a normal attack only when its strike entry has `countsAsNormalAttack` true (see 「A strike entry can count as a normal attack」), a hit thrown by a skill of this timing SHALL NOT count as a normal attack, and a normal attack of the caster's pet SHALL count for the pet's own skills of this timing and not for the caster's. A skill without conditions SHALL always activate; a skill with conditions SHALL follow the activation rules of a skill with timing `AfterHit`. On activation a skill event of the skill with `triggered` true and `triggerKind` `FollowUp` SHALL be recorded at the time of the normal attack, and the hits of its strikes SHALL be thrown at once as hits of a skill's strikes are: each with its own hit and critical rolls, its entry's adjustments and `onHit` effects, and the level's effects with `when`. These hits SHALL try the caster's skills of timing `AfterHit` and `AfterMagicHit` as other hits do. An entry of source `NormalAttack` SHALL compute each hit as the caster's normal attack is computed, with the damage before defense multiplied by `percent` ÷ 100.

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
