## ADDED Requirements

### Requirement: Skill effects are drawn on a layer over the stage

The stage SHALL draw the effects of strikes and skills on two layers of their own: a front layer above the battle sprites and below the damage numbers, the skill names and every plate, and a back layer behind the battle sprites and above the background. The back layer SHALL hold only the parts of support looks that belong behind the figure (the glow of `heal` and `power`, the rising lines of `power` and the backing of `ward`) and the casting aura; everything else SHALL be on the front layer. Neither layer SHALL receive presses or draw outside the stage, and both SHALL be empty while no effect is playing, between fights, while the hero rests and after the screen is left. The effects SHALL be drawn by code from parts (no image per skill). The adventure screen SHALL still create no Pixi `Application`.

Which effect an event plays, where it starts and ends, and when each of its stages begins SHALL be computed without React, the DOM or a canvas, so it can be tested as data.

When the events handed to the stage together leave the fight (the wait between fights, a rest, a meeting with a travelling NPC or an escape), the effects of the events before that one SHALL NOT play, any effect still playing SHALL be removed from both layers at once, and a darkening still showing SHALL fade back from that moment. A defeat does not leave the fight: the strike that arrives with it plays to its end.

#### Scenario: Nothing is drawn between fights

- **WHEN** the last effect of a fight has finished and the hero marches
- **THEN** the effect layer shows nothing

#### Scenario: A fight and the wait after it arrive together

- **WHEN** the tab returns from the background and the stage is handed, in one batch, the last strikes of a fight followed by the wait after it
- **THEN** no effect of that fight plays and both layers are empty

### Requirement: Which look a strike plays

Each attack event that is not `stunned` SHALL play one look per kind present in its `parts` (`kind` `Physical`, `kind` `Magic`): the physical look first, the magic look over it. The look of a kind SHALL be chosen in this order:

1. When the event's `skillId` is in the skill look table and the table has a look of that kind for the skill, that look.
2. When `skillId` is null: the normal-attack look of the attacker for that kind — for the hero by the character's `jobId`, for the monster by `monsterElement`, for the pet by `petElement`.
3. Otherwise the fallback look of that kind.

A physical look is a trail (`slash`, `chop`, `sweep`, `thrust`, `fist`, `bite`, `claw`, `shot`, `ram`), an impact (`debris`, `spark`, `heavy`), a colour (`white`, `amber`, `gold` or an element) and a size. A magic look is a delivery (`shoot`, `fall`, `rise`, `onTarget`, `breath`), an element, a shape, an impact (`burst`, `shatter`, `erupt`) and a size. Sizes SHALL scale the effect by 0.8 (`S`), 1 (`M`) and 1.4 (`L`). The fallback physical look SHALL be `slash`, `debris`, `white`, `M`; the fallback magic look SHALL be `shoot`, `arcane`, `orb`, `burst`, `S`. Only the magic side has normal-attack looks of its own; every physical normal attack uses the fallback physical look.

When a skill's physical look lists several trails, the strikes of one cast SHALL use them in turn, starting again from the first after the last.

The looks of every skill, job and element SHALL live in one table in the client; changing a look SHALL need no change elsewhere.

#### Scenario: Looks by event

##### Example: a table in which skill 701 has the physical look `chop`, `heavy`, `amber`, `L`; skill 791 has both a physical and a magic look; job 術士 has the magic normal-attack look `shoot`, `arcane`, `orb`, `burst`, `S`; element 3 has `shoot`, `fire`, `flame`, `burst`, `S`

| Attacker | `skillId` | Parts (`kind`) | Looks played |
| --- | --- | --- | --- |
| Player | 701 | Physical | the physical look of 701 |
| Player | 791 | Physical, Magic | the physical look of 791, then its magic look over it |
| Player (術士) | null | Magic | the magic normal-attack look of 術士 |
| Player (a job with no magic look of its own) | null | Magic | the fallback magic look |
| Player | null | Physical | the fallback physical look |
| Player | a skill not in the table | Magic | the fallback magic look |
| Player | 701 | Magic | the fallback magic look |
| Monster (`monsterElement` 3) | null | Magic | the magic look of element 3 |
| Monster | null | Physical | the fallback physical look |
| Pet (`petElement` 3) | null | Magic | the magic look of element 3 |
| any | any, `stunned` true | none | none |

- **WHEN** the attack event is played
- **THEN** the looks are as in the table

#### Scenario: Several trails take turns

- **GIVEN** a skill whose physical look lists the trails `chop`, `sweep`, `slash`
- **WHEN** four attack events of one cast of it are played
- **THEN** their trails are `chop`, `sweep`, `slash`, `chop`

### Requirement: Where and when a strike's look plays

A look SHALL run from its source to its target. The target point SHALL be the body of the combatant the event names as `target`, at that combatant's place on the stage (the guard place for a pet that jumps out to take the hit). The source of a physical look SHALL be the target itself: the trail is drawn over the target. The source of a magic look SHALL be the attacker's casting point: for the hero the point the table gives for its job and gender, measured from its feet, and (50, −82) for a job the table does not list; for a monster or a pet a point in front of it at the height the table's rule gives from its drawn height, lowered or raised with its hover.

Looks played by the monster SHALL be the mirror image, left to right, of the same look played by the hero or the pet; there SHALL be one drawing per look.

