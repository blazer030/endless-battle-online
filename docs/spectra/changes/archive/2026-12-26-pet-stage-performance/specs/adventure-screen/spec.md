## ADDED Requirements

### Requirement: The pet is drawn with its monster's battle sprite

On the stage the pet SHALL be drawn with the battle sprite of its monster (`monster-battle-sprites/<petMonsterId>`), mirrored to face right, and with the generic monster sprite, mirrored, when that sprite is missing or fails to load. The shared pet silhouette SHALL NOT be used on the stage. With w = 0.5 × (the idle frame's left reach + its right reach) and h = 0.5 × `idleHeight`, the pet's scale SHALL be k = 0.5 × the smallest of 0.72, 78 ÷ w and 84 ÷ h, and all five frames SHALL be drawn at k times the size of the artwork. The pet's standing x SHALL be the larger of 44 and 4 + k × the idle frame's right reach, so the mirrored idle frame keeps 4 clear of the left edge, and its feet SHALL be 6 above the ground line. A pet whose sheet data has `hover` SHALL be drawn `hover` × k higher, except while it is idle for the round and in its down frame, when it is on the ground. The pet SHALL be drawn under the hero's sprite, which it is allowed to overlap, and over the hero while it is out in front: from 125 to 425 milliseconds of its own strike, from 60 milliseconds of a guard until it is halfway back, and during its fall. The hero's standing x SHALL NOT change for a pet.

#### Scenario: A small pet and a large pet

##### Example: scale and standing x

| Idle left reach, right reach | `idleHeight` | w | h | k | Standing x |
| --- | --- | --- | --- | --- | --- |
| 60, 70 | 160 | 65 | 80 | 0.36 | 44 |
| 150, 170 | 300 | 160 | 150 | 0.24375 | 45.4375 |
| 90, 260 | 200 | 175 | 100 | 0.222857… (0.5 × 78 ÷ 175) | 61.94… |

- **WHEN** a pet whose monster has the sheet data of a row enters
- **THEN** every frame of the pet is drawn at k times the artwork and its feet are centred at the standing x of that row

#### Scenario: A monster without its own sprite

- **GIVEN** the manifest has no `monster-battle-sprites` entry for the pet's monster
- **WHEN** the pet enters
- **THEN** the pet is drawn with the generic monster sprite, mirrored, scaled and placed by the same rule

#### Scenario: A hovering pet

- **GIVEN** a pet whose sheet data has `hover` 90 and whose k is 0.36
- **WHEN** it stands on the field, and later is idle for a round
- **THEN** it is drawn 32.4 above its feet line while standing and on the ground while idle

### Requirement: The pet's bar and the empty slot

A pet on the field SHALL have an HP bar and no name on the stage: a frame 44 wide and 10 high holding a bar 40 wide and 6 high, centred on the pet's standing x with its top edge 1 below the ground line. The bar SHALL stay at the standing x while the pet jumps away from it. Its fill SHALL use one colour above 50% of the maximum, a second colour above 25% and a third at 25% or below; the three colours SHALL be CSS variables of `theme.css`. The bar SHALL be removed at once when the pet leaves at the end of a fight and SHALL fade with the pet when it falls. While a fight carries a pet that has not entered in that fight, the stage SHALL show an empty slot at the pet's standing place: a dashed ellipse 48 wide and 13 high centred on the standing x, 2 below the ground line. The slot SHALL NOT be shown after the pet has fallen in that fight, and SHALL NOT be shown between fights.

#### Scenario: Bar colour by share

##### Example: a pet with 228 maximum HP

| HP | Colour |
| --- | --- |
| 228 | first |
| 115 | first |
| 114 | second |
| 58 | second |
| 57 | third |
| 1 | third |

- **WHEN** the pet's bar shows the HP of a row
- **THEN** its fill has the colour of that row

#### Scenario: When the slot is shown

- **WHEN** an encounter with `petName` 小白 and `petOnField` false is played, then a pet-enter event, then a pet-defeat event, and later the fight ends
- **THEN** the slot is shown from the encounter until the pet enters, is not shown while the pet is on the field or after it fell, and is not shown between fights

#### Scenario: A fight without a pet

- **WHEN** an encounter with no `petName` is played
- **THEN** neither a slot nor a bar is shown

### Requirement: Pet poses

The pet's frame, displacement, scale change and visibility SHALL be a function of its current action and the time since that action began, computed without React, Pixi or the DOM. Times are milliseconds from the event that starts the action unless a row says otherwise; a strike on or by the pet lands at 225. The pet SHALL show:

| Situation | Motion |
| --- | --- |
| Standing | Idle frame (0), breathing. |
| Entrance (a pet-enter event that does not follow a `PetRevived` skill event) | Idle frame falling onto the standing place from 140 above it, landing at 225 and settled by 500. |
| Strike (an attack by the pet with a part that is not magic) | Crouching in place until 125; lunge frame (1) jumping to the monster's standing x − 78, there at 225 when the strike lands, held until 300; idle frame jumping back, home by 500. |
| Cast (an attack by the pet whose parts are all magic) | Casting frame (2) in place for one action; the strike lands at 225. |
| Guard (an attack that is not `stunned` whose `target` is `Pet`, or a monster's skill event with `opponent` `Pet`, damage, and neither `lasting` nor `triggered`) | Jumping to the guard place, there by 150, held until 310, back at the standing place by 500. When at least one part hits, the hit frame (3) with a white flash for 320 milliseconds from 225. |
| A `lasting` skill event with damage on the pet | The pet does not jump to the guard place: it stays where it is — at its standing place, or on the way back from a guard or a strike still in progress, which goes on — and shows the hit frame for 320 milliseconds from the event. |
| A `triggered` skill event with damage on the pet (damage reflected from the pet's own strike) | The pet does not jump to the guard place: the motion in progress goes on. The damage lands when the pet's strike lands, 225 after the event: the hit frame shows for 320 milliseconds from then and the number floats up, white, over where the pet is, whether or not the event is marked `trueDamage`. |
| Idle for the round (a pet-idle event) | Idle frame flattened and greyed, on the ground, until the next round event. |
| Fall (a pet-defeat event) | The hits left in the action that brought the pet to 0 HP land on it first, as guards with its bar at 0 (capability `battle-turn-flow`, requirement "An action is thrown in full at the target it began with"), and the pet-defeat event follows the last of them. From the moment the damage of the event before the pet-defeat event lands (225 after an attack event or a `triggered` skill event, at once for a `lasting` event): the hit frame, the down frame (4) from 150, fading from 330, gone by 600. The pet falls where it is and does not jump back. |

An attack by the pet that begins while its strike is still on its way to the monster or held there SHALL continue that strike instead of starting it again: the pet stays in front of the monster for the further hit, which lands 225 after its own event, and jumps back after the last one. A guard that begins while the pet is still on its way to the guard place or held there SHALL continue it: the pet stays for the further strike, which lands 225 after its own event, and returns after the last one. A guard that begins while the pet is already on its way back SHALL start again from where the pet is. A `stunned` attack whose `target` is `Pet` SHALL NOT move the pet. A newer action of the pet SHALL otherwise replace the one in progress. A round event SHALL NOT cut a fall, a return or a leave short: each plays for its own time.

#### Scenario: An entrance

- **WHEN** a pet-enter event is played and the next event is a round event
- **THEN** the pet is 140 above its standing place at 0, on it at 225 and standing in its idle frame at 500

#### Scenario: A strike and a cast

##### Example: the monster stands at x 292

| The pet's attack | At 225 | At 500 |
| --- | --- | --- |
| one physical part | lunge frame at x 214 | idle frame at the standing place |
| one physical and one magic part | lunge frame at x 214 | idle frame at the standing place |
| one magic part | casting frame at the standing place | idle frame at the standing place |

- **WHEN** the pet's attack of a row is played
- **THEN** the pet is where the row says at those times

#### Scenario: A guard, hit and missed

- **WHEN** the monster's attack with `target` `Pet` is played, once with a part that hits and once with no part hitting
- **THEN** both times the pet is at x 164 from 150 to 310 and back at its standing place at 500; it shows the hit frame from 225 to 545 the first time and no hit frame the second

#### Scenario: Two strikes in a row on the pet

- **WHEN** a second attack with `target` `Pet` is played 250 milliseconds after the first
- **THEN** the pet is still at x 164 when the second lands, 225 after its own event, and returns to its standing place after it

#### Scenario: Damage over time on the pet

- **WHEN** a `lasting` skill event with `opponent` `Pet` and damage 12 is played
- **THEN** the pet stays at its standing place, shows the hit frame for 320 milliseconds, and "12" floats up over the standing place

#### Scenario: A stunned monster does not draw the pet out

- **WHEN** the monster's attack with `stunned` true and `target` `Pet` is played
- **THEN** the pet stays at its standing place in its idle frame

#### Scenario: Reflected damage during the pet's strike

- **GIVEN** the monster stands at x 292
- **WHEN** the pet's physical attack is played and, with the same `atSeconds`, a `triggered` skill event with `opponent` `Pet` and damage 15
- **THEN** the pet goes on to x 214 as in its strike, shows the hit frame for 320 milliseconds from 225 after the events, and a white "15" floats up over the pet at x 214 and not over the guard place

#### Scenario: Reflected damage brings the pet down

- **GIVEN** the monster stands at x 292
- **WHEN** the pet's physical attack, a `triggered` skill event with `opponent` `Pet` that brings it to 0 and a pet-defeat event are played with the same `atSeconds`
- **THEN** the pet reaches x 214 at 225, falls there, and is gone 825 after the events

#### Scenario: Two hits in a row by the pet

- **GIVEN** the monster stands at x 292
- **WHEN** a second physical attack by the pet is played 250 milliseconds after the first
- **THEN** the pet is still at x 214 when the second lands, 225 after its own event, and is back at its standing place 500 after the second event

#### Scenario: A round begins during the fall

- **WHEN** a round event is played 250 milliseconds after the pet-defeat event of "A fall in front of the hero"
- **THEN** the pet still shows its down frame and is gone 825 after the attack event, as without the round event

#### Scenario: A pet at 0 HP takes the rest of the attack

- **WHEN** three attacks with `target` `Pet` are played 167 milliseconds apart, the first with `targetHealthPointsAfter` 0, followed by the pet-defeat event at the third's `atSeconds`
- **THEN** the pet stays at x 164 through all three with its bar at 0, shows its down frame from 375 after the third attack event and is gone 825 after it, and no number floats over the hero

#### Scenario: A fall in front of the hero

- **WHEN** the monster's attack with `target` `Pet` and `targetHealthPointsAfter` 0 is played, followed by the pet-defeat event
- **THEN** the pet stays at x 164, shows the down frame from 375 after the attack event and is gone 825 after it

### Requirement: A returned pet rises in a pillar of light

When a pet-enter event comes right after a skill event whose `triggerKind` is `PetRevived`, the pet SHALL NOT fall in from above. Its fall SHALL be shortened to 450 milliseconds (down frame from 112, fading from 248, gone by 405 after the damage landed), and a pillar of light SHALL rise at the pet's standing place 300 milliseconds after the damage landed when the pet fell away from its standing place (at the guard place, or out at the monster during its own strike), and 405 milliseconds after it when the pet fell at its standing place. The pet SHALL grow from nothing inside the pillar from 150 milliseconds after the pillar began, be full size at 375 and standing at 500, with the HP of the pet-enter event on its bar. The hero and the monster SHALL go on with their own actions meanwhile. When an action of the pet or on the pet begins before this is over, the rest SHALL be dropped and the pet SHALL be standing at its place at once.

#### Scenario: A return after a fall at the guard place

- **WHEN** an attack with `target` `Pet` that brings it to 0, a pet-defeat event, a skill event with `triggerKind` `PetRevived` and a pet-enter event with 57 of 228 HP are played with the same `atSeconds`
- **THEN** the pillar begins 525 milliseconds after the attack event at the pet's standing place, the pet is full size 900 after it and standing 1025 after it, and the bar shows 57 of 228

#### Scenario: A return after damage over time

- **WHEN** a `lasting` skill event brings the pet to 0 and the same three events follow
- **THEN** the pillar begins 405 milliseconds after that event

#### Scenario: The next action comes first

- **WHEN** the monster's attack with `target` `Pet` is played 700 milliseconds after the attack that made the pet fall and return
- **THEN** the pillar is gone and the pet guards from its standing place as usual

### Requirement: The pet leaves when the fight ends

A pet on the field when the fight ends SHALL leave to the left and SHALL NOT march with the hero. After a defeat event with `loser` `Monster` the pet SHALL hop in place from 600 milliseconds after the event, turn left and be off the stage and gone 1300 milliseconds after the event, when the march begins. On an escape or a timeout event the pet SHALL play the same 700 milliseconds at once. When the hero is defeated the pet SHALL fade out where it stands over 600 milliseconds, beginning 300 milliseconds after the defeating strike lands. The pet's bar SHALL be removed when it starts to leave.

#### Scenario: After a win

- **WHEN** a defeat event with `loser` `Monster` is played with the pet on the field
- **THEN** the pet stands until 600 milliseconds, is moving left after that and is not shown from 1300 milliseconds on, and its bar is gone from 600 milliseconds

#### Scenario: An escape

- **WHEN** an escape event is played with the pet on the field
- **THEN** the pet starts to leave at once and is not shown 700 milliseconds later

## MODIFIED Requirements

### Requirement: Battle presentation

The stage SHALL show the layered background of the current place (see "The stage background is three layers that scroll with the march"), the hero's battle sprite on the left facing right and the monster's battle sprite on the right facing left (see "Battle sprites on the stage"), with a name plate at the monster's feet, drawn over its sprite, showing its name, "Lv" with `monsterLevel`, and an HP bar. The stage SHALL present each played event as follows:

| Event | Presentation |
| --- | --- |
| The hero's hit | The hero plays the strike or the cast chosen by "Which frames a strike plays". The monster's HP bar drops when the event is played; when the strike lands, the monster plays the reaction of "Monster poses" and one damage number per part of the strike floats up above it, stacked in the order physical, magic, each line slightly later than the one above. |
| The monster's hit | The monster plays the lunge or the cast chosen by "Which frames a strike plays"; when the strike lands, the hero plays the reaction of "Hero poses" and the damage number of the monster's part floats up above the hero. |
| Damage colours | A physical number is red, a magic number blue, and true damage (damage over time and direct HP loss from skills) white on a line of its own. Reflected damage (a skill event with `triggerKind` `Reflected` and damage) SHALL show as a white number over the combatant it falls on — the hero, the pet or the monster — whether or not the event is marked `trueDamage`. Damage numbers floating over a combatant are written without thousands separators (`1234`, not `1,234`). No word is attached to a number. |
| A critical part | Its number is larger, snaps in with a recoil, and a burst of rays in the part's colour flashes behind it. |
| A magic part reduced by magic resistance | Its number is smaller and greyish blue without the outer glow, and pale blue motes scatter from the target and fade. A critical part that is also resisted keeps a smaller burst together with denser motes. |
| A physical part that misses | Its line reads "MISS" in a lighter red, smaller than a damage number, drifting up and aside without a burst. When no part of the strike hits, the target plays no hit reaction: the hero dodges and the monster hops back, as the pose requirements say. Magic parts never show "MISS". |
| The hero's skill | The skill's name above the hero's head as "Skill names over the caster" says, the pose of "Hero poses", and the seal glow of the skill rail. |
| Reward with drops | The monster plays its defeat and each dropped item's name floats up from where it stood, one after another; a dropped region egg is shown the same way as any other drop. |
| Level up | "升級！" above the hero, centred at x 76 (the hero's standing x − 28), and the level in the status box glows; the HP and SP bars are full. |
| The hero is defeated, then rests | The monster finishes the action that was being shown when the defeat is played (the 500 milliseconds of its strike) and is then gone; the hero shows its down frame until the bed takes its place (see "A resting hero is shown as a bed"); a plate reads "倒下了" with a countdown of the rest's waiting seconds and "休息後回到 " followed by the sub place name (the place name when there is none). |
| A rest without defeat | The bed takes the hero's place (see "A resting hero is shown as a bed"). A plate reads "旅館休息" with a countdown of the rest's waiting seconds, and "付了 N 金錢" when the rest charged money or "付不起，經驗減少" when it was paid with experience. |
| Escape | The hero turns, showing its walking frame mirrored to face left, and runs off the left edge; the view then follows it and the hero comes back, as "The view follows an escaping hero" says. |
| Timeout | Both step back and a red seal reads "膠著" for 1400 milliseconds; then the monster fades out over 400 milliseconds, drifting left with the ground as the march starts (its plate and shadow with it), and the hero marches on, as "Marching between fights" says. A rest played while the seal is still shown does not cut it short: the seal stays for its 1400 milliseconds and the monster fades out as usual, and only then does the bed take the hero's place, without a march. |
| Potion | The hero shows its drinking frame for one action, with no separate flask picture, and a green "+N HP" above the hero, or "+N SP" for mana, both when the potion restores both. |
| Pet carried, off the field | No picture and no bar of the pet; only the empty slot of "The pet's bar and the empty slot". |
| Pet enters | The pet's sprite (see "The pet is drawn with its monster's battle sprite") drops in as "Pet poses" says, and the pet's bar shows `healthPoints` of `maxHealthPoints`. The pet's name is not shown on the stage. |
| The pet's hit | The pet plays the strike or the cast of "Pet poses"; the monster reacts and the damage numbers show as for the hero's hit. |
| The monster's hit on the pet | The pet jumps in front of the hero to take it, as "Pet poses" says; the damage numbers of the strike float up over the guard place (centred at x 164) with the same colours, sizes and "MISS" rules as over the hero, nothing shows over the hero, and the pet's bar drops to `targetHealthPointsAfter`. |
| The pet's skill | No plate on the stage (the battle log names the skill); HP it restores to itself shows as a green "+N HP" at the pet's place, in the style of the potion text. |
| Pet idle | The pet lies flattened and greyed on the ground, as "Pet poses" says, until the next round begins; the same for a failed vigor roll and for a stun carried into the round. |
| An attack lost to a stun | The stunned attacker — the hero, the monster or the pet — does not play the attack motion and the 暈眩 plate shows at its own place for one action (0.5 seconds). |
| A monster's skill damage or damage over time on the pet | A skill event with `opponent` `Pet` and damage: the pet's bar drops to `opponentHealthPointsAfter` and the white true-damage number floats up, over the guard place when the pet jumps out for it and over where the pet is for a `lasting` event, as "Pet poses" says. |
| Pet defeated | The pet plays the fall of "Pet poses" and its bar fades with it; nothing of the pet, the empty slot included, is shown for the rest of the fight unless it returns. |
| The fight ends | A pet still on the field leaves as "The pet leaves when the fight ends" says; it is not shown between fights. |
| Between fights | No plate counts down to the next fight; the hero marches, as "Marching between fights" says. |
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
- **THEN** the hero stays with its feet centred at x 104 and the pet's sprite lands at the pet's standing place behind it

#### Scenario: Defeat then rest

- **WHEN** the hero is defeated in 香茅綠地 and the following rest event with 15 waiting seconds is played
- **THEN** the stage shows no monster and a plate "倒下了" counting down from 15 with "休息後回到 香茅綠地", and the bed takes the hero's place 1825 milliseconds after the defeat event

#### Scenario: Paid and unpaid rests

- **WHEN** a rest that charged 120 money is played, and later a rest paid with experience is played
- **THEN** the first plate reads "旅館休息" with "付了 120 金錢" and the second reads "旅館休息" with "付不起，經驗減少"

#### Scenario: Pet HP bar

- **WHEN** a pet-enter event with 228 of 228 HP is played and then a monster's attack event with `target` `Pet`, damage 40 and `targetHealthPointsAfter` 188
- **THEN** the pet's bar starts full, "40" floats up over the guard place and not above the hero, and the bar shows 188 of 228

#### Scenario: Before the pet enters

- **WHEN** an encounter with `petName` 小白 and `petOnField` false is played
- **THEN** no pet picture or bar is shown, and the empty slot is shown at the pet's standing place

#### Scenario: The pet enters

- **WHEN** a pet-enter event for 小白 with 228 of 228 HP is played
- **THEN** the mirrored battle sprite of the pet's monster and a full bar are shown, and the name 小白 is not written on the stage

#### Scenario: An idle round

- **WHEN** a pet-idle event is played and then the next round event
- **THEN** the pet is marked idle until the round event and is no longer marked idle after it

#### Scenario: The pet is defeated

- **WHEN** a pet-defeat event is played and then the next round event
- **THEN** the pet is marked retired by the defeat, and once its fall has played no pet picture, bar or empty slot is shown, in that round and the rounds after it

#### Scenario: NPC without a message

- **WHEN** an NPC event named 探險者 with no message is played
- **THEN** the stage shows a plate "探險者" without an HP bar and no speech bubble

#### Scenario: Drops float one by one

- **WHEN** a reward with the drops 鐵礦石 and 毒蜂的針 is played
- **THEN** "鐵礦石" floats up first and "毒蜂的針" after it

### Requirement: Which frames a strike plays

For an attack event that is not `stunned`, the stage SHALL choose the attacker's motion from the event's `parts`. For the hero: when every part's `kind` is `Physical` the hero SHALL play the physical strike (raised frame, then swing frame); when every part's `kind` is `Magic` the hero SHALL play the cast (casting frame); when the parts have both kinds the hero SHALL play the physical strike if the character's `dominantAttackKind` is `Physical` and the cast if it is `Magic`. For the monster: when every part's `kind` is `Magic` the monster SHALL play the cast (casting frame, in place); otherwise it SHALL play the lunge. A `stunned` attack event SHALL play no motion. For the pet: when every part's `kind` is `Magic` the pet SHALL play the cast (casting frame, in place); otherwise it SHALL play the strike of "Pet poses".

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
| none, `stunned` true | none |

- **WHEN** an attack event with `attacker` `Monster` and those parts is played
- **THEN** the monster's motion is as in the table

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

A monster with `hover` in its sheet data SHALL be drawn `hover` × 0.5 above the ground line in every frame except the down frame, which SHALL be drawn on the ground line. A newer action of the monster SHALL replace the one in progress, except that an attack event played while a lunge is still on its way to or at the hero SHALL continue that lunge instead of starting it again: the monster stays at the contact point for the further strike, which lands 225 milliseconds after its own event, and returns to its standing place after the last one. A lunge at the pet (an attack event whose `target` is `Pet`) SHALL follow the same times with its own contact point: the lunge frame's horizontal centre stops at 144 + 0.5 × the lunge frame's left reach, kept between 204 and 304. The pet's strike on the monster SHALL land 225 milliseconds after its attack event, like the hero's.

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

### Requirement: The stage and the log show a pet restored or returned by a skill

A skill event with `caster` `Pet`, `triggered` true and `heal` above 0 that reports a restore by the player's skill SHALL be written in the log as `<pet>回復了 <heal> 點 HP。`, SHALL raise the pet's HP on the stage by `heal`, up to its maximum, and SHALL be shown the way a heal of the pet is shown; no skill-use presentation SHALL be played for it. When a pet-enter event follows a pet-defeat event of the same fight, the stage state SHALL show the pet on the field with the HP of the pet-enter event and SHALL NOT keep it marked as fallen, in the round of the return and in the rounds after it. A heal of the pet SHALL be shown at the pet's standing place; a pet that returns SHALL be shown as "A returned pet rises in a pillar of light" says.

#### Scenario: The pet's heal by 呼喚

- **GIVEN** 小白 on the stage at 400 of 1000 HP
- **WHEN** a skill event with `caster` `Pet`, skill name 呼喚, `triggered` true and `heal` 150 is played
- **THEN** the log line is 小白回復了 150 點 HP。 and the stage shows 小白 at 550 HP

#### Scenario: The pet is back on the field

- **GIVEN** a stage on which 小白 is on the field
- **WHEN** a pet-defeat event and then a pet-enter event with `healthPoints` 300 and `maxHealthPoints` 1000 are applied, and then the next round event
- **THEN** after the pet-enter event and after the round event the stage state has the pet on the field, not fallen, at 300 of 1000 HP
