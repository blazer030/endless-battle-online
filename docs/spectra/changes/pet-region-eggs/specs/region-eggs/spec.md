## Purpose

Region eggs are the only way to obtain a pet outside mission rewards. Each place drops its own egg, and an egg hatches only monsters that are met in that place, weighted by rarity, while monsters marked as not hatchable can be met but never owned.

## ADDED Requirements

### Requirement: Monsters carry a rarity and a hatchable flag

Every monster SHALL have a rarity, one of `Common`, `Uncommon`, `Rare` and `Legendary`, and a hatchable flag. A monster record in `monsters.json` SHALL be allowed to state `rarity` and `hatchable`; both SHALL be optional. When `rarity` is absent the monster SHALL be `Common` if its `encounterRate` is 0 and `Uncommon` otherwise. When `hatchable` is absent the monster SHALL be hatchable unless it has a `missionId`. A monster with a `missionId` (mission monsters and NPCs) SHALL NOT be hatchable, and loading content in which such a monster states `hatchable` true SHALL throw a `GameContentException` naming the monster. A `rarity` outside the four values SHALL also be rejected at load. Rarity and the hatchable flag SHALL NOT change which monsters are met, how often, or what they drop.

#### Scenario: Defaults follow the encounter rate

- **WHEN** content is loaded with the monsters of the example and none of them states `rarity` or `hatchable`
- **THEN** each monster has the rarity and hatchable flag of the example

##### Example: defaults

| encounterRate | missionId | npc | Rarity | Hatchable |
| --- | --- | --- | --- | --- |
| 0 | none | false | Common | true |
| 35 | none | false | Uncommon | true |
| 0 | mission-268 | false | Common | false |
| 0 | mission-133 | true | Common | false |

#### Scenario: Stated values win over the defaults

- **WHEN** a monster without a `missionId` and with `encounterRate` 0 states `rarity` "Legendary" and `hatchable` false
- **THEN** the loaded monster is Legendary and not hatchable

#### Scenario: A mission monster cannot be marked hatchable

- **WHEN** content has a monster with `missionId` "mission-268" and `hatchable` true
- **THEN** loading the content throws a `GameContentException` that names that monster

#### Scenario: The official content states neither field

- **WHEN** the official content is loaded
- **THEN** no monster record states `rarity` or `hatchable`, 355 monsters are hatchable (354 of them have an encounter row in one of the 21 places and 不死小白 `monster-192` only in the global list), and every hatchable monster is Common or Uncommon

### Requirement: Each place has one region egg

A region egg SHALL be a Consumable item with `consumable` "PetEgg" and an `eggPlaceId` naming the place whose monsters it hatches. An item with `consumable` "PetEgg" SHALL have an `eggPlaceId`, and no other item SHALL have one. Loading content SHALL throw a `GameContentException` naming the item when `eggPlaceId` is missing on a pet egg, is present on another item, names a place that is not in `world.json`, or names a place whose encounter rows hold no hatchable monster; and when two items name the same place. The official content SHALL hold exactly one region egg for each of the 21 places, with id `region-egg-<place id>`, the name of the place followed by `的蛋`, `amount` 1, `shopSellable` false and no `bound` flag. The official content SHALL NOT contain the item `pet-egg`. Inventory entries returned by the API SHALL carry `eggPlaceName`, the name of the egg's place, and null for every other item.

#### Scenario: The official eggs

- **WHEN** the official content is loaded
- **THEN** it holds the 21 items `region-egg-1` to `region-egg-21`, `region-egg-1` is named 中央平原的蛋 with `eggPlaceId` 1, `region-egg-20` is named 黑曜神廟的蛋 with `eggPlaceId` 20, and no item is named 寵物蛋

#### Scenario: Invalid egg content is rejected

- **WHEN** content is loaded with one of the faults of the example
- **THEN** loading throws a `GameContentException` that names the item

##### Example: faults

| Fault |
| --- |
| a PetEgg item without `eggPlaceId` |
| a Supply item with `eggPlaceId` 1 |
| a PetEgg item with `eggPlaceId` 99 when no place 99 exists |
| a PetEgg item for a place whose encounter rows hold only mission monsters |
| two PetEgg items with `eggPlaceId` 1 |

#### Scenario: The bag tells which place an egg belongs to

- **WHEN** a character holding 中央平原的蛋 and a small potion requests the inventory
- **THEN** the egg's entry has `eggPlaceName` 中央平原 and the potion's entry has `eggPlaceName` null

### Requirement: A place drops only its own egg

