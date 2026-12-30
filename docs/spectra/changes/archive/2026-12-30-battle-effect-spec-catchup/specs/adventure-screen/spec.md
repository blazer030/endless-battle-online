## MODIFIED Requirements

### Requirement: Which frames a strike plays

For an attack event that is not `stunned`, the stage SHALL choose the attacker's motion from the event's `parts`. For the hero: when every part's `kind` is `Physical` the hero SHALL play the physical strike (raised frame, then swing frame); when every part's `kind` is `Magic` the hero SHALL play the cast (casting frame); when the parts have both kinds the hero SHALL play the physical strike if the character's `dominantAttackKind` is `Physical` and the cast if it is `Magic`. For the monster: when every part's `kind` is `Magic`, or when the event's skill has a physical look in the skill look table that names a projectile or whose first trail is `grasp`, the monster SHALL play the cast (casting frame, in place); otherwise it SHALL play the lunge. A `stunned` attack event SHALL play no motion. For the pet: when every part's `kind` is `Magic` the pet SHALL play the cast (casting frame, in place); otherwise it SHALL play the strike of "Pet poses".

#### Scenario: The hero's motion by parts and job

##### Example: hero attack events

| Parts (`kind`) | `dominantAttackKind` | Motion |
| --- | --- | --- |
| Physical | Physical | physical strike |
| Physical | Magic | physical strike |
| Magic | Magic | cast |
| Magic | Physical | cast |
| Physical, Magic | Physical | physical strike |
| Physical, Magic | Magic | cast |
| Physical (missed) | Physical | physical strike |
| none, `stunned` true | Physical | none |

- **WHEN** an attack event with `attacker` `Player` and those parts is played for a character with that `dominantAttackKind`
- **THEN** the hero's motion is as in the table

#### Scenario: The monster's motion by parts

##### Example: monster attack events

| Parts (`kind`) | Motion |
| --- | --- |
| Physical | lunge |
| Magic | cast |
| Physical, Magic | lunge |
| Physical, of a skill whose physical look names a projectile | cast |
| Physical, of a skill whose physical look's first trail is `grasp` | cast |
| none, `stunned` true | none |

- **WHEN** an attack event with `attacker` `Monster` and those parts is played
- **THEN** the monster's motion is as in the table

### Requirement: Which look a strike plays

Each attack event that is not `stunned` SHALL play one look per kind present in its `parts` (`kind` `Physical`, `kind` `Magic`): the physical look first, the magic look over it. The look of a kind SHALL be chosen in this order:

1. When the event's `skillId` is in the skill look table and the table has a look of that kind for the skill, that look.
2. When `skillId` is null: the normal-attack look of the attacker for that kind — for the hero by the character's `jobId`, for the monster by `monsterElement`, for the pet by `petElement`.
3. Otherwise the fallback look of that kind.

A physical look is one or more trails, an impact (`debris`, `spark`, `heavy`), a colour (`white`, `amber`, `gold` or an element), a size and optionally a projectile (`chain`, `volley`, `ballista`, `arrow`). A trail is one of `slash`, `chop`, `sweep`, `thrust`, `fist`, `bite`, `claw`, `shot`, `ram`, `cross`, `cleave`, `shield`, `snipe`, `grasp`, `finalHour`, `vampire`, `spear`, `stinger`, `shadow`, `skitter`, `scimitar`, `tail`, `silence`, `gauntlet`. A magic look is a delivery (`shoot`, `fall`, `rise`, `onTarget`, `breath`), an element, a shape, an impact (`burst`, `shatter`, `erupt`, `meteor`, `edge`, `pulse`, `riddle`, `starfall`, `inferno`), a size and optionally a radiance (`prayer`, `chord`, `sanctuary`, `plumes`) and a flight (`mistBlades`, `siren`, `whispers`, `glob`). An element is one of `elemental`, `arcane`, `poison`, `ice`, `star`, `fire`, `thunder`, `holy`, `dark`, `life`, `fury`, `smoke`. Each part named in the table SHALL have a drawing of its own. Sizes SHALL scale the effect by 0.8 (`S`), 1 (`M`) and 1.4 (`L`). The fallback physical look SHALL be `slash`, `debris`, `white`, `M`; the fallback magic look SHALL be `shoot`, `arcane`, `orb`, `burst`, `S`. Only the magic side has normal-attack looks of its own; every physical normal attack uses the fallback physical look.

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

