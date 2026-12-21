## MODIFIED Requirements

### Requirement: A pet's abilities come from its species, level and intimacy

A pet SHALL have a species (a monster id), a level from 1 to 200 and an intimacy from 0 to 100, and SHALL NOT store any ability of its own. Its abilities in a fight and in every listing SHALL be computed in three steps: first the species is taken at the pet's level as a monster met at that level is (capability `monster-levels`), then every amount in the table below is multiplied by the intimacy ratio, (50 + intimacy × 0.5) ÷ 100, and rounded half away from zero, and last the pet's HP, physical damage and magic damage are each multiplied by (1000 + the pet's total bonus points for that value) ÷ 1000 and rounded half away from zero (capability `pet-growth`: maximum HP, physical damage and magic damage bonuses, fruit points plus personality points). No other amount SHALL be changed by the bonuses. The multiplication SHALL NOT overflow: a result above 2,147,483,647 SHALL be 2,147,483,647, and a value SHALL never come out negative. The fields not multiplied SHALL be those of the species at that level, unchanged. The pet's damage ranges SHALL be built from the physical and magic damage after the third step with the species' stability, as a monster's are.

| Multiplied by the intimacy ratio | Not multiplied |
| --- | --- |
| HP, SP | element |
| physical damage, magic damage | stability |
| physical armor, magic armor | armor penetration |
| strength, intelligence, agility, spirit | skills and their levels (the levels follow the pet's level as a monster's do) |
| the eight battle ratings the species sets itself (hit, evasion, physical and magic critical, physical and magic critical resistance, magic resistance, status resistance) | critical damage (150% physical, 130% magic, as a monster's) |

A battle rating the species does not set SHALL be computed from the pet's multiplied strength, intelligence, agility and spirit with the default weights, as a monster's is. A pet's maximum HP SHALL NOT be limited by its owner's.

#### Scenario: Level first, then intimacy

- **GIVEN** a species with HP 200 and physical damage 40 at level 1
- **WHEN** a pet of that species has level 11 and intimacy 40
- **THEN** the species at level 11 has HP 326 and physical damage 65, the ratio is 70%, and the pet has maximum HP 228 and physical damage 46

#### Scenario: The ratio by intimacy

##### Example: ratios

| Intimacy | Ratio |
| --- | --- |
| 0 | 50% |
| 30 | 65% |
| 100 | 100% |

#### Scenario: Element and skills are the species'

- **GIVEN** a species with element 3 and one skill set at level 1
- **WHEN** a pet of that species has level 21 and intimacy 0
- **THEN** the pet has element 3 and that skill at level 3, capped at the skill's maximum level

#### Scenario: Large values keep their bonus

##### Example: values after the intimacy ratio

| Value | Bonus points | Result |
| --- | --- | --- |
| 3,000,000 | 0 | 3,000,000 |
| 3,000,000 | 100 | 3,300,000 |
| 2,210,750 | 200 | 2,652,900 |
| 2,000,000,000 | 200 | 2,147,483,647 |
| 5 | 100 | 6 |
| 15 | 100 | 17 |

#### Scenario: Growth bonuses are applied after the intimacy ratio

- **GIVEN** a pet whose HP, physical damage and magic damage after the intimacy ratio are 3000, 200 and 150, with 50 vigor points, 0 aroma points, 100 sweet points and the `Ironwall` personality
- **WHEN** its abilities are computed
- **THEN** its maximum HP is 3600, its physical damage is 210 and its magic damage is 150, and its armor, strength, intelligence, agility, spirit and battle ratings are those after the intimacy ratio

### Requirement: The pet's entry is rolled once a round until it enters

In the pet step of each round (capability `battle-turn-flow`), a pet that is off the field and has not fallen SHALL roll its entry chance once. On success it SHALL enter the field, a pet-enter event SHALL be recorded, and the pet SHALL act in that round without a vigor roll and SHALL be the monster's target for that round (requirement "The monster's target for a round is decided in the pet step"). On failure nothing SHALL be recorded and the pet SHALL take no part in that round.

The entry chance in percent SHALL be (20 + 2 × ⌊intimacy ÷ 10⌋ + the pet's total entry bonus points × 0.1) × the strength factor + the entry-rate points, and SHALL be 0 whenever the strength factor is 0. The entry bonus points are the pet's own (capability `pet-growth`: fruit points plus personality points, 0 to 200), so they are scaled by the strength factor like the intimacy part. The entry-rate points SHALL be the sum of the `amount` of the hero's `StatChange` effects on the pet's `EntryRate` that are in force at that moment (capability `skill-effects`), 0 when there is none; they are percentage points added after the strength factor, and a pet whose factor is 0 still cannot enter. The strength factor SHALL compare the pet with the hero on six items — the upper end of physical damage, the upper end of magic damage, physical armor, magic armor, agility and spirit — using the pet's computed abilities and the hero's abilities at the start of the fight, with equipment and job bonuses and without skill effects. Each item SHALL be the pet's value ÷ the hero's value; an item whose hero value is 0 or less SHALL be left out; the average of the remaining items SHALL be taken, and SHALL be 0 when none remains. The factor SHALL be 1 when the average is 1 or less, 0 when it is 1.5 or more, and (1.5 − average) ÷ 0.5 in between. A chance of 0 SHALL never succeed and SHALL still consume its roll.

A pet SHALL also enter outside the pet step when a `PetEntry` effect of the hero brings it in (capability `skill-effects`). A pet-enter event SHALL then be recorded right after the event of the cast or of the hit that brought it in, at the same battle time. From that moment the pet SHALL be on the field with full HP, SHALL act for the rest of that round without a vigor roll — it takes every turn of an acting pet that has not passed yet in that round: its cast in the support phase, its strike right after the hero's action, its `RoundEnd` skills — and SHALL be the monster's target for the rest of that round (requirement "The monster's target for a round is decided in the pet step"). A pet on the field SHALL make no entry roll.

#### Scenario: Entry chance by intimacy

##### Example: a pet no stronger than the hero

| Intimacy | Entry chance |
| --- | --- |
| 0 | 20% |
| 35 | 26% |
| 100 | 40% |

#### Scenario: A pet stronger than the hero enters less often

##### Example: intimacy 100

| Average of the six items | Factor | Entry chance |
| --- | --- | --- |
| 0.8 | 1 | 40% |
| 1.25 | 0.5 | 20% |
| 1.5 | 0 | 0% |
| 2.0 | 0 | 0% |

#### Scenario: An item the hero does not have is left out

- **GIVEN** a hero whose magic damage is 0 and a pet whose other five items each equal the hero's
- **WHEN** the strength factor is computed
- **THEN** the average is taken over five items and is 1

#### Scenario: The round of entry

- **GIVEN** a pet off the field whose entry roll succeeds in round 3
- **WHEN** round 3 runs
- **THEN** a pet-enter event is recorded, the pet casts and strikes in round 3, the monster's hits of round 3 are resolved against the pet, and no vigor roll is made in round 3

#### Scenario: A skill raises the entry chance

##### Example: intimacy 35 and 10 entry-rate points

| Strength factor | Entry chance |
| --- | --- |
| 1 | 36% |
| 0.5 | 23% |
| 0 | 0% |

#### Scenario: A pet brought in by a skill acts in that round

- **GIVEN** a pet off the field whose entry roll failed in the pet step of round 2, and a hero's support skill with a `PetEntry` effect with `rolled` false that activates in round 2
- **WHEN** round 2 runs
- **THEN** a pet-enter event with the pet's full HP is recorded right after the hero's skill event, the pet casts and strikes in round 2 without a vigor roll, and the monster's hits of round 2 are resolved against the pet

#### Scenario: A pet brought in during the hero's action

- **GIVEN** the monster as first attacker, a pet off the field, and a hero's attack skill whose `PetEntry` effect with `rolled` true succeeds after its strike lands
- **WHEN** the round runs
- **THEN** the monster's hits of that round were resolved against the hero, the pet-enter event follows the hero's attack event, the pet strikes right after the hero's action, and a `RoundEnd` skill of the monster in that round falls on the pet

#### Scenario: The entry bonus is added before the strength factor

##### Example: entry bonus points

| Intimacy | Entry bonus points | Strength factor | Entry chance |
| --- | --- | --- | --- |
| 50 | 0 | 1 | 30% |
| 50 | 140 | 1 | 44% |
| 100 | 200 | 1 | 60% |
| 50 | 140 | 0.5 | 22% |
| 100 | 200 | 0 | 0% |
