## MODIFIED Requirements

### Requirement: Battle presentation

The stage SHALL show the layered background of the current place (see "The stage background is three layers that scroll with the march"), the hero's battle sprite on the left facing right and the monster's battle sprite on the right facing left (see "Battle sprites on the stage"), with a name plate at the monster's feet, drawn over its sprite, showing its name, "Lv" with `monsterLevel`, and an HP bar. The stage SHALL present each played event as follows:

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
| The hero is defeated, then rests | The monster finishes the action that was being shown when the defeat is played (the 500 milliseconds of its strike) and is then gone; the hero shows its down frame until the bed takes its place (see "A resting hero is shown as a bed"); a plate reads "倒下了" with a countdown of the rest's waiting seconds and "休息後回到 " followed by the sub place name (the place name when there is none). |
| A rest without defeat | The bed takes the hero's place (see "A resting hero is shown as a bed"). A plate reads "旅館休息" with a countdown of the rest's waiting seconds, and "付了 N 金錢" when the rest charged money or "付不起，經驗減少" when it was paid with experience. |
| Escape | The hero turns, showing its walking frame mirrored to face left, and runs off the left edge; the view then follows it and the hero comes back, as "The view follows an escaping hero" says. |
| Timeout | Both step back and a red seal reads "膠著" for 1400 milliseconds; then the monster fades out over 400 milliseconds, drifting left with the ground as the march starts (its plate and shadow with it), and the hero marches on, as "Marching between fights" says. A rest played while the seal is still shown does not cut it short: the seal stays for its 1400 milliseconds and the monster fades out as usual, and only then does the bed take the hero's place, without a march. |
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
| The fight ends | A pet still on the field is removed with the fight, once the action being shown when the fight ends is over (500 milliseconds after that action began, at once when none is being shown); it is not shown between fights. |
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
- **THEN** the hero stays with its feet centred at x 104 and the pet silhouette is shown with its feet centred at x 44

#### Scenario: Defeat then rest

- **WHEN** the hero is defeated in 香茅綠地 and the following rest event with 15 waiting seconds is played
- **THEN** the stage shows no monster and a plate "倒下了" counting down from 15 with "休息後回到 香茅綠地", and the bed takes the hero's place 1825 milliseconds after the defeat event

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

### Requirement: Hero poses

The hero's frame and displacement SHALL be a function of the hero's current action and the time since that action began, computed without React, Pixi or the DOM. A strike SHALL land 225 milliseconds after its attack event. In a physical strike the hero SHALL dash forward from its standing place by the distance between the monster's standing x and the hero's standing x minus 92, and by 8 more on the second, fourth and every further even-numbered swing of the same strike. The hero SHALL show:

| Situation | Frames |
| --- | --- |
| Nothing happening, standing still | Idle frame (0). |
| Marching (the march speed is not 0) | Walking frame (2), facing right, with the bob and lean of "Marching between fights". |
| Physical strike | Raised frame (3) from the attack event until the strike lands, moving toward the monster; swing frame (4) from the moment it lands; then the idle frame while returning to its standing place. |
| A further attack event by the hero while a physical strike is still playing | The same strike continues with one more swing landing 225 milliseconds after that event, showing the raised frame briefly before it, without a new wind-up from the standing place. |
| Cast | Casting frame (10) from the attack event until 90 milliseconds after the last strike of the cast lands, then the idle frame. |
| The hero's skill, cast as an action (not `lasting`, not `triggered`) | For one action (0.5 seconds): the casting frame (10) when the skill's `role` is `Attack` and the character's `dominantAttackKind` is `Magic`; the charging frame (5) otherwise. |
| A strike lands on the hero with at least one part hitting | Hit frame (6) for 340 milliseconds from the moment it lands. |
| A strike on the hero with no part hitting | Dodge frame (7) for 250 milliseconds, beginning 75 milliseconds before the moment the strike would land. |
| The hero is defeated | The hit frame of the strike that defeated it, then the down frame (8), kept until the next encounter or NPC, or until the bed takes the hero's place when a rest follows (see "A resting hero is shown as a bed"). |
| The monster is defeated | Victory frame (9) from 550 milliseconds after the defeat event until 1300 milliseconds after it, then the idle frame. |
| Potion | Drinking frame (11) for one action. |
| Escape | The frames of "The view follows an escaping hero": idle mirrored to face left while turning, walking (2) mirrored while it runs off and while it comes back, idle mirrored on arrival, then idle facing right. |
| A rest without defeat | No frame of the hero: the bed takes its place (see "A resting hero is shown as a bed"). |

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
- **THEN** the hero shows the down frame until the bed takes its place, and the idle frame when the next encounter is played

