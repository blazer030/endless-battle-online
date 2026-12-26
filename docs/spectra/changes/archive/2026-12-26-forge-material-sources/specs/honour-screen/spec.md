## ADDED Requirements

### Requirement: Arriving from the forge

When the forge opens the honour screen for an exchange, the honour screen SHALL show the display rack with that exchange's sheet open once the honour data has loaded, without requiring the counter first. While the honour screen was opened this way its back button SHALL read `鐵舖` whether or not a sheet is open and pressing it SHALL return to the forge with the latest character; the counter SHALL NOT be reachable. Exchanging SHALL work as from the town. When the honour data fails to load, the shared load failure popup's leave button SHALL return to the forge.

#### Scenario: Opened on the exchange

- **WHEN** the forge opens the honour screen for `honour-3`
- **THEN** the rack is shown with `honour-3`'s sheet open and the back button reads `鐵舖`

#### Scenario: Back returns to the forge

- **WHEN** the player closes the sheet and presses `鐵舖`
- **THEN** the forge is shown, not the counter
