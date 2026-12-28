## MODIFIED Requirements

### Requirement: Strengthening the next hit

An effect of kind `NextHit` SHALL have at least one of `damagePercent`, a number above 0 and at most 1000, and `alwaysCritical` with the value true, and SHALL NOT have `rounds`. It SHALL come into force when its skill is activated and SHALL stay in force until its holder's next action that throws a hit: the holder's normal attack, or the strikes of the holder's attack skill. It SHALL apply to every hit thrown in that action — every hit of every strike entry of the attack skill, or every hit of a normal attack given several hits by a `MultiHit` effect — and SHALL stop when that action ends, whether its hits land or not. Both parts of a hit with a physical and a magic part SHALL take the effect. An action that throws no hit SHALL leave the effect in force. Every attack event of the action that takes the effect SHALL carry `nextHit` true, and every other attack event SHALL carry `nextHit` false; the game API SHALL pass the field on.

With `damagePercent`, the damage of each of those hits SHALL be multiplied by (1 + `damagePercent` ÷ 100). For a normal attack, the minimum and maximum of each part SHALL be multiplied and rounded half away from zero before the roll, and `BonusDamage` SHALL NOT be multiplied. For a hit of a strike entry, the factor SHALL be multiplied together with the entry's `DamageMultiplier` and `DamagePerSkillPointSpent` adjustments and applied where and how those are applied for the entry's source. With `alwaysCritical`, each part of each of those hits SHALL be treated as with the strike adjustment `AlwaysCritical`: a part that lands is a critical, not limited by the critical chance cap or the opponent's critical resistance.

An action in which the holder is stunned throws no hit and SHALL leave the effect in force. A silence on the holder SHALL NOT stop the effect: the normal attack the silenced holder throws SHALL take it. A follow-up strike, a pet's hit, a delayed strike that lands in a later round, reflected damage and damage over time SHALL neither take the effect nor stop it. Activating the skill again while its effect is still in force SHALL replace the effect, not add to it. When `NextHit` effects of several skills are in force on one holder, all SHALL apply to the same action — their `damagePercent` values added together — and all SHALL stop with it. The effect SHALL NOT count as a lasting effect of its skill: the skill SHALL be activated again as soon as its cooldown and conditions allow, a `BuffAmplify` SHALL NOT change the effect, and a skill whose only effects are `NextHit` SHALL NOT be counted among the lasting skills of the `Amplifying buffs` requirement. An effect still in force when the battle ends SHALL be dropped.

#### Scenario: Only the next hit is stronger

- **GIVEN** a holder with physical damage 100 to 100 whose support skill has a `NextHit` with `damagePercent` 30, activated in the support phase of round 1
- **WHEN** the holder's normal attack lands in rounds 1 and 2 without a critical
- **THEN** the hit is 130 before armor in round 1 and 100 before armor in round 2

#### Scenario: Both parts of a two-sided hit take it

- **GIVEN** a holder with physical damage 100 to 100, magic damage 80 to 80 and a normal attack of both sides, with a `NextHit` of `damagePercent` 30 in force
- **WHEN** the holder's normal attack lands with both parts and without a critical
- **THEN** the physical part is 130 before armor and the magic part is 104 before armor

#### Scenario: What uses the effect up

##### Example: a `NextHit` with `damagePercent` 30 in force

| The holder's next action | The effect afterwards |
| --- | --- |
| a normal attack that lands | stopped; that hit was boosted |
| a normal attack that misses | stopped |
| an attack skill of 3 hits | stopped; all three hits were boosted |
| a normal attack of 2 hits from a `MultiHit` effect | stopped; both hits are 130 before armor |
| the holder is stunned | still in force; the action after it is boosted |
| the holder is silenced and makes a normal attack | stopped; that hit was boosted |

- **WHEN** the holder's next action is that of a row
- **THEN** the effect is as the row says

#### Scenario: Other damage does not take it

##### Example: with the effect in force

| Damage | Boosted | Stops the effect |
| --- | --- | --- |
| a follow-up strike after the holder's normal attack | no | no (the normal attack before it did) |
| a hit of the holder's pet | no | no |
| damage reflected by the holder | no | no |
| a tick of the holder's damage over time | no | no |
| a delayed strike of the holder that lands in a later round | no | no |

- **WHEN** the damage of a row happens
- **THEN** it is as the row says

#### Scenario: The boost multiplies with the strike's own adjustments

##### Example: a holder with physical damage 100 to 100, a `NextHit` of `damagePercent` 30 in force, no critical

| The hit | Damage before armor |
| --- | --- |
| a normal attack | 130 |
| a normal attack with a `BonusDamage` of 20 | 150 |
| a strike of 100 percent of the physical damage with `DamageMultiplier` 150 | 195 |
| a strike of 100 percent of the physical damage with `DamagePerSkillPointSpent` 2 after spending 10 SP | 156 |
| a strike of source `NormalAttack` with percent 50 | 65 |

- **WHEN** the hit of a row lands
- **THEN** its damage before armor is that of the row