#### Scenario: How far the hero dashes

##### Example: the hero stands at x 104

| Monster's standing x | Dash on the 1st and 3rd swing | Dash on the 2nd swing |
| --- | --- | --- |
| 304 | 108 | 116 |
| 292 | 96 | 104 |
| 287 | 91 | 99 |

- **WHEN** a physical strike of three swings is played against a monster standing at that x
- **THEN** the hero is displaced to the right by that distance while each swing frame is shown

### Requirement: The hero's shadow leaves with an escaping hero

When an escape is played the hero's shadow SHALL disappear together with the hero, and SHALL be shown again at the hero's standing place once the hero has come back from the left edge, 2300 milliseconds after the escape event; an encounter or NPC encounter played before that SHALL bring it back at once. A rest played before that SHALL NOT bring it back early: the shadow comes back at 2300 milliseconds with the hero and leaves again when the bed takes the hero's place. While the bed is shown the hero's shadow SHALL NOT be shown. The monster's shadow stays with the monster.

#### Scenario: Escape

- **WHEN** an escape is played
- **THEN** the hero's shadow is marked as escaping together with the hero

#### Scenario: The shadow is back when the hero has returned

- **WHEN** an escape event is played at time 0 and nothing else is played
- **THEN** the hero's shadow is not shown at 1500 milliseconds and is shown at the hero's standing place at 2300 milliseconds

#### Scenario: The next encounter brings the shadow back

- **WHEN** an encounter is played after an escape
- **THEN** the hero's shadow is no longer marked as escaping

## ADDED Requirements

### Requirement: Marching between fights

Between fights the hero SHALL march in place while the background scrolls. The march speed and the distance marched SHALL be a function of the events played on the stage and of the time since each was played, computed without React, Pixi or the DOM; the distance is the integral of the speed over time and SHALL be kept across fights, starting again from 0 only when the stage is cleared: by a move, or by a battle restarted at the same place (for example after the star level is changed). Full speed is 64 stage pixels per second. The speed SHALL be:

| Situation | Speed |
| --- | --- |
| Nothing has been played on this stage yet and no rest is shown (the screen was just entered, or the player just moved) | Full speed at once. |
| An encounter or an NPC encounter is played | Falls linearly from the speed at that moment to 0 over 500 milliseconds. |
| A defeat event with `loser` `Monster` | 0 until 1300 milliseconds after the event (the victory pose), then rises linearly to full speed over 500 milliseconds and stays there. |
| A timeout event | 0 until 1400 milliseconds after the event, then rises linearly to full speed over 500 milliseconds and stays there; the monster fades out over 400 milliseconds from 1400 milliseconds, and each side's step back is undone over those 500 milliseconds. |
| An escape event | As "The view follows an escaping hero" says. |
| A rest is played, or a rest is shown on a stage that resumed into it | 0 from that moment, and 0 after the rest until the next encounter or NPC encounter; a start that had not begun yet is cancelled. A rest played while an escape is still being shown does not cut the escape short: the speed follows the escape's timeline to 0 at 2300 milliseconds and stays 0 from then on. |
| A defeat event with `loser` `Player` | 0. |

The march SHALL NOT end when an interval's seconds run out: the hero keeps marching at full speed until the next encounter, NPC encounter or rest is played, however long that takes to arrive. While the speed is not 0 the hero SHALL show its walking frame; it SHALL bob by at most 4 pixels and lean by at most 0.08 radians, and its height SHALL be scaled about its feet by 1 − 0.025 × cos(2π × distance ÷ 30) × k, where k = min(1, 1.4 × speed ÷ 64) is the same factor as the bob and the lean; all three are scaled down with the speed and are 0 (a height scale of exactly 1) when the speed is 0. No plate SHALL count down to the next fight.

#### Scenario: From a defeated monster to the next encounter

##### Example: a defeat event with `loser` `Monster` at time 0, then an encounter at 5500 milliseconds

