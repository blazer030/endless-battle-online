## MODIFIED Requirements

### Requirement: Loading the forge screen

Opening the forge screen SHALL request the character, the inventory and the recipe list. While they load, the money SHALL show an empty placeholder, the ledgers SHALL still open, and an opened page SHALL show six blank placeholder rows and no bookmarks. When a request fails, the screen SHALL show the load failure popup with `回城鎮` (see the `action-feedback` capability, "Shared load failure popup"), whether or not a ledger is open; behind it the money and an opened page SHALL keep their loading look, the smith SHALL NOT say a line for the failure and his speech bubble SHALL be hidden while the popup is shown, and pressing `再試一次` SHALL request the three again; after a successful retry the smith SHALL say the ledger's line again.

#### Scenario: Load failure can retry

- **WHEN** the recipe list request fails, the player presses `再試一次` and the second load succeeds
- **THEN** the popup closes and the ledgers show their recipes

#### Scenario: The smith does not speak the failure

- **WHEN** the inventory request fails and no ledger is open
- **THEN** the load failure popup is shown and the smith's speech bubble is not shown
