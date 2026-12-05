## MODIFIED Requirements

### Requirement: Loading the bag screen

On opening, the bag screen SHALL load the inventory and the character. While loading, the money, stat values and supply name SHALL show pale blocks, the equipment slots SHALL be empty and not clickable, the grid SHALL show 12 empty cells without the expansion cell, and the sort button SHALL be disabled. When either request fails, the screen SHALL show the load failure popup with `回城鎮` (see the `action-feedback` capability, "Shared load failure popup"); behind it the bag SHALL keep its loading look, and pressing `再試一次` SHALL load both again.

#### Scenario: Load failure and retry

- **WHEN** the inventory request fails and the player presses "再試一次" and the second load succeeds
- **THEN** the popup closes and the bag is shown
