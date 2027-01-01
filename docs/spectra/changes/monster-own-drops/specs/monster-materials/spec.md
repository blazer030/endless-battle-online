## Purpose

What monsters and places drop: every monster has a material of its own, every place has a star material for the higher stars, the chances rise with the star, and nothing unrelated to the monster or the place drops.

## ADDED Requirements

### Requirement: Every monster drops a material of its own

Every monster of the official content that is not an NPC SHALL have exactly one item of the category `Material` in its `drops`, its own material, and no other monster SHALL drop that item. The own material of the four rare monsters of the area `restricted` SHALL be the material named in "Rare monsters of the restricted area drop their own material" (capability `restricted-zone-keys`). Own materials SHALL NOT be sold by the shop and SHALL NOT be listed in any place's `drops`. They SHALL be rolled by the existing drop rules, including those for mercenaries, a full bag and the offline report.

#### Scenario: Two monsters of one place

- **GIVEN** a character at one star in 中央平原 whose drop rolls always succeed
- **WHEN** the character defeats 謎語貓 and then 草原飛兔
- **THEN** the first reward has 謎語紙條 and not 飛兔絨毛, and the second has 飛兔絨毛 and not 謎語紙條

#### Scenario: No material is shared

- **WHEN** the official content is loaded
- **THEN** every monster that is not an NPC has one material in its drops and no two monsters have the same one

### Requirement: The chance of an own material rises with the star

The chance that a won fight gives the monster's own material SHALL depend on the star the area is fought at and on whether the monster's rarity is `Rare`, as in the table. The content SHALL state it as one drop entry per star whose monster level ranges do not overlap, so that exactly one entry is rolled for each fight. The own materials of the four rare monsters of the area `restricted` SHALL keep the one chance stated in `restricted-zone-keys` at every star.

| Star | Any other monster | Rare monster |
| --- | --- | --- |
| 1 | 1 in 25 | 1 in 6 |
| 2 | 1 in 20 | 1 in 5 |
| 3 | 1 in 15 | 1 in 4 |
| 4 | 1 in 12 | 1 in 3 |
| 5 | 1 in 10 | 1 in 2 |

#### Scenario: The same monster at two stars

- **GIVEN** a character fighting 草原飛兔 in 中央平原, where the monster is met at levels 1 to 5 at one star and 64 to 68 at five stars
- **WHEN** the character wins a fight at each of the two stars
- **THEN** 飛兔絨毛 is rolled once in each fight, with a chance of 1 in 25 at one star and 1 in 10 at five stars

#### Scenario: Each level belongs to one star

##### Example: the entries of a monster of 中央平原

| `dropRarity` | `minimumMonsterLevel` | `maximumMonsterLevel` | Star |
| --- | --- | --- | --- |
| 28 | (none) | 12 | 1 |
| 23 | 13 | 26 | 2 |
| 17 | 27 | 43 | 3 |
| 14 | 44 | 63 | 4 |
| 12 | 64 | (none) | 5 |

- **WHEN** a monster that is not rare is met at any level
- **THEN** exactly one of the entries is rolled

### Requirement: Each place has a star material from three stars

Each of the 21 places SHALL have one item of the category `Material` that only that place drops, its star material (星髓). Any won fight in the place SHALL roll it when the area is fought at three stars or more, with a chance of 1 in 200 at three stars, 1 in 120 at four and 1 in 70 at five. It SHALL NOT drop at one or two stars, SHALL NOT be dropped by a monster and SHALL NOT be sold by the shop.

#### Scenario: Below three stars

- **GIVEN** a character at two stars in 中央平原 whose drop rolls always succeed
- **WHEN** the character wins a fight
- **THEN** the reward does not have 平原星髓

#### Scenario: Any monster of the place

- **GIVEN** a character at three stars in 中央平原 whose drop rolls always succeed
- **WHEN** the character defeats 草帽菇 and then 謎語貓
- **THEN** both rewards have 平原星髓

### Requirement: Drops without a connection to the monster or the place are gone

In the official content a place's `drops` SHALL name only its own region egg, items of the categories `Stone` and `RefineStone`, and its star material. A monster's `drops` SHALL name no material but its own; besides that, a monster whose rarity is `Rare` SHALL drop only items of the categories `Stone` and `RefineStone`, and any other monster SHALL drop nothing else. Items that no longer drop SHALL stay in the content, SHALL stay in the bags of characters that hold them, and SHALL stay usable, sellable and usable in recipes as before. No migration SHALL be added.

#### Scenario: An old material already owned

- **GIVEN** a character whose bag holds 木材, which only 中央平原 and 廢棄洞窟 dropped before this change
- **WHEN** the inventory is loaded after this change
- **THEN** 木材 is still listed and can be sold as before

#### Scenario: No monster drops a consumable

- **WHEN** the official content is loaded
- **THEN** no monster's drops name an item of the category `Consumable`

#### Scenario: What a place still drops

- **WHEN** the official content is loaded
- **THEN** no place's drops name a consumable other than its region egg, and every material a place's drops name is that place's star material
