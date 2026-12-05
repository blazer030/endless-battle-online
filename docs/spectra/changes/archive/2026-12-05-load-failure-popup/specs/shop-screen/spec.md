## MODIFIED Requirements

### Requirement: Loading the shop screen

Opening the shop screen SHALL load the character and the inventory; entering a shop SHALL load that shop's goods. While the character is loading the money tags SHALL keep their space and show no text. While the goods are loading the menu SHALL still open and the page SHALL show six pale empty rows and no bookmarks. If the goods fail to load, the screen SHALL at once, whether or not the menu is open, hide the shopkeeper's speech bubble and show the load failure popup with `關閉` (see the `action-feedback` capability, "Shared load failure popup"); behind it the page SHALL keep its six pale empty rows, pressing `再試一次` SHALL load the goods again and pressing `關閉` SHALL return to the shop list. If the character or inventory fails to load, the screen SHALL show the load failure popup with `回城鎮`; behind it the shop list SHALL keep its loading look and pressing `再試一次` SHALL load both again.

#### Scenario: Goods fail and retry

- **WHEN** loading a shop's goods fails and the player presses "再試一次" and the second load succeeds
- **THEN** the popup is shown first, and then the bookmarks and goods

#### Scenario: Shop list fails

- **WHEN** loading the inventory fails when the shop screen opens
- **THEN** the load failure popup is shown with `再試一次` and `回城鎮`
