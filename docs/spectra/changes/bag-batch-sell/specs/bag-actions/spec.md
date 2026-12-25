## ADDED Requirements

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
