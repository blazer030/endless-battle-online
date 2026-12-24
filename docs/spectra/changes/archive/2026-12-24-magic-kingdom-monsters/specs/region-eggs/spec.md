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

#### Scenario: Only the eight rare monsters of the redesigned areas state a rarity

- **WHEN** the official content is loaded
- **THEN** only `monster-1011`, `monster-1022`, `monster-1033` and `monster-1043` (capability `central-continent-monsters`) and `monster-1053`, `monster-1063`, `monster-1073` and `monster-1083` (capability `magic-kingdom-monsters`) state `rarity`, each `Rare`, no monster record states `hatchable`, 287 monsters are hatchable, each of them has an encounter row in one of the 21 places, and every other hatchable monster is Common or Uncommon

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
- **THEN** for each of the 21 places the place drops hold exactly one region egg, its own, with `dropRarity` 112 and as the first entry; the places other than 1, 2, 3, 7, 8, 12, 13 and 15 hold nothing else, while places 1, 3, 7 and 13 also hold the drops the `central-continent-monsters` capability moves there and places 2, 8, 12 and 15 those the `magic-kingdom-monsters` capability moves there, none of them equipment; and no monster drops a region egg

#### Scenario: Another place's egg is rejected

- **WHEN** content has place 2 dropping `region-egg-1`
- **THEN** loading the content throws a `GameContentException`
