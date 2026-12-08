## MODIFIED Requirements

### Requirement: Equipment pages

The refine and socket pages SHALL list equipment as cells in two sections, each under a small heading: `裝備中` with the equipment worn, then `背包` with the equipment in the bag, in bag order. A section with nothing to list, also after a bookmark filters it, SHALL be left out together with its heading; when both are empty the page SHALL show one line, `沒有可精鍊的裝備。` on the refine page and `沒有可鑲嵌的裝備。` on the socket page. The bookmarks SHALL be "全部" followed by the equipment categories in the order 武器, 頭部, 身體, 手部, 腳部, 飾品; the refine page SHALL NOT have "飾品" and SHALL NOT list accessories, because their refine maximum is 0. A cell SHALL NOT carry any mark for being worn; a refined item SHALL carry its "+N". A worn item that is inactive (`active` false in the inventory) SHALL have its whole cell covered by the inactive red, with its tags drawn above the red, and SHALL still open its card and be refined or socketed like any other item. On the refine page an item at its refine maximum SHALL be dimmed and tagged "上限". On the socket page each item SHALL be tagged "stones/holes", or "無孔" and dimmed when it has no hole; a dimmed item SHALL still open its card.

#### Scenario: Refine page leaves out accessories

- **WHEN** the player wears a ring and opens the refine ledger
- **THEN** the bookmarks are 全部, 武器, 頭部, 身體, 手部, 腳部 and the ring is not listed

#### Scenario: Socket page tags holes

- **WHEN** the player opens the socket ledger with a worn staff that has 1 stone in 3 holes and a ring with no hole
- **THEN** the staff is under `裝備中` with "1/3" and no other mark, and the ring is dimmed with "無孔"

#### Scenario: Only the worn section

- **GIVEN** a player wearing a helmet with no other head item in the bag
- **WHEN** the player selects the 頭部 bookmark on the refine page
- **THEN** only `裝備中` and the helmet are shown, with no `背包` heading

#### Scenario: Only the bag section

- **GIVEN** a player wearing nothing with one sword in the bag
- **WHEN** the player opens the refine ledger
- **THEN** only `背包` and the sword are shown, with no `裝備中` heading

#### Scenario: Nothing to refine

- **GIVEN** a player with no equipment worn or in the bag
- **WHEN** the player opens the refine ledger
- **THEN** the page shows `沒有可精鍊的裝備。` and no heading

#### Scenario: Inactive worn item

- **GIVEN** worn boots that are inactive
- **WHEN** the player opens the refine ledger
- **THEN** the boots' cell under `裝備中` is covered in red and pressing it opens the refine card
