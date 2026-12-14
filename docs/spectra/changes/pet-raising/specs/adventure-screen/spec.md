## ADDED Requirements

### Requirement: Battle log line for a pet's level-up

The battle log SHALL show a pet level-up event as one line `<pet name> 升到 Lv <level after>！`, listed under the `全部` and `升級` filters, placed after the reward line of the same fight and after the character's own level-up lines when both happen in that fight.

#### Scenario: A pet levels up

- **WHEN** a fight ends with a pet level-up event for 小風 from level 1 to level 3
- **THEN** the log shows `小風 升到 Lv 3！` and the `升級` filter lists it

#### Scenario: No line without the event

- **WHEN** a fight has no pet level-up event
- **THEN** the log shows no pet level-up line
