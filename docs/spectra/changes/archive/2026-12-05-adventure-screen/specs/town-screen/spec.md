## MODIFIED Requirements

### Requirement: Town makes no adventure requests

While the town is shown the client SHALL NOT send adventure requests (neither `POST /api/adventure/offline` nor `POST /api/adventure/advance`). Opening the adventure screen from the depart compass SHALL start them (see the `adventure-screen` capability); returning to the town SHALL stop polling and SHALL discard battle playback that has not been shown, so the town shows the latest character returned by the server. The other facility screens SHALL make no adventure requests.

#### Scenario: Idling in the town

- **WHEN** the town stays shown for longer than one polling interval
- **THEN** no request to `POST /api/adventure/advance` or `POST /api/adventure/offline` is sent

#### Scenario: Returning to the town stops polling

- **WHEN** the player opens the adventure screen from the town, then presses "城鎮"
- **THEN** no further adventure requests are sent and the town shows the character from the last adventure response

#### Scenario: A response arriving after returning to the town

- **WHEN** an adventure request or an adventure screen action was sent before the player pressed "城鎮" and its response arrives while the town is shown
- **THEN** the town shows the character from that response, unless the player has opened the adventure screen again since; a response from an earlier opening never replaces the character from a later one

## REMOVED Requirements

### Requirement: Facilities open the old tabbed screen

**Reason**: The old tabbed screen is removed. Every facility now opens its own screen, and the last one, the depart compass, opens the adventure screen.

**Migration**: The entry of each facility is specified by that screen's capability: `character-screen`, `bag-screen`, `shop-screen`, `forge-screen`, `inn-screen`, `companions-screen`, `honour-screen`, `missions-screen`, and `adventure-screen` ("Entering and leaving the adventure screen") for "出發". The skill slots that the old skills tab edited are now edited in the adventure screen's skill slot sheet ("Skill slot sheet").
