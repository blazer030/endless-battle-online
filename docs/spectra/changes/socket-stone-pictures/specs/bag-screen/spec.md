## ADDED Requirements

### Requirement: Holes show the picture of the stone they hold

Wherever the game draws the holes of an item — the cells of the bag grid and of the equipment doll, the socket rows of the item details, the cells and the socket card of the forge, the forge result popups and the shop — an empty hole SHALL show the empty hole picture, and a hole holding a stone SHALL show the empty hole picture with the item picture of that stone (the item named by the socket's `stoneId`) centred over it at 104% of the hole picture's width and height. The stone picture SHALL be found and replaced by the item placeholder when missing, as every content picture is. The picture of a hole SHALL NOT depend on the bonus the stone rolled.

#### Scenario: Two stones of one kind and different levels

- **GIVEN** an item with two holes, one holding the level 1 stone of a kind and one holding the level 5 stone of the same kind
- **WHEN** its cell is shown in the bag grid
- **THEN** each hole shows the empty hole picture under the picture of its own stone, and the two holes differ

#### Scenario: A hole and its stone in the bag

- **GIVEN** a stone lying in the bag and another of the same item socketed in an equipment
- **WHEN** the visitor compares the stone's cell with the hole
- **THEN** both show the same item picture

#### Scenario: A stone without a picture

- **WHEN** the picture of the stone in a hole is missing or fails to load
- **THEN** the hole shows the empty hole picture under the item placeholder

## MODIFIED Requirements

### Requirement: Category tags and grid

The lower part SHALL show twelve category tags in the order 武器, 頭部, 身體, 手部, 腳部, 飾品, 道具, 魔石, 精鍊石, 材料, 勳章, 鑰匙, and a grid of four columns for the selected category with as many cells as the category's capacity, items first in the selected sort order, empty cells after them, and one expansion cell "＋" at the end. Each item cell SHALL show the item picture (or the category placeholder), the refine level `+N`, the quantity `×N` for non-equipment, and holes; equipment whose requirements the character does not meet SHALL be covered in red. Holes SHALL be drawn as "Holes show the picture of the stone they hold" says. The tag column and the grid SHALL each scroll within their area; the opening category is Weapon.

#### Scenario: Grid of an expanded category

- **WHEN** the selected category has capacity 20 and 3 items
- **THEN** the grid shows 3 item cells, 17 empty cells and the expansion cell
