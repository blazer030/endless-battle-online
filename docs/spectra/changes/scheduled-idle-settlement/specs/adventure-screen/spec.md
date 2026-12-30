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
