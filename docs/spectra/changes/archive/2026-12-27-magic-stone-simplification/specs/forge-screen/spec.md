## MODIFIED Requirements

### Requirement: Socket card

Clicking an item on the socket page SHALL open its card with a row per hole showing the stone's name and effect, or "空孔". An item without holes SHALL show "沒有孔。". Clicking an empty hole SHALL expand the magic stones in the bag below it, each with its name, effect and "持有 n" and a "鑲嵌" seal; a stone SHALL be disabled with "這件已經鑲了一顆" when this item already holds a stone of its kind, or, for a stone without a kind, the same stone; with no magic stone the hole SHALL show "背包裡沒有魔石。". Clicking a filled hole SHALL expand the remove row: "分離魔石LV1", "持有 n・回收 24%" and a "拆下" seal disabled when n is 0. The drill row SHALL show "劣質打孔石", "持有 n・成功率 8%" (or "孔已滿" at 4 holes), "holes / 4" and a "鑽孔" seal disabled at 4 holes or when n is 0.

#### Scenario: Duplicate stone is disabled

- **WHEN** the player opens an empty hole of a staff that already holds a level 1 physical attack stone, with level 1 and level 3 physical attack stones and a life stone in the bag
- **THEN** both physical attack stones are disabled with "這件已經鑲了一顆" and the life stone can be socketed

#### Scenario: Ring without holes can be drilled

- **WHEN** the player opens a ring with no hole and has 1 hole driller
- **THEN** the card shows "沒有孔。" and the "鑽孔" seal is enabled
