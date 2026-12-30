## MODIFIED Requirements

### Requirement: Loading and connection states

Until the first offline settlement response arrives the screen SHALL show the stage background without hero or monster and the loading ink dots, the bars empty, the numbers, the money and the seals blank, and the log with blank placeholder rows; the back button SHALL work. While an offline settlement response has `offline.caughtUp` false the screen SHALL stay in that loading state, SHALL show the line "結算離開期間的冒險" under the ink dots, and SHALL request the offline settlement again at once; it SHALL leave the loading state, and judge the offline summary popup and its level-up popup, only with the response whose `offline.caughtUp` is true. When an offline settlement or advance request fails for a reason other than a 409, a capsule "連線不穩，稍後自動重試" SHALL show above the status box, with no button, and SHALL disappear after the next successful response. The loading state and the capsule SHALL be announced to assistive technology as the other screens' loading and failures are (see the `action-feedback` capability).

#### Scenario: Before the first response

- **WHEN** the adventure screen has opened and the offline settlement response has not arrived
- **THEN** the money and the bar numbers are blank and no monster is shown

#### Scenario: Unstable connection

- **WHEN** an advance fails without reaching the server
- **THEN** "連線不穩，稍後自動重試" shows above the status box, and it disappears when a later advance succeeds

#### Scenario: A conflict shows nothing

- **WHEN** an advance is answered with 409
- **THEN** no capsule appears

#### Scenario: Catching up after a long absence

- **GIVEN** the first offline settlement response has `offline.caughtUp` false and the second has it true
- **WHEN** the adventure screen is entered
- **THEN** the loading state with "結算離開期間的冒險" stays until the second response, two offline requests are sent, and the offline summary popup is judged from the second response only

#### Scenario: A failure while catching up

- **GIVEN** the first offline settlement response has `offline.caughtUp` false and the next request fails with a network error
- **WHEN** the automatic retry succeeds with `offline.caughtUp` true
- **THEN** the capsule "連線不穩，稍後自動重試" shows during the failure and the screen then leaves the loading state

### Requirement: Settling on entry and polling

When the adventure screen opens, and each time the page becomes visible again after being hidden for less than 600 seconds, the screen SHALL send `POST /api/adventure/offline` and SHALL NOT send `POST /api/adventure/advance` until that request has settled. After a successful offline settlement the screen SHALL send an advance whenever one polling interval (10 seconds) has passed since its last settlement request was sent, while the page is visible, and SHALL send nothing while it is hidden; a request sent for any other reason (see `battle-pacing` "The adventure screen counts down to the next fight") SHALL restart that interval. A 409 response to either request SHALL show no error and the same kind of request SHALL be sent again 1 second later. When an offline settlement request fails for any other reason, the next interval SHALL send the offline settlement again, not advance. The screen SHALL play only the events a response carries (see `battle-pacing` "The adventure screen asks for one encounter at a time"); battles settled without events SHALL appear only as the summary line of "Battle log line for battles that were not played" and, when the conditions of "Offline summary popup" are met, in that popup. The screen SHALL NOT replay a battle that began before it was opened or before it became visible again. The polling interval is the fallback after a failed request and while nothing can be fought. A response to a request sent before a move SHALL be discarded when it arrives after the move succeeded. When the page becomes visible again after being hidden for 600 seconds or more, the screen SHALL send nothing itself and the game SHALL return to the welcome (see the `title-and-character-creation` capability, "A long time hidden returns to the welcome").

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

- **WHEN** the page is hidden for 5 minutes and becomes visible
- **THEN** no request was sent while it was hidden, and `POST /api/adventure/offline` is sent when it becomes visible

#### Scenario: A failed offline settlement is retried

- **WHEN** the offline settlement request fails without reaching the server and one polling interval passes
- **THEN** `POST /api/adventure/offline` is sent again and no advance has been sent

#### Scenario: A response from before a move is dropped

- **WHEN** an advance is sent, the player then moves to another place successfully, and the advance response arrives afterwards
- **THEN** none of that response's battles are played and the location bar keeps the new place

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

#### Scenario: A long time hidden leaves the adventure screen

- **WHEN** the page is hidden for 20 minutes and becomes visible
- **THEN** the adventure screen sends no offline settlement and the game returns to the welcome
