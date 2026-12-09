## ADDED Requirements

### Requirement: Battle log line for battles that were not played

When a settlement response reports at least one fight and `eventsCoverAll` is false, the battle log SHALL gain one summary line as soon as the response arrives, before any event of that response. The line SHALL read `離開期間戰鬥 N 場（勝 W）、獲得經驗 E、金錢 M`, followed by `，任務進度 +K` when the summary's mission kills are above 0, `，捕捉寵物 P 隻` when pets were captured, and `，升了 L 級` when levels were gained, and SHALL end with `。`. N, W, E, M, K, P and L SHALL be the totals of the response's summary, which count every battle of the settlement including one whose events the same response carries, written with thousands separators. The status box SHALL take the experience, money and levels of the battles that are not played at the moment the line is written, and those of a played battle when its own lines are written. No summary line SHALL be written when `eventsCoverAll` is true or the summary reports no fight.

#### Scenario: A short time away

- **WHEN** an offline settlement reports 30 fights with 28 wins, experience 4,200, money 1,350, no mission kill, no captured pet and no level gained, with no events
- **THEN** the log gains `離開期間戰鬥 30 場（勝 28）、獲得經驗 4,200、金錢 1,350。` and the status box shows the settled experience and money

#### Scenario: Optional parts

- **WHEN** a settlement that leaves battles out reports 120 fights with 118 wins, experience 20,000, money 6,000, 12 mission kills, 1 captured pet and 2 levels gained
- **THEN** the line reads `離開期間戰鬥 120 場（勝 118）、獲得經驗 20,000、金錢 6,000，任務進度 +12，捕捉寵物 1 隻，升了 2 級。`

#### Scenario: Nothing was left out

- **WHEN** an advance response carries the events of its only fight and `eventsCoverAll` is true
- **THEN** no summary line is written

## MODIFIED Requirements

### Requirement: Settling on entry and polling

When the adventure screen opens, and each time the page becomes visible again after being hidden, the screen SHALL send `POST /api/adventure/offline` and SHALL NOT send `POST /api/adventure/advance` until that request has settled. After a successful offline settlement the screen SHALL send an advance whenever one polling interval (10 seconds) has passed since its last settlement request was sent, while the page is visible, and SHALL send nothing while it is hidden; a request sent for any other reason (see `battle-pacing` "The adventure screen counts down to the next fight") SHALL restart that interval. A 409 response to either request SHALL be ignored and the same kind of request SHALL be sent again at the next interval. When an offline settlement request fails for any other reason, the next interval SHALL send the offline settlement again, not advance. The screen SHALL play only the events a response carries, at the times `battle-pacing` "The adventure screen plays events at the server's time" gives them; battles that a response settled without events SHALL appear only as the summary line of `adventure-screen` "Battle log line for battles that were not played" and, when the conditions of "Offline summary popup" are met, in that popup. The screen SHALL NOT replay a battle that began before it was opened or before it became visible again. A response to a request sent before a move SHALL be discarded when it arrives after the move succeeded.

#### Scenario: The offline settlement comes first

- **WHEN** the adventure screen opens
- **THEN** exactly one `POST /api/adventure/offline` is sent, and no `POST /api/adventure/advance` is sent before its response arrives

#### Scenario: Polling follows a successful offline settlement

- **WHEN** the offline settlement response has arrived and one polling interval passes with the page visible and no other request sent
- **THEN** one `POST /api/adventure/advance` is sent

#### Scenario: Another request restarts the polling interval

- **WHEN** an advance is sent 6 seconds after the previous request because the played timeline ran out
- **THEN** no polling advance is sent 4 seconds later, and one is sent 10 seconds after that advance when no other request was sent in between

#### Scenario: Coming back to the page settles again

- **WHEN** the page is hidden for 20 minutes and becomes visible
- **THEN** no request was sent while it was hidden, and `POST /api/adventure/offline` is sent when it becomes visible

#### Scenario: A failed offline settlement is retried

- **WHEN** the offline settlement request fails without reaching the server and one polling interval passes
- **THEN** `POST /api/adventure/offline` is sent again and no advance has been sent

#### Scenario: A response from before a move is dropped

