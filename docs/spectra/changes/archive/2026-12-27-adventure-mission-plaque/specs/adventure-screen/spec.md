## ADDED Requirements

### Requirement: Mission plaque

While the adventure screen is open and the character has at least one active mission, the screen SHALL show a mission plaque at the top right, under the settings gear. With no active mission the plaque SHALL NOT be shown at all. The missions come from `activeMissions` of the adventure settlement responses (see the `missions` capability); the screen SHALL NOT call the mission board API for it. Liberation missions SHALL NOT appear on the plaque.

The collapsed plaque SHALL show a scroll icon and one thin bar per active mission, in the order of `activeMissions`, each filled by the mission's progress ratio: the sum over its kill targets of min(progress, count), plus the sum over its delivery items of min(owned, quantity), plus 1 for a carried delivery pet and 1 for a met skill requirement, divided by the sum of all counts and quantities plus 1 for each of those two conditions the mission has. A mission with nothing to count has ratio 1 when `ready` and 0 otherwise. A mission whose `ready` is true SHALL have its bar in gold, and the plaque SHALL carry a red check seal while any mission is ready.

The plaque SHALL be a button. Its accessible name SHALL be "任務" followed by the number of active missions, and it SHALL expose whether the list is open. The row of active bonus timers SHALL NOT be drawn under the plaque.

#### Scenario: No active mission

- **WHEN** the settlement response has an empty `activeMissions`
- **THEN** no plaque is shown

#### Scenario: Bars follow progress

- **WHEN** `activeMissions` holds 新人入門1 with the kill target 史萊姆 3 of 5 and 草原探險 with the kill target 該死小白 10 of 10 and `ready` true
- **THEN** the plaque shows two bars, the first filled to 3/5 and the second full and gold, and the check seal is shown

##### Example: Progress ratio

| Mission | Ratio |
| --- | --- |
| kill 史萊姆 3 of 5 | 3 / 5 = 0.6 |
| kill 史萊姆 5 of 5 and deliver 蜘蛛絲 owned 2 of 10 | (5 + 2) / (5 + 10) = 7 / 15 |
| deliver 蜘蛛絲 owned 14 of 10 | min(14, 10) / 10 = 1 |
| kill 史萊姆 5 of 5 with a skill requirement that is not met | 5 / (5 + 1) = 5 / 6 |
| a delivery pet that is carried, nothing else | 1 / 1 = 1 |

### Requirement: Mission plaque list

Pressing the plaque SHALL open a list under it, and pressing the plaque again SHALL close it. The list SHALL stay open while fights are played and SHALL NOT open or close by itself. The list SHALL have one row per active mission, in the order of `activeMissions`, each showing:

- the mission title without a leading "[每日]", cut with an ellipsis when it does not fit, with a red dot before it when `daily` is true;
- "n / m", where n and m are the numerator and denominator of the progress ratio of "Mission plaque";
- the first objective — "擊敗 " and the monster name for a kill target, "交付 " and the item name for a delivery item, "交付寵物 " and the pet's name for a delivery pet, "技能 " with the skill's name and "Lv" level for a skill requirement, in that order of kinds — followed by "＋N 項" when the mission has N more objectives, a skill requirement counting as one;
- a progress bar filled by the progress ratio;
- when `ready` is true, a stamp: "可交" when the mission has a delivery item or a delivery pet, otherwise "達成".

The rows SHALL NOT be pressable: the plaque does not report, abandon or open a mission.

#### Scenario: A row in progress

- **WHEN** the list is opened with 新人入門1 (kill 史萊姆 3 of 5, not daily, not ready)
- **THEN** its row shows "新人入門1", "3 / 5", "擊敗 史萊姆", and no stamp

#### Scenario: Stamps

| Mission | `ready` | Stamp |
| --- | --- | --- |
| kill targets only | true | 達成 |
| a delivery item, with or without kill targets | true | 可交 |
| a delivery pet | true | 可交 |
| any | false | none |

#### Scenario: A daily mission with several objectives

- **WHEN** the list is opened with the daily mission "[每日]討伐令" that has the kill targets 史萊姆 2 of 5 and 毒蜂 0 of 5 and the delivery item 蜘蛛絲 owned 1 of 3
- **THEN** its row shows a red dot, "討伐令", "3 / 13", and "擊敗 史萊姆 ＋2 項"

