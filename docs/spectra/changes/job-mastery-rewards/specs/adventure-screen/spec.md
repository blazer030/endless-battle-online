## ADDED Requirements

### Requirement: Mastery skills in the skill slot sheet and the skill rail

In the skill slot sheet a candidate skill with `mastery` true SHALL appear as the last skill of its job's group, with a "奧義" mark where other candidates show their level (`Lv 3/10`) and a gold ring on its icon; everything else about the candidate (description, activation and cost line, the slot tag, putting it in and taking it off) SHALL behave like any other skill. On the skill rail a slot holding a mastery skill SHALL have a gold ring on its seal, and its tooltip SHALL read the skill's name followed by 奧義 instead of a level.

#### Scenario: Slotting a mastery skill

- **GIVEN** a character that mastered 戰士, whose mastery skill is passive
- **WHEN** the player opens the sheet for slot 4
- **THEN** the 戰士 group ends with that skill marked "奧義", and choosing it puts it into slot 4 with a gold ring on the rail
