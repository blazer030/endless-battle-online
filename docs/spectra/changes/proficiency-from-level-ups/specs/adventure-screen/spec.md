## MODIFIED Requirements

### Requirement: Offline summary popup

After an offline settlement response whose `offline.awaySeconds` is 600 or more and that reports at least one battle or a mercenary report, the screen SHALL show the "離開期間" popup over the adventure screen. Otherwise no popup SHALL appear. The popup SHALL show, from top to bottom, and SHALL omit every section that has nothing to show:

| Section | Content |
| --- | --- |
| Heading | "離開期間" and the time away: under one hour "N 分"; otherwise "H 小時 M 分", or "H 小時" when M is 0. When `offline.capped` is true the time is "24 小時" followed by "（最多結算 24 小時）". |
| Battles | "戰鬥 N 場", then 勝 (wins), 敗 (losses minus escapes), 膠著 (timeouts), 逃跑 (escapes). |
| 獲得 | 經驗 and 金錢 as "+N" with thousands separators; a row is omitted when its number is 0. |
| 花費 | "住宿 N 次" with "−C" when rests were charged (no amount when C is 0), "付不起住宿" with "經驗減少 N 次" when rests were paid with experience, and "用掉恢復道具" with "N 個". |
| 道具 | Every entry of `offline.items` as its name and "×N", in the order given, then "背包滿，丟掉" with "N 件" when `offline.discardedItems` is above 0. |
| 任務 | Every entry of `offline.missions` as its title and "p/r", with " 達成" appended when `targetsMet` is true. |
| 捕捉 | Every entry of `offline.captured` as its name and "N 隻". |
| 傭兵・name | "戰鬥 N 場" with "勝 W", 金錢 and 經驗 as "+N", and "次數用完，已解僱" when the mercenary was dismissed. |

The title, the time away, the battle count and the four 勝／敗／膠著／逃跑 cells SHALL stay fixed at the top of the popup and the "確定" button SHALL stay fixed at the bottom; they SHALL NOT scroll. When the sections below the four cells (獲得, 花費, 道具, 任務, 捕捉, 傭兵) are taller than the space between the two, only those sections SHALL scroll inside the popup. The popup SHALL NOT show the character's level or 熟練度: levels gained while away are reported by the level-up popup, which opens after the popup is closed (see the `level-up-popup` capability). "確定" SHALL close the popup. The battles of the offline settlement response SHALL be played behind the popup as usual.

#### Scenario: Twelve minutes away

- **WHEN** the offline settlement response reports `awaySeconds` 720, 5 fights all won, experience 70, money 35, proficiency 0, and items 鐵礦石 ×1 and 毒蜂的針 ×1
- **THEN** the popup shows "12 分", "戰鬥 5 場", 勝 5, 敗 0, 膠著 0, 逃跑 0, the 獲得 rows "+70" and "+35", the two items, and no 花費, 任務, 捕捉 or 傭兵 section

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

### Requirement: Battle log

The battle log SHALL have four tabs in this order: "全部" (every line), "掉落" (lines of the drop kind), "觸發" (lines of the trigger kind) and "升級" (lines of the level kind). The line of a `levelUp` event SHALL be of the level kind, so it appears under "全部" and "升級" and never under "觸發". The newest line SHALL be at the top, the log SHALL keep at most 200 lines and drop the oldest, and it SHALL scroll inside its own area. Lines SHALL carry no round number. Each line SHALL be styled by its kind (normal, muted, drop, trigger, level). The hero's attack line SHALL read "你攻擊" directly followed by the monster's name, and the escape line SHALL read the character's name, a space, "逃跑成功。".

#### Scenario: Tabs filter by kind

- **WHEN** the log holds a normal attack line, a drop line "獲得 鐵礦石" and a trigger line for a critical hit, and the player selects "掉落"
- **THEN** only the drop line is shown; selecting "觸發" shows only the critical line; selecting "全部" shows all three

#### Scenario: Level-ups have their own tab

- **WHEN** the log holds a critical hit line, a "施展" skill line and two level-up lines for Lv 8 and Lv 9, and the player selects "升級"
- **THEN** only the two level-up lines are shown, newest on top; selecting "觸發" shows the critical line and the skill line and no level-up line; selecting "全部" shows all four

