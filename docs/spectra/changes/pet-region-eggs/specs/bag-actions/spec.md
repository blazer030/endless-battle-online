## MODIFIED Requirements

### Requirement: Equipping an item

`POST /api/inventory/equip` with an `inventoryId` SHALL equip that bag item and return the inventory. An equipment item SHALL go to the slot of its category; the item previously in that slot SHALL return to the bag, so the category's used slots do not change. The request SHALL be refused with HTTP 400 and SHALL change nothing when: `inventoryId` is missing (`REQUEST_INVALID`); the item is equipped (`ALREADY_EQUIPPED`); the item is not in the character's bag (`ITEM_NOT_FOUND`); the item is neither equipment nor a supply item (`NOT_EQUIPMENT`); the item's job id differs from the character's job (`JOB_MISMATCH`), and each of strength, intelligence, agility and charisma below the requirement (`STAT_TOO_LOW:<stat>`), reported together in that order.

#### Scenario: Swapping a weapon in a full category

- **WHEN** a character with a full Weapon category and a sword equipped equips another sword from the bag
- **THEN** the new sword is in the Weapon slot, the old sword is in the bag and the Weapon category still lists the same number of items

#### Scenario: Requirement not met

- **WHEN** a character with strength 10 equips a weapon requiring strength 15
- **THEN** the request is refused with `STAT_TOO_LOW:strength` and nothing is equipped

#### Scenario: A pet egg cannot be equipped

- **WHEN** a character equips a region egg from the bag
- **THEN** the request is refused with `NOT_EQUIPMENT` and the supply slot is unchanged

### Requirement: Filling the supply slot

Equipping a Supply item SHALL place `quantity` of its stack in the supply slot, the whole stack when `quantity` is omitted; the quantity SHALL be 1 to 99 and not more than the stack, otherwise the request is refused with `INVALID_QUANTITY`. The item previously in the supply slot SHALL return to the bag's Consumable category; when it does not fit the request SHALL be refused with `BAG_FULL` and SHALL change nothing.

#### Scenario: Whole stack to the supply slot

- **WHEN** a character with 30 small potions in the bag equips them without a quantity
- **THEN** the supply slot holds 30 small potions and the bag no longer lists them

#### Scenario: Previous supply returns to the bag

- **WHEN** a character with 5 large potions in the supply slot equips 20 small potions
- **THEN** the supply slot holds 20 small potions and the bag lists 5 large potions
