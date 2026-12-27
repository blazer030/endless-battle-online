## ADDED Requirements

### Requirement: A seal shows a cooldown only for the skill it holds

A seal SHALL show a cooldown from the played events only when the cooldown's `skillId` is the skill the seal holds now. After the player changes the skill of a slot while a battle is being played, the seal of that slot SHALL show the new skill without a cooldown and its accessible name SHALL NOT mention one, until an event reports a cooldown of the new skill.

#### Scenario: Changing a skill that is cooling down

- **GIVEN** a battle being played in which the seal of slot 2 shows 2 rounds remaining for `skill-7`
- **WHEN** the player replaces the skill of slot 2 with `skill-9` and the next round event, fought before the change, still lists slot 2 with `skillId` `skill-7`
- **THEN** the seal of slot 2 shows `skill-9` without a cooldown and its accessible name is the name of `skill-9` alone

