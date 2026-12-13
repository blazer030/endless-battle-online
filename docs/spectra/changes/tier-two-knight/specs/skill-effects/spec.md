## ADDED Requirements

### Requirement: Reflecting damage back

An effect of kind `Reflect` SHALL have `percent`, greater than 0 and at most 100, and `rounds` of 1 or more, and MAY have `restore` with `percentOfMaximumHitPoints`, greater than 0 and at most 100. While the effect is in force on a side (the holder), every hit of the opponent's normal attack or of a strike of the opponent's skill, follow-up strikes included, that lands on the holder SHALL be reflected once, after the hit's own damage is applied and its attack event is recorded, and after an `Endured` event of the holder when there is one. A hit that leaves the holder at 0 HP SHALL NOT be reflected.

The reflected damage SHALL be worked out per part of the hit: the part's damage before armor × `percent` ÷ 100, rounded half away from zero, of the part's damage type, then reduced by the attacker's armor of that type as a part that ignores no armor, by the attacker's `DamageReduction` effects for that kind and by the attacker's `DamageCap`; a true-damage part SHALL skip armor and reduction. The parts SHALL be added into one amount and taken from the attacker's HP. The reflected damage SHALL NOT be rolled for hit, evasion, critical or magic resistance, SHALL NOT use an element multiplier, SHALL NOT be reflected again, and SHALL NOT count as a hit for any strike `onHit`, `stacking`, `extension`, `NormalAttackHit` trigger or follow-up skill. It SHALL be damage of any source for the attacker's `Endure`. When it leaves the attacker at 0 HP, the attacker SHALL fall and the rest of its action SHALL NOT be thrown.

With `restore`, after each reflection the holder SHALL regain its maximum HP × `percentOfMaximumHitPoints` ÷ 100, rounded half away from zero, up to its maximum HP.

Each reflection SHALL be recorded as a skill event of the holder's skill with `triggered` true, `triggerKind` `Reflected`, `damage` the amount taken from the attacker, `opponentHealthPointsAfter` the attacker's HP after it, `trueDamage` true when every reflected part is true damage, and `heal` the HP actually regained. When several `Reflect` effects are in force on the holder, each SHALL reflect on its own in the order they came into force, and a later one SHALL NOT reflect when the attacker has already fallen.

A hit taken by the holder's pet, a hit thrown by a pet, damage over time, a skill's damage to current HP and reflected damage SHALL NOT be reflected. A reflection whose amount works out to 0 SHALL NOT be recorded and SHALL NOT restore.

#### Scenario: A share of the damage before armor comes back

- **GIVEN** a character with a `Reflect` of 30 percent in force and physical armor that halves a physical part, and a monster with physical armor 0 and 1000 HP
- **WHEN** the monster's physical hit of 200 before armor lands
- **THEN** the character loses 100 HP, and a skill event with `triggerKind` `Reflected` and `damage` 60 follows the attack event, leaving the monster at 940 HP

#### Scenario: The attacker's armor reduces it

- **GIVEN** the same character, and a monster whose physical armor reduces a physical part of 60 to 45
- **WHEN** the monster's physical hit of 200 before armor lands
- **THEN** the reflected damage is 45

#### Scenario: What is not reflected

##### Example: sources

| Damage to the holder | Reflected |
| --- | --- |
| a normal attack that lands | yes |
| each landing hit of a skill of 3 hits | yes, three times |
| a follow-up strike that lands | yes |
| a hit that misses or is evaded | no |
| a tick of damage over time | no |
| a hit taken by the holder's pet | no |
| a reflection from the opponent's own `Reflect` | no |
| a hit that brings the holder to 0 HP | no |
| a hit the holder survives at 1 HP by `Endure` | yes |

- **WHEN** the damage of a row happens while a `Reflect` is in force
- **THEN** it is reflected as the row says

#### Scenario: Both parts of a hit

- **GIVEN** a holder with a `Reflect` of 50 percent and an attacker with physical armor 0 and magic armor 0
- **WHEN** a hit with a physical part of 100 and a magic part of 60 before armor lands
- **THEN** one skill event with `damage` 80 is recorded

