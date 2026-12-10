## ADDED Requirements

### Requirement: The skill form edits the role

The skill form of the content admin SHALL have a "類型" choice with the options "攻擊" (`Attack`) and "輔助" (`Support`), shown with the slot type and the timing. Saving SHALL write the chosen value to the draft as `role`. Publishing a draft that breaks the role rules of `battle-turn-flow` SHALL be refused with the loader's message, as for any other invalid content.

#### Scenario: Changing a skill's role

- **WHEN** the admin opens 爆氣, chooses "攻擊" and saves
- **THEN** the draft holds `"role": "Attack"` for that skill

#### Scenario: An invalid role is not published

- **GIVEN** a draft in which a passive-slot skill has role `Attack`
- **WHEN** the admin publishes
- **THEN** publishing is refused and the message names that skill
