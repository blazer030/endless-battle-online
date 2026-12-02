## Purpose

The bag holds a character's items in twelve categories. This capability covers how many slots each category has, the bag expansion ticket that adds slots to one chosen category, and the absence of a depot or a bank.

## ADDED Requirements

### Requirement: Bag capacity per category

Each of the twelve bag categories (Weapon, Head, Body, Hand, Foot, Accessory, Consumable, Stone, RefineStone, Material, Medal, Key) SHALL have a capacity of 15 slots plus that category's own expansion slots. A new character SHALL have no expansion slots in any category. Adding items to the bag (shop purchase, unequipping, battle drops, mission rewards, honour exchanges, item use, forge results) SHALL use the capacity of the item's category. `GET /api/inventory` SHALL report each category's capacity in `bag[].capacity`.

#### Scenario: Capacities with expansions in two categories

- **WHEN** a character with 10 expansion slots in Medal and 5 in Weapon requests the inventory
- **THEN** Medal reports capacity 25, Weapon reports capacity 20 and every other category reports capacity 15

#### Scenario: Full category refuses a purchase

- **WHEN** a character whose Weapon category has 5 expansion slots and 20 weapons in it buys a weapon
- **THEN** the purchase is refused with `BAG_FULL`

### Requirement: Earlier bag expansion carries over

A character that had used the earlier bag expansions SHALL keep those slots: an earlier bag bonus of n slots (n greater than 0) SHALL become n expansion slots in Consumable and n expansion slots in Stone, and every other category SHALL have none.

#### Scenario: Earlier bonus of 4

- **WHEN** the database is migrated with a character whose earlier bag bonus is 4
- **THEN** that character's Consumable and Stone capacities are 19 and every other category's capacity is 15

### Requirement: Bag expansion ticket

The content SHALL define the item `bag-expansion-ticket` named 背包擴充券: category Consumable, consumable kind BagExpansion, amount 5, price 10,000, sold in the shop's Consumable category at shop level 4, stackable like other consumables. `POST /api/inventory/expand` with an `inventoryId` and a `category` SHALL consume one item from that bag stack and add the item's amount to that category's expansion slots, with no upper limit, and SHALL return the inventory. The expansion SHALL be refused with HTTP 400 and SHALL change nothing when: `inventoryId` or `category` is missing or `category` is not one of the twelve categories (`REQUEST_INVALID`); the stack is not in the character's bag (`ITEM_NOT_FOUND`); the stack's item is not a BagExpansion item (`NOT_USABLE`). `POST /api/inventory/use` SHALL refuse a BagExpansion item with `NOT_USABLE` and SHALL leave its quantity unchanged.

#### Scenario: Expanding the medal category twice

- **WHEN** a character holding 3 bag expansion tickets in one stack expands Medal with that stack twice
- **THEN** Medal reports capacity 25, the stack holds 1 ticket and every other category still reports capacity 15

##### Example: expansion refusals

| Request | Reason |
| --- | --- |
| `{ "inventoryId": 999999, "category": "Medal" }` with no such stack | `ITEM_NOT_FOUND` |
| a stack of 小補給藥劑 with `"category": "Medal"` | `NOT_USABLE` |
| a ticket stack with `"category": "Pocket"` | `REQUEST_INVALID` |
| a ticket stack without `category` | `REQUEST_INVALID` |

#### Scenario: Using a ticket from the use endpoint

- **WHEN** a character uses a bag expansion ticket with `POST /api/inventory/use`
- **THEN** the request is refused with `NOT_USABLE` and the ticket quantity is unchanged

#### Scenario: Ticket on sale

- **WHEN** the shop's Consumable category at level 4 is requested
- **THEN** it lists 背包擴充券 at 10,000

### Requirement: Earlier bag items become tickets

The content SHALL NOT define the earlier bag items `item-455` (2格背包), `item-456` (3格背包), `item-533` (4格背包), `item-542` (薩佈雷5格背包) and `item-1332` (愛德華6格背包). When the database is migrated, every bag stack of those items SHALL become a stack of `bag-expansion-ticket` with the same quantity. The rewards of `mission-138` and `mission-208` SHALL give `bag-expansion-ticket` ×1 in place of the earlier bag item.

#### Scenario: Held earlier bags

- **WHEN** the database is migrated with a character holding 2 of `item-455` in one stack
- **THEN** that character's bag holds a stack of 2 背包擴充券 and no `item-455`

#### Scenario: Mission reward

- **WHEN** the content is loaded
- **THEN** `mission-138` rewards `bag-expansion-ticket` ×1 and `item-429` ×1, and `mission-208` rewards `bag-expansion-ticket` ×1 in place of `item-1332`

### Requirement: No depot or bank

The game SHALL NOT offer a depot or a bank. `GET /api/depot`, `POST /api/depot/store`, `POST /api/depot/take`, `POST /api/bank/deposit` and `POST /api/bank/withdraw` SHALL respond 404, and the character response SHALL NOT carry a bank balance. Items stored in the depot and money deposited in the bank before this change SHALL be discarded. The content SHALL NOT define depot expansion items (`item-1838`, `item-1839`, `item-1840`, `item-1841`, `item-1850`, `item-1851`, `item-1852`) or the recipes that make them (`recipe-168`, `recipe-169`, `recipe-170`); `monster-399` and `monster-409` SHALL drop `bag-expansion-ticket` where they dropped `item-1838`, with the same rate. The bag tab of the old screen SHALL offer the sub-pages 背包, 裝備, 商店 and 鍛造 only.

#### Scenario: Depot route is gone

- **WHEN** a signed-in player requests `GET /api/depot`
- **THEN** the response is 404

#### Scenario: Character has no bank balance

- **WHEN** a signed-in player requests `GET /api/characters/me`
- **THEN** the response has no `bank` field

#### Scenario: Monster drop replaced

- **WHEN** the content is loaded
- **THEN** `monster-399` and `monster-409` each list a `bag-expansion-ticket` drop with topr 370 and no `item-1838` drop
