## MODIFIED Requirements

### Requirement: Inn load failure

When loading the inn fails, the inn SHALL show the load failure popup with `回城鎮` (see the `action-feedback` capability, "Shared load failure popup"); behind it the counter SHALL look as it does while loading, and the innkeeper SHALL NOT say a line for the failure. Pressing `再試一次` SHALL load the inn again and show the rooms when it succeeds.

#### Scenario: Retry after a failed load

- **WHEN** loading the inn fails once and the player presses `再試一次`
- **THEN** the inn loads again and the six room cards are shown

### Requirement: Innkeeper lines

The innkeeper's speech bubble SHALL show one line chosen from the latest event, and SHALL return to the greeting at the next action (opening a room, stepping a threshold, retrying, switching tabs).

#### Scenario: Line for each situation

- **WHEN** the inn shows the innkeeper's line
- **THEN** the line matches the situation

##### Example: innkeeper lines

| Situation | Line |
| --- | --- |
| No event, no stay | 歡迎光臨暖爐亭！今晚想住哪一間？ |
| No event, a stay in effect | 房間還幫你留著呢。要換一間，還是續住？ |
| Booked `學徒閣樓` | 學徒閣樓收拾好了，好好睡一覺吧！ |
| Booking rejected with `NOT_ENOUGH_MONEY` | 哎呀，這間的錢好像還差一點呢。 |
| Booking failed otherwise | 咦，登記簿沒寫上去……等會兒再來吧。 |
| Saving a threshold failed | 剛剛那個沒記下來，再調一次好嗎？ |
