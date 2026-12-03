## MODIFIED Requirements

### Requirement: Inside a shop

Clicking a card SHALL zoom the card's background to fill the stage and then show the shop: the shopkeeper's portrait, a speech bubble with the shop's greeting, the counter, the character's money at the top right and the closed menu on the counter with "Lv N" and the shop name on its nameplate. The back button "商店街" SHALL return to the shop list, scrolled to where it was when the player entered the shop, with the scroll hints matching that position. Entering a shop SHALL request that shop's goods (`GET /api/shop/{level}`).

#### Scenario: Enter and go back

- **WHEN** the player clicks the "鐵砧鍛冶屋" card, then "商店街"
- **THEN** the shop shows 巴爾克 with "哼，要買就挑把結實的，別讓鐵砧丟臉。" and the menu nameplate "Lv 2 鐵砧鍛冶屋", and going back shows the shop list

#### Scenario: Going back keeps the list position

- **WHEN** the player scrolls the shop list down, enters the "龍鱗秘庫" shop and presses "商店街"
- **THEN** the shop list is shown at the same scroll position as before entering, and the scroll hints match that position

##### Example: Scroll position restored

- **GIVEN** the shop list is scrolled to 490 px
- **WHEN** the player enters the level 7 shop and presses "商店街"
- **THEN** the shop list's scroll position is 490 px