#### Scenario: Newest on top

- **WHEN** an attack is played and then a reward
- **THEN** the reward line is above the attack line

#### Scenario: Attack and escape sentences

- **WHEN** the hero 收尾者 hits 史萊姆 for 74 and later escapes
- **THEN** the log has "你攻擊史萊姆，造成 74 點傷害。" and "收尾者 逃跑成功。"

---

### Requirement: An offline report from using an item is shown on entering the adventure

When the response of using an item carries an offline report that meets the conditions of the offline summary popup (away 10 minutes or more, with at least one battle or a mercenary report), the game SHALL keep it until the adventure screen is next entered; a report that does not meet them SHALL be discarded. While one report is kept, a later qualifying report SHALL replace it only when its time away is longer. On entering the adventure screen the kept report SHALL be shown in the offline summary popup once and then cleared; when the screen's own settlement on entry also qualifies, the kept report SHALL be shown first and the new one after it is closed. A kept report SHALL keep the `levelUp` of its offline report, and closing its popup SHALL open the level-up popup when that `levelUp` is not null (see "Level-up popup follows the offline summary" in the `level-up-popup` capability); the next summary SHALL wait until that level-up popup is closed. The kept report SHALL be cleared on logout. The battles behind a kept report SHALL NOT be played on the stage.

#### Scenario: Elixir after two hours away

- **WHEN** the player returns after 2 hours, uses an elixir in the bag whose response carries an offline report of 2 hours with 300 battles, and then enters the adventure screen
- **THEN** the offline summary popup shows that report once, and entering the adventure screen again shows no popup for it

#### Scenario: A short settlement is not kept

- **WHEN** the response of using an item carries an offline report of 40 seconds
- **THEN** nothing is kept and entering the adventure screen shows no popup for it

#### Scenario: Both reports qualify

- **WHEN** a report of 2 hours is kept and the settlement on entering the adventure screen reports 15 minutes away with battles
- **THEN** the popup shows the 2 hour report first and the 15 minute report after it is closed

---

#### Scenario: A kept report with levels

- **WHEN** a kept report of 2 hours carries a `levelUp` from level 9 to 12 and the settlement on entering the adventure screen reports 15 minutes away with battles and no level
- **THEN** the 2 hour summary is shown, then the level-up popup `Lv 9 → 12`, then the 15 minute summary, and no level-up popup after it

## ADDED Requirements

### Requirement: Battle log reports proficiency with the level-up

The battle log line of a reward event SHALL be `獲得經驗 X、金錢 Y。` with thousands separators and SHALL NOT mention 熟練度. The battle log line of a `levelUp` event SHALL be `升級！Lv N` with the event's `newLevel`, followed, when any growth is not 0, by the growth in full-width parentheses — `HP+N`, `SP+N` and the four base stats by their names, in that order, separated by spaces, leaving out every growth of 0. When the event's `proficiency` is above 0 the line SHALL end with `，熟練度 +N` (thousands separators); when it is 0 the line SHALL NOT mention 熟練度. Several levels gained at once SHALL give one line each.

#### Scenario: A won battle

- **WHEN** a reward event has experience 12,000 and money 3
- **THEN** the log shows `獲得經驗 12,000、金錢 3。`

#### Scenario: Level-up lines

- **WHEN** the `levelUp` events in the example are played
- **THEN** the log lines read as in the example

##### Example: level-up lines

| newLevel | HP | SP | 力量 | 智力 | 敏捷 | 精神 | proficiency | Line |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 9 | 42 | 8 | 2 | 0 | 1 | 0 | 400 | `升級！Lv 9（HP+42 SP+8 力量+2 敏捷+1），熟練度 +400` |
| 10 | 42 | 8 | 2 | 0 | 1 | 0 | 600 | `升級！Lv 10（HP+42 SP+8 力量+2 敏捷+1），熟練度 +600` |
| 163 | 61 | 7 | 2 | 1 | 1 | 0 | 0 | `升級！Lv 163（HP+61 SP+7 力量+2 智力+1 敏捷+1）` |
