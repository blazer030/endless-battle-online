## ADDED Requirements

### Requirement: Back button while the menu book is open

While the menu book inside a shop is not closed (opening, open, turning or closing), the "商店街" back button SHALL be disabled and drawn at 0.45 opacity; once the book is closed it SHALL be enabled again and leave the shop.

#### Scenario: Back is disabled while the menu is open

- **WHEN** the player opens the menu book inside a shop
- **THEN** the "商店街" button is disabled, and after the book is closed pressing it returns to the shop list

## MODIFIED Requirements

### Requirement: Loading the shop screen

Opening the shop screen SHALL load the character and the inventory; entering a shop SHALL load that shop's goods. While the character is loading the money tags SHALL keep their space and show no text. While the goods are loading the menu SHALL still open and the page SHALL show six pale empty rows and no bookmarks. If the goods fail to load the page SHALL show "商品的資料讀不到。" and a "再試一次" seal that loads them again. If the character or inventory fails to load the shop list SHALL show "商店街的資料讀不到。" with a "再試一次" seal that loads both again.

#### Scenario: Goods fail and retry

- **WHEN** loading a shop's goods fails and the player presses "再試一次" and the second load succeeds
- **THEN** the page first shows "商品的資料讀不到。" and then the bookmarks and goods

#### Scenario: Shop list fails

- **WHEN** loading the inventory fails when the shop screen opens
- **THEN** the shop list shows "商店街的資料讀不到。" and a "再試一次" seal
