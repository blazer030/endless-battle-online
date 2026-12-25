## MODIFIED Requirements

### Requirement: No depot or bank

The game SHALL NOT offer a depot or a bank. `GET /api/depot`, `POST /api/depot/store`, `POST /api/depot/take`, `POST /api/bank/deposit` and `POST /api/bank/withdraw` SHALL respond 404, and the character response SHALL NOT carry a bank balance. Items stored in the depot and money deposited in the bank before this change SHALL be discarded. The content SHALL NOT define depot expansion items (`item-1838`, `item-1839`, `item-1840`, `item-1841`, `item-1850`, `item-1851`, `item-1852`) or the recipes that make them (`recipe-168`, `recipe-169`, `recipe-170`); the `bag-expansion-ticket` drops that took the place of the `item-1838` drops of `monster-399` and `monster-409` SHALL be in the drop tables of the places of those monsters, 6 and 15, merged by the rules of the `doom-kingdom-monsters` and `magic-kingdom-monsters` capabilities that remove them. The bag tab of the old screen SHALL offer the sub-pages 背包, 裝備, 商店 and 鍛造 only.

#### Scenario: Depot route is gone

- **WHEN** a signed-in player requests `GET /api/depot`
- **THEN** the response is 404

#### Scenario: Character has no bank balance

- **WHEN** a signed-in player requests `GET /api/characters/me`
- **THEN** the response has no `bank` field

#### Scenario: Monster drop replaced

- **WHEN** the content is loaded
- **THEN** there is no `monster-399` and no `monster-409`, no drop names `item-1838`, the drops of place 6 hold `bag-expansion-ticket` with `dropRarity` 8880 and the drops of place 15 hold it with `dropRarity` 7030