Region eggs SHALL be obtained through the existing place drops: each place's `drops` in `world.json` SHALL hold its own region egg and no other place's egg, and no monster's `drops` SHALL hold a region egg. Loading content in which a place's or a monster's drops hold a region egg of a different place, or a monster's drops hold any region egg, SHALL throw a `GameContentException`. In the official content every place SHALL drop its egg with `dropRarity` 112, which the drop roll turns into a 1 in 100 chance for each fight the character wins. Place drops SHALL keep their existing rules for mercenaries, a full bag and the offline report. The global encounter list (place id 0) SHALL have no egg.

#### Scenario: Winning in a place can drop that place's egg

- **GIVEN** the character adventures in place 1 whose drops hold `region-egg-1` with `dropRarity` 112
- **WHEN** the character wins a fight and the place drop roll of 1 to 100 gives 1
- **THEN** the reward event's drops include `region-egg-1` and the bag gains one 中央平原的蛋

#### Scenario: The roll usually gives nothing

- **GIVEN** the same place
- **WHEN** the character wins a fight and the place drop roll gives 2
- **THEN** no egg is dropped

#### Scenario: Every official place drops its own egg

- **WHEN** the official content is loaded
- **THEN** for each of the 21 places the place drops hold exactly its own region egg with `dropRarity` 112, and no monster drops a region egg

#### Scenario: Another place's egg is rejected

- **WHEN** content has place 2 dropping `region-egg-1`
- **THEN** loading the content throws a `GameContentException`

### Requirement: An egg hatches a monster of its place by rarity

Using a region egg from the bag SHALL create one pet whose species is chosen among the candidates of the egg's place: the distinct hatchable monsters of that place's encounter rows across all its sub places, in the order of their first row. The global encounter list (place id 0) SHALL NOT add candidates. The choice SHALL take two rolls in this order: first a rarity, among the rarities that at least one candidate has, with the weights Common 70, Uncommon 22, Rare 7 and Legendary 1 (a roll from 1 to the sum of the present weights, walked in the order Common, Uncommon, Rare, Legendary); then one monster among the candidates of that rarity, each equally likely. The pet SHALL then be created by the existing new-pet rule with the egg's `amount` as the multiplier, and one egg SHALL be consumed. A monster that is not hatchable SHALL never be chosen. This rule SHALL be decided in the Domain.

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

#### Scenario: The egg is consumed and the pet goes to the stable

- **WHEN** a character with 1 pet and 2 中央平原的蛋 uses one
- **THEN** the character has 2 pets, the new pet is stored (not carried), and 1 egg is left

### Requirement: A full stable refuses hatching

Using a region egg while the character already has the maximum number of pets SHALL be refused with HTTP 400 and `PETS_FULL`, SHALL consume no egg and SHALL use no random roll.

#### Scenario: Three pets

- **WHEN** a character with 3 pets uses a region egg
- **THEN** the response is 400 with `PETS_FULL`, the egg count is unchanged and the character still has 3 pets

### Requirement: Pets are not captured in battle

Winning a fight SHALL NOT create a pet and SHALL NOT use a random roll for capturing, whatever the supply slot holds and whether or not a pet is carried. The consumable kind `Capture` SHALL NOT exist: content with an item of that kind SHALL be rejected at load. Pets SHALL be obtained only by hatching a region egg or as a mission reward.

#### Scenario: A win rolls no capture

- **GIVEN** two characters in the same state and the same random seed, one with potions in the supply slot and one with an empty supply slot, neither carrying a pet
- **WHEN** each wins the same fight
- **THEN** both use the same number of random rolls after the reward, and neither gains a pet

#### Scenario: Capture items are rejected

- **WHEN** content has an item with `consumable` "Capture"
- **THEN** loading the content throws a `GameContentException`

### Requirement: Removed capture items leave the saves

A migration SHALL delete from every character's supply slot and bag the items that this change removes from the content: `item-258`, `item-1837`, `item-2236` and `pet-egg`. Nothing SHALL be given in exchange. Other bag items, other equipment slots, pets and mission records SHALL be unchanged, and the migration SHALL use only `DELETE` statements.

#### Scenario: A character holding removed items

- **GIVEN** a character with 5 `item-258` in the supply slot, 3 `pet-egg` and 10 small potions in the bag, and a sword equipped
- **WHEN** the migration runs and the character requests the inventory
- **THEN** the request succeeds, the supply slot is empty, the bag lists the 10 small potions and no `item-258` or `pet-egg`, and the sword is still equipped
