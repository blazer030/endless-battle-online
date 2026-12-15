## ADDED Requirements

### Requirement: Taking damage on the other armor

An effect of kind `ArmorSubstitution` SHALL have `damageType`, `Physical` or `Magic`, `armor`, `PhysicalArmor` or `MagicArmor`, and `rounds` of 1 or more; `armor` SHALL be the armor that `damageType` does not use by default (`MagicArmor` for `Physical`, `PhysicalArmor` for `Magic`). While the effect is in force on a side (the holder), every part of damage type `damageType` that is reduced by the holder's armor — a part of a hit of the opponent's normal attack or of a strike of the opponent's skill, follow-up and delayed strikes included, and a part of a reflection that comes back to the holder — SHALL be reduced with the holder's `armor` value in place of the armor of the part's own type. The value used SHALL be the holder's armor as it stands at that hit, with every effect of the holder and of the opponent on it; the attacker's `IgnoreArmor` adjustment, `ArmorIgnore` effect and armor penetration SHALL apply to that value as they apply to the usual armor.

Nothing else about the part SHALL change: a `Physical` part SHALL NOT be checked for magic resistance and a `Magic` part SHALL be; `DamageReduction` SHALL follow the part's damage type; the damage before armor that a `Reflect` uses SHALL stay the same; a part of damage type `True`, damage over time and a skill's damage to current HP SHALL NOT be affected. The effect SHALL belong to the combatant that holds it: a hit aimed at the holder's pet SHALL use the pet's own armor (capability `pet-combat`).

#### Scenario: A physical hit is reduced by the magic armor

- **GIVEN** a holder whose physical armor halves a physical part and whose magic armor is 0, with `ArmorSubstitution` `Physical` → `MagicArmor` in force
- **WHEN** a monster's physical hit of 200 before armor lands
- **THEN** the holder loses 200 HP and no magic resistance check is made

#### Scenario: The armor used is the one in force

- **GIVEN** a holder with magic armor 1000, a `StatChange` on its own `MagicArmor` of −30 percent in force and `ArmorSubstitution` `Physical` → `MagicArmor` in force
- **WHEN** a physical hit lands
- **THEN** the hit is reduced as by an armor of 700

#### Scenario: The attacker's armor ignoring applies to the substituted armor

- **GIVEN** the same holder without the lowering, and an attacker whose strike entry has `IgnoreArmor` 50
- **WHEN** the physical hit lands
- **THEN** the hit is reduced as by an armor of 500

#### Scenario: What the substitution leaves alone

##### Example: a holder with `ArmorSubstitution` `Physical` → `MagicArmor`

| Damage to the holder | Armor used |
| --- | --- |
| a physical part of a normal attack | magic armor |
| a physical part of a skill strike | magic armor |
| a magic part | magic armor, as before |
| a true-damage part | none |
| a tick of damage over time | none |
| a reflected physical part coming back to the holder | magic armor |
| a physical hit aimed at the holder's pet | the pet's physical armor |

- **WHEN** the damage of a row happens while the effect is in force
- **THEN** it is reduced with the armor of the row

#### Scenario: The other direction

- **GIVEN** a holder with physical armor 0 and a magic armor that halves a magic part, with `ArmorSubstitution` `Magic` → `PhysicalArmor` in force
- **WHEN** a magic hit of 200 before armor lands and is not resisted
- **THEN** the holder loses 200 HP, and the magic resistance check is still made

#### Scenario: The reflected share does not change

- **GIVEN** a holder with a `Reflect` of 50 percent and `ArmorSubstitution` `Physical` → `MagicArmor` in force, and an attacker with physical armor 0
- **WHEN** the attacker's physical hit of 200 before armor lands
- **THEN** the reflected damage is 100

#### Scenario: The effect ends with its rounds

- **GIVEN** an `ArmorSubstitution` with `rounds` 4 activated in round 1
- **WHEN** a physical hit lands on the holder in round 5
- **THEN** the hit is reduced by the holder's physical armor

### Requirement: Taking a share of damage from SP

An effect of kind `DamageToSkillPoints` SHALL have `percent`, greater than 0 and at most 99, and `rounds` of 1 or more. While the effect is in force on a side (the holder), every single amount of damage to the holder — a hit (its parts added together), a tick of damage over time, a skill's damage to current HP, a reflection — SHALL be split after armor, magic resistance, `DamageReduction` and `DamageCap`: the SP share SHALL be the damage × `percent` ÷ 100, rounded down and at most the holder's SP at that moment, and SHALL be taken from the holder's SP; the rest SHALL be taken from the holder's HP. When several such effects are in force, their percents SHALL be added, to at most 99, so a damage of 1 or more always leaves an HP share of 1 or more. The HP removed by an `Execute` SHALL NOT be split. An `Endure` of the holder SHALL be judged on the HP share. The damage before armor that a `Reflect` uses SHALL stay the same. An opponent's `Restore` by percentage of damage SHALL use the HP share. The SP taken SHALL NOT count as SP spent on a skill. The effect SHALL belong to the combatant that holds it and SHALL use that combatant's own SP. Only the HP share SHALL count toward the damage dealt to the monster that the battle outcome and the timeout event report.

