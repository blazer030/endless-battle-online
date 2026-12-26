## MODIFIED Requirements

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
| 0 | mission-267 | false | Common | false |
| 0 | mission-133 | true | Common | false |

#### Scenario: Stated values win over the defaults

- **WHEN** a monster without a `missionId` and with `encounterRate` 0 states `rarity` "Legendary" and `hatchable` false
- **THEN** the loaded monster is Legendary and not hatchable

#### Scenario: A mission monster cannot be marked hatchable

- **WHEN** content has a monster with `missionId` "mission-267" and `hatchable` true
- **THEN** loading the content throws a `GameContentException` that names that monster

### Requirement: Each place has one region egg

A region egg SHALL be a Consumable item with `consumable` "PetEgg" and an `eggPlaceId` naming the place whose monsters it hatches. An item with `consumable` "PetEgg" SHALL have an `eggPlaceId`, and no other item SHALL have one. Loading content SHALL throw a `GameContentException` naming the item when `eggPlaceId` is missing on a pet egg, is present on another item, names a place that is not in `world.json`, or names a place whose encounter rows hold no hatchable monster; and when two items name the same place. Inventory entries returned by the API SHALL carry `eggPlaceName`, the name of the egg's place, and null for every other item.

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

Region eggs SHALL be obtained through the existing place drops: each place's `drops` in `world.json` SHALL hold its own region egg and no other place's egg, and no monster's `drops` SHALL hold a region egg. Loading content in which a place's or a monster's drops hold a region egg of a different place, or a monster's drops hold any region egg, SHALL throw a `GameContentException`. Place drops SHALL keep their existing rules for mercenaries, a full bag and the offline report. The global encounter list (place id 0) SHALL have no egg.

#### Scenario: Winning in a place can drop that place's egg

- **GIVEN** the character adventures in place 1 whose drops hold `region-egg-1` with `dropRarity` 112
- **WHEN** the character wins a fight and the place drop roll of 1 to 100 gives 1
- **THEN** the reward event's drops include `region-egg-1` and the bag gains one 中央平原的蛋

#### Scenario: The roll usually gives nothing

- **GIVEN** the same place
- **WHEN** the character wins a fight and the place drop roll gives 2
- **THEN** no egg is dropped

#### Scenario: Another place's egg is rejected

- **WHEN** content has place 2 dropping `region-egg-1`
- **THEN** loading the content throws a `GameContentException`
