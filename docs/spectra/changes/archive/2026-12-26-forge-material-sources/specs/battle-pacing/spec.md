## ADDED Requirements

### Requirement: Moving, changing stars and liberating report the adventure they settled

`PUT /api/world/location`, `PUT /api/world/areas/{areaId}/stars` and `POST /api/world/areas/{areaId}/liberation` settle the adventure before they change anything. The response of each SHALL carry in `offline` the same report of the time away, with its settlement summary, that `POST /api/adventure/offline` would have returned for that settlement. A request that is refused SHALL NOT settle differently than before this requirement, and settling through these requests SHALL leave the character in exactly the state the settlement did before this requirement.

#### Scenario: Moving after eight hours away

- **WHEN** a character last settled 8 hours ago moves to another place
- **THEN** the response's `offline` reports 28800 seconds away with the battles, rewards and rests of those 8 hours, all of them at the place the character left

#### Scenario: Changing stars after two hours away

- **WHEN** a character last settled 2 hours ago selects another star level of an area
- **THEN** the response's `offline` reports 7200 seconds away with the battles of those 2 hours

#### Scenario: Nothing to settle

- **WHEN** a character settled a moment ago moves to another place
- **THEN** the response's `offline` reports no battles
