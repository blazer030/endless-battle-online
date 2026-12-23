## MODIFIED Requirements

### Requirement: No depot or bank

The game SHALL NOT offer a depot or a bank. `GET /api/depot`, `POST /api/depot/store`, `POST /api/depot/take`, `POST /api/bank/deposit` and `POST /api/bank/withdraw` SHALL respond 404, and the character response SHALL NOT carry a bank balance. Items stored in the depot and money deposited in the bank before this change SHALL be discarded. The content SHALL NOT define depot expansion items (`item-1838`, `item-1839`, `item-1840`, `item-1841`, `item-1850`, `item-1851`, `item-1852`) or the recipes that make them (`recipe-168`, `recipe-169`, `recipe-170`); `monster-399` SHALL drop `bag-expansion-ticket` where it dropped `item-1838`, with the same rate; the same drop of `monster-409`, a monster the `magic-kingdom-monsters` capability removes, SHALL be in the drop table of its place 15, merged by the rule of that capability. The bag tab of the old screen SHALL offer the sub-pages 背包, 裝備, 商店 and 鍛造 only.

#### Scenario: Depot route is gone

- **WHEN** a signed-in player requests `GET /api/depot`
- **THEN** the response is 404

#### Scenario: Character has no bank balance

- **WHEN** a signed-in player requests `GET /api/characters/me`
- **THEN** the response has no `bank` field

#### Scenario: Monster drop replaced

- **WHEN** the content is loaded
- **THEN** `monster-399` lists a `bag-expansion-ticket` drop with topr 370 and no `item-1838` drop, there is no `monster-409`, and the drops of place 15 hold `bag-expansion-ticket` with `dropRarity` 7030
