## ADDED Requirements

### Requirement: The battle log names the pet

The battle log SHALL write the pet's events with the pet's name, in the sentence forms of the table, and a monster's hit or skill damage whose target is the pet SHALL name the pet where the same line names 你 for the player. A pet's skill events SHALL use the lines a monster's skill events use, with the pet's name as the caster and the monster's name as the one affected. The former pet lines (替你擋下了, 戰敗，退出了戰鬥, 會心一擊, 發動攻擊 and the idle flavours of a missed pet attack) SHALL NOT be written.

| Event | Line (pet 小白, monster 史萊姆) | Log kind |
| --- | --- | --- |
| pet enters | 小白登場！ | trigger |
| pet idle with `stunned` false | 小白提不起勁。 | muted |
| pet defeated | 小白倒下了。 | muted |
| pet's physical hit of 30 | 小白攻擊史萊姆，造成 30 點傷害。 | normal |
| pet's magic hit of 30 | 小白施放魔法，史萊姆受到 30 點傷害。 | normal |
| pet's critical hit of 30 | 小白暴擊！史萊姆受到 30 點傷害！ | trigger |
| pet's attack with no part landing | 小白的攻擊落空了。 | muted |
| pet idle with `stunned` true, or the pet's attack event with `stunned` true | 小白暈眩中，無法行動。 | muted |
| a monster's skill event with `lasting` true, `opponent` `Pet` and damage 25 | `<skill>`持續作用，小白受到 25 點傷害。 | normal |
| a monster's skill event with `opponent` `Pet` and `silenceRounds` above 0 | 小白被沉默了。 (after the line of the skill itself) | muted |
| monster's hit of 12 on the pet | 史萊姆攻擊，小白受到 12 點傷害。 | normal |
| monster's critical hit of 12 on the pet | 史萊姆暴擊！小白受到 12 點傷害！ | normal |
| monster's attack on the pet with no part landing | 史萊姆對小白的攻擊落空了。 | normal |

#### Scenario: The pet's lines

- **WHEN** a fight is played in which 小白 enters, hits 史萊姆 for 30, takes a hit of 12 from 史萊姆 and falls
- **THEN** the log has, in order, 小白登場！, 小白攻擊史萊姆，造成 30 點傷害。, 史萊姆攻擊，小白受到 12 點傷害。 and 小白倒下了。

#### Scenario: Poison, stun and silence on the pet

- **WHEN** a monster's skill event 毒牙 with `lasting` true, `opponent` `Pet` and damage 25 is played, then a pet's attack event with `stunned` true, then a monster's skill event with `opponent` `Pet` and `silenceRounds` 2
- **THEN** the log has 毒牙持續作用，小白受到 25 點傷害。, 小白暈眩中，無法行動。 and, after the line of the third event's skill, 小白被沉默了。

#### Scenario: The player's lines are unchanged

- **WHEN** a monster's attack event with `target` `Player` and damage 45 is played
- **THEN** the log line is 史萊姆攻擊，你受到 45 點傷害。

## MODIFIED Requirements

### Requirement: Battle presentation

The stage SHALL show the battle background of the current place, one shared hero picture on the left facing right for every job, and one shared monster picture on the right facing left for every monster, with a name plate above the monster showing its name, "Lv" with `monsterLevel`, and an HP bar. The stage SHALL present each played event as follows:

