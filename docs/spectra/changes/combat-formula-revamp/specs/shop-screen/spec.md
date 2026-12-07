## MODIFIED Requirements

### Requirement: Menu page

The open page SHALL show bookmarks along its top edge for the categories this shop sells, in the order 武器, 頭部, 身體, 手部, 腳部, 道具, 材料, each bookmark showing only the category icon with the label as its accessible name, the first one selected. Below SHALL be the shop name and the character's money, then the goods of the selected category in the order returned by the server. Each row SHALL show the item picture (or the category placeholder), the name, the price, and below them the effect line and, for equipment with requirements, a requirement line "需要 力量 211、智力 85". The effect line SHALL list the bonus of equipment with full names as "物理攻擊 +280、魔法攻擊 +100", SHALL take at most two lines, SHALL NOT split a name from its value and SHALL NOT mention holes; equipment with holes SHALL show them as empty sockets along the bottom of the item picture, drawn like the bag screen's cells. The effect line SHALL use the bag screen's effect text for consumables; materials have no effect line. The price SHALL be red when it is more than the money; the requirement line SHALL be red when any requirement is not met by the character's base stats. The list SHALL scroll within the page and show the scroll hints.

#### Scenario: Bookmarks follow the stock

- **WHEN** the player opens the menu of each shop
- **THEN** the bookmarks match the categories that shop sells

##### Example: Bookmarks per shop (current content)

| Level | Bookmarks |
| --- | --- |
| 1 | 武器、頭部、身體、手部、腳部、道具、材料 |
| 2, 3, 5, 6 | 武器、頭部、身體、手部、腳部 |
| 4 | 武器、頭部、身體、手部、腳部、道具、材料 |
| 7 | 武器 |

#### Scenario: Holes on the picture

- **WHEN** the menu lists a weapon with physical attack 2,000 and 1 hole
- **THEN** its effect line reads "物理攻擊 +2,000" and its picture shows one empty socket

#### Scenario: Row colours

- **WHEN** a character with 52,300 money and strength 48 views a weapon priced 54,760 that needs strength 470
- **THEN** the price and the requirement line are red

### Requirement: Purchase card

Clicking a row SHALL open the purchase card over the page; clicking the same row again or "×" SHALL close it. The card SHALL show the item picture, name, category, and its holes drawn as empty sockets along the bottom of the picture (the category line SHALL NOT mention holes), and:

- for equipment: every stat that the item or the item worn in the same slot has, with the item's value and the difference against the worn item ("▲N" green when higher, "▼N" red when lower, "—" when equal), using the same comparison as the bag screen's item details; and the equipment requirements, red when the character's base stats do not meet them (or "無" when there are none). Unmet requirements SHALL NOT disable buying.
- for other items: the effect line.
- for stackable items: a quantity row with "−", "+" and "+10", between 1 and 99, "−" disabled at 1 and "+" and "+10" disabled at 99. Equipment has no quantity row and buys one.
- the total, price × quantity, and the "購買" seal.

When the total is more than the money, the total SHALL be red and the seal SHALL be disabled with no press feedback.

#### Scenario: Comparing with the worn weapon

- **WHEN** a character wearing a weapon with attack +37 opens the purchase card of a weapon with attack +50
- **THEN** the card shows "物理攻擊 +50" with "▲13"

#### Scenario: Quantity limits

- **WHEN** the player opens the purchase card of a supply item, presses "+10" ten times and then "+" once
- **THEN** the quantity is 99 and "+" and "+10" are disabled

#### Scenario: Not enough money

- **WHEN** the total is more than the character's money
- **THEN** the total is red and the seal cannot be pressed