#### Scenario: A reflection can end the fight

- **GIVEN** a monster with 30 HP and physical armor 0 whose skill has 3 hits, and a character with a `Reflect` of 50 percent
- **WHEN** the first hit of 100 before armor lands and the character survives
- **THEN** the monster falls after the reflection of 50 and its other two hits are not thrown

#### Scenario: Restoring on each reflection

- **GIVEN** a holder with maximum HP 1000, 500 HP after the hit, and a `Reflect` with `restore` 3
- **WHEN** a hit is reflected
- **THEN** the holder has 530 HP and the skill event has `heal` 30

#### Scenario: A reflection of nothing is not recorded

- **GIVEN** a holder with a `Reflect` of 30 percent with `restore` 3, and an attacker whose physical armor reduces the reflected share to 0
- **WHEN** the attacker's physical hit lands
- **THEN** no skill event with `triggerKind` `Reflected` is recorded and the holder regains no HP

### Requirement: Capping the damage of a single blow

An effect of kind `DamageCap` SHALL have `percentOfMaximumHitPoints`, greater than 0 and at most 100, and SHALL be allowed only in an always-on level with `rounds` 0. While it is in force on a side, every single amount of damage to that side — a hit (its parts added together), a tick of damage over time, a skill's damage to current HP, a reflection — SHALL be at most that side's maximum HP in the battle × `percentOfMaximumHitPoints` ÷ 100, rounded half away from zero and at least 1. The cap SHALL be applied after armor, magic resistance and `DamageReduction`. When a hit of two parts is over the cap, the excess SHALL be taken off the magic part first. The events SHALL report the damage after the cap. The cap SHALL NOT change the damage before armor that a `Reflect` uses. When several `DamageCap` effects are in force, the lowest SHALL apply.

#### Scenario: A blow is cut down to the cap

##### Example: maximum HP 2000, `DamageCap` 25

| Damage after armor and reduction | Damage taken |
| --- | --- |
| 300 | 300 |
| 500 | 500 |
| 501 | 500 |
| 1800 | 500 |

- **WHEN** a hit of a row lands on the side with the effect
- **THEN** it takes the damage of the row

#### Scenario: Every hit is capped on its own

- **GIVEN** a character with maximum HP 2000, 2000 HP and `DamageCap` 25
- **WHEN** a monster's skill lands 3 hits of 900 after armor
- **THEN** the character has 500 HP left

#### Scenario: Damage over time is capped

- **GIVEN** a character with maximum HP 400 and `DamageCap` 25
- **WHEN** a tick of 180 true damage is resolved
- **THEN** the character loses 100 HP

#### Scenario: Two parts

- **GIVEN** a character with maximum HP 1000 and `DamageCap` 25
- **WHEN** a hit lands with a physical part of 200 and a magic part of 150 after armor
- **THEN** the attack event has a physical part of 200, a magic part of 50 and damage 250

#### Scenario: The reflected share is not capped by the holder's own cap

- **GIVEN** a character with maximum HP 1000, `DamageCap` 25 and a `Reflect` of 50 percent, and a monster with physical armor 0
- **WHEN** the monster's physical hit of 800 before armor lands
- **THEN** the character loses at most 250 HP and the monster takes 400

### Requirement: The knight parts work for both sides

`Reflect`, with or without `restore`, and `DamageCap` SHALL behave the same for a monster's skill as for a character's. A `DamageCap` of a monster SHALL also cap a hit thrown by the character's pet. A hit on a character with a `DamageCap` SHALL be capped before the character's pet guards it, so the pet takes at most the capped amount.

#### Scenario: A monster reflects

- **GIVEN** a monster with a `Reflect` of 30 percent in force and a character with physical armor 0
- **WHEN** the character's physical hit of 200 before armor lands
- **THEN** the character loses 60 HP and a skill event of the monster with `triggerKind` `Reflected` is recorded

#### Scenario: A monster's cap

- **GIVEN** a monster with maximum HP 1000 and an always-on `DamageCap` 25
- **WHEN** the character's hit of 900 after armor lands, and then the pet's hit of 400
- **THEN** the monster loses 250 HP each time

