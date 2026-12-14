## MODIFIED Requirements

### Requirement: An NPC encounter is not a fight

Meeting an NPC during an adventure SHALL NOT start a battle. It SHALL NOT give experience, money or drops, SHALL NOT change HP or SP, and SHALL NOT count as a fight, win or loss. It SHALL add 1 to the matching target of open missions when that target is not full, and SHALL take one fight interval. It SHALL NOT use additional random rolls. The event stream SHALL contain an NPC event with the NPC's id, name and message, followed by the mission progress event when progress was added.

#### Scenario: Meeting an NPC advances its mission

- **GIVEN** `mission-133` targets the NPC `monster-265` with count 1, and the player is in that NPC's sub-place
- **WHEN** the encounter picks `monster-265`
- **THEN** the events contain an NPC event and a mission progress event with `Completed` true, with no battle or reward events, and HP, SP, experience and money are unchanged

#### Scenario: An NPC whose target is full adds nothing

- **GIVEN** `mission-307` with a full target for the NPC `monster-486` and another target not full
- **WHEN** the encounter picks `monster-486`
- **THEN** the events contain an NPC event and no mission progress event, and the summary's `MissionKills` does not increase
