## MODIFIED Requirements

### Requirement: Triggered effects last their rounds

An effect that comes into force from an entry's `onHit` or from a level effect with `when` SHALL last for its `rounds`, counted as for an effect of a support skill activated in the current round (rounds 0 and 1 both last to the end of the current round). It SHALL NOT end when the action ends, even when it acts on the caster, and the load check that limits an attack skill's effects on the caster to rounds 0 or 1 SHALL NOT apply to it. A skill SHALL NOT activate again while it would still be lasting: the rounds a level lasts SHALL be the largest rounds among its `effects` (with or without `when`) and the `onHit` effects of its entries, whether or not they were triggered, and at least 1. A layered damage over time in an `onHit` list (capability `skill-effects`, "Damage over time can build up in layers") SHALL NOT be counted among them: it keeps its own rounds on the combatant it afflicts and SHALL NOT keep its skill lasting.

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

#### Scenario: A layered damage over time is not counted

##### Example: when the skill can activate again

| Level, activated in round 1 | Next round it can activate |
| --- | --- |
| cooldown 1, one entry whose `onHit` is a layered `DamageOverTime` of 4 rounds | 3 |
| cooldown 1, one entry whose `onHit` is a `DamageOverTime` of 4 rounds without `layers` | 5 |
| cooldown 1, one entry whose `onHit` has a layered `DamageOverTime` of 4 rounds and a `StatChange` on the opponent of 3 rounds | 4 |

- **WHEN** the battle goes on after the activation of a row
- **THEN** the skill is not activated before the round of the row and can be activated in it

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
- **THEN** the skills `skill-607`, `skill-701`, `skill-703`, `skill-705`, `skill-708`, `skill-711`, `skill-721`, `skill-731`, `skill-741`, `skill-751`, `skill-761`, `skill-771`, `skill-791` and `skill-801` have strikes at every level and no other skill has strikes

#### Scenario: A two-sided source is loaded with its two percentages

- **WHEN** the content has an attack skill whose level 1 has `"strikes": [{ "source": "BothDamage", "physicalPercent": 90, "magicPercent": 120 }]`
- **THEN** the loaded level has one entry of source `BothDamage` with physical percent 90 and magic percent 120, one hit
---
