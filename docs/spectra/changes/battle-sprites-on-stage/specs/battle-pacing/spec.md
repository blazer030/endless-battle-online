## MODIFIED Requirements

### Requirement: The adventure screen plays one action at a time

On the adventure screen every action's animation SHALL begin when its event is played. The hero's and the monster's strikes SHALL land 225 milliseconds after their attack events, and the reaction of the one being struck and the damage numbers of that strike SHALL begin at that moment. The hero's and the monster's skill poses, the skill name over the caster, the 暈眩 plate and the glow of the cast skill's seal SHALL last 0.5 seconds. The later hits of a multi-hit strike and the attacker's return to its standing place SHALL be allowed to run past the 0.5 seconds of the action; the next action's animation SHALL begin at its own event and replace whatever its combatant was still playing. After a monster appears, nothing SHALL hit it or be hit by it for 1 second.

#### Scenario: A monster defeated by the first hit is seen first

- **WHEN** an encounter is played and its first hit, 1 second later, defeats the monster
- **THEN** the monster and its name plate are shown for that second before the hit, and only then does the monster play its defeat

#### Scenario: The strike lands inside its action

- **WHEN** the hero's single attack event is played at second 2.0 and the monster's attack event at second 2.5
- **THEN** the hero's strike lands at 2.225 and the monster's at 2.725

#### Scenario: The next action replaces a return still playing

- **WHEN** the hero's three-hit strike is played at seconds 2.0, 2.167 and 2.333 and the monster's attack event at 2.5 hits the hero
- **THEN** the hero's last swing lands at 2.558, and from 2.725 the hero shows its hit frame whether or not its return had finished
