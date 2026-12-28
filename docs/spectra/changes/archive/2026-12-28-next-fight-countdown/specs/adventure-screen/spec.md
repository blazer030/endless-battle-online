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
| Between fights | The hero marches, as "Marching between fights" says, and the 「下一場」 plate counts down to the next fight (see the `battle-pacing` capability, "The adventure screen counts down to the next fight"). |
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


<!-- @trace
source: adventure-mission-plaque
updated: 2026-12-27
code:
  - backend/EndlessBattle.Application/Missions/MissionBoardReader.cs
  - frontend/src/ui/theme.css
  - frontend/src/ui/kit/Slider.tsx
  - frontend/src/ui/adventure/AdventureScreen.css
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/game/battleEvents.ts
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/adventure/useStageMarks.ts
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - frontend/src/game/missions.ts
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/api/schema.ts
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/game/missionPlaque.ts
  - frontend/src/ui/kit/kit.css
  - frontend/src/ui/adventure/AdventureStage.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - backend/EndlessBattle.Application/Missions/ActiveMissionsReader.cs
  - frontend/src/game/stageModel.ts
  - frontend/src/ui/adventure/MissionPlaque.css
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Api/ActiveMissionsResponseTests.cs
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - CLAUDE.md
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - frontend/src/game/battlePlayback.ts
  - frontend/src/api/adventureData.ts
  - frontend/src/ui/adventure/useMissionPlaque.ts
  - frontend/src/ui/adventure/AdventureStage.css
tests:
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/missionPlaque.test.ts
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
-->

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

The march SHALL NOT end when an interval's seconds run out: the hero keeps marching at full speed until the next encounter, NPC encounter or rest is played, however long that takes to arrive. While the speed is not 0 the hero SHALL show its walking frame; it SHALL bob by at most 4 pixels and lean by at most 0.08 radians, and its height SHALL be scaled about its feet by 1 − 0.025 × cos(2π × distance ÷ 30) × k, where k = min(1, 1.4 × speed ÷ 64) is the same factor as the bob and the lean; all three are scaled down with the speed and are 0 (a height scale of exactly 1) when the speed is 0. While the hero marches between fights the 「下一場」 plate SHALL count down to the next fight, as the `battle-pacing` capability's "The adventure screen counts down to the next fight" says.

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

- **WHEN** a defeat event with `loser` `Monster` is played at time 0, an interval of 5 seconds is played at the same time 0, and the next encounter is not played until 9000 milliseconds
- **THEN** the speed is 64 at 6000 and at 8900 milliseconds, falls from 9000 milliseconds and is 0 at 9500 milliseconds, and the 「下一場」 plate is shown from 1300 milliseconds until the encounter is played at 9000 milliseconds, reading 4 at first and 1 from 4000 milliseconds on

#### Scenario: A stage with nothing played yet

- **WHEN** the adventure screen is entered, or the player moves to another place, and no event has been played and no rest is shown
- **THEN** the speed is 64, the hero shows its walking frame, and no monster, name plate is shown, and no 「下一場」 plate unless seconds left of a wait were reported (see the `battle-pacing` capability, "A move keeps the wait in view")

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
