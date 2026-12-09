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

The title, the time away, the battle count and the four 勝／敗／膠著／逃跑 cells SHALL stay fixed at the top of the popup and the "確定" button SHALL stay fixed at the bottom; they SHALL NOT scroll. When the sections below the four cells (獲得, 花費, 道具, 任務, 捕捉, 傭兵) are taller than the space between the two, only those sections SHALL scroll inside the popup. The popup SHALL NOT show the character's level or 熟練度: levels gained while away are reported by the level-up popup, which opens after "確定" (see the `level-up-popup` capability). "確定" SHALL close the popup. The battles of the offline settlement response SHALL be played behind the popup as usual.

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

## ADDED Requirements

### Requirement: Battle log reports proficiency with the level-up

The battle log line of a reward event SHALL be `獲得經驗 X、金錢 Y。` with thousands separators and SHALL NOT mention 熟練度. The battle log line of a `levelUp` event SHALL end with `熟練度 +N` (thousands separators) when the event's `proficiency` is above 0, and SHALL NOT mention 熟練度 when it is 0.

#### Scenario: A won battle

- **WHEN** a reward event has experience 12,000 and money 3
- **THEN** the log shows `獲得經驗 12,000、金錢 3。`

#### Scenario: A level-up that adds proficiency

- **WHEN** a `levelUp` event has `newLevel` 12 and `proficiency` 400
- **THEN** its log line starts with `升級！Lv 12` and contains `熟練度 +400`

#### Scenario: A level-up at the total

- **WHEN** a `levelUp` event has `proficiency` 0
- **THEN** its log line does not contain 熟練度
