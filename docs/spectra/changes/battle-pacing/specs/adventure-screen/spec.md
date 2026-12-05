## MODIFIED Requirements

### Requirement: Settling on entry and polling

When the adventure screen opens, and each time the page becomes visible again after being hidden, the screen SHALL send `POST /api/adventure/offline` and SHALL NOT send `POST /api/adventure/advance` until that request has settled. After a successful offline settlement the screen SHALL send an advance whenever one polling interval (10 seconds) has passed since its last settlement request was sent, while the page is visible, and SHALL send nothing while it is hidden; a request sent for any other reason (see `battle-pacing` "The adventure screen counts down to the next fight") SHALL restart that interval. A 409 response to either request SHALL be ignored and the same kind of request SHALL be sent again at the next interval. When an offline settlement request fails for any other reason, the next interval SHALL send the offline settlement again, not advance. Battles from both responses SHALL be queued and played in order. A response to a request sent before a move SHALL be discarded when it arrives after the move succeeded.

#### Scenario: The offline settlement comes first

- **WHEN** the adventure screen opens
- **THEN** exactly one `POST /api/adventure/offline` is sent, and no `POST /api/adventure/advance` is sent before its response arrives

#### Scenario: Polling follows a successful offline settlement

- **WHEN** the offline settlement response has arrived and one polling interval passes with the page visible and no other request sent
- **THEN** one `POST /api/adventure/advance` is sent

#### Scenario: Another request restarts the polling interval

- **WHEN** an advance is sent 6 seconds after the previous request because the played timeline ran out
- **THEN** no polling advance is sent 4 seconds later, and one is sent 10 seconds after that advance when no other request was sent in between

#### Scenario: Coming back to the page settles again

- **WHEN** the page is hidden for 20 minutes and becomes visible
- **THEN** no request was sent while it was hidden, and `POST /api/adventure/offline` is sent when it becomes visible

#### Scenario: A failed offline settlement is retried

- **WHEN** the offline settlement request fails without reaching the server and one polling interval passes
- **THEN** `POST /api/adventure/offline` is sent again and no advance has been sent

#### Scenario: A response from before a move is dropped

- **WHEN** an advance is sent, the player then moves to another place successfully, and the advance response arrives afterwards
- **THEN** none of that response's battles are played and the location bar keeps the new place
