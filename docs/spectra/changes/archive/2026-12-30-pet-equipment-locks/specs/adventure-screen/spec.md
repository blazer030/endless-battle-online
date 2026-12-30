## MODIFIED Requirements

### Requirement: Mission plaque

While the adventure screen is open and the character has at least one active mission, the screen SHALL show a mission plaque at the right end of the bonus row's line, under the settings gear. With no active mission the plaque SHALL NOT be shown at all. The missions come from `activeMissions` of the adventure settlement responses (see the `missions` capability); the screen SHALL NOT call the mission board API for it. Liberation missions SHALL NOT appear on the plaque.

The collapsed plaque SHALL show a scroll icon and one thin bar per active mission, in the order of `activeMissions`, each filled by the mission's progress ratio: the sum over its kill targets of min(progress, count), plus the sum over its delivery items of min(owned, quantity), plus 1 for a matching carried delivery pet only when `locked` is false and 1 for a met skill requirement, divided by the sum of all counts and quantities plus 1 for each of those two conditions the mission has. A mission with nothing to count has ratio 1 when `ready` and 0 otherwise. A mission whose `ready` is true SHALL have its bar in gold, and the plaque SHALL carry a red check seal while any mission is ready.

The plaque SHALL be a button. Its accessible name SHALL be "任務" followed by the number of active missions, and it SHALL expose whether the list is open. The row of active bonus timers SHALL NOT be drawn under the plaque.

#### Scenario: No active mission

- **WHEN** the settlement response has an empty `activeMissions`
- **THEN** no plaque is shown

#### Scenario: Bars follow progress

- **WHEN** `activeMissions` holds 新人入門1 with the kill target 史萊姆 3 of 5 and 草原探險 with the kill target 該死小白 10 of 10 and `ready` true
- **THEN** the plaque shows two bars, the first filled to 3/5 and the second full and gold, and the check seal is shown

##### Example: Progress ratio

| Mission | Ratio |
| --- | --- |
| kill 史萊姆 3 of 5 | 3 / 5 = 0.6 |
| kill 史萊姆 5 of 5 and deliver 蜘蛛絲 owned 2 of 10 | (5 + 2) / (5 + 10) = 7 / 15 |
| deliver 蜘蛛絲 owned 14 of 10 | min(14, 10) / 10 = 1 |
| kill 史萊姆 5 of 5 with a skill requirement that is not met | 5 / (5 + 1) = 5 / 6 |
| a delivery pet that is carried and unlocked, nothing else | 1 / 1 = 1 |
| a delivery pet that is carried and locked, nothing else | 0 / 1 = 0 |

#### Scenario: A protected pet does not fill the plaque

- **WHEN** the only objective returned by the settlement has `carried: true` and `locked: true`
- **THEN** the progress ratio is zero and the plaque shows no completion mark