| Time (ms) | Speed (px/s) | Distance since the defeat (px) |
| --- | --- | --- |
| 1000 | 0 | 0 |
| 1300 | 0 | 0 |
| 1550 | 32 | 4 |
| 1800 | 64 | 16 |
| 2800 | 64 | 80 |
| 5500 | 64 | 252.8 |
| 5750 | 32 | 264.8 |
| 6000 | 0 | 268.8 |
| 7000 | 0 | 268.8 |

- **WHEN** the events are played
- **THEN** the march has the speed and the distance of the table at each time

#### Scenario: The next encounter arrives late

- **WHEN** a defeat event with `loser` `Monster` is played at time 0, an interval of 5 seconds follows, and the next encounter is not played until 9000 milliseconds
- **THEN** the speed is 64 at 6000 and at 8900 milliseconds, falls from 9000 milliseconds and is 0 at 9500 milliseconds, and no plate is shown at any time

#### Scenario: A stage with nothing played yet

- **WHEN** the adventure screen is entered, or the player moves to another place, and no event has been played and no rest is shown
- **THEN** the speed is 64, the hero shows its walking frame, and no monster, name plate or countdown plate is shown

#### Scenario: A rest cancels the start

- **WHEN** a defeat event with `loser` `Monster` is played at time 0 and a rest event at 500 milliseconds
- **THEN** the speed is 0 at 1300, 1800 and 5000 milliseconds

#### Scenario: After a timeout

##### Example: a timeout event at time 0

| Time (ms) | Speed (px/s) |
| --- | --- |
| 1000 | 0 |
| 1400 | 0 |
| 1650 | 32 |
| 1900 | 64 |
| 4000 | 64 |

- **WHEN** the timeout event is played
- **THEN** the speed follows the table, the "膠著" seal is gone at 1400 milliseconds, and the monster is no longer shown from 1800 milliseconds

#### Scenario: The hero stands still after a rest

- **WHEN** a rest is shown and the next encounter is played when it ends
- **THEN** the speed is 0 throughout and the hero shows its idle frame at its standing place when the encounter is played

### Requirement: The stage background is three layers that scroll with the march

The stage background SHALL be three layers drawn back to front — far, middle and ground — each repeating horizontally without a seam. Every layer SHALL be drawn at the same scale, the ground line divided by 742, so that row 742 of the ground layer's image lies on the ground line. Each layer SHALL be shifted horizontally by the distance marched times its ratio — far 0.12, middle 0.35, ground 1 — wrapped into one drawn width of that layer: shift = −((((distance × ratio) mod width) + width) mod width), so that a distance going backward never uncovers the left edge. The drawn width SHALL be taken from the loaded image, not from a fixed number.

The place with id 1 (中央平原) SHALL use its own three layers; every other place SHALL use the shared generic three layers. The stage SHALL NOT show the `battlefields` content image of the place. Which layers a place uses SHALL be answered by one lookup in `src/render`.

#### Scenario: Which layers a place uses

##### Example: by place id

| Place id | Layers |
| --- | --- |
| 1 | the central plain's far, middle and ground |
| 2 | the generic far, middle and ground |
| 21 | the generic far, middle and ground |

- **WHEN** the adventure stage of that place is shown
- **THEN** it shows those three layers and requests no `battlefields` image

#### Scenario: How far each layer has shifted

##### Example: every layer drawn 800 wide

| Distance marched | Far shift | Middle shift | Ground shift |
| --- | --- | --- | --- |
| 0 | 0 | 0 | 0 |
| 100 | −12 | −35 | −100 |
| 1000 | −120 | −350 | −200 |
| −230 | −772.4 | −719.5 | −570 |

- **WHEN** the march has gone that distance
- **THEN** each layer is shifted by the value in the table, and every shift lies between −800 (exclusive) and 0 (inclusive)

### Requirement: The next monster slides in from the right

When an encounter is played the monster SHALL rush in from beyond the right edge of the stage, overshoot its standing place toward the hero, and settle back on it, showing its idle frame at its usual height (a hovering monster keeps its hover), without dust. Until the encounter is played the monster SHALL NOT be shown: the monster to show is taken from the encounter event, and the screen SHALL NOT ask for the next monster earlier.

