## ADDED Requirements

### Requirement: Part of a hit can be true damage

A strike entry SHALL accept the adjustment `TrueDamageShare` with `percent`, a number from 1 to 100, and without `amount`, `chance` or `opponentHitPointsBelow`. For every part of every hit of the entry that lands, the part's damage before armor — after the critical, the element multiplier and bonus damage — SHALL be split: the true share is that damage × `percent` ÷ 100, rounded half away from zero, and the rest is the damage minus the true share. The rest SHALL pass the armor of the part's damage type (with armor ignoring and penetration), magic resistance and damage reduction as the whole part did before; the true share SHALL pass none of them. The part's damage SHALL be the two added together. With `percent` 100 the whole part SHALL skip armor, magic resistance and damage reduction.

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

#### Scenario: The event keeps the type

- **WHEN** a physical strike with `TrueDamageShare` 30 lands
- **THEN** the attack event has one part of damage type `Physical` with the added-up damage

#### Scenario: Load rules and text

##### Example: cases

| Adjustment | Result |
| --- | --- |
| `TrueDamageShare` with `percent` 30 | accepted, text `30% 轉為真實傷害` |
| `TrueDamageShare` with `percent` 100 | accepted |
| `TrueDamageShare` with `percent` 0 | refused |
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
