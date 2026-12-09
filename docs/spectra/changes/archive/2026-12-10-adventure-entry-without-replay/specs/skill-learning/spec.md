## ADDED Requirements

### Requirement: Changing skill slots settles the adventure first

`PUT /api/skills/slots` SHALL first settle the idle adventure time with the slots as they were before the request, as `POST /api/adventure/offline` does and without opening an encounter, and SHALL then save the requested slots against the settled character, so that the new slots are used only by battles that begin after the request. A request that is rejected by validation SHALL NOT settle. When the settlement or the save meets a character changed by another request, the response SHALL be the same conflict as for other writes and the slots SHALL stay as they were. The response SHALL keep its present shape.

#### Scenario: Idle time before the change is fought with the old slots

- **WHEN** a character whose wait ended 60 seconds ago, with 爆氣 in slot 1, requests `PUT /api/skills/slots` with slot 1 empty
- **THEN** the idle battles of those 60 seconds are settled with 爆氣 equipped, the saved slots have slot 1 empty, and a settlement at the same moment finds nothing more to settle

#### Scenario: Battles after the change use the new slots

- **WHEN** that character then requests `POST /api/adventure/advance` after its wait has ended
- **THEN** the fight that advance opens does not cast 爆氣

#### Scenario: An invalid request settles nothing

- **WHEN** a character whose wait ended 60 seconds ago requests `PUT /api/skills/slots` with a skill it has not learned
- **THEN** the request is rejected and the character's settled time is unchanged

#### Scenario: Nothing to settle

- **WHEN** a character whose settled time is 4 seconds in the future requests `PUT /api/skills/slots` with a valid change
- **THEN** the slots are saved and the settled time and the stored wait are unchanged