An attack event SHALL report the HP share in `parts` and `damage` — the SP share taken off the magic part first, then off the physical part — and SHALL carry the SP share as `targetManaPointsLoss`, 0 when nothing was taken. A skill event that reports damage to the holder (a tick of damage over time, a skill's damage to current HP, a reflection) SHALL report the HP share as `damage` and the SP share as `opponentManaPointsLoss`. When the same skill event also reports SP removed by a `ReduceSkillPoints` effect, that amount SHALL be taken from the holder's SP first, the SP share SHALL be limited by the SP that is left, and `opponentManaPointsLoss` SHALL be the sum of the two.

#### Scenario: A share of a hit is taken from SP

##### Example: a holder with `DamageToSkillPoints` 50, hit for the damage of the row after armor and reduction

| Damage | SP before | HP lost | SP lost |
| --- | --- | --- | --- |
| 300 | 200 | 150 | 150 |
| 301 | 200 | 151 | 150 |
| 1 | 200 | 1 | 0 |
| 300 | 40 | 260 | 40 |
| 300 | 0 | 300 | 0 |

- **WHEN** the hit of a row lands
- **THEN** the holder loses the HP and the SP of the row, and the attack event has `damage` equal to the HP lost and `targetManaPointsLoss` equal to the SP lost

#### Scenario: Two parts

- **GIVEN** a holder with 500 SP and `DamageToSkillPoints` 50
- **WHEN** a hit lands with a physical part of 200 and a magic part of 100 after armor
- **THEN** the attack event has a physical part of 150, a magic part of 0, `damage` 150 and `targetManaPointsLoss` 150

#### Scenario: Damage over time is split

- **GIVEN** a holder with 500 SP and `DamageToSkillPoints` 50
- **WHEN** a tick of 100 true damage is resolved
- **THEN** the holder loses 50 HP and 50 SP, and the skill event has `damage` 50 and `opponentManaPointsLoss` 50

#### Scenario: The cap comes first

- **GIVEN** a holder with maximum HP 1000, 500 SP, `DamageCap` 25 and `DamageToSkillPoints` 50
- **WHEN** a hit of 800 after armor lands
- **THEN** the holder loses 125 HP and 125 SP

#### Scenario: A blow that the SP share makes survivable

- **GIVEN** a holder with 100 HP, 500 SP, `DamageToSkillPoints` 50 and an always-on `Endure` with `uses` 1
- **WHEN** a hit of 150 after armor lands
- **THEN** the holder is left at 25 HP and no `Endured` event is recorded

#### Scenario: An execution is not split

- **GIVEN** a holder with maximum HP 1000 and 500 SP under `DamageToSkillPoints` 50, and an attacker with an `Execute` of 15
- **WHEN** the attacker's critical hit leaves the holder at 140 HP
- **THEN** the execution takes 140 HP and no SP

#### Scenario: Percents add up

- **GIVEN** a holder with 500 SP and two `DamageToSkillPoints` effects of 50 and 70 in force
- **WHEN** a hit of 200 after armor lands
- **THEN** the holder loses 2 HP and 198 SP

#### Scenario: Only the HP share counts as damage dealt

- **GIVEN** a monster with 500 SP and `DamageToSkillPoints` 50 in force, in a battle that reaches the round limit
- **WHEN** the player's only hit that lands is one of 300 after armor
- **THEN** the timeout event reports 150 damage dealt

#### Scenario: A skill that also removes SP

- **GIVEN** a holder with 100 SP and `DamageToSkillPoints` 50 in force, and an opponent's skill that removes 80 SP and 100 of the holder's current HP in one activation
- **WHEN** the skill activates
- **THEN** the holder loses 80 HP and 100 SP, and the skill event has `damage` 80 and `opponentManaPointsLoss` 100

### Requirement: The mage parts work for both sides

`ArmorSubstitution` and `DamageToSkillPoints` SHALL behave the same whether the holder is the player, the monster or a pet that carries the skill: a monster SHALL use its own armor values and its own SP, and a pet its own. A level with `strikeDelayRounds`, an entry with `when` `AllPreviousStrikesCritical` and a `ShortenCooldown` effect (capability `skill-strikes`) SHALL likewise behave the same for all three.

#### Scenario: A monster takes physical damage on its magic armor

- **GIVEN** a monster with physical armor 0 and a magic armor that halves a part, with `ArmorSubstitution` `Physical` → `MagicArmor` in force from its support skill
- **WHEN** the player's physical hit of 200 before armor lands
- **THEN** the monster loses 100 HP

#### Scenario: A monster pays part of the damage with its SP

- **GIVEN** a monster with 100 SP and `DamageToSkillPoints` 50 in force from its support skill
- **WHEN** the player's hit of 300 after armor lands
- **THEN** the monster loses 200 HP and 100 SP, and the attack event has `targetManaPointsLoss` 100

#### Scenario: A pet's shield covers the pet only

- **GIVEN** a pet on the field that carries a support skill with `DamageToSkillPoints` 50 in force, and a player without it
- **WHEN** the monster hits the pet and, in a later round, the player
- **THEN** the hit on the pet is split with the pet's SP and the hit on the player is taken from HP only

#### Scenario: A monster's delayed strikes

- **GIVEN** a monster whose attack skill has `strikeDelayRounds` 2 and a `ShortenCooldown` with `when` `AnyStrikeCritical`, activated in round 1 against the player
- **WHEN** round 3 begins
- **THEN** a `Delayed` skill event of the monster is followed by its attack event on the player, and a critical hit shortens that skill's cooldown

### Requirement: Effect text describes the mage parts

The effect summary SHALL write `ArmorSubstitution` as `受到的<物理|魔法>傷害改用<魔法|物理>護甲計算` and `DamageToSkillPoints` as `受到的傷害 <percent>% 改扣 SP`, each followed by `，<rounds> 回合` as other lasting effects are.

#### Scenario: The texts

##### Example: wording

| Effect | Text |
| --- | --- |
| `ArmorSubstitution` `Physical`, `MagicArmor`, `rounds` 4 | `受到的物理傷害改用魔法護甲計算，4 回合` |
| `ArmorSubstitution` `Magic`, `PhysicalArmor`, `rounds` 3 | `受到的魔法傷害改用物理護甲計算，3 回合` |
| `DamageToSkillPoints` 50, `rounds` 4 | `受到的傷害 50% 改扣 SP，4 回合` |
| `DamageToSkillPoints` 12.5, `rounds` 2 | `受到的傷害 12.5% 改扣 SP，2 回合` |

- **WHEN** the summary is generated for the effect of a row
- **THEN** the text is the one of the row

#### Scenario: 魔力盾 at level 10

- **WHEN** the summary is generated for a level with `ArmorSubstitution` `Physical` → `MagicArmor`, a `DamageReduction` of `Magic` 10 percent and `DamageToSkillPoints` 50, all with `rounds` 4
- **THEN** the effect text is `受到的物理傷害改用魔法護甲計算，4 回合、受到的魔法傷害 -10%，4 回合、受到的傷害 50% 改扣 SP，4 回合`

### Requirement: The mage parts are refused where they are not supported

Content loading SHALL fail with a `GameContentException` that names the skill and the level when an `ArmorSubstitution` or a `DamageToSkillPoints` effect is in an `onHit` list, is in a skill whose role is `Attack`, is in a level without conditions, has `rounds` below 1, or has `when`, `trigger`, `whileHitPointsBelow`, `extension` or `openingRounds`; when an `ArmorSubstitution` has an unknown `damageType` or `armor`, the damage type `True`, or the armor its damage type already uses; and when a `DamageToSkillPoints` has a `percent` of 0 or less or above 99. Saving a draft in the admin SHALL apply the same checks.

#### Scenario: Placements

##### Example: effects

| Effect | Result |
| --- | --- |
| `ArmorSubstitution` `Physical`, `MagicArmor`, `rounds` 4 in a support level with conditions | loads |
| `ArmorSubstitution` `Magic`, `PhysicalArmor`, `rounds` 3 in a support level with conditions | loads |
| `ArmorSubstitution` `Physical`, `PhysicalArmor`, `rounds` 4 | refused |
| `ArmorSubstitution` `True`, `MagicArmor`, `rounds` 4 | refused |
| `ArmorSubstitution` `Physical`, `MagicArmor`, `rounds` 0 | refused |
| `ArmorSubstitution` in an always-on level | refused |
| `ArmorSubstitution` in an `onHit` list | refused |
| `ArmorSubstitution` in an attack skill | refused |
| `ArmorSubstitution` with `trigger` `Evaded` | refused |
| `ArmorSubstitution` with `whileHitPointsBelow` 50 | refused |
| `ArmorSubstitution` with `extension` | refused |
| `DamageToSkillPoints` 50, `rounds` 4 in a support level with conditions | loads |
| `DamageToSkillPoints` 99, `rounds` 1 in a support level with conditions | loads |
| `DamageToSkillPoints` 0, `rounds` 4 | refused |
| `DamageToSkillPoints` 100, `rounds` 4 | refused |
| `DamageToSkillPoints` 50, `rounds` 0 | refused |
| `DamageToSkillPoints` in an always-on level | refused |
| `DamageToSkillPoints` in an `onHit` list | refused |
| `DamageToSkillPoints` in an attack skill | refused |
| `DamageToSkillPoints` with `openingRounds` 3 | refused |

- **WHEN** the content is loaded with the effect of a row
- **THEN** the result is as the row says, and a refusal names the skill and the level
