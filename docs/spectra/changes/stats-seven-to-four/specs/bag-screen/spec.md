## MODIFIED Requirements

### Requirement: Stats panel and previews

The stats panel SHALL show strength, intelligence, agility and spirit, and attack, magic attack, defense, magic defense, maximum health points and maximum mana points, computed from the character's base stats, its base maximum health points and mana points, and the inventory's equipment bonus with the same formulas as the server (the `character-stats` capability). While the details of an equipment item in the bag are open, the panel SHALL show the values after swapping it into its slot; while the details of an equipped item are open, the values after unequipping it. A value that rises SHALL be green with "▲", a value that falls red with "▼"; unchanged values keep their colour.

#### Scenario: Current values match the server

- **WHEN** the bag screen shows a character's stats with no details open
- **THEN** every value equals the character response's stats

##### Example: swap preview

- **GIVEN** strength 20, an equipped sword with attack 8 and an unequipped sword with attack 12 and strength 2
- **WHEN** the player opens the unequipped sword's details
- **THEN** strength shows 22 ▲ and attack shows 34 ▲ (12 + 22), and defense is unchanged

##### Example: armor preview

- **GIVEN** base maximum health points 900, no body armor equipped, and an unequipped armor with defense 25 and maximum health points 100
- **WHEN** the player opens the armor's details
- **THEN** defense shows 25 ▲ and maximum health points shows 1,000 ▲

### Requirement: Category tags and grid

The lower part SHALL show twelve category tags in the order 武器, 頭部, 身體, 手部, 腳部, 飾品, 道具, 魔石, 精鍊石, 材料, 勳章, 鑰匙, and a grid of four columns for the selected category with as many cells as the category's capacity, items first in the selected sort order, empty cells after them, and one expansion cell "＋" at the end. Each item cell SHALL show the item picture (or the category placeholder), the refine level `+N`, the quantity `×N` for non-equipment, and holes; equipment whose requirements the character does not meet SHALL be covered in red. A hole holding a stone SHALL show a gem coloured by the stat with the largest rolled bonus (ties in the order attack, magic attack, defense, magic defense, max health points, strength, intelligence, agility, spirit): attack or strength red, magic attack or intelligence purple, defense blue, magic defense white, agility or spirit green, max health points yellow; an empty hole SHALL show the empty hole picture. The tag column and the grid SHALL each scroll within their area; the opening category is Weapon.

##### Example: gem colours

| Rolled bonus | Gem |
| --- | --- |
| attack 5 | red |
| magic defense 3 | white |
| max health points 700, spirit 4 | yellow |
| agility 4, attack 4 | red |

#### Scenario: Grid of an expanded category

- **WHEN** the selected category has capacity 20 and 3 items
- **THEN** the grid shows 3 item cells, 17 empty cells and the expansion cell
