## MODIFIED Requirements

### Requirement: An egg hatches a monster of its place by rarity

Using a region egg from the bag SHALL create one pet whose species is chosen among the candidates of the egg's place: the distinct hatchable monsters of that place's encounter rows across all its sub places, in the order of their first row. The global encounter list (place id 0) SHALL NOT add candidates. The choice SHALL take two rolls in this order: first a rarity, among the rarities that at least one candidate has, with the weights Common 70, Uncommon 22, Rare 7 and Legendary 1 (a roll from 1 to the sum of the present weights, walked in the order Common, Uncommon, Rare, Legendary); then one monster among the candidates of that rarity, each equally likely. After the species, the pet's level SHALL be rolled as the `pets` requirement "A pet's level and starting intimacy are set when it is obtained" states (uniformly between the lowest `minimumLevel` and the highest `maximumLevel` of the encounter rows that list the species at the egg's place), then its personality, so the rolls of one hatching come in the order rarity, species, level, personality. The pet SHALL start with intimacy 0, the egg's `amount` SHALL NOT affect the pet (the field stays in the content and is ignored), and one egg SHALL be consumed. A monster that is not hatchable SHALL never be chosen. This rule SHALL be decided in the Domain.

#### Scenario: Rarity roll with two rarities present

- **GIVEN** an egg of a place whose candidates are the Common monsters 史萊姆 and 飛兔 and the Uncommon monster 毒蜂
- **WHEN** the rarity roll of 1 to 92 gives the value of the example
- **THEN** the chosen rarity matches the example

##### Example: rolls from 1 to 92

| Roll | Rarity |
| --- | --- |
| 1 | Common |
| 70 | Common |
| 71 | Uncommon |
| 92 | Uncommon |

#### Scenario: All four rarities present

- **GIVEN** an egg of a place that has candidates of all four rarities
- **WHEN** the rarity roll of 1 to 100 gives 93, and in another use gives 100
- **THEN** the first use picks among the Rare candidates and the second among the Legendary candidates

#### Scenario: Only monsters of the egg's place hatch

- **WHEN** 中央平原的蛋 is used 300 times with different random seeds
- **THEN** every hatched species has an encounter row in place 1 and none has a `missionId`

#### Scenario: A monster marked not hatchable never hatches

- **GIVEN** an egg of a place whose encounter rows hold 史萊姆 and a monster stated `hatchable` false
- **WHEN** the egg is used 100 times with different random seeds
- **THEN** every pet is 史萊姆

#### Scenario: The level is rolled after the species

- **GIVEN** an egg of a place whose only candidate is 史萊姆, listed there by encounter rows at levels 3–5 and 4–8, and an egg `amount` of 280
- **WHEN** the egg is used and the level roll of 3 to 8 gives 6
- **THEN** the pet is a 史萊姆 of level 6 with intimacy 0, the rolls were taken in the order rarity, species, level, personality, and the pet's abilities are the same as with an egg `amount` of 1

#### Scenario: The egg is consumed and the pet goes to the stable

- **WHEN** a character with 1 pet and 2 中央平原的蛋 uses one
- **THEN** the character has 2 pets, the new pet is stored (not carried), and 1 egg is left