- **WHEN** an advance is sent, the player then moves to another place successfully, and the advance response arrives afterwards
- **THEN** none of that response's battles are played and the location bar keeps the new place

#### Scenario: Entering shows nothing from the time away

- **WHEN** the adventure screen opens after 5 minutes away and the offline settlement reports 30 fights, no events and 4 seconds left of an interval
- **THEN** the log shows the summary line and no line of any of those fights, the stage shows the hero and the 「下一場」 plate counting down from 4, and the first encounter played is the one of the next advance

#### Scenario: Coming back to the page shows nothing from the time hidden

- **WHEN** the page is hidden for 2 minutes during a fight and becomes visible
- **THEN** the events still queued from before are played out as they were, the fights settled while hidden appear only as the summary line, and no battle that began more than 1 second before the page became visible is played afterwards

### Requirement: Skill slot sheet

Clicking a seal of the skill rail SHALL open the sheet for that slot, titled "欄位 N・主動" for slots 1–3 and "欄位 N・被動" for slots 4–5. The top SHALL show the skill currently in the slot with a "卸下" button, or nothing when the slot is empty. Below it the sheet SHALL list, grouped under each job's name, every other learned skill (level 1 or higher) of the slot's type from every job the skill overview lists; each card SHALL show the first two characters of the name as a seal, the name, "Lv" with level over maximum level, the description, and the trigger and cost rows of its current level, and SHALL carry "欄位 N" when the skill is in another slot. When there is no such skill the list SHALL read "沒有其他學過的主動技能" or "沒有其他學過的被動技能", or "還沒有學過主動技能" or "還沒有學過被動技能" when the slot itself is also empty.

Clicking a card SHALL put that skill in the slot and save at once; a skill that was in another slot leaves that slot empty. "卸下" SHALL empty the slot and save at once. Before sending either save the screen SHALL settle the adventure up to now through the same single request path as polling, as the adventure settings sheet does before saving, so that battles fought with the old slots reach the playback queue; a conflict response to that settlement SHALL NOT stop the save, and any other failure of it SHALL be treated as a failed save. On success the rail and the sheet SHALL show the saved slots. On failure the slots SHALL return to what they were and the failure popup SHALL show.

#### Scenario: Candidates match the slot type

- **WHEN** the character has learned the active skills 爆氣 (in slot 1), 破滅一擊 (in slot 2) and 嗜血 (in no slot) and the passive skill 正義火雷, and opens slot 1
- **THEN** the sheet is titled "欄位 1・主動", shows 爆氣 on top with "卸下", and lists 破滅一擊 with "欄位 2" and 嗜血, but not 正義火雷

#### Scenario: Equipping moves a skill

- **WHEN** the player clicks the 破滅一擊 card in the sheet of slot 1
- **THEN** the slots are saved with 破滅一擊 in slot 1 and slot 2 empty, and the rail shows "破滅" in slot 1 and "空" in slot 2

#### Scenario: Unequipping

- **WHEN** the player clicks "卸下" in the sheet of slot 1
- **THEN** the slots are saved without slot 1 and its seal shows "空"

#### Scenario: Empty texts

- **WHEN** the character has learned no passive skill and opens slot 4
- **THEN** the sheet reads "還沒有學過被動技能"

#### Scenario: A failed save reverts

- **WHEN** the player clicks a card and the request fails without reaching the server
- **THEN** the rail shows the slots as they were and the failure popup reads "連線失敗"

#### Scenario: Saving settles first

- **WHEN** the player clicks the 破滅一擊 card in the sheet of slot 1
- **THEN** one settlement request is sent and has returned before `PUT /api/skills/slots` is sent

#### Scenario: The next fight uses the new slots

- **WHEN** the player puts 破滅一擊 in slot 1 while a fight is being played, and 破滅一擊 is cast whenever it is equipped
- **THEN** the fight being played finishes as it was settled, and the next encounter played is fought with 破滅一擊

#### Scenario: A failed settlement fails the save

- **WHEN** the player clicks a card and the settlement request fails without reaching the server
- **THEN** `PUT /api/skills/slots` is not sent, the rail shows the slots as they were and the failure popup reads "連線失敗"
