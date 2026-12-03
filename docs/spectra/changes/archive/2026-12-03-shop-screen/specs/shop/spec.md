## Purpose

The shop sells the content items marked as shop-sellable, grouped into seven shops by shop level. This capability covers the goods list of one shop and the rules for buying; selling an item back is covered by the `bag-actions` capability.

## ADDED Requirements

### Requirement: Shop goods

`GET /api/shop/{level}` SHALL require sign-in and SHALL return every content item whose shop-sellable flag is set and whose shop level equals `level`, across all categories, ordered by the item's position in the content item list. A `level` outside 1–7 SHALL be rejected with 400 and reason `INVALID_LEVEL`. Each entry SHALL carry `itemId`, `name`, `category`, `consumable` (the consumable kind), `price`, `bonus` (the item's stat bonus), `requires` (the equipment requirement), `holes`, `refineMax`, `supplyHealthPoints`, `supplyManaPoints`, `amount` and `contentOrder` (the item's position in the content item list, starting at 0). The previous route `GET /api/shop?category=…&level=…` SHALL no longer exist.

#### Scenario: One shop lists every category

- **WHEN** a signed-in player requests `GET /api/shop/1`
- **THEN** the response lists the level 1 shop-sellable items of every category in content order, and no item of another level or that is not shop-sellable

##### Example: Filtering and order

- **GIVEN** the content item list starts with `test-sword` (Weapon, level 1, sellable), `test-helm` (Head, level 1, sellable) and `test-supply` (Consumable, level 1, sellable), every other level 1 item is not sellable (for example `test-axe`), and `test-capture-net` (Consumable, level 2, sellable) is item 24
- **WHEN** the player requests `GET /api/shop/1` and `GET /api/shop/2`
- **THEN** level 1 lists `test-sword`, `test-helm`, `test-supply` in that order with `contentOrder` 0, 1, 2, and level 2 lists only `test-capture-net` with `contentOrder` 24

#### Scenario: Entry fields for the shop screen

- **WHEN** the level 1 shop sells a supply item that restores 50 HP and 25 SP, and the level 2 shop sells a capture item with amount 2
- **THEN** the supply entry has `consumable` "Supply", `supplyHealthPoints` 50 and `supplyManaPoints` 25, and the capture entry has `consumable` "Capture" and `amount` 2

#### Scenario: Level out of range

- **WHEN** a signed-in player requests `GET /api/shop/0` or `GET /api/shop/8`
- **THEN** the response is 400 with reason `INVALID_LEVEL`

#### Scenario: Old route is gone

- **WHEN** a signed-in player requests `GET /api/shop?category=Weapon&level=1`
- **THEN** the response is not a goods list

#### Scenario: Sign-in required

- **WHEN** a request without a valid token calls `GET /api/shop/1`
- **THEN** the response is 401

### Requirement: Buying an item

`POST /api/shop/buy` with `{ itemId, quantity }` SHALL let the signed-in player's character buy a shop-sellable item from any shop level; the character's level and stat requirements SHALL NOT be checked. The request SHALL be refused with 400 and the first failing reason in this order:

| Order | Reason | Condition |
| --- | --- | --- |
| 1 | `NOT_FOR_SALE` | the item does not exist or is not shop-sellable |
| 2 | `INVALID_QUANTITY` | equipment with a quantity other than 1, or a non-equipment item with a quantity outside 1–99 |
| 3 | `NOT_ENOUGH_MONEY` | price × quantity is more than the character's money |
| 4 | `BAG_FULL` | not all of the quantity fits into the item's bag category |

Fitting into the bag SHALL follow the bag rules: a stackable item first fills the character's existing stacks of the same item that are not enhanced, up to 99 per stack, then opens new slots of up to 99 each; equipment takes one slot each; only free slots of the item's own category count, and equipped items do not take slots. On success the system SHALL subtract price × quantity from the character's money, add the items to the bag with the item's default holes, and respond with the same body as `GET /api/inventory`. The money change and the bag change SHALL be written in one transaction: if either write fails or the character changed concurrently, nothing SHALL be written. A missing quantity or item id SHALL be rejected with 400; a player without a character SHALL get 404.

#### Scenario: Buying equipment

- **WHEN** a character with 2,000 money buys one weapon priced 200
- **THEN** the money becomes 1,800 and the weapon appears in the Weapon category of the returned inventory

#### Scenario: Buying stacks onto an existing stack

- **WHEN** a character holding 95 of a supply item (not enhanced) buys 10 more of it
- **THEN** the existing stack becomes 99 and a new stack of 6 is added

#### Scenario: Refusal order

- **WHEN** a purchase breaks several rules at once
- **THEN** only the first reason in the order table is returned

##### Example: Refusals

| Item | Quantity | Money | Bag | Reason |
| --- | --- | --- | --- | --- |
| not shop-sellable | 1 | 10 | empty | `NOT_FOR_SALE` |
| weapon priced 200 | 2 | 10 | empty | `INVALID_QUANTITY` |
| supply priced 20 | 100 | 10 | empty | `INVALID_QUANTITY` |
| supply priced 20 | 0 | 10 | empty | `INVALID_QUANTITY` |
| supply priced 20 | 1 | 10 | empty | `NOT_ENOUGH_MONEY` |
| weapon priced 200 | 1 | 100,000 | Weapon category 15 of 15 | `BAG_FULL` |
| weapon priced 200 | 1 | 100,000 | Weapon category 14 of 15 | accepted |

#### Scenario: Requirements are not checked

- **WHEN** a character whose strength is below a weapon's strength requirement buys that weapon with enough money and bag room
- **THEN** the purchase succeeds

#### Scenario: Any shop level can be bought from

- **WHEN** a level 1 character buys a shop-sellable item whose shop level is 7, with enough money and bag room
- **THEN** the purchase succeeds

#### Scenario: Failed write leaves nothing behind

- **WHEN** the bag write fails after the money was updated, or the character changed concurrently
- **THEN** neither the money nor the bag changes
