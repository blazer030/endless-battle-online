## MODIFIED Requirements

### Requirement: Bag contents

`GET /api/inventory` SHALL return the bag as twelve categories in the order Weapon, Head, Body, Hand, Foot, Accessory, Consumable, Stone, RefineStone, Material, Medal, Key, each with its capacity and its items not currently equipped, ordered by inventory id ascending; the equipment as every occupied slot of the six equipment slots; and `bonus`, the sum of the six equipment slots' item bonus, refine bonus and socketed stone bonus. Every item SHALL carry its inventory id, item id, name, category, consumable kind, quantity, bonus, requirements, job id, supply health and mana points, amount, refine level, refine maximum, refine bonus, holes, sockets (hole, stone id, stone name, rolled bonus), price, bound flag, refine stone level, enhanced flag and weapon skill.

#### Scenario: Bag and loadout

- **WHEN** a character with a sword in the bag and an equipped armour requests the inventory
- **THEN** the Weapon category lists the sword, the Body category does not list the armour, the equipment lists the armour in the Body slot and `bonus` includes the armour's bonus

### Requirement: Equipping an item

`POST /api/inventory/equip` with an `inventoryId` SHALL equip that bag item and return the inventory. An equipment item SHALL go to the slot of its category; the item previously in that slot SHALL return to the bag, so the category's used slots do not change. The request SHALL be refused with HTTP 400 and SHALL change nothing when: `inventoryId` is missing (`REQUEST_INVALID`); the item is equipped (`ALREADY_EQUIPPED`); the item is not in the character's bag (`ITEM_NOT_FOUND`); the item is not equipment, a supply item included (`NOT_EQUIPMENT`); the item's job id differs from the character's job (`JOB_MISMATCH`), and each of strength, intelligence, agility and charisma below the requirement (`STAT_TOO_LOW:<stat>`), reported together in that order.

#### Scenario: Swapping a weapon in a full category

- **WHEN** a character with a full Weapon category and a sword equipped equips another sword from the bag
- **THEN** the new sword is in the Weapon slot, the old sword is in the bag and the Weapon category still lists the same number of items

#### Scenario: Requirement not met

- **WHEN** a character with strength 10 equips a weapon requiring strength 15
- **THEN** the request is refused with `STAT_TOO_LOW:strength` and nothing is equipped

#### Scenario: A pet egg cannot be equipped

- **WHEN** a character equips a region egg from the bag
- **THEN** the request is refused with `NOT_EQUIPMENT` and nothing changes

#### Scenario: A potion cannot be equipped

- **GIVEN** 12 50HP回復劑 in the bag
- **WHEN** the client sends `POST /api/inventory/equip` with that stack's `inventoryId`
- **THEN** the request is refused with `NOT_EQUIPMENT` and the stack stays in the bag with 12

### Requirement: Unequipping an item

`POST /api/inventory/unequip` with a `slot` SHALL return the item in that slot to the bag and return the inventory. `Supply` SHALL NOT be a slot: a request naming it SHALL be refused as an unknown slot. The request SHALL be refused with HTTP 400 and SHALL change nothing when the slot is missing or unknown (`REQUEST_INVALID`), the slot is empty (`SLOT_EMPTY`), or the item does not fit in its bag category (`BAG_FULL`).

#### Scenario: Unequipping into a full category

- **WHEN** a character whose Head category is full unequips the Head slot
- **THEN** the request is refused with `BAG_FULL` and the helmet stays equipped

## REMOVED Requirements

### Requirement: Filling the supply slot

**Reason**: The supply slot is gone. Potions stay in the bag and are chosen in the adventure settings (capability `auto-potions`).

**Migration**: Potions that were in a supply slot return to the bag and become the character's chosen potion (capability `auto-potions`, "Potions in supply slots return to the bag").
