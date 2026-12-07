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
