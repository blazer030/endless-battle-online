## ADDED Requirements

### Requirement: Changing skill slots settles the adventure first

`PUT /api/skills/slots` SHALL first settle the elapsed adventure time with the slots as they were before the request, exactly as `POST /api/adventure/advance` does, and SHALL then save the requested slots against the settled character, so that the new slots are used only by battles that start after the request. A request that is rejected by validation SHALL NOT settle. When the settlement or the save meets a character changed by another request, the response SHALL be the same conflict as for other writes and the slots SHALL stay as they were. The response SHALL keep its present shape; it does not carry the settlement's events.

#### Scenario: Time before the change is fought with the old slots

- **WHEN** a character last settled 60 seconds ago, with 爆氣 in slot 1, requests `PUT /api/skills/slots` with slot 1 empty
- **THEN** the 60 seconds are settled with 爆氣 equipped, the character's settled time is no earlier than the request time, and the saved slots have slot 1 empty

#### Scenario: Battles after the change use the new slots

- **WHEN** that character then requests `POST /api/adventure/advance` after the wait has ended
- **THEN** no battle of that advance casts 爆氣

#### Scenario: An invalid request settles nothing

- **WHEN** a character last settled 60 seconds ago requests `PUT /api/skills/slots` with a skill it has not learned
- **THEN** the request is rejected and the character's settled time is unchanged

#### Scenario: Nothing to settle

- **WHEN** a character whose settled time is 4 seconds in the future requests `PUT /api/skills/slots` with a valid change
- **THEN** the slots are saved and the settled time and the stored wait are unchanged
