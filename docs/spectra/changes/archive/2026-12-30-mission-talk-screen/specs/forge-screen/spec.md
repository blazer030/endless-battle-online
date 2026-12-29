## ADDED Requirements

### Requirement: Arriving from the missions screen

When the missions screen opens the forge for a recipe (see the `missions-screen` capability, "Where objectives come from"), the forge SHALL skip the entrance and the smith's greeting and, once its data has loaded, show that recipe's page, where synthesising and following other recipes work as from the recipe list. On that first recipe page the back control SHALL read `任務板`, notwithstanding the table of "Smith talk and layers", and pressing it SHALL return to the missions screen with the latest character; the entrance and the lists SHALL NOT be reachable. A recipe page opened from it through `配方` SHALL read `上一張` as usual. While the forge was opened this way, the second option of the smith's load failure SHALL read `回任務板` and SHALL return to the missions screen. When the recipe is not in the recipe list, the forge SHALL return to the missions screen at once.

#### Scenario: Opened on the recipe

- **WHEN** the missions screen opens the forge for recipe `recipe-12`
- **THEN** the recipe page of `recipe-12` is shown, no greeting was spoken and the back control reads `任務板`

#### Scenario: Back returns to the missions screen

- **WHEN** the player synthesises once on that page and presses `任務板`
- **THEN** the missions screen is shown, not the forge entrance

#### Scenario: Following a recipe from there

- **WHEN** the player presses `配方` on a material of that page and then the back control `上一張`
- **THEN** the first recipe page is shown again with the back control reading `任務板`

#### Scenario: Load failure from the missions screen

- **WHEN** the missions screen opens the forge and the inventory fails to load
- **THEN** the smith's load failure offers `再試一次` and `回任務板`, and `回任務板` shows the missions screen