A look SHALL run from its source to its target. The target point SHALL be the body of the combatant the event names as `target`, at that combatant's place on the stage (the guard place for a pet that jumps out to take the hit). The source of a physical look SHALL be the target itself: the trail is drawn over the target; a `shield` or `vampire` trail SHALL instead have the attacker's body as its source. The source of a magic look SHALL be the attacker's casting point: for the hero the point the table gives for its job and gender, measured from its feet, and (50, −82) for a job the table does not list; for a monster or a pet a point in front of it at the height the table's rule gives from its drawn height, lowered or raised with its hover. A `breath` delivery by a monster or a pet SHALL instead start from its breath point. When the skill look table gives a breath point for the monster (for a pet, the monster it hatched as) — measured on the sprite's casting frame from its feet, in the sprite's own pixels — the breath point SHALL be that point at the scale the sprite is drawn, lowered or raised with its hover. For every other monster, and for a listed monster whose own sprite could not be shown and is drawn with the generic battle sprite (the table's point was measured on its own sprite), it SHALL be one fixed point worked out the same way for every sprite: 30 stage px in front of the attacker's centre, at 0.6 of its drawn height (the drawn height counted to at most 150) above its feet, lowered or raised with its hover. The table SHALL give a breath point for every monster that has a skill whose look uses a `breath` delivery or a `frost` or `devour` motion; the sprite's own data SHALL NOT carry one. A magic look whose radiance is `sanctuary` SHALL have the caster's body as its source, whatever its delivery.

Looks played by the monster SHALL be the mirror image, left to right, of the same look played by the hero or the pet; there SHALL be one drawing per look.

A strike lands 225 milliseconds after its attack event, as "Hero poses" says. The delivery of a magic look SHALL travel from the event to that moment and its impact SHALL begin at that moment; the impact of a physical look SHALL begin at that moment and its trail SHALL reach the target at that moment. A `shot` trail SHALL fly from the attacker's casting point starting 75 milliseconds after the event. A trail MAY draw a wind-up before the strike lands — the approach of `fist`, `ram`, `shield` and the monster weapons (`spear`, `stinger`, `shadow`, `skitter`, `scimitar`, `tail`, `silence`, `gauntlet`), the aiming of `snipe`, the opening of `finalHour`, `vampire` and `grasp` — and SHALL NOT show any impact before that moment; the other trails SHALL begin at that moment. An impact SHALL be over 320 milliseconds after it begins. When no part of a kind hits, the look of that kind SHALL play without its impact. A `heavy` impact that hits SHALL also crack the ground under the target. A `heavy` or a `meteor` impact that hits SHALL shake the stage once, and the third strike of a cast whose trail is `grasp` SHALL shake it 1.75 times as far; the shake SHALL be skipped when the player prefers reduced motion.

A new strike SHALL NOT cut short the looks still playing.

#### Scenario: Stages of a magic strike by the hero

- **WHEN** an attack event with `attacker` `Player`, one magic part that hits and a `shoot` look is played at time 0
- **THEN** the delivery runs from the hero's casting point at 0 to the monster's body at 225 milliseconds, the impact runs from 225 to 545 milliseconds, and nothing of the look is left after that

#### Scenario: The monster's look is mirrored

- **WHEN** the same look is played once with `attacker` `Player` and once with `attacker` `Monster`
- **THEN** the second runs from the monster's casting point to the hero's body and every horizontal offset of it is the first's reversed

#### Scenario: A physical strike that misses

- **WHEN** an attack event with one physical part that does not hit is played
- **THEN** the trail reaches the target at 225 milliseconds and no impact, no crack and no shake follow

#### Scenario: A monster with a breath point in the table breathes from it

- **GIVEN** a monster standing at x 304, not hovering, drawn at half the size of its cell, whose breath point in the table is 60 forward and 120 up
- **WHEN** it plays a magic look whose delivery is `breath`
- **THEN** the look starts at x 274, 60 above its feet

#### Scenario: A listed monster drawn with the generic sprite breathes from the fixed point

- **GIVEN** a monster with a breath point in the table whose sprite failed to load, so the generic battle sprite is drawn in its place
- **WHEN** it plays a magic look whose delivery is `breath`
- **THEN** the look starts from the fixed point worked out from the generic sprite, not from the table's point

#### Scenario: Every monster that breathes has a breath point

- **WHEN** the skill look table and the monsters' skills are read
- **THEN** every monster with a skill whose look uses a `breath` delivery or a `frost` or `devour` motion has a breath point in the table

#### Scenario: A breath starts from the same fixed point on a monster the table does not list

- **GIVEN** two monsters the table gives no breath point, whose sprites are drawn 100 and 200 high, neither hovering, standing at x 304
- **WHEN** each plays a magic look whose delivery is `breath`
- **THEN** the first starts at x 274, 60 above its feet, and the second at x 274, 90 above its feet

#### Scenario: Which impacts shake the stage

##### Example: shake by impact

| Look | Hit | Shake |
| --- | --- | --- |
| physical, impact `heavy` | yes | once |
| physical, impact `heavy` | no | none |
| magic, impact `meteor` | yes | once |
| magic, impact `burst` | yes | none |
| physical, trail `grasp`, impact `heavy`, third strike of the cast | yes | once, 1.75 times as far |

- **WHEN** the strike lands
- **THEN** the stage shakes as in the table

### Requirement: Support skill looks

A skill event cast as an action (not `lasting`, not `triggered`) whose `role` is `Support` SHALL play the support looks the table gives for its `skillId`: each one a kind — `heal`, `power`, `ward`, `veil`, `curse` — with an element and a shape, and optionally a motion of its own that the table names; a skill MAY have two. A motion SHALL change only how the look is drawn, not whom it is drawn on, when it begins or how long it lasts. The motions `frost` and `devour` are drawn between the caster and the look's target: cast by a monster or a pet their end at the caster SHALL be the caster's fixed breath point (the one "Where and when a strike's look plays" gives a `breath` delivery), and cast by the hero the hero's casting point. They SHALL begin with the event and last one action (0.5 seconds), and MAY fade into the next action. Each look SHALL be drawn on:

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

While the hero or the monster casts a skill as an action (a skill event with `caster` `Player` or `Monster`, not `lasting` and not `triggered`), the stage SHALL show two rings of light at the caster's feet with 12 motes rising from them, in the element of the skill's magic look, or of its support look, in the table (`arcane` for a skill not in the table), and SHALL darken the background behind the combatants by 0.28. Both SHALL last for the action (0.5 seconds); for an attack skill the darkening SHALL stay until the looks of the strikes carrying that `skillId` have finished. A skill whose only look is a physical one SHALL show no aura and SHALL still darken the background, except a skill whose physical look's first trail is `grasp`, which SHALL show the aura in `dark`. In place of the rings and motes, a skill whose first trail is `grasp`, whose magic look's impact is `meteor` or whose magic look's radiance is `sanctuary` or `plumes` SHALL show that skill's own opening figure for the same time; any other cast that plays a support look with a motion SHALL show only a soft glow on the ground at the caster's feet; a cast whose only look with a motion is not played (a `heal` look that restores nobody) SHALL keep the rings and motes. A skill whose strike lands in a later round SHALL darken the background only for the action it is cast in (0.5 seconds), and its strike landing later SHALL NOT darken it again. A normal attack SHALL show no aura and no darkening. A pet's cast SHALL show neither.

#### Scenario: Aura and dimming by event

##### Example: events

| Event | Aura | Background |
| --- | --- | --- |
| the hero casts an attack skill whose magic look is `fire`, then two strikes carrying its id | fire-coloured, for 0.5 seconds | darkened by 0.28 until the second strike's look has finished |
| the monster casts a support skill | in its first look's element, at the monster's feet | darkened by 0.28 for 0.5 seconds |
| the hero casts an attack skill that has only a physical look, then one strike carrying its id | none | darkened by 0.28 until the strike's look has finished |
| the hero casts a skill whose strike lands two rounds later | in its magic look's element, for 0.5 seconds | darkened by 0.28 for 0.5 seconds, and not again when the strike lands |
| the monster casts an attack skill that has only a physical look whose first trail is `grasp` | `dark`, drawn as the skill's opening figure | darkened by 0.28 until the last strike's look has finished |
| the hero casts an attack skill whose magic look's impact is `meteor` | in its magic look's element, drawn as the skill's opening figure | darkened by 0.28 until the strike's look has finished |
| the hero casts a support skill whose look has a motion | a soft glow on the ground in its first look's element | darkened by 0.28 for 0.5 seconds |
| the hero casts a support skill whose only look is a `heal` with a motion, and nobody is restored | the rings and motes, in that look's element | darkened by 0.28 for 0.5 seconds |
| the hero's normal attack | none | not darkened |
| the pet casts a skill | none | not darkened |

- **WHEN** the events are played
- **THEN** the aura and the background are as in the table

### Requirement: Damage numbers on the same target do not overlap

The damage numbers of one damage cue form a group on its target (the monster, the hero or the pet). While a group is still shown, every later group that appears on the same target SHALL push it up: the newest group SHALL appear at the target's usual place, and each earlier group still shown SHALL be shifted up by one line height for every line of its own and of every group between it and the newest one on the same target (a group's first line stays at the top and its further lines run downwards, so an earlier group has to clear its own height; the newest group's lines are not counted). A group's own lines SHALL keep their order, colours, marks, stagger and duration. Groups SHALL be ordered by the moment their first number lands, not by the order their cues arrive, and a group SHALL begin to push the others one push duration before it lands. While a target shows more than one line (a group of several lines, or any group that is pushed), its critical numbers SHALL be drawn smaller than a lone critical number, and when the column would not fit above the target it SHALL shrink as a whole so that it stays on the stage and clear of the controls at the top. Groups on different targets SHALL NOT affect one another. A group that has finished and been removed SHALL no longer count. The order of the groups, the number of lines each group is pushed and the largest push on each target SHALL be computed in `src/game` and the screen SHALL only apply them.

#### Scenario: A follow-up hit pushes the first number up

- **GIVEN** a damage group of 1 line is shown on the monster
- **WHEN** a second damage group of 1 line appears on the monster before the first is removed
- **THEN** the second group is at the monster's usual place and the first group is shifted up by 1 line

##### Example: lines each group is pushed

| Groups shown on the monster, oldest first (lines) | Lines each is pushed, oldest first |
| --- | --- |
| 1 | 0 |
| 1, 1 | 1, 0 |
| 2, 1 | 2, 0 |
| 1, 2 | 1, 0 |
| 2, 1, 2 | 3, 1, 0 |

#### Scenario: Other targets are not pushed

- **GIVEN** a damage group is shown on the monster
- **WHEN** a damage group appears on the hero
- **THEN** neither group is shifted

#### Scenario: A removed group no longer pushes or is pushed

- **GIVEN** a damage group on the monster has finished and been removed
- **WHEN** a new damage group appears on the monster
- **THEN** the new group is at the usual place and is not shifted

#### Scenario: The later landing is the newest

- **GIVEN** a damage group of 1 line whose number lands at 400 milliseconds and, arriving after it, a group of 1 line on the same target whose number lands at 300 milliseconds
- **WHEN** both are shown
- **THEN** the group landing at 400 milliseconds is at the usual place and the other is shifted up by 1 line

##### Example: largest push on a target

| Groups shown on the monster, oldest landing first (lines) | Largest push on the monster |
| --- | --- |
| 1 | 0 |
| 1, 1 | 1 |
| 2, 1, 2 | 3 |

### Requirement: Skill effects are drawn on a layer over the stage

The stage SHALL draw the effects of strikes and skills on two layers of their own: a front layer above the battle sprites and below the damage numbers, the skill names and every plate, and a back layer behind the battle sprites and above the background. The back layer SHALL hold only the parts of support looks that belong behind the figure (the glow of `heal` and `power`, the rising lines of `power` and the backing of `ward`), the casting aura and the part of a `grasp` trail that closes behind its target (the palm; the fingers are on the front layer); everything else SHALL be on the front layer. Neither layer SHALL receive presses or draw outside the stage, and both SHALL be empty while no effect is playing, between fights, while the hero rests and after the screen is left. The effects SHALL be drawn by code from parts (no image per skill). The adventure screen SHALL still create no Pixi `Application`.

Which effect an event plays, where it starts and ends, and when each of its stages begins SHALL be computed without React, the DOM or a canvas, so it can be tested as data.

When the events handed to the stage together leave the fight (the wait between fights, a rest, a meeting with a travelling NPC or an escape), the effects of the events before that one SHALL NOT play, any effect still playing SHALL be removed from both layers at once, and a darkening still showing SHALL fade back from that moment. A defeat does not leave the fight: the strike that arrives with it plays to its end.

#### Scenario: Nothing is drawn between fights

- **WHEN** the last effect of a fight has finished and the hero marches
- **THEN** the effect layer shows nothing

#### Scenario: A fight and the wait after it arrive together

- **WHEN** the tab returns from the background and the stage is handed, in one batch, the last strikes of a fight followed by the wait after it
- **THEN** no effect of that fight plays and both layers are empty