| Event | Presentation |
| --- | --- |
| The hero's hit | The hero lunges toward the monster; the monster flashes and shakes, its HP bar drops, and one damage number per part of the strike floats up above it, stacked in the order physical, magic, each line slightly later than the one above. |
| The monster's hit | The monster lunges toward the hero; the hero shakes and flashes, and the damage number of the monster's part floats up above the hero. |
| Damage colours | A physical number is red, a magic number blue, and true damage (damage over time and direct HP loss from skills) white on a line of its own. Damage numbers floating over a combatant are written without thousands separators (`1234`, not `1,234`). No word is attached to a number. |
| A critical part | Its number is larger, snaps in with a recoil, and a burst of rays in the part's colour flashes behind it. |
| A magic part reduced by magic resistance | Its number is smaller and greyish blue without the outer glow, and pale blue motes scatter from the target and fade. A critical part that is also resisted keeps a smaller burst together with denser motes. |
| A physical part that misses | Its line reads "MISS" in a lighter red, smaller than a damage number, drifting up and aside without a burst. When no part of the strike hits, the target does not flash. Magic parts never show "MISS". |
| The hero's skill | A small dark plate with the skill's name above the hero, and the seal glow of the skill rail. |
| Reward with drops | The monster fades out and each dropped item's name floats up from it, one after another. |
| Level up | "升級！" above the hero and the level in the status box glows; the HP and SP bars are full. |
| The hero is defeated, then rests | The monster is gone and the hero lies grey; a plate reads "倒下了" with a countdown of the rest's waiting seconds and "休息後回到 " followed by the sub place name (the place name when there is none). |
| A rest without defeat | A plate reads "旅館休息" with a countdown of the rest's waiting seconds, and "付了 N 金錢" when the rest charged money or "付不起，經驗減少" when it was paid with experience. |
| Escape | The hero turns and runs off the left edge. |
| Timeout | Both step back and a red seal reads "膠著". |
| Potion | A green "+N HP" above the hero, or "+N SP" for mana, both when the potion restores both. |
| Pet carried, off the field | A dashed ring on the ground behind the hero marks the pet's empty place. |
| Pet enters | The pet drops from above onto its place behind the hero, facing right, with its name and an HP bar under its feet showing `healthPoints` of `maxHealthPoints`. Its picture is the content image `monsters/<petMonsterId>`, mirrored and fitted into one fixed box for every species, or the shared pet silhouette when that image is missing or fails to load. |
| The pet's hit | Right after the hero's action the pet lunges toward the monster; the monster reacts and the damage numbers show as for the hero's hit. |
| The monster's hit on the pet | The pet jumps in front of the hero and takes the hit there: it shakes and flashes, the damage number floats up above the pet, its HP bar drops to `targetHealthPointsAfter`, and it goes back behind the hero. |
| The pet's skill | A small dark plate with the skill's name above the pet; HP it restores to itself shows as a green "+N HP" above the pet. |
| Pet idle | The pet lies flat and grey for that round and stands up again when the next round begins, the same for a failed vigor roll and for a stun carried into the round. |
| The pet's attack lost to a stun | The pet does not lunge and the 暈眩 plate shows over it, as over a stunned hero or monster. |
| A monster's skill damage or damage over time on the pet | A skill event with `opponent` `Pet` and damage: the white true-damage number floats up above the pet and its HP bar drops to `opponentHealthPointsAfter`; the pet stays behind the hero. |
| Pet defeated | The pet fades out with its name and HP bar, and its place stays empty for the rest of the fight. |
| The fight ends | A pet still on the field fades away; it is not shown between fights. |
| NPC | No monster; a paper plate with the NPC's name and no HP bar or level, and a speech bubble with its message when it has one. |
| Mission achieved | A red ribbon "任務達成" with the mission title for 3 seconds, under the same condition as the `monster-encounters` capability's mission-achieved plate. |
| Capture | A red ribbon "捕捉成功" with the monster's name for 3 seconds. |

When the area pass of the current restricted place has expired, or before the first encounter is played, the stage SHALL show no monster and no name plate.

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

#### Scenario: Shared pictures

- **WHEN** a mage meets 飛兔 and later a warrior meets 史萊姆
- **THEN** both fights show the same hero picture and the same monster picture

#### Scenario: Defeat then rest

- **WHEN** the hero is defeated in 香茅綠地 and the following rest event with 15 waiting seconds is played
- **THEN** the stage shows no monster and a plate "倒下了" counting down from 15 with "休息後回到 香茅綠地"

#### Scenario: Paid and unpaid rests

- **WHEN** a rest that charged 120 money is played, and later a rest paid with experience is played
- **THEN** the first plate reads "旅館休息" with "付了 120 金錢" and the second reads "旅館休息" with "付不起，經驗減少"

#### Scenario: Pet HP bar

- **WHEN** a pet-enter event with 228 of 228 HP is played and then a monster's attack event with `target` `Pet`, damage 40 and `targetHealthPointsAfter` 188
- **THEN** the pet's HP bar starts full, "40" floats up above the pet and not above the hero, and the bar shows 188 of 228

#### Scenario: Before the pet enters

- **WHEN** an encounter with `petName` 小白 and `petOnField` false is played
- **THEN** a dashed ring marks the place behind the hero and no pet picture, name or HP bar is shown

#### Scenario: An idle round

- **WHEN** a pet-idle event is played and then the next round event
- **THEN** the pet lies flat and grey until the round event and stands up after it

#### Scenario: NPC without a message

- **WHEN** an NPC event named 探險者 with no message is played
- **THEN** the stage shows a plate "探險者" without an HP bar and no speech bubble

#### Scenario: Drops float one by one

- **WHEN** a reward with the drops 鐵礦石 and 毒蜂的針 is played
- **THEN** "鐵礦石" floats up first and "毒蜂的針" after it
