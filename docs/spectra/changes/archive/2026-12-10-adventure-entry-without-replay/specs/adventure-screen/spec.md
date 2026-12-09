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

#### Scenario: Watching writes no summary line

- **WHEN** the player watches ten fights in a row and every request succeeds
- **THEN** the log holds the lines of those ten fights and no summary line

## MODIFIED Requirements

### Requirement: Settling on entry and polling

When the adventure screen opens, and each time the page becomes visible again after being hidden, the screen SHALL send `POST /api/adventure/offline` and SHALL NOT send `POST /api/adventure/advance` until that request has settled. After a successful offline settlement the screen SHALL send an advance whenever one polling interval (10 seconds) has passed since its last settlement request was sent, while the page is visible, and SHALL send nothing while it is hidden; a request sent for any other reason (see `battle-pacing` "The adventure screen counts down to the next fight") SHALL restart that interval. A 409 response to either request SHALL show no error and the same kind of request SHALL be sent again 1 second later. When an offline settlement request fails for any other reason, the next interval SHALL send the offline settlement again, not advance. The screen SHALL play only the events a response carries (see `battle-pacing` "The adventure screen asks for one encounter at a time"); battles settled without events SHALL appear only as the summary line of "Battle log line for battles that were not played" and, when the conditions of "Offline summary popup" are met, in that popup. The screen SHALL NOT replay a battle that began before it was opened or before it became visible again. The polling interval is the fallback after a failed request and while nothing can be fought. A response to a request sent before a move SHALL be discarded when it arrives after the move succeeded.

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

---

#### Scenario: Entering shows nothing from the time away

- **WHEN** the adventure screen opens after 2 minutes away and the offline settlement reports 13 fights with no events
- **THEN** the log gains one summary line and no line of any of those fights

#### Scenario: Coming back to the page shows nothing from the time hidden

- **WHEN** the page is hidden for 2 minutes and becomes visible
- **THEN** the offline settlement's battles appear only as a summary line, and events received before the page was hidden are played as received

#### Scenario: A conflict is retried after a second

- **WHEN** an advance sent because the played timeline ran out is answered with 409
- **THEN** no error is shown and one advance is sent 1 second later

#### Scenario: A failed advance is retried once after two seconds

- **WHEN** an advance fails for a reason other than 409
- **THEN** the connection notice is shown and one advance is sent 2 seconds later; when that one fails too, the next advance is left to the polling interval

#### Scenario: A second window shows the state without the fight

- **WHEN** another client for the same character opened the encounter, so an advance is answered with no events and a remaining wait
- **THEN** the screen updates the character's status from the response, counts down the remaining wait, and writes no battle log line for that fight
