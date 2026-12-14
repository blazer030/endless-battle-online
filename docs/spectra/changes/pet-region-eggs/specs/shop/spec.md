## MODIFIED Requirements

### Requirement: Shop goods

`GET /api/shop/{level}` SHALL require sign-in and SHALL return every content item whose shop-sellable flag is set and whose shop level equals `level`, across all categories, ordered by the item's position in the content item list. A `level` outside 1–7 SHALL be rejected with 400 and reason `INVALID_LEVEL`. Each entry SHALL carry `itemId`, `name`, `category`, `consumable` (the consumable kind), `price`, `bonus` (the item's stat bonus), `requires` (the equipment requirement), `holes`, `refineMax`, `supplyHealthPoints`, `supplyManaPoints`, `amount` and `contentOrder` (the item's position in the content item list, starting at 0). The previous route `GET /api/shop?category=…&level=…` SHALL no longer exist.

#### Scenario: One shop lists every category

- **WHEN** a signed-in player requests `GET /api/shop/1`
- **THEN** the response lists the level 1 shop-sellable items of every category in content order, and no item of another level or that is not shop-sellable

##### Example: Filtering and order

- **GIVEN** the content item list starts with `test-sword` (Weapon, level 1, sellable), `test-helm` (Head, level 1, sellable) and `test-supply` (Consumable, level 1, sellable), every other level 1 item is not sellable (for example `test-axe`), and `test-large-supply` (Consumable, level 2, sellable) is item 24
- **WHEN** the player requests `GET /api/shop/1` and `GET /api/shop/2`
- **THEN** level 1 lists `test-sword`, `test-helm`, `test-supply` in that order with `contentOrder` 0, 1, 2, and level 2 lists only `test-large-supply` with `contentOrder` 24

#### Scenario: Entry fields for the shop screen

- **WHEN** the level 1 shop sells a supply item that restores 50 HP and 25 SP, and the level 2 shop sells an experience capsule with amount 9000
- **THEN** the supply entry has `consumable` "Supply", `supplyHealthPoints` 50 and `supplyManaPoints` 25, and the capsule entry has `consumable` "ExperienceCapsule" and `amount` 9000

#### Scenario: Level out of range

- **WHEN** a signed-in player requests `GET /api/shop/0` or `GET /api/shop/8`
- **THEN** the response is 400 with reason `INVALID_LEVEL`

#### Scenario: Old route is gone

- **WHEN** a signed-in player requests `GET /api/shop?category=Weapon&level=1`
- **THEN** the response is not a goods list

#### Scenario: Sign-in required

- **WHEN** a request without a valid token calls `GET /api/shop/1`
- **THEN** the response is 401

#### Scenario: Region eggs are not sold

- **WHEN** a signed-in player requests `GET /api/shop/1` through `GET /api/shop/7` with the official content
- **THEN** no entry has `consumable` "PetEgg" and no entry has `consumable` "Capture"
