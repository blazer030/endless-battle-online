## MODIFIED Requirements

### Requirement: Offline summary popup

After an offline settlement response whose `offline.awaySeconds` is 600 or more and that reports at least one battle or a mercenary report, the screen SHALL show the "離開期間" popup over the adventure screen. Otherwise no popup SHALL appear. The popup SHALL show, from top to bottom, and SHALL omit every section that has nothing to show:

| Section | Content |
| --- | --- |
| Heading | "離開期間" and the time away: under one hour "N 分"; otherwise "H 小時 M 分", or "H 小時" when M is 0. When `offline.capped` is true the time is "24 小時" followed by "（最多結算 24 小時）". |
| Battles | "戰鬥 N 場", then 勝 (wins), 敗 (losses minus escapes), 膠著 (timeouts), 逃跑 (escapes). |
| 獲得 | 經驗 and 金錢 as "+N" with thousands separators; a row is omitted when its number is 0. |
| 花費 | "住宿 N 次" with "−C" when rests were charged (no amount when C is 0), "付不起住宿" with "經驗減少 N 次" when rests were paid with experience, and "用掉恢復道具" with "N 個". |
| 道具 | Every entry of `offline.items` as its name and "×N", in the order given (a region egg found while away is one of these entries), then "背包滿，丟掉" with "N 件" when `offline.discardedItems` is above 0. |
| 任務 | Every entry of `offline.missions` as its title and "p/r", with " 達成" appended when `targetsMet` is true. |
| 傭兵・name | "戰鬥 N 場" with "勝 W", 金錢 and 經驗 as "+N", and "次數用完，已解僱" when the mercenary was dismissed. |

The title, the time away, the battle count and the four 勝／敗／膠著／逃跑 cells SHALL stay fixed at the top of the popup and the "確定" button SHALL stay fixed at the bottom; they SHALL NOT scroll. When the sections below the four cells (獲得, 花費, 道具, 任務, 傭兵) are taller than the space between the two, only those sections SHALL scroll inside the popup. The popup SHALL NOT show the character's level or 熟練度: levels gained while away are reported by the level-up popup, which opens after the popup is closed (see the `level-up-popup` capability). "確定" SHALL close the popup. The battles of the offline settlement response SHALL be played behind the popup as usual.

#### Scenario: Twelve minutes away

- **WHEN** the offline settlement response reports `awaySeconds` 720, 5 fights all won, experience 70, money 35, proficiency 0, and items 鐵礦石 ×1 and 毒蜂的針 ×1
- **THEN** the popup shows "12 分", "戰鬥 5 場", 勝 5, 敗 0, 膠著 0, 逃跑 0, the 獲得 rows "+70" and "+35", the two items, and no 花費, 任務 or 傭兵 section

#### Scenario: Short absences show nothing

- **WHEN** the offline settlement response reports `awaySeconds` 599 and 4 fights
- **THEN** no popup appears

#### Scenario: Nothing happened while away

- **WHEN** the offline settlement response reports `awaySeconds` 7200, 0 fights and no mercenary report
- **THEN** no popup appears

#### Scenario: Away time and counts

- **WHEN** the popup is shown for the responses in the example
- **THEN** the heading and the 敗 count match the example

##### Example: Heading and losses

| awaySeconds | capped | losses | escapes | Heading time | 敗 |
| --- | --- | --- | --- | --- | --- |
| 720 | false | 0 | 0 | 12 分 | 0 |
| 3600 | false | 2 | 2 | 1 小時 | 0 |
| 29520 | false | 24 | 18 | 8 小時 12 分 | 6 |
| 108000 | true | 66 | 52 | 24 小時（最多結算 24 小時） | 14 |

#### Scenario: Confirm closes the popup

- **WHEN** the player clicks "確定"
- **THEN** the popup closes and the adventure screen is usable

#### Scenario: Levels gained while away are not in the summary

- **WHEN** the offline settlement response reports `awaySeconds` 29520 and a `levelUp` from level 9 to 12 with `proficiency` 1,200
- **THEN** the popup has no "Lv 9 → 12" line and no 熟練度 row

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
| Reward with drops | The monster fades out and each dropped item's name floats up from it, one after another; a dropped region egg is shown the same way as any other drop. |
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

### Requirement: Battle log line for battles that were not played

When a settlement response reports at least one fight and `eventsCoverAll` is false, the battle log SHALL gain one summary line as soon as the response arrives, before any event of that response. The line SHALL read `離開期間戰鬥 N 場（勝 W）、獲得經驗 E、金錢 M`, followed by `，任務進度 +K` when the summary's mission kills are above 0 and `，升了 L 級` when levels were gained, and SHALL end with `。`. N, W, E, M, K and L SHALL be the totals of the response's summary, which count every battle of the settlement including one whose events the same response carries, written with thousands separators. The status box SHALL take the experience, money and levels of the battles that are not played at the moment the line is written, and those of a played battle when its own lines are written. No summary line SHALL be written when `eventsCoverAll` is true or the summary reports no fight.

#### Scenario: A short time away

- **WHEN** an offline settlement reports 30 fights with 28 wins, experience 4,200, money 1,350, no mission kill and no level gained, with no events
- **THEN** the log gains `離開期間戰鬥 30 場（勝 28）、獲得經驗 4,200、金錢 1,350。` and the status box shows the settled experience and money

#### Scenario: Optional parts

- **WHEN** a settlement that leaves battles out reports 120 fights with 118 wins, experience 20,000, money 6,000, 12 mission kills and 2 levels gained
- **THEN** the line reads `離開期間戰鬥 120 場（勝 118）、獲得經驗 20,000、金錢 6,000，任務進度 +12，升了 2 級。`

#### Scenario: Nothing was left out

- **WHEN** an advance response carries the events of its only fight and `eventsCoverAll` is true
- **THEN** no summary line is written

#### Scenario: Watching writes no summary line

- **WHEN** the player watches ten fights in a row and every request succeeds
- **THEN** the log holds the lines of those ten fights and no summary line
