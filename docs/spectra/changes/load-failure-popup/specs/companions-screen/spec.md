## MODIFIED Requirements

### Requirement: Companions load failure

When the pets or the mercenaries cannot be loaded at the entrance, the screen SHALL show the load failure popup with `回城鎮` (see the `action-feedback` capability, "Shared load failure popup"); behind it the entrance SHALL look as it does while loading, and the doors SHALL NOT respond until a load succeeds. When the stable page cannot load the pets or the hall page cannot load the mercenaries, the screen SHALL show the load failure popup with `關閉`, which returns to the entrance; behind it the scene SHALL show only empty stalls or the empty roster board. Neither keeper SHALL say a line for a load failure.

#### Scenario: Retry at the entrance

- **WHEN** loading the mercenaries fails once at the entrance and the player presses `再試一次` on the popup
- **THEN** both keepers say their greetings and the chips are shown

#### Scenario: Stable load failure

- **WHEN** the stable page cannot load the pets and the player presses `關閉` on the popup
- **THEN** the entrance is shown and Mira has said no failure line

### Requirement: Deploy place list load failure

When the deploy sheet's place list cannot be loaded, the screen SHALL show the load failure popup with `關閉` (see the `action-feedback` capability, "Shared load failure popup"); behind it the list SHALL stay empty with `出發` disabled. Pressing `再試一次` SHALL load the list again; pressing `關閉` SHALL close the deploy sheet. Barton SHALL NOT say a line for this failure, and the generic mercenary failure line SHALL NOT be used for it.

#### Scenario: Place list fails and retry succeeds

- **WHEN** the player opens the deploy sheet, the place list request fails, and the player presses `再試一次` and the second request succeeds
- **THEN** the popup is shown first, and then the places are listed under their continents
