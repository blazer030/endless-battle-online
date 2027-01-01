## Purpose

What monsters and places drop besides stones: every monster has a material of its own, every place has a star material for the higher stars, the chances rise with the star, and nothing unrelated to the monster or the place drops.

## ADDED Requirements

### Requirement: Every monster drops a material of its own

Every monster of the official content that is not an NPC SHALL have exactly one own material: an item of the category `Material` that every one of its star entries (capability `monster-star-settings`) names in exactly one drop without a monster level range. No other monster SHALL drop that item. The own material of the four rare monsters of the area `restricted` SHALL be the material named in "Rare monsters of the restricted area drop their own material" (capability `restricted-zone-keys`). Own materials SHALL NOT be sold by the shop and SHALL NOT be listed in any place's `drops`.

#### Scenario: Two monsters of one place

- **GIVEN** a character at one star in 中央平原 whose drop rolls always succeed
- **WHEN** the character defeats 謎語貓 and then 草原飛兔
- **THEN** the first reward has 謎語紙條 and not 飛兔絨毛, and the second has 飛兔絨毛 and not 謎語紙條

#### Scenario: No material is shared

- **WHEN** the official content is loaded
- **THEN** no two monsters have the same own material

### Requirement: The chance of an own material rises with the star

The chance that a won fight gives the monster's own material SHALL depend on the star the area is fought at and on whether the monster's rarity is `Rare`, as in the table, before a mercenary's adjustment. The own materials of the four rare monsters of the area `restricted` SHALL keep the one chance stated in `restricted-zone-keys` at every star.

| Star | Any other monster | Rare monster |
| --- | --- | --- |
| 1 | 1 in 25 | 1 in 6 |
| 2 | 1 in 20 | 1 in 5 |
| 3 | 1 in 15 | 1 in 4 |
| 4 | 1 in 12 | 1 in 3 |
| 5 | 1 in 10 | 1 in 2 |

#### Scenario: The same monster at two stars

- **WHEN** a character wins a fight against 草原飛兔 at one star and another at five stars
- **THEN** 飛兔絨毛 is rolled once in each fight, with a chance of 1 in 25 in the first and 1 in 10 in the second

### Requirement: Each place has a star material from three stars

Each of the 21 places SHALL have one item of the category `Material`, its star material (星髓), dropped by every monster that is met in that place and is not an NPC, and by no other monster. The monster's entries for stars 3, 4 and 5 SHALL each name it once, with a chance of 1 in 200, 1 in 120 and 1 in 70, and its entries for stars 1 and 2 SHALL NOT name it. Star materials SHALL NOT be listed in any place's `drops` and SHALL NOT be sold by the shop.

#### Scenario: Below three stars

- **GIVEN** a character at two stars in 中央平原 whose drop rolls always succeed
- **WHEN** the character wins a fight
- **THEN** the reward does not have 平原星髓

#### Scenario: Any monster of the place

- **GIVEN** a character at three stars in 中央平原 whose drop rolls always succeed
- **WHEN** the character defeats 草帽菇 and then 謎語貓
- **THEN** both rewards have 平原星髓

### Requirement: Drops without a connection to the monster or the place are gone

In the official content a place's `drops` SHALL name only its own region egg. A monster SHALL drop nothing but its own material, its stone (capability `stone-drops`) and the star material of its place. Items that no longer drop SHALL stay in the content, SHALL stay in the bags of characters that hold them, and SHALL stay usable, sellable and usable in recipes as before. No migration SHALL be added.

#### Scenario: An old material already owned

- **GIVEN** a character whose bag holds 木材, which only 中央平原 and 廢棄洞窟 dropped before this change
- **WHEN** the inventory is loaded after this change
- **THEN** 木材 is still listed and can be sold as before

#### Scenario: What still drops

- **WHEN** the official content is loaded
- **THEN** every place's drops hold its region egg and nothing else, and no monster's drops name an item of the category `Consumable`