The monster's displacement from its standing place and its tilt SHALL be functions of the time t since the encounter, in seconds, computed without React, Pixi or the DOM, with their constants in `src/motion/timings.ts`. With clamp(u) = u limited to 0…1, E(u) = 4u³ for u < 0.5 and 1 − (2 − 2u)³ ÷ 2 otherwise, v = clamp(t ÷ 0.5), w = clamp((t − 0.5) ÷ 0.2), and D = 394 − the monster's standing x + 0.5 × the left reach of its idle frame (the first number of that frame's pair in `frameReach`):

- displacement = D × (1 − v)² − 10 × E(v) × (1 − E(w)), positive to the right. At t = 0 it is D, which puts the whole frame 4 beyond the right edge; at 0.5 seconds it is −10, that is 10 past the standing place toward the hero; from 0.7 seconds on it is 0.
- tilt, in radians about the monster's feet, negative leaning toward the hero = −0.09 × sin(π × clamp(t ÷ 0.42)) + 0.07 × sin(π × clamp((t − 0.42) ÷ 0.28)): forward while rushing, back while braking, 0 from 0.7 seconds on.

The monster SHALL stand still from 0.7 seconds until the first round, which begins 1 second after the encounter. Its shadow and its name plate SHALL move with the displacement; the name plate SHALL NOT tilt. While the entrance is playing (the first 0.7 seconds), the limit of "Large and hovering monsters keep clear of the edge and the name plate" that keeps every frame's centre at or left of 386 − 0.5 × its right reach SHALL NOT apply; it applies again from 0.7 seconds on.

Every encounter that is played SHALL get this entrance, measured from the moment that encounter is played — also when it arrives late and when several fights received in one response are played one after another. A fight that is not played (it is only summarised in the log) SHALL show no entrance.

#### Scenario: Where the monster is during its entrance

##### Example: a monster standing at x 304 whose idle frame reaches 80 to the left (D = 130)

| Time since the encounter (ms) | Displacement | Tilt (rad) |
| --- | --- | --- |
| 0 | 130 | 0 |
| 100 | 82.88 | −0.0612 |
| 250 | 27.5 | −0.086 |
| 400 | −4.48 | −0.0134 |
| 500 | −10 | 0.0547 |
| 600 | −5 | 0.0631 |
| 700 | 0 | 0 |
| 1000 | 0 | 0 |

- **WHEN** the encounter is played
- **THEN** the monster and its shadow have the displacement and the monster the tilt of the table (to within 0.01 and 0.0001), and the name plate has the same displacement and no tilt

#### Scenario: Another standing place and reach

##### Example: a monster standing at x 286.8 whose idle frame reaches 189.5 to the left (D = 201.95)

| Time since the encounter (ms) | Displacement |
| --- | --- |
| 0 | 201.95 |
| 500 | −10 |
| 700 | 0 |

- **WHEN** the encounter is played
- **THEN** the monster has the displacement of the table

#### Scenario: Two fights from one response

- **WHEN** one response carries two fights and their encounters are played at 0 and at 12000 milliseconds
- **THEN** each monster starts beyond the right edge at the moment its own encounter is played and stands at its standing place 700 milliseconds later

### Requirement: A resting hero is shown as a bed

While a rest is shown, the hero's sprite and shadow SHALL be replaced by the shared bed picture, the same for every job and sex, standing on the ground line with its centre 24 to the left of the hero's standing x (x 80), with three letters "Z" rising from it one after another for as long as the bed is shown. The wording and the countdown of the rest plate are unchanged. The bed SHALL take the hero's place as follows:

| Situation | When the bed takes the hero's place |
| --- | --- |
| A rest without defeat is played | The hero fades out and the bed fades in over 350 milliseconds, beginning when the rest event is played. |
| A rest after a defeat | The hero shows its down frame first; the same 350-millisecond change begins 1600 milliseconds after the defeating strike lands, which is 1825 milliseconds after the defeat event. |
| A rest played while an escape is still being shown | The change begins when the hero has come back and turned, 2600 milliseconds after the escape event, or when the rest event is played if that is later. |
| A rest played while a timeout's seal is still shown | The change begins when the seal is gone, 1400 milliseconds after the timeout event, or when the rest event is played if that is later. The rest's plate is shown from the same moment, not while the seal is shown. |
| The stage resumes into a rest (after a move, on entering the screen, on returning to the foreground) | The bed is shown at once without the change, whether or not the rest follows a defeat. |
| The rest ends: the next encounter or NPC encounter is played | The bed fades out over 350 milliseconds and the hero shows its idle frame at its standing place. |

When the bed takes the hero's place and when it leaves SHALL be computed in `src/game`, without React, Pixi or the DOM; the screen only applies the result.

#### Scenario: A rest after a won fight

- **WHEN** a rest event with `defeated` false is played at time 0
- **THEN** the bed is marked as shown from time 0, the hero's sprite and shadow are not shown once 350 milliseconds have passed, and the plate reads "旅館休息"

#### Scenario: A rest after a defeat

- **WHEN** a defeat event with `loser` `Player` is played at time 0 and the rest event with `defeated` true at 500 milliseconds
- **THEN** the hero shows its down frame at 1000 milliseconds, the bed is marked as shown from 1825 milliseconds, and the plate "倒下了" is shown from 500 milliseconds

#### Scenario: A rest after an escape waits for the hero to come back

- **WHEN** an escape event is played at time 0 and a rest event at 500 milliseconds
- **THEN** the escape is shown to its end, the bed is marked as shown from 2600 milliseconds, and the hero does not start marching

#### Scenario: Resuming into a rest

- **WHEN** the stage resumes into a rest with 12 seconds left, with `defeated` true or false
- **THEN** the bed is shown at once and neither the down frame nor the idle frame of the hero is shown

#### Scenario: The rest ends

- **WHEN** an encounter is played after a rest
- **THEN** the bed is no longer marked as shown and the hero shows its idle frame

### Requirement: The view follows an escaping hero

When an escape is played, the hero SHALL run off the left edge, the background SHALL scroll backward as if the view followed it, and the hero SHALL come back to its standing place and march on. With the escape event at time 0:

| Time (ms) | What is shown |
| --- | --- |
| 0 to 120 | The hero turns: its idle frame mirrored to face left, with a small hop. |
| 120 to 1020 | The hero, in its walking frame mirrored to face left, moves left by its standing x + 80 (184), slowly at first; three puffs of dust rise at its feet at 120, 340 and 560, each lasting 600. Its shadow leaves with it. |
| 700 to 2300 | The march speed is negative, so the background scrolls backward: 0 at 700, falling linearly to −192 px/s at 1000, held until 1800, rising linearly to 0 at 2300 — 230.4 pixels backward in all. The monster moves right by the same distance as the ground and fades out over 400 from 2100. |
| 1400 to 2300 | The hero, still in its walking frame mirrored to face left, slides back from 184 to the left of its standing place to its standing place, slowing down as it arrives. |
| 2300 to 2450 | The hero stands in its idle frame mirrored to face left. |
| 2450 to 2600 | The hero turns to face right, with a small hop. |
| from 2600 | The march speed rises linearly from 0 to 64 px/s over 500 and stays there until the next encounter, NPC encounter or rest — unless a rest has been played, in which case the bed takes the hero's place instead (see "A resting hero is shown as a bed"). |

A rest played while the escape is still being shown SHALL NOT cut it short: the hero, its shadow, the background and the monster (moving right with the ground and fading out from 2100) follow the table above to 2600 milliseconds, and only the start at 2600 is replaced by the bed. The rest's plate is shown from 2600 as well, not while the escape is shown. An encounter or NPC encounter played before 2600 ends the escape at once.

The speed, the distance and the hero's displacement and frame SHALL come from the same functions of time as the rest of the march and of the hero's poses.

#### Scenario: The background during an escape

##### Example: an escape event at time 0 and nothing else played

| Time (ms) | Speed (px/s) | Distance since the escape (px) |
| --- | --- | --- |
| 500 | 0 | 0 |
| 850 | −96 | −7.2 |
| 1000 | −192 | −28.8 |
| 1800 | −192 | −182.4 |
| 2050 | −96 | −218.4 |
| 2300 | 0 | −230.4 |
| 2600 | 0 | −230.4 |
| 2850 | 32 | −226.4 |
| 3100 | 64 | −214.4 |

- **WHEN** the escape is played
- **THEN** the march has the speed and the distance of the table at each time

#### Scenario: Where the hero is during an escape

##### Example: a hero standing at x 104, escape event at time 0

| Time (ms) | Displacement | Frame | Facing |
| --- | --- | --- | --- |
| 60 | 0 | idle (0) | left |
| 1020 | −184 | walking (2) | left |
| 1400 | −184 | walking (2) | left |
| 2300 | 0 | idle (0) | left |
| 2600 | 0 | idle (0) | right |
| 3200 | 0 | walking (2) | right |

- **WHEN** the escape is played
- **THEN** the hero has the displacement, frame and facing of the table at each time
