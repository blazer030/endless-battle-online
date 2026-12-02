## MODIFIED Requirements

### Requirement: Honour listing

`GET /api/honour` SHALL return every medal item in content order with the quantity in the character's bag, and every exchange in content order with its reward (kind `item` or `mercenary`, reward id and name, quantity), its cost (each medal with the quantity needed and the quantity owned) and `affordable`, which SHALL be true only when every medal in the cost is owned in at least the needed quantity. Medals SHALL be counted from the bag only, not from equipment.

#### Scenario: Listing with medals in the bag

- **WHEN** a character with 14 continent medals and 6 kingdom medals requests the honour listing
- **THEN** the medals list the five medals in content order with owned 14, 6, 0, 0, 0, and each exchange reports its cost with the owned quantities

##### Example: affordability

| Exchange | Cost | Owned | Affordable |
| --- | --- | --- | --- |
| honour-9 (巨石槌) | continent 2 | continent 14 | true |
| honour-12 | continent 12 | continent 14 | true |
| honour-1 (C級傭兵) | continent 13, kingdom 13 | continent 14, kingdom 6 | false |
| honour-142 (劣質打孔石 ×3) | one of each medal | continent 14, kingdom 6, others 0 | false |
