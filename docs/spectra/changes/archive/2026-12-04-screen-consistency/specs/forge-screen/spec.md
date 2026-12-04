## ADDED Requirements

### Requirement: Back button while a ledger is open

While a ledger is not closed (opening, open or closing), the "公會前" back button SHALL be disabled and drawn at 0.45 opacity; once the ledger is closed it SHALL be enabled again and return to the guild square.

#### Scenario: Back is disabled while a ledger is open

- **WHEN** the player opens the refine ledger
- **THEN** the "公會前" button is disabled, and after the ledger is closed pressing it returns to the guild square

## MODIFIED Requirements

### Requirement: Loading the forge screen

Opening the forge screen SHALL request the character, the inventory and the recipe list. While they load, the money SHALL show an empty placeholder, the ledgers SHALL still open, and an opened page SHALL show six blank placeholder rows and no bookmarks. When a request fails, the smith SHALL say "嘖，帳簿一時找不到……" while the ledgers are closed instead of the ledger's line, and an opened page SHALL show "鐵舖的資料讀不到。" and a "再試一次" seal that requests again; after a successful retry the smith SHALL say the middle ledger's line again.

#### Scenario: Load failure can retry

- **WHEN** the recipe list request fails and the player opens a ledger
- **THEN** the page shows "鐵舖的資料讀不到。" and "再試一次", and clicking it requests again

#### Scenario: Smith tells the load failure on the shelf

- **WHEN** the inventory request fails and no ledger is open
- **THEN** the smith says "嘖，帳簿一時找不到……"