#### Scenario: Opening and closing

- **WHEN** the player presses the plaque, a fight is played, and the player presses the plaque again
- **THEN** the list is open after the first press and through the fight, and closed after the second press

### Requirement: Mission plaque follows the fights being played

The plaque SHALL take the missions of the first settlement response after the screen opens as soon as it arrives. A later response's `activeMissions` SHALL replace what the plaque shows when the playback of that response's events ends. A response with no event to play SHALL be applied once every event already queued from earlier responses has been played, which is at once when nothing is queued; it SHALL NOT show progress from a fight the player has not yet seen.

When a mission progress event of a mission on the plaque is played, the plaque SHALL set that mission's kill target for the event's `monsterId` to the event's `progress`, never lowering what is shown, and SHALL mark the mission ready when the event has `completed` true, `requiresDelivery` false and `skillTooLow` false. At that moment the plaque SHALL bounce once and a green "+1" SHALL float up beside it. Mission progress events of liberation missions and of missions that are not on the plaque SHALL change nothing on it.

When a mission on the plaque turns from not ready to ready while the screen is open, whether through a played event or through a replacing response, the plaque SHALL flash a gold frame, and in the expanded list the row of every mission that turned ready SHALL flash with it. Missions that turn ready from events played together SHALL all flash their rows in that one flash, not only the last of them. A mission that is already ready when the plaque first shows it SHALL NOT flash.

A daily mission SHALL leave the plaque once the current time reaches its `expiresAt`.

#### Scenario: A response without events arrives while earlier fights are still playing

- **WHEN** fights from an earlier response are still being played, and a response with no event arrives whose `activeMissions` already count a kill from a fight not yet played
- **THEN** the plaque keeps its current numbers until the queued fights have been played, and only then takes that response's missions

#### Scenario: A kill advances the plaque when it is played

- **WHEN** the plaque shows 新人入門1 with 史萊姆 3 of 5, and a response arrives whose events include a mission progress event of that mission for 史萊姆 with `progress` 4, and whose `activeMissions` reports 史萊姆 4 of 5
- **THEN** the plaque keeps showing 3 of 5 until that event is played, shows 4 of 5 with the bounce and "+1" when it is played, and still shows 4 of 5 after the playback ends

#### Scenario: The last kill makes the mission ready

- **WHEN** a mission progress event with `progress` 5, `required` 5, `completed` true, `requiresDelivery` false and `skillTooLow` false is played for 新人入門1
- **THEN** its bar turns gold, the check seal shows, the gold frame flashes, and its row shows the stamp "達成"

#### Scenario: Kills full but a delivery is missing

- **WHEN** a mission progress event with `completed` true and `requiresDelivery` true is played
- **THEN** the kill target shows full, the mission is not marked ready and the gold frame does not flash

#### Scenario: A delivery item found during the adventure

- **WHEN** the plaque shows a mission asking for 蜘蛛絲 owned 2 of 3 and not ready, and a response whose `activeMissions` reports owned 3 of 3 and `ready` true finishes playing
- **THEN** the row shows "可交", the bar turns gold and the gold frame flashes

#### Scenario: A liberation kill

- **WHEN** a mission progress event whose `missionId` starts with "liberation:" is played with `completed` true
- **THEN** nothing on the plaque changes and no ribbon or plate is shown on the stage

#### Scenario: A daily mission expires

- **WHEN** the plaque shows a daily mission whose `expiresAt` is 01:00 UTC and the time reaches 01:00 UTC
- **THEN** the mission's bar and row are gone, and the plaque itself is gone when it was the only mission

#### Scenario: Two missions turn ready from the same kill

- **WHEN** the list is expanded and the events played together complete two missions on the plaque that count the same monster
- **THEN** the gold frame flashes once and both missions' rows flash

#### Scenario: Already ready on entry

- **WHEN** the screen opens and the first response reports a mission with `ready` true
- **THEN** its bar is gold and the seal shows, without the gold flash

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
| Mission progress | Nothing on the stage itself: the mission plaque shows it (see "Mission plaque follows the fights being played"). A liberation mission whose kill targets become full shows nothing on the stage; the location bar's liberation hint and the battle log tell the player. |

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
