## MODIFIED Requirements

### Requirement: Bag contents

`GET /api/inventory` SHALL return the bag as twelve categories in the order Weapon, Head, Body, Hand, Foot, Accessory, Consumable, Stone, RefineStone, Material, Medal, Key, each with its capacity and its items not currently equipped, ordered by inventory id ascending; the equipment as every occupied slot of the six equipment slots; and `bonus`, the sum of the six equipment slots' item bonus, refine bonus and socketed stone bonus. Every item SHALL carry its inventory id, item id, name, category, consumable kind, quantity, bonus, requirements, job id, supply health and mana points, amount, refine level, refine maximum, refine bonus, holes, sockets (hole, stone id, stone name, rolled bonus), price, bound flag, refine stone level, enhanced flag, boolean `locked` flag and weapon skill. The lock SHALL be reported for bag and equipped items. Items outside the six equipment categories SHALL report false.

#### Scenario: Bag and loadout

- **WHEN** a character with a sword in the bag and an equipped armour requests the inventory
- **THEN** the Weapon category lists the sword, the Body category does not list the armour, the equipment lists the armour in the Body slot and `bonus` includes the armour's bonus

#### Scenario: Inventory reports each lock

- **WHEN** the player reads the inventory after equipping a locked helmet
- **THEN** the equipped helmet reports `locked: true` and an unrelated potion reports false

### Requirement: Selling an item

`POST /api/shop/sell` with an `inventoryId` and a `quantity` SHALL remove that quantity from the bag stack, add `floor(price × 0.5 × quantity)` money, and return the inventory; bound items SHALL be sellable. The request SHALL be refused with HTTP 400 and SHALL change nothing when: the item is equipped (`EQUIPPED`); the item is not in the character's bag (`ITEM_NOT_FOUND`); the item is a medal (`NOT_FOR_SALE`); the equipment in the bag is locked (`EQUIPMENT_LOCKED`); the quantity is not 1 for equipment or not between 1 and the stack's quantity for other items (`INVALID_QUANTITY`). For a valid sale entry, the equipped and missing checks SHALL precede item checks. `NOT_FOR_SALE` and `EQUIPMENT_LOCKED` SHALL precede `INVALID_QUANTITY`.

#### Scenario: Selling part of a stack

- **WHEN** a character with 2,000 money sells 3 of 30 small potions priced 20
- **THEN** the bag lists 27 small potions and the character has 2,030 money

#### Scenario: Medals cannot be sold

- **WHEN** a character sells 1 continent medal
- **THEN** the request is refused with `NOT_FOR_SALE`, the medal stays in the bag and the money is unchanged

##### Example: sale refusals

| Request | Reason |
| --- | --- |
| an equipped sword | `EQUIPPED` |
| `inventoryId` 999999 | `ITEM_NOT_FOUND` |
| a medal with quantity 0 | `NOT_FOR_SALE` |
| a sword with quantity 2 | `INVALID_QUANTITY` |
| 31 of 30 small potions | `INVALID_QUANTITY` |

#### Scenario: A lock protects the individual sword

- **WHEN** the player tries to sell a locked bag sword with quantity 2
- **THEN** the request fails with `EQUIPMENT_LOCKED`, the sword remains and money does not change

### Requirement: Selling several items at once

`POST /api/shop/sell-batch` with `sales`, a list of entries each holding an `inventoryId` and a `quantity`, SHALL sell every entry in one step: remove each quantity from its bag stack, add the sum over the entries of `floor(price × 0.5 × quantity)` money, and return the inventory. Every entry SHALL follow the rules of selling a single item. When any entry is refused the whole request SHALL be refused with HTTP 400, SHALL change nothing, and SHALL carry the reason codes of the first refused entry in request order. The request SHALL be refused with `REQUEST_INVALID` and SHALL change nothing when `sales` is missing or empty, or names the same `inventoryId` twice. The number of entries SHALL NOT be limited beyond that, and the stacks of one request SHALL be written to the database together, not one save per entry.

#### Scenario: Selling three kinds in one request

- **GIVEN** a character with 2,000 money, 30 small potions priced 20, a wooden sword priced 15 and 7 iron ore priced 5
- **WHEN** the character sends the sales in the example
- **THEN** the bag lists 20 small potions and no wooden sword and no iron ore, and the character has 2,124 money

##### Example: money is floored per entry

| Entry | Quantity | Price | Money |
| --- | --- | --- | --- |
| small potion | 10 | 20 | 100 |
| wooden sword | 1 | 15 | 7 |
| iron ore | 7 | 5 | 17 |
| total | | | 124 |

#### Scenario: One refused entry refuses the whole request

- **GIVEN** a character with 2,000 money, 30 small potions and 1 continent medal
- **WHEN** the character sends sales for 10 small potions and then 1 continent medal
- **THEN** the request is refused with `NOT_FOR_SALE`, the bag still lists 30 small potions and the medal, and the money is 2,000

#### Scenario: Refusals of the request as a whole

- **WHEN** the request is one of the rows in the example
- **THEN** it is refused with the reason shown and nothing changes

##### Example: batch refusals

| Request | Reason |
| --- | --- |
| no `sales` field | `REQUEST_INVALID` |
| `sales` is an empty list | `REQUEST_INVALID` |
| two entries with the same `inventoryId` | `REQUEST_INVALID` |
| an entry for an equipped sword | `EQUIPPED` |
| an entry with `inventoryId` 999999 | `ITEM_NOT_FOUND` |
| an entry selling 31 of 30 small potions | `INVALID_QUANTITY` |
| an entry selling 2 of one sword | `INVALID_QUANTITY` |

#### Scenario: One locked item blocks the entire sale

- **WHEN** the player sells three potions and a locked bag helmet in one batch
- **THEN** the server returns HTTP 400 with `EQUIPMENT_LOCKED`, keeps the potions and helmet and pays nothing
