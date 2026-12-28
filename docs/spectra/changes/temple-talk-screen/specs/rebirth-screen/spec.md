## ADDED Requirements

### Requirement: Temple entry menu

Opening the temple from the guild square SHALL show the temple background, the back button "公會前", the priestess 瑟蕾娜 in the talk layer with the lines `歡迎回來，旅人。` and `今天要向星光祈求什麼呢？`, and the two options "轉職" and "轉生". The options are a menu: pressing the background SHALL do nothing. The lines SHALL be the same whatever the character's level. The temple SHALL request `GET /api/jobs` and the rebirth preview when it opens. Choosing "轉職" SHALL show the job list (see the `temple-jobs` capability); choosing "轉生" SHALL show the rebirth panel. Both SHALL have the back button "神殿", which returns to this menu.

#### Scenario: Menu options

- **WHEN** the temple opens from the guild square
- **THEN** 瑟蕾娜 says `歡迎回來，旅人。今天要向星光祈求什麼呢？` and the options are "轉職" and "轉生"

#### Scenario: Back from the rebirth panel

- **WHEN** the player chooses "轉生" and then presses "神殿"
- **THEN** the entry menu is shown again and the temple is still open

### Requirement: Rebirth panel

The rebirth panel SHALL be a tall panel over the temple background titled `轉生`, with the character's job name and `Lv <level>` at the right of the title. From top to bottom it SHALL show the retain percent block (see "Retain percent scale"), the ability table (see "Ability rows show now and after rebirth") or the progress to level 100 (see "Below level 100 the panel shows progress"), and the heading `全部保留` with nine tags, always visible: 職業, 熟練度, 奧義, 技能等級, 裝備, 道具, 金錢, 同伴, 密藥能力. A bar fixed at the bottom SHALL show `Lv <level> → Lv 1` at the left in the plain colour and the "轉生" button (blue) at the right. The panel SHALL NOT show an oath sheet, a signature, a quill, a seal or the character's name, and SHALL NOT show any other text explaining what a rebirth resets. The middle part SHALL scroll inside the panel when it does not fit.

#### Scenario: Panel of an eligible character

- **WHEN** a level 180 戰士 opens the rebirth panel
- **THEN** the title row reads `轉生` and `戰士 Lv 180`, the nine `全部保留` tags are shown without pressing anything, and the bar reads `Lv 180 → Lv 1` with an enabled "轉生"

### Requirement: Below level 100 the panel shows progress

For a character below level 100 the rebirth panel SHALL show `Lv <level> / 100` with a progress bar filled to level ÷ 100 in place of the ability table, the bar at the bottom SHALL show `Lv 100 開放` in the error colour in place of `Lv <level> → Lv 1`, and the "轉生" button SHALL be disabled with the shared disabled look and no press feedback.

#### Scenario: Level 62

- **WHEN** a level 62 character opens the rebirth panel
- **THEN** it shows `Lv 62 / 100` with the bar filled to 62%, the bottom bar reads `Lv 100 開放`, and "轉生" is disabled

### Requirement: Rebirth ceremony

After a successful rebirth the screen SHALL play a ceremony of 3.4 seconds in place of a popup: the temple turns to a night-blue scene, the character's whole portrait stands with the centre of its feet on the centre of a magic circle, a beam of light falls and withdraws, the level counts down from the level before the rebirth to 1, and the result appears. There SHALL be no priestess and no back button, and the scene SHALL NOT be blurred. At its end the screen SHALL show `Lv 1`, `保留 <percent>%`, six cells with the retained amounts as `+<amount>` in the order 力量, 智力, 敏捷, 精神, HP, SP, and a dialogue box whose first line is `轉生完成` in the positive colour followed by `星光記住你的努力了。` and `從這裡，重新出發吧。`. The amounts and the percent SHALL come from the rebirth response, not from the preview shown before, because the settlement that precedes the rebirth can change them.

A press during the ceremony SHALL jump to its end; a press at the end SHALL return to the rebirth panel, which then shows the character as level 1 from a freshly requested preview. The character held in `src/game` SHALL be the one returned by the rebirth response and SHALL be reported to the screen that opened the temple. When the system asks for reduced motion the end SHALL be shown directly.

#### Scenario: Result of the ceremony

- **GIVEN** a rebirth response with retain percent 10 and retained 力量 100, 智力 20, 敏捷 60, 精神 20, HP 800, SP 150
- **WHEN** the ceremony reaches its end
- **THEN** it shows `Lv 1`, `保留 10%`, the cells `+100`, `+20`, `+60`, `+20`, `+800`, `+150` in that order, and `轉生完成`

