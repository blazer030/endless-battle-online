## MODIFIED Requirements

### Requirement: Arriving from the forge

When the forge or the missions screen opens the shop screen for a shop level and an item, the shop screen SHALL show that shop from the inside without the shop street and without the greeting: after requesting that shop's goods it SHALL show the goods panel on the tab that lists the item with that item's purchase confirmation open, as if its row had been pressed. When that shop does not sell the item, the goods panel SHALL be shown on its first tab with no confirmation. Cancelling or finishing the purchase SHALL leave the player at the goods panel, where buying works as from the town. While the shop screen was opened this way its back control SHALL read `鐵舖` (`任務板` when the missions screen opened it) and pressing it SHALL return to the screen that opened it with the latest character the shop screen holds; the shop street SHALL NOT be reachable. When the goods fail to load, the second option of the shopkeeper's load failure SHALL read `回鐵舖` (`回任務板` when the missions screen opened it) and SHALL return to the screen that opened it; when the character or the inventory fails to load, the load failure popup's leave button SHALL read `關閉` and SHALL return to the screen that opened it.

#### Scenario: Opened on the item

- **WHEN** the forge opens the shop for level 6 and an item that shop sells
- **THEN** the level 6 shop is shown with that item's purchase confirmation open and no greeting was spoken, and the back control reads `鐵舖` once the confirmation is closed

#### Scenario: Back returns to the forge

- **WHEN** the player cancels the confirmation and presses `鐵舖`
- **THEN** the forge is shown, not the shop street

#### Scenario: The item is no longer sold there

- **WHEN** the forge opens the shop for level 6 and an item that shop does not sell
- **THEN** the goods panel is shown on its first tab and no confirmation is open

#### Scenario: Goods fail when arriving from the forge

- **WHEN** the forge opens the shop and the goods fail to load
- **THEN** the shopkeeper's load failure offers `再試一次` and `回鐵舖`, and `回鐵舖` shows the forge

#### Scenario: Opened from the missions screen

- **WHEN** the missions screen opens the shop for level 2 and an item that shop sells, and the player cancels the confirmation and presses `任務板`
- **THEN** no greeting was spoken in the shop, and the missions screen is shown, not the shop street

#### Scenario: Goods fail when arriving from the missions screen

- **WHEN** the missions screen opens the shop and the goods fail to load
- **THEN** the shopkeeper's load failure offers `再試一次` and `回任務板`, and `回任務板` shows the missions screen
