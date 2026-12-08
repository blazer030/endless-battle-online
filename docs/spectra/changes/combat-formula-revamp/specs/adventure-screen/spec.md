## MODIFIED Requirements

### Requirement: Adventure settings sheet

The settings gear SHALL open the "冒險設定" sheet with five thresholds: 自動用藥 HP and SP, 自動住宿 HP and SP, and 逃跑 HP. Each threshold SHALL have a minus and a plus button that change it by 5, snapping a value that is not a multiple of 5 to the next multiple in that direction, within −1 to 100 for the potion and rest thresholds (the step below 0 is −1, and the step above −1 is 0) and 0 to 100 for the escape threshold. The value SHALL read "N%" except: −1 reads "略過"; a potion threshold of 0 reads "不用藥" and of 100 reads "未滿"; an escape threshold of 0 reads "不逃跑". The sheet SHALL NOT offer an attack method. The sheet SHALL have no save button, no unsaved marker and no explanatory text.

Every press SHALL save at once: the screen SHALL first request an advance so the battles up to that moment are queued for playing, then send the whole settings with the changed value. On success the sheet SHALL show the saved values and stay open. On failure the value SHALL return to what it was before the press and the failure popup SHALL show. The rest thresholds are the same setting the inn screen edits.

#### Scenario: Stepping a threshold

- **WHEN** the player presses the buttons in the example
- **THEN** the threshold changes as shown

##### Example: Steps

| Threshold | Before | Press | After | Text after |
| --- | --- | --- | --- | --- |
| 自動用藥 HP | 30 | + | 35 | 35% |
| 自動用藥 HP | 33 | + | 35 | 35% |
| 自動用藥 HP | 33 | − | 30 | 30% |
| 自動用藥 HP | 5 | − | 0 | 不用藥 |
| 自動用藥 HP | 0 | − | −1 | 略過 |
| 自動用藥 HP | −1 | + | 0 | 不用藥 |
| 自動用藥 SP | 95 | + | 100 | 未滿 |
| 自動住宿 HP | 0 | − | −1 | 略過 |
| 自動住宿 HP | 95 | + | 100 | 100% |
| 逃跑 HP | 5 | − | 0 | 不逃跑 |

#### Scenario: Limits disable the buttons

- **WHEN** 逃跑 HP is 0 and 自動住宿 SP is 100
- **THEN** the minus button of 逃跑 HP and the plus button of 自動住宿 SP are disabled

#### Scenario: A press saves at once

- **WHEN** the player presses plus on 自動住宿 HP at 30
- **THEN** an advance is requested, then the settings are sent with the rest HP threshold 35, and no save button is involved

#### Scenario: A failed save reverts

- **WHEN** the player presses plus on 逃跑 HP at 20 and the settings request fails without reaching the server
- **THEN** 逃跑 HP reads "20%" again and the failure popup reads "連線失敗"

#### Scenario: No attack method

- **WHEN** the player opens the settings sheet
- **THEN** the sheet shows the five thresholds and no control for choosing physical or magic attack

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
| Pet carried | The shared pet silhouette stands in front of the hero with its name and a guard bar that starts full at `petGuard`. |
| Pet guard | The pet flashes and a green "擋 N" shows the blocked damage; the guard bar drops to `guardAfter`. When the pet retires it turns grey and fades out with its name. |
| Pet attack | A second damage number above the monster, red for a physical strike and blue for a magic one. |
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

#### Scenario: Pet guard bar

- **WHEN** an encounter with `petGuard` 42 is played and then a pet guard event with damage 12 and `guardAfter` 30
- **THEN** the guard bar starts full, "擋 12" appears, and the bar shows 30 of 42

#### Scenario: NPC without a message

- **WHEN** an NPC event named 探險者 with no message is played
- **THEN** the stage shows a plate "探險者" without an HP bar and no speech bubble

#### Scenario: Drops float one by one

- **WHEN** a reward with the drops 鐵礦石 and 毒蜂的針 is played
- **THEN** "鐵礦石" floats up first and "毒蜂的針" after it
