## ADDED Requirements

### Requirement: Skill parts act for a monster caster

The skill parts SHALL allow, for a monster as the caster and without any change to the rules of the parts, the uses below, each acting as the `skill-effects` and `skill-strikes` capabilities define it for any caster. Content that lists such a skill in `monster-skills.json` SHALL load.

- A strike whose `onHit` holds a `Restore` of `HitPoints` with `percentOfDamage`, for a strike of source `PhysicalDamage` and for one of source `MagicDamage` with damage type `Magic`: the monster SHALL recover that share of the damage the strike dealt, not above its maximum, and nothing when the strike misses.
- A strike of damage type `Physical` whose `onHit` holds a `Stun`.
- A strike of source `PhysicalDamage` with `hits` 3.
- A passive skill whose only effect is `ActsFirst`, listed with `rate` 100: the monster SHALL strike first in every round whatever the two agilities are, unless the character also has an `ActsFirst` in effect. The `rate` of the row makes the skill one the monster casts again each round like its other skills, so each round's events carry the cast, and a round in which the monster is silenced — or in which the cast fails its roll because an effect lowered the monster's cast chance — SHALL fall back to the roll on the two agilities.
- A `HitPointsBelow` condition beside the `Chance` condition: the monster SHALL cast the skill only while its hit points are below that share of its maximum.
- A `Reflect` effect: while it lasts, every hit of the character that lands on the monster SHALL be followed by reflected damage on the character.
- A `Cleanse` effect without a target: it SHALL remove that many reductions or lasting damages the character put on the monster.
- A strike of source `BothDamage`, and a strike with a `TrueDamageShare` modifier.

#### Scenario: A draining strike heals the monster

- **GIVEN** content built by the test with a monster whose skill has one strike of source `PhysicalDamage`, 120%, damage type `Physical`, with `onHit` `Restore` of `HitPoints` at `percentOfDamage` 30, and the monster has lost hit points
- **WHEN** the monster casts the skill and the strike hits for 200 damage
- **THEN** the monster recovers 60 hit points, not above its maximum

#### Scenario: A draining strike that misses heals nothing

- **GIVEN** the same content
- **WHEN** the monster casts the skill and the strike misses
- **THEN** the monster recovers nothing

#### Scenario: A physical strike stuns

- **GIVEN** content built by the test with a monster whose skill has one strike of source `PhysicalDamage`, damage type `Physical`, with `onHit` `Stun` at chance 100 for 1 round
- **WHEN** the monster casts the skill and the strike hits
- **THEN** the character is stunned for 1 round

#### Scenario: Three physical hits

- **GIVEN** content built by the test with a monster whose skill has one strike of source `PhysicalDamage`, 45%, `hits` 3
- **WHEN** the monster casts the skill
- **THEN** the skill event is followed by three attack events, each computed from 45% of the monster's physical damage

---

#### Scenario: A draining magic strike heals the monster

- **GIVEN** content built by the test with a monster whose skill has one strike of source `MagicDamage`, 120%, damage type `Magic`, with `onHit` `Restore` of `HitPoints` at `percentOfDamage` 30, and the monster has lost hit points
- **WHEN** the monster casts the skill and the strike hits for 200 damage
- **THEN** the monster recovers 60 hit points, not above its maximum

#### Scenario: A resisted draining magic strike heals from the halved damage

- **GIVEN** the same content
- **WHEN** the monster casts the skill and the strike, 200 after armor, is resisted by the opponent's magic resistance and deals 100 damage
- **THEN** the monster recovers 30 hit points

---

#### Scenario: A monster with the passive strikes first

- **GIVEN** content built by the test with a monster of agility 1 whose `monster-skills.json` row names, at `rate` 100, a passive skill whose only effect is `ActsFirst`, and a character of agility 1000 without `ActsFirst`
- **WHEN** a fight of several rounds is resolved
- **THEN** the content loads, and in every round the monster's attack comes before the character's

#### Scenario: Silence takes the passive away

- **GIVEN** the same monster and character, and the character silences the monster for a round
- **WHEN** that round is resolved
- **THEN** the monster does not cast the passive and the first attacker is rolled on the two agilities, so the character of agility 1000 attacks first

#### Scenario: A skill with a hit point condition waits

- **GIVEN** content built by the test with a monster whose skill has the conditions `HitPointsBelow` 50 and `Chance` 100 and raises its own physical damage
- **WHEN** the monster's turn to cast comes while it has 80% of its hit points, and again while it has 40%
- **THEN** it does not cast the skill at 80% and casts it at 40%

#### Scenario: A monster reflects damage

- **GIVEN** content built by the test with a monster whose skill has the effect `Reflect` at 30% for 2 rounds, and the monster has cast it
- **WHEN** the character's hit lands on the monster in the next round
- **THEN** a reflected damage event on the character follows that hit, and the character loses hit points to it

#### Scenario: A monster cleanses itself

- **GIVEN** content built by the test with a monster whose skill has the effect `Cleanse` with `count` 1 and no target, and the character has lowered the monster's physical armour for 3 rounds
- **WHEN** the monster casts the skill while the reduction lasts
- **THEN** the reduction is gone and the monster's physical armour is back to its own value

#### Scenario: A monster strikes with both damages and with a true share

- **GIVEN** content built by the test with a monster that has one skill with a strike of source `BothDamage` at 80% physical and 80% magic, and another with a strike of source `MagicDamage` at 140% whose modifiers hold `TrueDamageShare` 20
- **WHEN** the monster casts each skill and the strikes land
- **THEN** the first deals a physical part and a magic part, each reduced by the matching armour of the character, and 20% of the second's damage before armour is dealt without being reduced by armour

---
