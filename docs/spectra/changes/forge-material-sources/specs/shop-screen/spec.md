## ADDED Requirements

### Requirement: Arriving from the forge

When the forge opens the shop screen for a shop level and an item, the shop screen SHALL show that shop from the inside with its menu open on the page that lists the item and the item's purchase card open, after requesting that shop's goods, without showing the shop list and without the shopkeeper's lines for entering and opening the menu being required first. While the shop screen was opened this way its back button SHALL read `鐵舖` in every state (purchase card open, menu open, menu closed) and pressing it SHALL return to the forge with the latest character the shop screen holds; the shop list SHALL NOT be reachable. Buying SHALL work as from the town. When the goods fail to load, the shared load failure popup's leave button SHALL return to the forge.

#### Scenario: Opened on the item

- **WHEN** the forge opens the shop for level 6 and an item that shop sells
- **THEN** the level 6 shop is shown with its menu open and that item's purchase card open, and the back button reads `鐵舖`

#### Scenario: Back returns to the forge

- **WHEN** the player closes the purchase card and presses `鐵舖`
- **THEN** the forge is shown, not the shop list
