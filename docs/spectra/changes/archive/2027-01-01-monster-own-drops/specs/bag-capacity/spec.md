## MODIFIED Requirements

### Requirement: Bag capacity per category

Each of the twelve bag categories (Weapon, Head, Body, Hand, Foot, Accessory, Consumable, Stone, RefineStone, Material, Medal, Key) SHALL have a capacity of its base slots plus that category's own expansion slots. The base SHALL be 40 slots for Material and 15 slots for every other category, for new and existing characters alike. A new character SHALL have no expansion slots in any category. Adding items to the bag (shop purchase, unequipping, battle drops, mission rewards, honour exchanges, item use, forge results) SHALL use the capacity of the item's category. `GET /api/inventory` SHALL report each category's capacity in `bag[].capacity`.

#### Scenario: Capacities with expansions in two categories

- **WHEN** a character with 10 expansion slots in Medal and 5 in Weapon requests the inventory
- **THEN** Medal reports capacity 25, Weapon reports capacity 20, Material reports capacity 40 and every other category reports capacity 15

#### Scenario: Full category refuses a purchase

- **WHEN** a character whose Weapon category has 5 expansion slots and 20 weapons in it buys a weapon
- **THEN** the purchase is refused with `BAG_FULL`

---

#### Scenario: Expansion adds to the larger base

- **WHEN** a character with 5 expansion slots in Material requests the inventory
- **THEN** Material reports capacity 45

#### Scenario: The sixteenth material fits

- **GIVEN** a character without expansion slots whose bag holds 15 different materials
- **WHEN** a won fight drops another material the character does not hold
- **THEN** the material is put in the bag and is not reported as discarded

### Requirement: Earlier bag expansion carries over

A character that had used the earlier bag expansions SHALL keep those slots: an earlier bag bonus of n slots (n greater than 0) SHALL become n expansion slots in Consumable and n expansion slots in Stone, and every other category SHALL have none.

#### Scenario: Earlier bonus of 4

- **WHEN** the database is migrated with a character whose earlier bag bonus is 4
- **THEN** that character's Consumable and Stone capacities are 19 and every other category has no expansion slots

---

### Requirement: Bag expansion ticket

The content SHALL define the item `bag-expansion-ticket` named 背包擴充券: category Consumable, consumable kind BagExpansion, amount 5, price 10,000, sold in the shop's Consumable category at shop level 4, stackable like other consumables. `POST /api/inventory/expand` with an `inventoryId` and a `category` SHALL consume one item from that bag stack and add the item's amount to that category's expansion slots, with no upper limit, and SHALL return the inventory. The expansion SHALL be refused with HTTP 400 and SHALL change nothing when: `inventoryId` or `category` is missing or `category` is not one of the twelve categories (`REQUEST_INVALID`); the stack is not in the character's bag (`ITEM_NOT_FOUND`); the stack's item is not a BagExpansion item (`NOT_USABLE`). `POST /api/inventory/use` SHALL refuse a BagExpansion item with `NOT_USABLE` and SHALL leave its quantity unchanged.

#### Scenario: Expanding the medal category twice

- **WHEN** a character holding 3 bag expansion tickets in one stack expands Medal with that stack twice
- **THEN** Medal reports capacity 25, the stack holds 1 ticket and every other category reports the same capacity as before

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

---
