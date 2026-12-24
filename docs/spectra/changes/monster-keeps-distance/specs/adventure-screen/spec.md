## MODIFIED Requirements

### Requirement: Monster poses

The monster's frame and displacement SHALL be a function of its current action and the time since that action began, computed without React, Pixi or the DOM. A monster's strike SHALL land 225 milliseconds after its attack event. At the moment a lunge's strike lands, the lunge frame's horizontal centre SHALL be at the contact point: the larger of 170 (66 to the right of the hero's standing x, 104) and 84 + 0.5 × the lunge frame's left reach (the first number of that frame's pair in `frameReach`), so the artwork of a lunge frame that reaches far to the left stops with its left edge at x 84 instead of covering the hero. A monster standing at x is displaced by the contact point − x at that moment. The monster SHALL show:

| Situation | Frames |
| --- | --- |
| Nothing happening | Idle frame (0). |
| Lunge | Lunge frame (1) from the attack event until it is back at its standing place 500 milliseconds later, reaching the hero at 225 milliseconds. |
| Cast (an attack whose parts are all magic) | Casting frame (2) in place for one action. |
| The monster's skill, cast as an action (not `lasting`, not `triggered`) | Casting frame (2) in place for one action. |
| A strike lands on the monster with at least one part hitting | Hit frame (3) with a white flash for 300 milliseconds from the moment it lands. |
| A strike by the hero on the monster with no part hitting | Idle frame, hopping back and returning within 300 milliseconds, beginning 60 milliseconds before the moment the strike would land. |
| The monster is defeated | From the moment the defeating strike lands (225 milliseconds after the defeat event): the hit frame, then the down frame (4), fading out, gone 1100 milliseconds later. |

A monster with `hover` in its sheet data SHALL be drawn `hover` × 0.5 above the ground line in every frame except the down frame, which SHALL be drawn on the ground line. A newer action of the monster SHALL replace the one in progress, except that an attack event played while a lunge is still on its way to or at the hero SHALL continue that lunge instead of starting it again: the monster stays at the contact point for the further strike, which lands 225 milliseconds after its own event, and returns to its standing place after the last one. The pet's strikes on the monster SHALL keep their existing timing.

#### Scenario: A lunge

- **WHEN** an attack event with `attacker` `Monster` and one physical part is played at time 0
- **THEN** the monster shows the lunge frame from 0 to 500 milliseconds, is at the contact point at 225 milliseconds, and shows the idle frame at its standing place after 500 milliseconds

#### Scenario: A two-strike lunge continues

- **WHEN** two attack events with `attacker` `Monster` and one physical part each are played at times 0 and 250 milliseconds
- **THEN** the monster is at the contact point at 225 milliseconds, is still at the contact point at 300 and at 475 milliseconds without having returned to its standing place in between, and is back at its standing place showing the idle frame after the second strike's lunge ends

#### Scenario: A monster's skill

- **WHEN** a skill event with `caster` `Monster`, not lasting and not triggered, is played
- **THEN** the monster shows the casting frame for 0.5 seconds and then the idle frame

#### Scenario: Hit, miss and defeat

##### Example: hero attack events played at time 0

| Event | Monster frame | From | Until |
| --- | --- | --- | --- |
| one physical part, hit | hit (3) | 225 ms | 525 ms |
| one physical part, missed | idle (0), hopping back | 165 ms | 465 ms |
| a hit followed by the defeat event at the same time | hit (3), then down (4) | 225 ms | gone at 1325 ms |

- **WHEN** the events are played
- **THEN** the monster shows those frames during those times

#### Scenario: A hovering monster

##### Example: a sheet with `hover` 90, ground line at y 294

| Frame | Feet row drawn at y |
| --- | --- |
| idle | 249 |
| lunge | 249 |
| hit | 249 |
| down | 294 |

- **WHEN** the monster shows that frame at its standing place
- **THEN** the row at `anchorY` is drawn at that y

#### Scenario: Where a lunge meets the hero

##### Example: the hero stands at x 104 and the monster at x 304

| Lunge frame's left reach | Contact point | Displacement at the contact point | Left edge of the artwork |
| --- | --- | --- | --- |
| 110 | 170 | −134 | 115 |
| 172 | 170 | −134 | 84 |
| 215 | 191.5 | −112.5 | 84 |
| 269 | 218.5 | −85.5 | 84 |
| 303.5 | 235.75 | −68.25 | 84 |

- **WHEN** an attack event with `attacker` `Monster` and one physical part is played at time 0 for a monster whose lunge frame has that left reach
- **THEN** at 225 milliseconds the lunge frame's centre is at that contact point, the monster's displacement is as in the table, and the left edge of the frame's artwork is at that x

### Requirement: Large and hovering monsters keep clear of the edge and the name plate

The monster SHALL stand at x 304 whatever the size of its artwork: its sheet data SHALL NOT move where it stands. Whenever a frame is drawn, its horizontal centre SHALL be the monster's standing x plus the displacement of its current motion; no frame SHALL be moved left because its artwork reaches past the right edge of the stage, so a large monster keeps its distance from the hero. Artwork that reaches past the right edge of the 390-wide stage SHALL be cut off at the edge of the adventure screen and SHALL NOT be drawn outside the stage. During a lunge, a hit and a hop back the monster's shadow SHALL stay centred on the standing x. In a stand-off the monster SHALL step back by 12, whatever its size.

The monster's name plate SHALL be 148 wide and 34 high, with its left edge 74 to the left of the monster's standing x and its top 22 above the ground line, the same for every monster whatever its height or hover, drawn over the monster's sprite so the space above the monster's head stays free for its skill name. The name plate SHALL follow the standing x only.

#### Scenario: Where a monster stands, where its plate sits and where its skill name goes

##### Example: sheet data to placement

| Right reach of frames 0 to 4 (idle, lunge, casting, hit, down) | `hover` | `idleHeight` | Standing x | Plate left edge | Plate top above the ground line | Monster skill name centre above the ground line |
| --- | --- | --- | --- | --- | --- | --- |
| 78, 110, 82, 102, 110 | none | 200 | 304 | 230 | 22 | 150 |
| 156, 192, 188, 110, 262 | none | 316 | 304 | 230 | 22 | 180 |
| 198, 250, 194, 232, 196 | none | 320 | 304 | 230 | 22 | 182 |
| 226, 202, 299, 275, 268 | none | 405 | 304 | 230 | 22 | 224.5 |
| 120, 120, 120, 120, 120 | 90 | 160 | 304 | 230 | 22 | 150 |
| 166, 232, 176, 174, 190 | 40 | 324 | 304 | 230 | 22 | 204 |

- **WHEN** an encounter with a monster whose sheet has that data is played and the monster casts a skill
- **THEN** the monster stands at that x, its name plate is placed as in the table, and its skill name is at that height

#### Scenario: A wide frame runs past the right edge instead of moving left

##### Example: frame centres for a monster standing at x 304

| Right reach of frames 0 to 4 (idle, lunge, casting, hit, down) | Frame | Displacement of the motion | Frame centre x | Shadow centre x | Right edge of the artwork |
| --- | --- | --- | --- | --- | --- |
| 78, 110, 82, 102, 110 | down (4) | 0 | 304 | 304 | 359 |
| 156, 192, 188, 110, 262 | down (4) | 0 | 304 | 304 | 435, cut off at the screen edge |
| 226, 202, 299, 275, 268 | casting (2) | 0 | 304 | 304 | 453.5, cut off at the screen edge |
| 198, 250, 194, 232, 196 | hit (3) | 12 | 316 | 304 | 432, cut off at the screen edge |
| 198, 250, 194, 232, 196 | lunge (1) | −134 | 170 | 304 | 295 |
| 78, 110, 82, 102, 110 | idle (0), hopping back | 22 | 326 | 304 | 365 |

- **WHEN** the monster shows that frame with that displacement
- **THEN** the frame's horizontal centre is drawn at that x, the shadow is centred at that x, the name plate stays at x 230, and nothing is drawn outside the adventure screen

#### Scenario: Skill name size by length

##### Example: names

| Name | Size |
| --- | --- |
| 爆氣 | 30px |
| 鬥氣解放 | 30px |
| 瘟疫的微笑 | 26px |

- **WHEN** the skill's name is shown over its caster
- **THEN** the text has that size

#### Scenario: A stand-off steps every monster back the same

##### Example: idle right reach and the step

| Idle frame right reach | Standing x | Step back in a stand-off |
| --- | --- | --- |
| 100 | 304 | 12 |
| 198.5 | 304 | 12 |
| 226 | 304 | 12 |

- **WHEN** the battle ends in a stand-off
- **THEN** the monster steps back by the value in the table
