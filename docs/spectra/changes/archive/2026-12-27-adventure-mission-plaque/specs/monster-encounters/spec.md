## MODIFIED Requirements

### Requirement: The battle screen shows NPC encounters

The stage SHALL show the NPC's name as a plate without an HP bar, and the battle log SHALL show the NPC's name, with its message when it has one.

#### Scenario: An NPC with a message

- **WHEN** the battle log receives an NPC event named 倫魯 with a message
- **THEN** the log shows 倫魯 and the message

#### Scenario: An NPC without a message

- **WHEN** the battle log receives an NPC event named 探險者 with no message
- **THEN** the log shows 探險者 and no empty quotation