#### Scenario: The pet guards a capped blow

- **GIVEN** a character with maximum HP 2000 and an always-on `DamageCap` 25 whose pet guards the blow
- **WHEN** a monster's hit of 1800 after armor lands
- **THEN** the amount the pet guards is 500

### Requirement: Effect text describes the knight parts

The effect text generated for a skill level SHALL describe the parts with the wording of the table, joined to the rest of the text by the existing rules.

#### Scenario: The parts are written out

##### Example: wording

| Part | Text |
| --- | --- |
| `Reflect` 30 for 2 rounds | `受到攻擊時反射減傷前傷害的 30%，2 回合` |
| `Reflect` 60 for 4 rounds with `restore` 3 | `受到攻擊時反射減傷前傷害的 60%，4 回合（每次反射回復最大 HP 3%）` |
| `DamageCap` 25 | `單次受到的傷害不超過最大 HP 的 25%` |

- **WHEN** the text is generated for a level with the part of a row
- **THEN** the text contains the text of the row

### Requirement: The knight parts are refused where they are not supported

Loading the content, and checking a draft, SHALL refuse a skill when any of these holds: a `Reflect` effect has `rounds` 0, a `percent` of 0 or less or above 100, a `restore` whose `percentOfMaximumHitPoints` is 0 or less or above 100, a `when`, a `trigger` or an `extension`, or is among a strike's `onHit`; a `DamageCap` effect has a `percentOfMaximumHitPoints` of 0 or less or above 100, `rounds` other than 0, a `when` or a `trigger`, is among a strike's `onHit`, or is in a level that is not always-on. The error SHALL be a `GameContentException` that names the skill and the level.

#### Scenario: Unsupported placements are refused

- **WHEN** the content is loaded with a skill that breaks one of the rules
- **THEN** loading is refused

##### Example: refused skills

| Skill level contains | Result |
| --- | --- |
| `Reflect` 30 with `rounds` 0 | refused |
| `Reflect` 0 for 2 rounds | refused |
| `Reflect` 120 for 2 rounds | refused |
| `Reflect` 30 for 2 rounds with `restore` 0 | refused |
| a strike whose `onHit` holds a `Reflect` | refused |
| `Reflect` 30 for 2 rounds with `extension` | refused |
| `DamageCap` 25 in a level with a `Chance` condition | refused |
| `DamageCap` 25 with `rounds` 3 | refused |
| `DamageCap` 0 | refused |
| a strike whose `onHit` holds a `DamageCap` | refused |
| `Reflect` 30 for 2 rounds in a support skill's level | loads |
| `DamageCap` 25 in an always-on level | loads |

### Requirement: Lowering the opponent's critical damage

A `StatChange` on the opponent SHALL accept the stats `PhysicalCriticalDamage` and `MagicCriticalDamage` with `amount` (points); `percent` and `scaling` SHALL be refused for them as they are on the caster. While the effect is in force, the critical damage the opponent uses for a critical hit of that side SHALL be its own value plus its own changes plus this amount, and SHALL NOT be below 100. The effect SHALL be allowed wherever a `StatChange` on the opponent's `HitRate` is allowed, an always-on level included, and SHALL behave the same for a monster's skill as for a character's.

#### Scenario: A critical hit is weaker

- **GIVEN** an attacker with physical critical damage 150 and a defender with an always-on `StatChange` on the opponent's `PhysicalCriticalDamage` of amount −15
- **WHEN** the attacker's physical part with maximum 200 is critical
- **THEN** its damage before armor is 270

#### Scenario: Not below a plain maximum

- **GIVEN** an attacker with magic critical damage 110 and a defender whose effect lowers the opponent's `MagicCriticalDamage` by 15
- **WHEN** the attacker's magic part with maximum 200 is critical
- **THEN** its damage before armor is 200

#### Scenario: The text names it

- **WHEN** the text is generated for a `StatChange` on the opponent's `PhysicalCriticalDamage` of amount −15 with `rounds` 0
- **THEN** the text ends with `對手物理暴擊傷害 -15%`

