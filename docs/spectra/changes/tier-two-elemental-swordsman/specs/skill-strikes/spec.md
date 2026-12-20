## ADDED Requirements

### Requirement: Part of a hit can be true damage

A strike entry SHALL accept the adjustment `TrueDamageShare` with `percent`, a number from 1 to 100 with decimals allowed as for `IgnoreArmor`, and without `amount`, `chance` or `opponentHitPointsBelow`. For every part of every hit of the entry that lands, the part's damage before armor — after the critical, the element multiplier and bonus damage — SHALL be split: the true share is that damage × `percent` ÷ 100, rounded half away from zero, and the rest is the damage minus the true share. The rest SHALL pass the armor of the part's damage type (with armor ignoring and penetration), magic resistance and damage reduction as the whole part did before; the true share SHALL pass none of them. The part's damage SHALL be the two added together. A part whose damage before armor is 0 or less SHALL NOT be split: it SHALL be resolved exactly as without the adjustment, with the same damage and the same random numbers. When the damage before armor is above 0 and the rest is 0 — with `percent` 100, or when rounding leaves nothing — nothing SHALL be passed through armor (so the armor's minimum of 1 is not added), no magic resistance roll SHALL be made for the part, and the part's damage SHALL be the true share. When the rest is above 0, the part SHALL consume the same random numbers as without the adjustment. The adjustment SHALL NOT change the hit, critical and damage rolls of the part.

The part SHALL keep its damage type in the attack event, and the event SHALL have no new field. A `Reflect` SHALL use the part's whole damage before armor and its damage type as for any hit, and a `DamageCap` SHALL apply to the hit's total as for any hit. Content loading SHALL fail with a `GameContentException` that names the skill and the level when the adjustment has a `percent` outside 1 to 100, has `amount`, `chance` or `opponentHitPointsBelow`, appears twice in one entry, or is in an entry whose damage type is `True`. The adjustment SHALL work for a monster's and a pet's strike as for a player's.

The generated text of the entry SHALL describe the adjustment as `<percent>% 轉為真實傷害`.

#### Scenario: A share skips the armor

- **GIVEN** a strike of 200 physical damage before armor with `TrueDamageShare` 30, and a defender whose physical armor reduces a physical amount of 140 to 70, without damage reduction
- **WHEN** the hit lands
- **THEN** the part is 130: 70 through the armor and 60 true

#### Scenario: Damage reduction touches only the rest

- **GIVEN** the same strike and defender, the defender with a `DamageReduction` of 10 percent for physical damage
- **WHEN** the hit lands
- **THEN** the part is 123

#### Scenario: Each part of a two-sided hit is split on its own

- **GIVEN** a two-sided entry with `TrueDamageShare` 50 whose physical part is 100 and magic part is 60 before armor, and a defender with armor 0 on both sides whose magic resistance halves the magic part
- **WHEN** both parts land and the magic part is resisted
- **THEN** the physical part is 100 and the magic part is 45

#### Scenario: Nothing is left for the armor

##### Example: a defender whose physical armor reduces any physical amount to at least 1 and who would resist a magic part

| Part before armor | `percent` | True share | Rest | Part's damage | Magic resistance roll |
| --- | --- | --- | --- | --- | --- |
| physical 100 | 100 | 100 | 0 | 100 | — |
| magic 60 | 100 | 60 | 0 | 60 | not made |
| physical 1 | 50 | 1 | 0 | 1 | — |
| physical 1 | 30 | 0 | 1 | 1, the rest through the armor as before | — |
| magic 0 | 30 | not split | not split | as without the adjustment | made, as without the adjustment |
| magic 0 | 100 | not split | not split | as without the adjustment | made, as without the adjustment |
| physical 200 | 12.5 | 25 | 175 | 25 plus 175 through the armor | — |

- **WHEN** the part of a row lands
- **THEN** the shares and the damage are those of the row

#### Scenario: The event keeps the type

- **WHEN** a physical strike with `TrueDamageShare` 30 lands
- **THEN** the attack event has one part of damage type `Physical` with the added-up damage

#### Scenario: Load rules and text

##### Example: cases

| Adjustment | Result |
| --- | --- |
| `TrueDamageShare` with `percent` 30 | accepted, text `30% 轉為真實傷害` |
| `TrueDamageShare` with `percent` 100 | accepted |
| `TrueDamageShare` with `percent` 12.5 | accepted, text `12.5% 轉為真實傷害` |
| `TrueDamageShare` with `percent` 0 | refused |
| `TrueDamageShare` with `percent` 0.5 | refused |
| `TrueDamageShare` with `percent` 101 | refused |
| `TrueDamageShare` without `percent` | refused |
| `TrueDamageShare` with `chance` 50 | refused |
| `TrueDamageShare` with `amount` 10 | refused |
| `TrueDamageShare` with `opponentHitPointsBelow` 30 | refused |
| two `TrueDamageShare` in one entry | refused |
| `TrueDamageShare` in an entry with damage type `True` | refused |

- **WHEN** a skill with the adjustment of a row is loaded
- **THEN** the result is as in the row

#### Scenario: A monster's strike

- **GIVEN** a monster whose attack skill has a strike of 100 physical damage before armor with `TrueDamageShare` 100, and a player whose physical armor would reduce it
- **WHEN** the hit lands
- **THEN** the player takes 100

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
- **THEN** the skills `skill-607`, `skill-701`, `skill-703`, `skill-705`, `skill-708`, `skill-711`, `skill-721`, `skill-731`, `skill-741`, `skill-751`, `skill-761`, `skill-771` and `skill-791` have strikes at every level and no other skill has strikes

#### Scenario: A two-sided source is loaded with its two percentages

- **WHEN** the content has an attack skill whose level 1 has `"strikes": [{ "source": "BothDamage", "physicalPercent": 90, "magicPercent": 120 }]`
- **THEN** the loaded level has one entry of source `BothDamage` with physical percent 90 and magic percent 120, one hit
