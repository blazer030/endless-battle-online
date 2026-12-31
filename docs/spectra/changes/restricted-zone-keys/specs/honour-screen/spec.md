## MODIFIED Requirements

### Requirement: Reward pictures

A row and a card SHALL show the item's content image `items/<item id>`; when the item has no content image or it fails to load, they SHALL show the line placeholder for the item's category (one of the twelve item categories). A mercenary reward SHALL show the first character of its name (its grade letter) in the picture frame. Medals SHALL use their item content images.

#### Scenario: Item without a content image

- **WHEN** the list shows 巨石槌, which has no content image
- **THEN** its row shows the weapon placeholder rather than the generic item placeholder

##### Example: pictures by reward

| Reward | Content image in the manifest | Picture shown |
| --- | --- | --- |
| 巨石槌 (Weapon) | no | weapon placeholder |
| 劣質打孔石 (Material) | no | material placeholder |
| C級傭兵 | — | the letter `C` |
| 大陸勳章 in the cost | `items/item-1304` | the medal image |

---
### Requirement: Arriving from the forge

When the forge or the missions screen opens the honour screen for an exchange, the honour screen SHALL skip the greeting and, once the honour data and the inventory have loaded, show the exchange panel on that exchange's tab with that exchange's confirmation open. While the honour screen was opened this way its back control SHALL read `鐵舖` (`任務板` when the missions screen opened it) and pressing it SHALL return to the screen that opened it with the latest character. After the confirmation is closed the player SHALL be able to browse and exchange as from the town.

#### Scenario: Opened on the exchange

- **WHEN** the forge opens the honour screen for `honour-142`
- **THEN** no greeting is spoken, the confirmation of `honour-142` is shown and the back control reads `鐵舖`

#### Scenario: Back returns to the forge

- **WHEN** the player chooses `取消` and presses `鐵舖`
- **THEN** the forge is shown

#### Scenario: Load failure from the forge

- **WHEN** the forge opens the honour screen and the honour data fails to load
- **THEN** Lise speaks the load failure with the options `再試一次` and `回鐵舖`

#### Scenario: Opened from the missions screen

- **WHEN** the missions screen opens the honour screen for `honour-142`, and the player chooses `取消` and presses `任務板`
- **THEN** no greeting was spoken in the honour screen, and the missions screen is shown
