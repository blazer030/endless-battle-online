## MODIFIED Requirements

### Requirement: Adventure settings sheet

The settings gear SHALL open the "冒險設定" sheet with five thresholds: 自動用藥 HP and SP, 自動住宿 HP and SP, and 逃跑 HP. Each threshold SHALL have a minus and a plus button that change it by 5, snapping a value that is not a multiple of 5 to the next multiple in that direction, within −1 to 100 for the potion and rest thresholds (the step below 0 is −1, and the step above −1 is 0) and 0 to 100 for the escape threshold. The value SHALL read "N%" except: −1 reads "略過"; a potion threshold of 0 reads "不用藥" and of 100 reads "未滿"; an escape threshold of 0 reads "不逃跑". The sheet SHALL NOT offer an attack method. The sheet SHALL have no save button, no unsaved marker and no explanatory text.

A press SHALL change the shown value at once and SHALL NOT send any request. Closing the sheet (the × button or the dark area outside it) SHALL save once when any of the five shown values differs from the values saved when the sheet opened: the screen SHALL first request an advance so the battles up to that moment are queued for playing, then send the whole settings with the shown values, and the sheet SHALL stay on screen until the answer arrives. On success the sheet SHALL close. On failure the sheet SHALL stay open, every threshold SHALL return to the last saved value and the failure popup SHALL show. Closing the sheet when no shown value differs SHALL close it at once without any request. While the sheet is open, no control behind it (the location bar, the town button, the skill slots, the settings gear) SHALL be operable by pointer or by keyboard, so the sheet can only be left through its own close controls. The rest thresholds are the same setting the inn screen edits.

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

#### Scenario: A press sends nothing

- **WHEN** the player presses plus on 自動住宿 HP at 30 and the sheet is still open
- **THEN** 自動住宿 HP reads "35%", no advance is requested and no settings are sent

#### Scenario: Closing saves once

- **GIVEN** the saved thresholds are 自動用藥 HP 15, 自動住宿 HP 30 and 逃跑 HP 20
- **WHEN** the player presses plus on 自動用藥 HP seven times, minus on 逃跑 HP once, then presses ×
- **THEN** one advance is requested, then one settings request is sent with 自動用藥 HP 50, 自動住宿 HP 30 and 逃跑 HP 15, and the sheet closes after the answer

#### Scenario: Closing without a change sends nothing

- **WHEN** the player presses plus then minus on 自動住宿 HP at 30 and clicks the dark area outside the sheet
- **THEN** the sheet closes at once, no advance is requested and no settings are sent

#### Scenario: The controls behind the sheet cannot discard a change

- **WHEN** the player steps 自動住宿 HP from 30 to 35 and, without closing the sheet, moves keyboard focus with Tab and presses Enter
- **THEN** focus never reaches the location bar, the town button or a skill slot, the sheet is still open and 自動住宿 HP still reads "35%"

#### Scenario: A failed save reverts

- **GIVEN** the saved 逃跑 HP is 20 and the saved 自動用藥 HP is 15
- **WHEN** the player steps 逃跑 HP to 30 and 自動用藥 HP to 25, presses × and the settings request fails without reaching the server
- **THEN** the sheet is still open, 逃跑 HP reads "20%" and 自動用藥 HP reads "15%" again, and the failure popup reads "連線失敗"

#### Scenario: No attack method

- **WHEN** the player opens the settings sheet
- **THEN** the sheet shows the five thresholds and no control for choosing physical or magic attack

### Requirement: Waiting and failures

Moving, saving the settings and every skill slot change SHALL use the shared waiting ink dots and the shared failure popup of the `action-feedback` capability: the stage is blocked while the request is in flight, the ink dots appear only when it takes longer than 0.45 seconds, and the pressed control SHALL NOT turn grey while waiting. The failure text SHALL be "連線失敗" when the request did not reach the server or carries no reason code the screen knows, and otherwise the screen's text for the first known reason code.

#### Scenario: A quick save shows no ink dots

- **WHEN** the settings sheet is closed with a changed threshold and the save is answered after 0.2 seconds
- **THEN** no ink dots appear

#### Scenario: A move refused with a reason

- **WHEN** the player clicks "前往" and the server answers with the reason code `SUB_PLACE_REQUIRED`
- **THEN** the failure popup shows the screen's text for that code and the map stays open
