## MODIFIED Requirements

### Requirement: Battle presentation

The stage SHALL show the battle background of the current place, the hero's battle sprite on the left facing right and the monster's battle sprite on the right facing left (see "Battle sprites on the stage"), with a name plate at the monster's feet, drawn over its sprite, showing its name, "Lv" with `monsterLevel`, and an HP bar. The stage SHALL present each played event as follows:

| Event | Presentation |
| --- | --- |
| The hero's hit | The hero plays the strike or the cast chosen by "Which frames a strike plays". The monster's HP bar drops when the event is played; when the strike lands, the monster plays the reaction of "Monster poses" and one damage number per part of the strike floats up above it, stacked in the order physical, magic, each line slightly later than the one above. |
| The monster's hit | The monster plays the lunge or the cast chosen by "Which frames a strike plays"; when the strike lands, the hero plays the reaction of "Hero poses" and the damage number of the monster's part floats up above the hero. |
| Damage colours | A physical number is red, a magic number blue, and true damage (damage over time and direct HP loss from skills) white on a line of its own. Damage numbers floating over a combatant are written without thousands separators (`1234`, not `1,234`). No word is attached to a number. |
| A critical part | Its number is larger, snaps in with a recoil, and a burst of rays in the part's colour flashes behind it. |
| A magic part reduced by magic resistance | Its number is smaller and greyish blue without the outer glow, and pale blue motes scatter from the target and fade. A critical part that is also resisted keeps a smaller burst together with denser motes. |
| A physical part that misses | Its line reads "MISS" in a lighter red, smaller than a damage number, drifting up and aside without a burst. When no part of the strike hits, the target plays no hit reaction: the hero dodges and the monster hops back, as the pose requirements say. Magic parts never show "MISS". |
| The hero's skill | The skill's name above the hero's head as "Skill names over the caster" says, the pose of "Hero poses", and the seal glow of the skill rail. |
| Reward with drops | The monster plays its defeat and each dropped item's name floats up from where it stood, one after another; a dropped region egg is shown the same way as any other drop. |
| Level up | "升級！" above the hero, centred at x 76 (the hero's standing x − 28), and the level in the status box glows; the HP and SP bars are full. |
| The hero is defeated, then rests | The monster is gone and the hero shows its down frame; a plate reads "倒下了" with a countdown of the rest's waiting seconds and "休息後回到 " followed by the sub place name (the place name when there is none). |
| A rest without defeat | A plate reads "旅館休息" with a countdown of the rest's waiting seconds, and "付了 N 金錢" when the rest charged money or "付不起，經驗減少" when it was paid with experience. |
| Escape | The hero turns, showing its walking frame mirrored to face left, and runs off the left edge. |
| Timeout | Both step back and a red seal reads "膠著". |
| Potion | The hero shows its drinking frame for one action, with no separate flask picture, and a green "+N HP" above the hero, or "+N SP" for mana, both when the potion restores both. |
| Pet carried, off the field | Nothing of the pet is shown: no picture, no name and no bar. |
| Pet enters | The shared pet silhouette appears behind the hero, its feet centred at x 44 and 6 above the ground line and drawn under the hero's sprite, which it is allowed to overlap, with the pet's name and the pet plate's bar showing `healthPoints` of `maxHealthPoints`. There is no entrance animation. |
| The pet's hit | The pet plays the existing pet-attack motion; the monster reacts and the damage numbers show as for the hero's hit. |
| The monster's hit on the pet | The pet plays the existing flash it used for a guard and stays in its place; the damage numbers of the strike float up at the pet's place with the same colours, sizes and "MISS" rules as over the hero, nothing shows over the hero, and the pet's bar drops to `targetHealthPointsAfter`. |
| The pet's skill | No plate on the stage (the battle log names the skill); HP it restores to itself shows as a green "+N HP" at the pet's place, in the style of the potion text. |
| Pet idle | The pet's picture is greyed, with the grey of a retired pet and without fading, until the next round begins; the same for a failed vigor roll and for a stun carried into the round. |
| An attack lost to a stun | The stunned attacker — the hero, the monster or the pet — does not play the attack motion and the 暈眩 plate shows at its own place for one action (0.5 seconds). |
| A monster's skill damage or damage over time on the pet | A skill event with `opponent` `Pet` and damage: the white true-damage number floats up at the pet's place and the pet's bar drops to `opponentHealthPointsAfter`. |
| Pet defeated | The pet turns grey and fades out with its name and bar (the existing retire animation), and nothing of the pet is shown for the rest of the fight. |
| The fight ends | A pet still on the field is removed with the fight; it is not shown between fights. |
| NPC | No monster; a paper plate with the NPC's name and no HP bar or level, and a speech bubble with its message when it has one. |
| Mission achieved | A red ribbon "任務達成" with the mission title for 3 seconds, under the same condition as the `monster-encounters` capability's mission-achieved plate. A liberation mission whose kill targets become full shows the same ribbon with the liberation's title under that same condition: a liberation that also asks for a delivery shows no ribbon, and the location bar's liberation hint is what tells the player once the items are there too. |

Before the first encounter is played, the stage SHALL show no monster and no name plate.

#### Scenario: A stunned attacker shows the 暈眩 plate at its own place

##### Example: where the plate shows

| Attack event | Plate | Attack motion |
| ------------ | ----- | ------------- |
| `attacker` `Player`, `stunned` true | 暈眩 at the hero's place | none |
| `attacker` `Monster`, `stunned` true | 暈眩 at the monster's place | none |
| `attacker` `Pet`, `stunned` true | 暈眩 at the pet's place | none |

#### Scenario: A mixed strike shows two numbers

- **WHEN** an attack event with parts physical 20 (hit) and magic 90 (critical) is played
- **THEN** a red "20" and below it a larger blue "90" with a burst appear above the monster, and no word accompanies them

#### Scenario: A missed physical part beside a resisted magic part

- **WHEN** an attack event with parts physical (missed) and magic 321 (resisted) is played
- **THEN** the first line reads "MISS", the second is a smaller greyish-blue "321" with motes scattering from the monster, the monster's HP bar drops by 321, and the log has the muted line "史萊姆抵抗了魔法，傷害減半。"

#### Scenario: The hero resists magic

- **WHEN** a monster's magic part of 58 marked as resisted is played
- **THEN** a smaller greyish-blue "58" appears above the hero and the log has the muted line "你抵抗了魔法，傷害減半。"

#### Scenario: Name plate shows the level

- **WHEN** an encounter with 史萊姆, `monsterLevel` 2 and 40 of 40 HP is played
- **THEN** the name plate shows "史萊姆", "Lv 2" and a full HP bar

#### Scenario: Each job and monster shows its own sprite

- **GIVEN** the manifest has `job-battle-sprites/job-7-female`, `job-battle-sprites/job-6-male`, `monster-battle-sprites/monster-1001` and `monster-battle-sprites/monster-1002`
- **WHEN** a female 術士 (`job-7`) meets `monster-1001` and later a male 戰士 (`job-6`) meets `monster-1002`
- **THEN** the first fight shows the sprites `job-7-female` and `monster-1001`, and the second shows `job-6-male` and `monster-1002`

#### Scenario: The pet does not move the hero

- **WHEN** a pet-enter event is played
- **THEN** the hero stays with its feet centred at x 104 and the pet silhouette is shown with its feet centred at x 44

#### Scenario: Defeat then rest

- **WHEN** the hero is defeated in 香茅綠地 and the following rest event with 15 waiting seconds is played
- **THEN** the stage shows no monster and a plate "倒下了" counting down from 15 with "休息後回到 香茅綠地"

#### Scenario: Paid and unpaid rests

- **WHEN** a rest that charged 120 money is played, and later a rest paid with experience is played
- **THEN** the first plate reads "旅館休息" with "付了 120 金錢" and the second reads "旅館休息" with "付不起，經驗減少"

#### Scenario: Pet HP bar

- **WHEN** a pet-enter event with 228 of 228 HP is played and then a monster's attack event with `target` `Pet`, damage 40 and `targetHealthPointsAfter` 188
- **THEN** the pet's bar starts full, "40" floats up at the pet's place and not above the hero, and the bar shows 188 of 228

#### Scenario: Before the pet enters

- **WHEN** an encounter with `petName` 小白 and `petOnField` false is played
- **THEN** no pet picture, name or bar is shown

#### Scenario: The pet enters

- **WHEN** a pet-enter event for 小白 with 228 of 228 HP is played
- **THEN** the shared pet silhouette, the name 小白 and a full bar are shown

#### Scenario: An idle round

- **WHEN** a pet-idle event is played and then the next round event
- **THEN** the pet is marked idle until the round event and is no longer marked idle after it

#### Scenario: The pet is defeated

- **WHEN** a pet-defeat event is played and then the next round event
- **THEN** the pet is marked retired by the defeat, and no pet picture, name or bar is shown from the next round on

#### Scenario: NPC without a message

- **WHEN** an NPC event named 探險者 with no message is played
- **THEN** the stage shows a plate "探險者" without an HP bar and no speech bubble

#### Scenario: Drops float one by one

- **WHEN** a reward with the drops 鐵礦石 and 毒蜂的針 is played
- **THEN** "鐵礦石" floats up first and "毒蜂的針" after it

### Requirement: Battle sprites on the stage

The stage SHALL draw the hero from the battle sprite sheet of the `job-battle-sprites` category with the key `<jobId>-male` or `<jobId>-female` by the character's sex (the key the portraits use), and the monster from the sheet of the `monster-battle-sprites` category with the encounter's `monsterId` as the key, both obtained only through the battle sprite lookup of the `content-assets` capability. A job or a monster without a sheet in the manifest, and a sheet that fails to load, SHALL be drawn with the generic sheet of its category; the name plate and the battle log SHALL keep the real name. A combatant SHALL NOT be drawn before its sheet has loaded.

Every sprite SHALL be drawn at half the size of its cell, showing one frame at a time, with the frame's horizontal centre on the combatant's standing x and the row at `anchorY` of the cell height on the ground line. The hero SHALL stand at x 104 of the 390-wide stage and the monster at x 304 unless "Large and hovering monsters keep clear of the edge and the name plate" moves it. The frames SHALL be numbered left to right, top to bottom: for a job 0 idle, 1 unused, 2 walking, 3 raised, 4 swing, 5 charging, 6 hit, 7 dodge, 8 down, 9 victory, 10 casting, 11 drinking; for a monster 0 idle, 1 lunge, 2 casting, 3 hit, 4 down.

#### Scenario: A job without a sheet shows the generic job sprite

- **GIVEN** the manifest has no `job-battle-sprites/job-13-male`
- **WHEN** a male 祈禱師 (`job-13`) is on the stage
- **THEN** the hero is drawn with the generic job sheet and its sheet data

#### Scenario: A monster without a sheet keeps its name

- **GIVEN** the manifest has no `monster-battle-sprites/monster-9`
- **WHEN** an encounter with `monster-9` named 飛兔 is played
- **THEN** the monster is drawn with the generic monster sheet and the name plate reads 飛兔

#### Scenario: A sheet that fails to load

- **GIVEN** the manifest has `monster-battle-sprites/monster-1001`
- **WHEN** its image fails to load
- **THEN** the monster is drawn with the generic monster sheet and the generic sheet's data

#### Scenario: Where a frame is drawn

##### Example: placement from the sheet data, ground line at y 294

| Sheet | Standing x | Drawn width × height | Left edge | Top edge |
| --- | --- | --- | --- | --- |
| cell 400×342, `anchorY` 0.9357 | 104 | 200×171 | 4 | 294 − 342 × 0.9357 × 0.5 = 134 (rounded) |
| cell 295×269, `anchorY` 0.9182 | 304 | 147.5×134.5 | 230.25 | 294 − 269 × 0.9182 × 0.5 = 170.5 (rounded to 0.5) |

- **WHEN** the idle frame of the sheet is placed for a combatant standing at that x
- **THEN** the frame's box is as in the table

### Requirement: Hero poses

The hero's frame and displacement SHALL be a function of the hero's current action and the time since that action began, computed without React, Pixi or the DOM. A strike SHALL land 225 milliseconds after its attack event. In a physical strike the hero SHALL dash forward from its standing place by the distance between the monster's standing x and the hero's standing x minus 92, and by 8 more on the second, fourth and every further even-numbered swing of the same strike. The hero SHALL show:

| Situation | Frames |
| --- | --- |
| Nothing happening | Idle frame (0). |
| Physical strike | Raised frame (3) from the attack event until the strike lands, moving toward the monster; swing frame (4) from the moment it lands; then the idle frame while returning to its standing place. |
| A further attack event by the hero while a physical strike is still playing | The same strike continues with one more swing landing 225 milliseconds after that event, showing the raised frame briefly before it, without a new wind-up from the standing place. |
| Cast | Casting frame (10) from the attack event until 90 milliseconds after the last strike of the cast lands, then the idle frame. |
| The hero's skill, cast as an action (not `lasting`, not `triggered`) | For one action (0.5 seconds): the casting frame (10) when the skill's `role` is `Attack` and the character's `dominantAttackKind` is `Magic`; the charging frame (5) otherwise. |
| A strike lands on the hero with at least one part hitting | Hit frame (6) for 340 milliseconds from the moment it lands. |
| A strike on the hero with no part hitting | Dodge frame (7) for 250 milliseconds, beginning 75 milliseconds before the moment the strike would land. |
| The hero is defeated | The hit frame of the strike that defeated it, then the down frame (8), kept until the next encounter or NPC; a rest after a defeat keeps the down frame. |
| The monster is defeated | Victory frame (9) from 550 milliseconds after the defeat event until 1300 milliseconds after it, then the idle frame. |
| Potion | Drinking frame (11) for one action. |
| Escape | Walking frame (2), mirrored to face left, while the hero runs off. |
| A rest without defeat | Idle frame. |

A newer action of the hero SHALL replace the one in progress.

#### Scenario: A single physical strike

- **WHEN** an attack event with `attacker` `Player` and one physical part is played at time 0
- **THEN** the hero shows the raised frame at 100 milliseconds, the swing frame at 225 milliseconds, and the idle frame at its standing place once the return has finished

#### Scenario: A three-hit strike

- **WHEN** attack events with `attacker` `Player` and physical parts are played at 0, 167 and 333 milliseconds
- **THEN** the swing frame is shown from 225, from 392 and from 558 milliseconds, the hero does not return to its standing place between them, and it returns after the third

#### Scenario: Frames for a skill cast

##### Example: the hero's skill events, not lasting and not triggered

| `role` | `dominantAttackKind` | Frame |
| --- | --- | --- |
| Support | Physical | charging (5) |
| Support | Magic | charging (5) |
| Attack | Physical | charging (5) |
| Attack | Magic | casting (10) |

- **WHEN** the skill event is played
- **THEN** the hero shows the frame of the table for 0.5 seconds and then the idle frame

#### Scenario: A lasting or triggered skill event changes no pose

- **WHEN** a skill event with `caster` `Player` and `lasting` true, or `triggered` true, is played
- **THEN** the hero's frame does not change

#### Scenario: Hit and dodge

##### Example: monster attack events played at time 0

| Parts | Hero frame | From | Until |
| --- | --- | --- | --- |
| physical, hit | hit (6) | 225 ms | 565 ms |
| physical, missed | dodge (7) | 150 ms | 400 ms |
| physical missed and magic hit | hit (6) | 225 ms | 565 ms |

- **WHEN** the event is played
- **THEN** the hero shows that frame during that time and the idle frame after it

#### Scenario: Victory

- **WHEN** a defeat event with `loser` `Monster` is played at time 0
- **THEN** the hero shows the victory frame from 550 milliseconds until 1300 milliseconds and the idle frame after that

#### Scenario: Defeat then rest

- **WHEN** the hero is defeated and the rest event with `defeated` true is played
- **THEN** the hero shows the down frame through the rest, and the idle frame when the next encounter is played

#### Scenario: How far the hero dashes

##### Example: the hero stands at x 104

| Monster's standing x | Dash on the 1st and 3rd swing | Dash on the 2nd swing |
| --- | --- | --- |
| 304 | 108 | 116 |
| 292 | 96 | 104 |
| 287 | 91 | 99 |

- **WHEN** a physical strike of three swings is played against a monster standing at that x
- **THEN** the hero is displaced to the right by that distance while each swing frame is shown

### Requirement: Monster poses

The monster's frame and displacement SHALL be a function of its current action and the time since that action began, computed without React, Pixi or the DOM. A monster's strike SHALL land 225 milliseconds after its attack event. The contact point of a lunge SHALL be 66 to the right of the hero's standing x, so a monster standing at x is displaced by 104 + 66 − x at the moment its strike lands. The monster SHALL show:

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

##### Example: the hero stands at x 104

| Monster's standing x | Displacement at the contact point |
| --- | --- |
| 304 | −134 |
| 292 | −122 |
| 287 | −117 |

- **WHEN** an attack event with `attacker` `Monster` and one physical part is played at time 0 for a monster standing at that x
- **THEN** at 225 milliseconds the monster's displacement is as in the table, before "Large and hovering monsters keep clear of the edge and the name plate" is applied

### Requirement: Skill names over the caster

When the hero casts a skill as an action (a skill event with `caster` `Player`, not `lasting` and not `triggered`), the stage SHALL show the skill's name in large text above the hero's head for one action (0.5 seconds) and SHALL NOT show the dark skill plate. When the monster casts a skill as an action (a skill event with `caster` `Monster`, not `lasting` and not `triggered`), the stage SHALL show the skill's name in the same way above the monster's head, and the monster's name plate SHALL stay visible. The hero's skill name SHALL be centred at x 110 (the hero's standing x + 6) and 150 above the ground line, whatever monster it faces. The monster's skill name SHALL be centred at the smaller of the monster's standing x and a limit set by the name's length — no limit for a name of up to three characters, 301 for four characters, 292 for five or more — so the text stays inside the right edge of the stage while it pops; its height above the ground line SHALL be the larger of 150 and (`hover` + `idleHeight`) × 0.5 + 22. A skill name SHALL be 30px, and 26px when it has five or more characters. A pet's skill, a lasting event and a triggered event SHALL show no name on the stage.

#### Scenario: Whose skills show a name

##### Example: skill events named 爆氣

| `caster` | `lasting` | `triggered` | Name on the stage |
| --- | --- | --- | --- |
| Player | false | false | 爆氣 above the hero |
| Monster | false | false | 爆氣 above the monster |
| Pet | false | false | none |
| Player | true | false | none |
| Monster | false | true | none |

- **WHEN** the skill event is played
- **THEN** the stage shows the name as in the table, for 0.5 seconds

#### Scenario: Where the skill names are centred

##### Example: names by length and the monster's standing x

| Caster | Name | Monster's standing x | Centre x |
| --- | --- | --- | --- |
| Monster | 爆氣 | 304 | 304 |
| Monster | 鬥氣解放 | 304 | 301 |
| Monster | 瘟疫的微笑 | 304 | 292 |
| Monster | 鬥氣解放 | 298 | 298 |
| Monster | 瘟疫的微笑 | 298 | 292 |
| Monster | 瘟疫的微笑 | 287 | 287 |
| Player | 鬥氣解放 | 304 | 110 |
| Player | 鬥氣解放 | 287 | 110 |

- **WHEN** the skill event is played against a monster standing at that x
- **THEN** the name is centred at that x

### Requirement: Large and hovering monsters keep clear of the edge and the name plate

The monster's sheet data SHALL give, for each frame, its right reach — the second number of that frame's pair in `frameReach`: how far the frame's artwork reaches to the right of the frame's horizontal centre, in frame pixels. The monster SHALL stand at x = the smaller of 304 and 386 − 0.5 × the larger of the right reach of its idle frame (0) and of its casting frame (2), without rounding; the frames of its other motions SHALL NOT move where it stands. Whenever a frame is drawn, its horizontal centre SHALL be the smaller of the monster's standing x plus the displacement of its current motion, and 386 − 0.5 × that frame's right reach × the horizontal stretch of the pose at that moment (1 when the pose is not stretched), so no frame passes x 386 of the 390-wide stage even while a pose squashes it wider; a frame too wide for the standing place is moved left only while it is shown. In a stand-off the monster SHALL step back to the right by the smaller of 12 and the room its idle frame has left before x 386 (386 − its standing x − 0.5 × the idle frame's right reach, never less than 0), so a monster already standing against the limit does not step back. The monster's shadow SHALL be centred at the smaller of the monster's standing x and 386 − 0.5 × the right reach of the frame being shown, and SHALL NOT follow the displacement of the motion itself. The points where the hero's dash and the monster's lunge meet SHALL be computed from where the monster stands.

The monster's name plate SHALL be 148 wide and 34 high, with its left edge 74 to the left of the monster's standing x and its top 22 above the ground line, the same for every monster whatever its height or hover, drawn over the monster's sprite so the space above the monster's head stays free for its skill name. The name plate SHALL follow the standing x only, not a frame moved left by the limit above.

#### Scenario: Where a monster stands, where its plate sits and where its skill name goes

##### Example: sheet data to placement

| Right reach of frames 0 to 4 (idle, lunge, casting, hit, down) | `hover` | `idleHeight` | Standing x | Plate left edge | Plate top above the ground line | Monster skill name centre above the ground line |
| --- | --- | --- | --- | --- | --- | --- |
| 78, 110, 82, 102, 110 | none | 200 | 304 | 230 | 22 | 150 |
| 156, 192, 188, 110, 262 | none | 316 | 292 | 218 | 22 | 180 |
| 198, 250, 194, 232, 196 | none | 320 | 287 | 213 | 22 | 182 |
| 132, 138, 136, 146, 246 | none | 302 | 304 | 230 | 22 | 173 |
| 120, 120, 120, 120, 120 | 90 | 160 | 304 | 230 | 22 | 150 |
| 166, 232, 176, 174, 190 | 40 | 324 | 298 | 224 | 22 | 204 |

- **WHEN** an encounter with a monster whose sheet has that data is played and the monster casts a skill
- **THEN** the monster stands at that x, its name plate is placed as in the table, and its skill name is at that height

#### Scenario: A frame too wide for the standing place moves left only while it is shown

##### Example: frame centres

| Right reach of frames 0 to 4 (idle, lunge, casting, hit, down) | Standing x | Frame | Displacement of the motion | Frame centre x | Shadow centre x |
| --- | --- | --- | --- | --- | --- |
| 78, 110, 82, 102, 110 | 304 | down (4) | 0 | 304 | 304 |
| 156, 192, 188, 110, 262 | 292 | down (4) | 0 | 255 | 255 |
| 132, 138, 136, 146, 246 | 304 | down (4) | 0 | 263 | 263 |
| 198, 250, 194, 232, 196 | 287 | hit (3) | 0 | 270 | 270 |
| 198, 250, 194, 232, 196 | 287 | hit (3) | 12 | 270 | 270 |
| 198, 250, 194, 232, 196 | 287 | lunge (1) | −117 | 170 | 261 |
| 198, 250, 194, 232, 196 | 287 | lunge (1) | 0 | 261 | 261 |
| 198, 250, 194, 232, 196 | 287 | idle (0), hopping back | 22 | 287 | 287 |
| 78, 110, 82, 102, 110 | 304 | idle (0), hopping back | 22 | 326 | 304 |

- **WHEN** the monster shows that frame with that displacement
- **THEN** the frame's horizontal centre is drawn at that x, the shadow is centred at that x, and the name plate stays at the standing x − 74

#### Scenario: Skill name size by length

##### Example: names

| Name | Size |
| --- | --- |
| 爆氣 | 30px |
| 鬥氣解放 | 30px |
| 瘟疫的微笑 | 26px |

- **WHEN** the skill's name is shown over its caster
- **THEN** the text has that size

#### Scenario: A stretched pose and a stand-off stay inside the stage

##### Example: idle right reach, standing x, and the room left

| Idle frame right reach | Standing x | Lunge frame right reach | Stretch | Latest frame centre while crouching at the standing place | Step back in a stand-off |
| --- | --- | --- | --- | --- | --- |
| 100 | 304 | 100 | 1.16 | 304 | 12 |
| 150 | 304 | 150 | 1.16 | 299 | 7 |
| 198.5 | 286.75 | 250 | 1.16 | 241 | 0 |

- **WHEN** the monster crouches before a lunge with that stretch, or the battle ends in a stand-off
- **THEN** the frame's centre is at most the value in the table, and the monster steps back by the value in the table
