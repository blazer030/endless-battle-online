## MODIFIED Requirements

### Requirement: Part of a hit can be true damage

A strike entry SHALL accept the adjustment `TrueDamageShare` with `percent`, a number from 1 to 100 with decimals allowed as for `IgnoreArmor`, and without `amount`, `chance` or `opponentHitPointsBelow`. For every part of every hit of the entry that lands, the part's damage before armor — after the critical, the element multiplier and bonus damage — SHALL be split: the true share is that damage × `percent` ÷ 100, rounded half away from zero, and the rest is the damage minus the true share. The rest SHALL pass the armor of the part's damage type (with armor ignoring and penetration), magic resistance and damage reduction as the whole part did before; the true share SHALL pass none of them. The part's damage SHALL be the two added together. A part whose damage before armor is 0 or less SHALL NOT be split: it SHALL be resolved exactly as without the adjustment, with the same damage and the same random numbers. When the damage before armor is above 0 and the rest is 0 — with `percent` 100, or when rounding leaves nothing — nothing SHALL be passed through armor (so the armor's minimum of 1 is not added), no magic resistance roll SHALL be made for the part, and the part's damage SHALL be the true share. When the rest is above 0, the part SHALL consume the same random numbers as without the adjustment. The adjustment SHALL NOT change the hit, critical and damage rolls of the part.

The part SHALL keep its damage type in the attack event and SHALL carry `trueDamage`: the true share that is included in the part's damage, and 0 for a part that missed, was not split, belongs to an entry without the adjustment, or has the damage type `True`. The game API SHALL carry `trueDamage` on every part of an attack event. A `Reflect` SHALL use the part's whole damage before armor and its damage type as for any hit, and a `DamageCap` SHALL apply to the hit's total as for any hit: what it takes off a part SHALL come off the part's rest first and off its true share only when the rest is 0, so `trueDamage` is never above the part's damage. Content loading SHALL fail with a `GameContentException` that names the skill and the level when the adjustment has a `percent` outside 1 to 100, has `amount`, `chance` or `opponentHitPointsBelow`, appears twice in one entry, or is in an entry whose damage type is `True`. The adjustment SHALL work for a monster's and a pet's strike as for a player's.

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
- **THEN** the attack event has one part of damage type `Physical` whose damage is the two shares added up and whose `trueDamage` is the true share: for the strike of "A share skips the armor", damage 130 and `trueDamage` 60

#### Scenario: Parts without a true share

- **WHEN** a normal attack lands, a strike without the adjustment lands, and a strike with `TrueDamageShare` 30 misses
- **THEN** every part of those attack events has `trueDamage` 0

#### Scenario: A damage cap takes the rest first

- **GIVEN** a part of 130 with `trueDamage` 60, and a defender whose `DamageCap` leaves 50 of it
- **WHEN** the hit lands
- **THEN** the part's damage is 50 and its `trueDamage` is 50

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
