## ADDED Requirements

### Requirement: The mission sheet names the liberation

For a mission whose `liberation` is not null, the mission sheet SHALL list, with the mission's rewards and in every state of the mission (available, active, completed), one more entry reading "解放 " followed by the area name, a space, the number of stars and " 星". A mission without a liberation SHALL show no such entry. The entry's placement and look SHALL follow the EBO-design handoff recorded in this change's design.

#### Scenario: A liberation mission on the sheet

- **WHEN** the player opens the sheet of a mission whose `liberation` is 中央大陸, 2 stars
- **THEN** the sheet's rewards include the entry "解放 中央大陸 2 星"

#### Scenario: An ordinary mission on the sheet

- **WHEN** the player opens the sheet of a mission whose `liberation` is null
- **THEN** the sheet has no entry beginning with "解放"
