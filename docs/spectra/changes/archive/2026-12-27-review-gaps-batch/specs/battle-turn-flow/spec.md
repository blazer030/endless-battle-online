## ADDED Requirements

### Requirement: Reported cooldowns name their skill

Each entry of a round event's `skillCooldowns` SHALL also carry `skillId`, the id of the skill equipped in that slot when the battle was fought.

#### Scenario: The entry names the skill

- **GIVEN** the player's slot 2 holds the skill `skill-7`, whose level has a cooldown of 3, always activating
- **WHEN** the skill is activated in round 1
- **THEN** the entry of slot 2 in the round events that list it has `skillId` `skill-7`