#### Scenario: Pressing twice

- **WHEN** the player presses once 1 second into the ceremony and once more
- **THEN** the first press shows the end and the second returns to the rebirth panel, which reads `Lv 1 / 100`

#### Scenario: Reduced motion

- **WHEN** the rebirth succeeds while the system asks for reduced motion
- **THEN** the end of the ceremony is shown at once

### Requirement: Device back key in the temple

The temple SHALL register its layers with the `device-back-key` capability so that the device's back key does what the visible way back does:

| Shown | Back key |
| --- | --- |
| entry menu | leaves to the guild square |
| job list or rebirth panel | returns to the entry menu (to the character screen when the temple was opened from it) |
| job detail | returns to the job list |
| a confirmation | the same as choosing "取消" |
| a failure line, a completed job change, the end of the rebirth ceremony | the same as pressing the screen |
| the rebirth ceremony while it plays | jumps to its end |
| a request being sent | nothing |
| the load failure options | the same as the second option (leaving) |

#### Scenario: Back key on the job detail

- **WHEN** a job detail is shown and the player presses the device's back key
- **THEN** the job list is shown and the temple is still open

#### Scenario: Back key while sending

- **WHEN** "轉生" was chosen in the confirmation, the answer has not arrived and the player presses the back key
- **THEN** nothing changes and one request was sent

## MODIFIED Requirements

### Requirement: Enter and leave the temple from the guild square

The guild square segment of the town SHALL show a sign reading "神殿" with the small label "轉職・轉生". Pressing it SHALL open the temple on its entry menu (see "Temple entry menu"). The entry menu's back button SHALL read "公會前"; pressing it SHALL return to the town with the guild square shown. The sign SHALL be visible and clickable only while the guild square is shown, like the other signs of that segment.

#### Scenario: Open the temple

- **WHEN** the guild square is shown and the player presses the "神殿" sign
- **THEN** the temple opens on its entry menu

#### Scenario: Back returns to the guild square

- **WHEN** the player presses "公會前" on the entry menu
- **THEN** the town is shown at the guild square segment

#### Scenario: Sign is inactive on other segments

- **WHEN** the market segment is shown
- **THEN** the "神殿" sign is hidden and does not respond to clicks

### Requirement: Retain percent scale

The rebirth panel SHALL show the retain percent as a large figure with the label "保留", and beside it a scale from level 100 at the left end to level 500 at the right end with three threshold labels "Lv100 5%", "Lv300 10%" and "Lv500 20%". For an eligible character the large figure SHALL be the retain percent followed by "%", the scale SHALL be filled from the left end to the character's level, a marker SHALL sit at that level, and every threshold the character has reached SHALL be emphasised. The marker position SHALL be (level − 100) ÷ 400 of the scale width, limited to the range 0 to 1. For a character below level 100 the large figure SHALL be "—", the scale SHALL be unfilled with no marker, and no threshold SHALL be emphasised. The positions SHALL be computed in `src/game`. There SHALL be no info button beside the label.

#### Scenario: Eligible character

- **WHEN** a level 180 character whose preview reports retain percent 5 opens the rebirth panel
- **THEN** the figure reads `5%`, the marker sits at 20% of the scale, and only "Lv100 5%" is emphasised

#### Scenario: Below level 100

- **WHEN** a level 62 character opens the rebirth panel
- **THEN** the figure reads `—`, the scale is unfilled without a marker, and no threshold is emphasised

### Requirement: Ability rows show now and after rebirth

For an eligible character the rebirth panel SHALL show a table with the column headings 現在, 本輪, 保留 and 轉生後 and six rows in the order 力量, 智力, 敏捷, 精神, HP, SP. Each row SHALL show the name, the current value, `+<growth>`, `+<retained>` and the value after rebirth. All numbers SHALL come from the rebirth preview and SHALL use thousands separators.

#### Scenario: A row of the table

- **GIVEN** a preview reporting 力量 now 1240, growth 1000, retained 100, after 340
- **WHEN** the rebirth panel is shown
- **THEN** the 力量 row reads `1,240`, `+1,000`, `+100` and `340` under 現在, 本輪, 保留 and 轉生後

### Requirement: Rebirth is confirmed before it is sent