#### Scenario: A guaranteed critical

- **GIVEN** a holder with physical damage 100 to 100 and physical critical damage 150, with a `NextHit` of `damagePercent` 30 and `alwaysCritical` true in force, and an opponent the holder would never hit critically
- **WHEN** the holder's normal attack lands
- **THEN** the hit is a critical of 195 before armor

#### Scenario: Every hit of a skill is a critical

- **GIVEN** a holder with a `NextHit` of `alwaysCritical` true in force, an opponent the holder would never hit critically, and an attack skill with one strike entry of 5 hits
- **WHEN** the skill is activated and all five hits land
- **THEN** all five hits are criticals, and the holder's hit in the next round is not

#### Scenario: The events name the action that took it

- **GIVEN** a holder with a `NextHit` in force whose next two actions are an attack skill of 3 hits and then a normal attack
- **WHEN** both actions are resolved
- **THEN** the 3 attack events of the skill carry `nextHit` true and the attack event of the normal attack carries `nextHit` false

#### Scenario: Activating again does not stack

- **GIVEN** a holder who is stunned for two rounds and whose skill with a `NextHit` of `damagePercent` 30 is activated in both rounds
- **WHEN** the holder's normal attack lands in the third round
- **THEN** the hit is boosted by 30 percent, not by 60

#### Scenario: Amplifying buffs leaves it alone

- **GIVEN** a holder with physical damage 100 to 100, an always-on `BuffAmplify` of 50 percent, and one support skill with conditions whose only effect is a `NextHit` with `damagePercent` 30, activated this round
- **WHEN** the holder's normal attack lands without a critical
- **THEN** the hit is 130 before armor, and the number of lasting skills counted by the `BuffAmplify` is 0


### Requirement: Lowering the opponent's critical damage

A `StatChange` on the opponent SHALL accept the stats `PhysicalCriticalDamage` and `MagicCriticalDamage` with `amount` (points); `percent` and `scaling` SHALL be refused for them as they are on the caster. While the effect is in force, the critical damage the opponent uses for a critical hit of that side SHALL be its own value plus its own changes plus this amount, and SHALL NOT be below 100. The effect SHALL be allowed wherever a `StatChange` on the opponent's `HitRate` is allowed, an always-on level included, and SHALL behave the same for a monster's skill as for a character's.

#### Scenario: A critical hit is weaker

- **GIVEN** an attacker with physical critical damage 150 and a defender with an always-on `StatChange` on the opponent's `PhysicalCriticalDamage` of amount −15
- **WHEN** the attacker's physical part is critical and its damage roll gives 200
- **THEN** its damage before armor is 270

#### Scenario: Not below the rolled value

- **GIVEN** an attacker with magic critical damage 110 and a defender whose effect lowers the opponent's `MagicCriticalDamage` by 15
- **WHEN** the attacker's magic part is critical and its damage roll gives 200
- **THEN** its damage before armor is 200

#### Scenario: The text names it

- **WHEN** the text is generated for a `StatChange` on the opponent's `PhysicalCriticalDamage` of amount −15 with `rounds` 0
- **THEN** the text ends with `對手物理暴擊傷害 -15%`

### Requirement: The elemental swordsman parts beside the priest, bard, mage and fighter parts

The parts of this change SHALL meet the parts of the priest, of the bard, of the mage and of the fighter as follows:

