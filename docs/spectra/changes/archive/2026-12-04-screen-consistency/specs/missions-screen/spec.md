## MODIFIED Requirements

### Requirement: Accept, abandon and complete from the sheet

The sheet of an available mission SHALL have a red seal "接取"; with `activeLimit` missions in hand the seal SHALL be disabled with "手邊已有 (activeLimit) 張" beside it. The sheet of an active mission SHALL have "放棄" and a red seal "交付" (when the mission has a delivery or a pet) or "完成"; the seal SHALL be disabled until the mission is ready. "放棄" SHALL ask again with "確定放棄" and "取消". Sending an accept, abandon or complete SHALL use the shared waiting ink dots (see the `action-feedback` capability): the stage blocks every click at once and the ink dots appear when the answer takes longer than 0.45 seconds; the seal SHALL keep its look while waiting and SHALL NOT look pressed or blink. The result and Lise's line SHALL appear only after the waiting layer is removed.

After a successful accept, abandon or complete the sheet SHALL stay open and show the mission's new state from the returned board. After a completion the sheet SHALL show a "完" stamp, the giver's completion message when there is one, and "這次拿到": "獲得經驗 N" (with "、金錢 N" when money is given), "獲得 item ×N", "學會了 skill LvN" or "已經學會(skill)，這次沒有學到" when `skillGranted` is false, "獲得寵物 species LvN", and "升到 LvN" with the new character level when levels were gained. The returned character SHALL replace the screen's character. A completed mission opened from the daily page or the completed list SHALL show the "完" stamp, the giver's completion message when there is one, and the mission's rewards.

#### Scenario: Accept keeps the sheet open

- **WHEN** the player accepts `mission-1` from its sheet
- **THEN** the sheet stays open with "放棄" and a disabled "交付" seal, and the hand shows the mission

#### Scenario: Slow accept shows the waiting ink dots

- **WHEN** the player presses "接取" and the request has not answered after 0.45 seconds
- **THEN** the waiting ink dots named `等待中` are shown, the seal is not drawn pressed, and Lise's line appears only after the answer arrives and the ink dots are removed

#### Scenario: Hand is full

- **GIVEN** 3 missions in hand
- **WHEN** the player opens an available mission
- **THEN** the "接取" seal is disabled with "手邊已有 3 張"

#### Scenario: Completing with a level up

- **GIVEN** a ready mission whose reward raises the character from Lv 49 to Lv 50
- **WHEN** the player presses "完成"
- **THEN** the sheet shows the "完" stamp, "獲得經驗 …" and "升到 Lv50", and the slip leaves the hand

#### Scenario: Completion without a message

- **WHEN** the player completes `mission-3`, whose completion message is empty
- **THEN** the sheet shows the rewards without a giver's line