Pressing the "轉生" button SHALL every time first load `GET /api/inventory` behind the shared wait and SHALL then show a confirmation spoken by the priestess in the talk layer, without sending the rebirth. The confirmation SHALL show a card with `Lv <level> → Lv 1` and `保留 <percent>%`; when equipment would become newly inactive the card SHALL list each item below with its name (` +N` when refined) and its slot name in the error colour, in the order 武器, 頭部, 身體, 手部, 腳部, 飾品, and otherwise SHALL have no list. The list SHALL be computed in `src/game` with the rules of the `job-bonuses` capability, using the preview's values after rebirth as the character's own stats. The priestess's lines SHALL be `要把這段旅程交給星光嗎？` and `交出去，就不能復原了喔。`. The options SHALL be "轉生" in red and "取消". Choosing "取消" SHALL return to the panel and do nothing else; pressing the background SHALL do nothing. Choosing "轉生" SHALL send the rebirth request once. When the inventory cannot be loaded the failure of "Temple load and send failures" SHALL be shown with the first line `連線失敗` and nothing SHALL be sent.

#### Scenario: Confirmation without inactive equipment

- **WHEN** a level 180 character whose preview reports retain percent 5 and whose equipment all stays active presses "轉生"
- **THEN** no rebirth is sent, the card reads `Lv 180 → Lv 1` and `保留 5%` without a list, and the options are "轉生" and "取消"

#### Scenario: Confirmation lists equipment that turns inactive

- **WHEN** a ring would become newly inactive with the stats after rebirth
- **THEN** the card lists the ring with `飾品` in the error colour

#### Scenario: Already inactive equipment is not listed

- **WHEN** the only equipment that is inactive after rebirth is already inactive now
- **THEN** the card has no list

#### Scenario: Cancel sends nothing

- **WHEN** the player chooses "取消"
- **THEN** the rebirth panel is shown as before and no rebirth request was sent

### Requirement: Temple load and send failures

While the rebirth preview has not answered, the rebirth panel SHALL show its title and bottom bar with an empty middle and a disabled button. When the preview fails to load, the priestess SHALL speak in the talk layer with the first line `讀取失敗` in the error colour, `星光有些模糊……` and `請再等我一下。`, and the options "再試一次", which requests the preview again, and "回公會前", which leaves the temple; the shared in-page load failure popup SHALL NOT be used. While the rebirth request is being sent the shared wait SHALL be shown (dots only after 450 milliseconds) and further presses SHALL be ignored. When the rebirth request fails for any reason, the priestess SHALL speak in the talk layer with the first line `沒有轉生` in the error colour, `祈禱被打斷了……` and `稍後再來一次吧。`; a press SHALL return to the rebirth panel, whose numbers SHALL be as they were and whose button SHALL be usable again.

#### Scenario: Preview fails to load

- **WHEN** the rebirth preview fails after "轉生" is chosen in the entry menu
- **THEN** the options are "再試一次" and "回公會前", and "再試一次" requests the preview again

#### Scenario: Rebirth request fails

- **WHEN** the rebirth request fails
- **THEN** 瑟蕾娜's first line is `沒有轉生`, and after a press the panel shows the same numbers with "轉生" enabled

#### Scenario: Second press while sending is ignored

- **WHEN** "轉生" is chosen in the confirmation and the screen is pressed again before the answer
- **THEN** one rebirth request is sent

## REMOVED Requirements

### Requirement: Temple layout follows the stage height

**Reason**: The oath sheet layout is replaced by the entry menu and the shared tall panel.

**Migration**: See "Temple entry menu" and "Rebirth panel".

### Requirement: Oath heading and signature row

**Reason**: The oath sheet, signature, quill and seal are gone.

**Migration**: See "Rebirth panel".

### Requirement: Kept items note opens from the info button

**Reason**: The kept items are always listed on the panel.

**Migration**: See "Rebirth panel".

### Requirement: Below level 100 the oath shows progress to level 100

**Reason**: Renamed with the oath sheet's removal; the bottom bar now gives the reason.

**Migration**: See "Below level 100 the panel shows progress".

### Requirement: Completion popup

**Reason**: Completion is shown as a ceremony, not a popup.

**Migration**: See "Rebirth ceremony".

### Requirement: Priestess lines

**Reason**: The priestess no longer speaks by level; each state's lines are specified with that state.

**Migration**: See "Temple entry menu", "Rebirth is confirmed before it is sent", "Rebirth ceremony" and "Temple load and send failures".

### Requirement: Oath paper shows no seams

**Reason**: The oath paper is no longer used.

**Migration**: None.
