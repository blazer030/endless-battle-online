## MODIFIED Requirements

### Requirement: The monster's effects on an opponent fall on its target of that round

Whatever a monster's skill does to the opponent — a stat change whose target is the opponent, `DamageOverTime`, `Stun`, `Silence`, damage to current HP (`PercentDamage`), SP removal (`ReduceSkillPoints`) and any other effect on the opponent — SHALL fall on exactly one of the hero and the pet, the afflicted combatant. The afflicted combatant SHALL be the monster's target of the round at the moment the effect starts (requirement "The monster's target for a round is decided in the pet step"), whatever starts it: a skill of the support phase, an attack skill's activation, the `onHit` of a strike entry, a skill of timing `AfterHit`, `AfterMagicHit` or `AfterNormalAttackHit`, or a skill of timing `RoundEnd`. An effect that starts after the pet fell in that round SHALL fall on the hero. Once started, an effect SHALL stay on its afflicted combatant until it ends and SHALL NOT move when the target of a later round is the other one.

While it is in force such an effect SHALL act on the afflicted combatant only:

- a stat change SHALL change the afflicted combatant's abilities, for the hits it takes and the hits it throws, and SHALL NOT change the other's;
- damage over time SHALL be taken from the afflicted combatant's HP at the start of each round, reduced by that combatant's status resistance unless it is layered (capability `skill-effects`, "Damage over time can build up in layers"), whether or not that combatant acts in that round;
- a `Stun` on the hero SHALL be rolled against the hero's action with the hero's status resistance, and a `Stun` on the pet SHALL be rolled against the pet's strike in the round it came into force (requirement "A pet that acts casts and strikes as a combatant of its own") and in the pet step of each later round it is still in force (requirement "A pet on the field acts only when its vigor roll passes");
- a `Silence` SHALL be rolled with the afflicted combatant's status resistance and SHALL silence that combatant's skills only;
- damage to current HP SHALL be computed from and taken from the afflicted combatant's HP, limited by a `DamageCap` and held by an `Endure` that combatant itself has; SP removal SHALL be taken from that combatant's SP.

A skill of the monster SHALL keep one duration and one cooldown whoever it afflicts: while it is in force on one combatant it SHALL NOT activate again for the other. A layered damage over time (capability `skill-effects`, "Damage over time can build up in layers") is the one exception to the single duration: it does not keep the monster's skill in force, so the skill SHALL be able to activate again as its cooldown and its other effects allow, each application SHALL fall on the monster's target of the round at that moment, and the hero and the pet SHALL each carry their own layers and rounds left of that skill. The skill SHALL still have one cooldown. The effects the monster has on itself SHALL be the same against both. A fight without a carried pet SHALL resolve every such effect against the hero, as before.

#### Scenario: Poison lands on the pet that took the bite

- **GIVEN** a pet that acts this round, a monster's strike entry whose `onHit` is a `DamageOverTime` of 25 for 3 rounds and whose hit lands, and a pet and a hero whose status resistance reduces nothing
- **WHEN** the next round begins
- **THEN** the pet loses 25 HP, the skill event has `lasting` true and `opponent` `Pet`, and the hero's HP does not change

#### Scenario: Armor broken on the pet leaves the hero's armor alone

- **GIVEN** a monster's `onHit` lowering the opponent's physical armor by 50% for 3 rounds that was triggered in a round in which the pet was the target, a pet with physical armor 100 and a hero with physical armor 100
- **WHEN** the pet's vigor roll fails in the next round and the monster's hit is resolved against the hero
- **THEN** that hit is resolved against physical armor 100

#### Scenario: A silenced pet casts nothing and the hero still casts

- **GIVEN** a monster's `onHit` `Silence` for 2 rounds triggered by a hit on the pet and not resisted
- **WHEN** the pet acts in the next round
- **THEN** the pet casts no support skill and no attack skill and makes a normal attack, and the hero's skills activate as usual

#### Scenario: An attack skill's direct damage falls on the target

- **GIVEN** a pet at 1000 of 1000 HP that acts this round, a hero at 1000 HP, and a monster attack skill with `PercentDamage` 10
- **WHEN** the skill activates
- **THEN** the pet has 900 HP, the hero has 1000 HP, and the skill event has `opponent` `Pet`

#### Scenario: A support-phase weakening falls on the pet that acts

- **GIVEN** a pet that acts this round and a monster support skill lowering the opponent's physical damage by 50% for 3 rounds
- **WHEN** the skill activates in the support phase
- **THEN** the pet's physical damage is halved, the hero's is unchanged, and the skill event has `opponent` `Pet`

#### Scenario: A support-phase weakening falls on the hero when the pet is skipped

- **GIVEN** a pet on the field whose vigor roll failed this round and the same monster support skill
- **WHEN** the skill activates in the support phase
- **THEN** the hero's physical damage is halved and the pet's is unchanged

#### Scenario: A round-end effect falls on the hero after the pet fell

- **GIVEN** a pet that acted this round and fell to the monster's attack, and a monster skill of timing `RoundEnd` with `PercentDamage` 10
- **WHEN** the skill activates at the end of that round with the hero at 1000 HP
- **THEN** the hero has 900 HP and the skill event has `opponent` `Player`

#### Scenario: A stun triggered on the hero does not stop the pet

- **GIVEN** a monster's `Stun` of chance 100 triggered in a round in which the hero was the target, and a pet that acts in the next round
- **WHEN** the next round runs
- **THEN** the stun is rolled against the hero's action, no stun roll is made for the pet, and the pet strikes

#### Scenario: The effects on a fallen pet stop

- **GIVEN** a monster's damage over time in force on the pet with 2 rounds left
- **WHEN** the pet falls
- **THEN** no damage-over-time event of that skill is recorded in the following rounds

#### Scenario: A layered poison is applied to the hero and then to the pet

- **GIVEN** a monster's attack skill with cooldown 1 whose strike entry has an `onHit` layered `DamageOverTime` of 25 per layer with `rounds` 4 and 1 layer per application, a hero who is the target in round 1 and a pet that is the target in round 3, both applications passing and neither combatant's status resistance reducing anything
- **WHEN** round 4 begins
- **THEN** the hero loses 25 HP with a skill event that has `opponent` `Player` and `layers` 1, the pet loses 25 HP with a skill event that has `opponent` `Pet` and `layers` 1, and the hero's layers end with the tick of round 5 while the pet's go on to round 7