A strike lands 225 milliseconds after its attack event, as "Hero poses" says. The delivery of a magic look SHALL travel from the event to that moment and its impact SHALL begin at that moment; the trail and the impact of a physical look SHALL begin at that moment, except a `shot` trail, which SHALL fly from the attacker's casting point starting 75 milliseconds after the event and reach the target at that moment. An impact SHALL be over 320 milliseconds after it begins. When no part of a kind hits, the look of that kind SHALL play without its impact. A `heavy` impact that hits SHALL also crack the ground under the target and shake the stage once; the shake SHALL be skipped when the player prefers reduced motion.

A new strike SHALL NOT cut short the looks still playing.

#### Scenario: Stages of a magic strike by the hero

- **WHEN** an attack event with `attacker` `Player`, one magic part that hits and a `shoot` look is played at time 0
- **THEN** the delivery runs from the hero's casting point at 0 to the monster's body at 225 milliseconds, the impact runs from 225 to 545 milliseconds, and nothing of the look is left after that

#### Scenario: The monster's look is mirrored

- **WHEN** the same look is played once with `attacker` `Player` and once with `attacker` `Monster`
- **THEN** the second runs from the monster's casting point to the hero's body and every horizontal offset of it is the first's reversed

#### Scenario: A physical strike that misses

- **WHEN** an attack event with one physical part that does not hit is played
- **THEN** the trail plays at 225 milliseconds and no impact, no crack and no shake follow

### Requirement: Support skill looks

A skill event cast as an action (not `lasting`, not `triggered`) whose `role` is `Support` SHALL play the support looks the table gives for its `skillId`: each one a kind — `heal`, `power`, `ward`, `veil`, `curse` — with an element and a shape; a skill MAY have two. They SHALL begin with the event and last one action (0.5 seconds), and MAY fade into the next action. Each look SHALL be drawn on:

| Kind | Drawn on |
| --- | --- |
| `power`, `ward`, `veil` | the caster; on the pet instead when the table marks the look as the pet's, and not at all then while the pet is off the field |
| `curse` | the caster's opponent: the `opponent` of the event, or the monster for the hero's and the pet's cast and the hero for the monster's when the event names none. The opponent plays no hit reaction for it. |
| `heal` | whoever an event reports as restored: the caster, with the cast event, when its `heal` is above 0; the pet, with the triggered skill event of the same skill with `caster` `Pet` and `heal` above 0. A cast that restores nobody draws no `heal` look. |

A support skill that is not in the table SHALL play `power`, `arcane`, `orb` on the caster. Lasting and triggered skill events SHALL play no look, except the pet's `heal` above.

#### Scenario: Looks of support casts

##### Example: a table in which 魔力盾 is `ward`, 弱化詛咒 is `curse`, 治癒術 is `heal`, and 呼喚 is `heal` and a `power` marked as the pet's

| Event | Looks |
| --- | --- |
| the hero casts 魔力盾 | `ward` on the hero |
| the hero casts 弱化詛咒 | `curse` on the monster, and the monster plays no hit reaction |
| the monster casts 弱化詛咒 | `curse` on the hero, mirrored |
| the hero casts 治癒術 with `heal` 120 | `heal` on the hero |
| the hero casts 治癒術 with `heal` 0, then a triggered event of 治癒術 with `caster` `Pet` and `heal` 300 | no look with the cast; `heal` on the pet with the second event |
| the hero casts 呼喚 while the pet is on the field | `power` on the pet |
| the hero casts 呼喚 while the pet is off the field | none |
| the hero casts a support skill not in the table | `power`, `arcane`, `orb` on the hero |
| a `lasting` skill event of the monster | none |

- **WHEN** the events are played
- **THEN** the looks are as in the table

### Requirement: Casting aura and dimming

While the hero or the monster casts a skill as an action (a skill event with `caster` `Player` or `Monster`, not `lasting` and not `triggered`), the stage SHALL show two rings of light at the caster's feet with 12 motes rising from them, in the element of the skill's magic look, or of its support look, in the table (`arcane` for a skill not in the table), and SHALL darken the background behind the combatants by 0.28. Both SHALL last for the action (0.5 seconds); for an attack skill the darkening SHALL stay until the looks of the strikes carrying that `skillId` have finished. A skill whose only look is a physical one SHALL show no aura and SHALL still darken the background. A skill whose strike lands in a later round SHALL darken the background only for the action it is cast in (0.5 seconds), and its strike landing later SHALL NOT darken it again. A normal attack SHALL show no aura and no darkening. A pet's cast SHALL show neither.

#### Scenario: Aura and dimming by event

##### Example: events

| Event | Aura | Background |
| --- | --- | --- |
| the hero casts an attack skill whose magic look is `fire`, then two strikes carrying its id | fire-coloured, for 0.5 seconds | darkened by 0.28 until the second strike's look has finished |
| the monster casts a support skill | in its first look's element, at the monster's feet | darkened by 0.28 for 0.5 seconds |
| the hero casts an attack skill that has only a physical look, then one strike carrying its id | none | darkened by 0.28 until the strike's look has finished |
| the hero casts a skill whose strike lands two rounds later | in its magic look's element, for 0.5 seconds | darkened by 0.28 for 0.5 seconds, and not again when the strike lands |
| the hero's normal attack | none | not darkened |
| the pet casts a skill | none | not darkened |

- **WHEN** the events are played
- **THEN** the aura and the background are as in the table