- Delayed strikes (capability `skill-strikes`, 「A level's strikes can be delayed」) and `NextHit`: the attack a caster makes in the action that activates a level with `strikeDelayRounds` is a hit thrown in an action, so it SHALL take a `NextHit` in force and stop it. The delayed hits themselves are not thrown in an action: they SHALL neither take a `NextHit` nor stop it, as a follow-up strike does not.
- Delayed strikes and a random element: an element rolled in a round SHALL stay its holder's element until the next roll of that effect, so a delayed hit thrown in step 2 of a round, before that round's roll, SHALL be resolved with the elements both combatants rolled in the round before.
- `countsAsNormalAttack` (capability `skill-strikes`, 「A strike entry can count as a normal attack」): a hit of a flagged entry is a hit of a strike and SHALL take a `NextHit` as any strike hit does — every hit of the entry thrown in the action; the follow-up hits thrown between the hits of the entry SHALL neither take it nor stop it.
- `stacking` (「Stacking a stat change on attack hits」): each hit that takes a `NextHit` SHALL add a layer when it lands and SHALL drop the layers of a `stacking` with `resetOnMiss` when no part of it lands, as any hit of the caster does; the `NextHit` factor SHALL multiply the damage computed with the layers before that hit.
- Being buffed (「A restore over rounds can wait for a buff」): a `NextHit` in force and an element effect with `element` `Random` are not among the effects that make their holder buffed and SHALL NOT make it so.
- `BuffAmplify` and `CastAmplify`: neither SHALL change the `damagePercent` of a `NextHit`, the `percent` of a `TrueDamageShare` or a rolled element. A support level whose effects are only a `NextHit` and restores given at the activation has none of the values `CastAmplify` rolls for, so no roll SHALL be made for it.
- `Cleanse` (「Removing harmful effects from the caster」): a `NextHit` and a rolled element are effects on their own holder and SHALL NOT be ended by anyone's `Cleanse`.
- `DamageToSkillPoints` (「Taking a share of damage from SP」): the damage of a hit with `TrueDamageShare` is the true share and the rest added together, and the split between the defender's SP and HP SHALL be made on that sum, as on any hit.
- `ArmorSubstitution` (「Taking damage on the other armor」): the rest of a part with `TrueDamageShare` SHALL be reduced with the substituted armor as the whole part would be; the true share passes no armor and SHALL NOT be affected.
- A `Restore` by percentage of damage in an `onHit` list SHALL use the damage of the hit with its true share included (the HP share under `DamageToSkillPoints`), as for any hit.
- `SkillPointsBelow` SHALL read the holder's SP as it stands when the skill is tried, whatever lowered or raised it (a cost, a `Restore`, a `ReduceSkillPoints` of the opponent, the SP share of a `DamageToSkillPoints`).

#### Scenario: A delayed landing leaves the next hit alone

- **GIVEN** a holder with physical damage 100 to 100 who has a `NextHit` of `damagePercent` 30 in force at the beginning of a round, and delayed strikes of one hit of 100 percent of the physical damage due in that round
- **WHEN** the delayed hit lands and then the holder's normal attack lands in its action, both without a critical
- **THEN** the delayed hit is 100 before armor and the normal attack is 130 before armor

#### Scenario: The attack of the action that starts a delayed skill takes it

- **GIVEN** a holder with physical damage 100 to 100 whose `NextHit` of `damagePercent` 30 is activated in the support phase of a round, and who activates an attack skill with `strikeDelayRounds` 2 in the same round
- **WHEN** the attack of that action lands without a critical and the delayed hit of 100 percent of the physical damage lands two rounds later
- **THEN** the attack of the action is 130 before armor and the delayed hit is 100 before armor

#### Scenario: A delayed hit uses the elements of the round before

- **GIVEN** a player with an always-on `AttackElement` `Random` whose element rolls are 1 (地) in round 2 and 3 (火) in round 3, delayed strikes due in round 3, and a monster of element 2 (水)
- **WHEN** the delayed hit lands in step 2 of round 3 and the player's hit of its action lands later in round 3
- **THEN** the attack event of the delayed hit has `elementMultiplier` 1.2 and that of the action's hit has `elementMultiplier` 0.8

#### Scenario: A flagged entry and its follow-ups

- **GIVEN** a holder with physical damage 100 to 100, a `NextHit` of `damagePercent` 30 in force, an attack skill with one entry of 2 hits of 100 percent of the physical damage with `countsAsNormalAttack` true, and a skill of timing `AfterNormalAttackHit` with a strike of source `NormalAttack` at 20 percent
- **WHEN** every hit lands without a critical
- **THEN** the first hit of the entry is 130 before armor, the follow-up hit after it is 20, the second hit of the entry is 130 and the follow-up hit after it is 20

#### Scenario: The boosted hit and the layers

##### Example: an always-on `StatChange` on the caster's `PhysicalDamage` of +5 percent with `stacking` of maximum 10 and `resetOnMiss` true, 2 layers, physical damage 100 to 100 without layers, a `NextHit` of `damagePercent` 30 in force

| The holder's normal attack | Damage before armor | Layers afterwards | The `NextHit` afterwards |
| --- | --- | --- | --- |
| lands without a critical | 143 | 3 | stopped |
| misses | — | 0 | stopped |

- **WHEN** the normal attack of a row is made
- **THEN** the damage, the layers and the effect are those of the row

#### Scenario: Neither part makes the holder buffed or is amplified

- **GIVEN** a holder with physical damage 100 to 100, an always-on `RestoreOverTime` with `whileBuffed` true, an always-on `AttackElement` `Random`, an always-on `CastAmplify` of chance 100 and percent 50, and a support skill with the condition `SkillPointsBelow` 50 whose effects are a `Restore` of 10 percent of the maximum SP and a `NextHit` with `damagePercent` 30
- **WHEN** the support skill is activated, the holder's normal attack lands without a critical, and the restore step of the next round comes
- **THEN** no roll is made for the `CastAmplify` and no event with `triggerKind` `Amplified` is recorded, the hit is 130 before armor, and the `RestoreOverTime` restores nothing

#### Scenario: A true share beside the mage's defenses

##### Example: a strike of 200 physical damage before armor with `TrueDamageShare` 30; the defender's physical armor reduces 140 to 70 and its magic armor reduces 140 to 100

| The defender has | HP lost | SP lost |
| --- | --- | --- |
| nothing else | 130 | 0 |
| a `DamageToSkillPoints` of 50 percent and SP enough | 65 | 65 |
| an `ArmorSubstitution` of `Physical` on `MagicArmor` | 160 | 0 |

- **WHEN** the hit lands on the defender of a row
- **THEN** the defender loses the HP and the SP of the row
